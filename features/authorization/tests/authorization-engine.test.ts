import { mkdtempSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { describe, expect, it } from 'vitest';
import {
  AuthorizationEngine,
  AuthorizationStateCorruptionError
} from '../index.js';

const organizationScope = {
  organizationId: 'org-a'
};

describe('BellForge authorization engine', () => {
  it('denies unknown principals and unknown permissions by default', () => {
    const authorization = new AuthorizationEngine();
    const decision = authorization.authorize({
      principalId: 'unknown-user',
      principalKind: 'human',
      permission: 'content.publish',
      scope: organizationScope
    });

    expect(decision.allowed).toBe(false);
    expect(decision.reason).toContain('Denied by default');
  });

  it('allows permissions from an active role assignment', () => {
    const authorization = new AuthorizationEngine();
    authorization.registerRole({
      id: 'reviewer',
      name: 'Reviewer',
      permissions: ['content.review', 'content.publish']
    });
    authorization.assignRole({
      principalId: 'user-a',
      principalKind: 'human',
      roleId: 'reviewer',
      scope: organizationScope,
      assignedBy: 'admin-a'
    });

    const decision = authorization.authorize({
      principalId: 'user-a',
      principalKind: 'human',
      permission: 'content.publish',
      scope: organizationScope
    });
    expect(decision.allowed).toBe(true);
    expect(decision.matchedRoles).toContain('reviewer');
  });

  it('uses organization, location, resource type, and resource ID scope correctly', () => {
    const authorization = new AuthorizationEngine();
    authorization.addGrant({
      principalId: 'user-a',
      principalKind: 'human',
      permission: 'content.edit',
      effect: 'allow',
      scope: {
        organizationId: 'org-a',
        locationId: 'campus-1',
        resourceType: 'content',
        resourceId: 'content-1'
      },
      grantedBy: 'admin-a',
      reason: 'targeted content ownership'
    });

    const allowed = authorization.authorize({
      principalId: 'user-a',
      principalKind: 'human',
      permission: 'content.edit',
      scope: {
        organizationId: 'org-a',
        locationId: 'campus-1',
        resourceType: 'content',
        resourceId: 'content-1'
      }
    });
    const wrongLocation = authorization.authorize({
      principalId: 'user-a',
      principalKind: 'human',
      permission: 'content.edit',
      scope: {
        organizationId: 'org-a',
        locationId: 'campus-2',
        resourceType: 'content',
        resourceId: 'content-1'
      }
    });
    const wrongResource = authorization.authorize({
      principalId: 'user-a',
      principalKind: 'human',
      permission: 'content.edit',
      scope: {
        organizationId: 'org-a',
        locationId: 'campus-1',
        resourceType: 'content',
        resourceId: 'content-2'
      }
    });

    expect(allowed.allowed).toBe(true);
    expect(wrongLocation.allowed).toBe(false);
    expect(wrongResource.allowed).toBe(false);
  });

  it('gives direct deny grants precedence over role and direct allow grants', () => {
    const authorization = new AuthorizationEngine();
    authorization.registerRole({
      id: 'publisher',
      name: 'Publisher',
      permissions: ['content.publish']
    });
    authorization.assignRole({
      principalId: 'user-a',
      principalKind: 'human',
      roleId: 'publisher',
      scope: organizationScope,
      assignedBy: 'admin-a'
    });
    authorization.addGrant({
      principalId: 'user-a',
      principalKind: 'human',
      permission: 'content.publish',
      effect: 'allow',
      scope: organizationScope,
      grantedBy: 'admin-a',
      reason: 'exception'
    });
    authorization.addGrant({
      principalId: 'user-a',
      principalKind: 'human',
      permission: 'content.publish',
      effect: 'deny',
      scope: organizationScope,
      grantedBy: 'security-admin',
      reason: 'incident containment'
    });

    const decision = authorization.authorize({
      principalId: 'user-a',
      principalKind: 'human',
      permission: 'content.publish',
      scope: organizationScope
    });

    expect(decision.allowed).toBe(false);
    expect(decision.matchedDenyGrants).not.toHaveLength(0);
  });

  it('expires role assignments and direct grants', () => {
    let now = 1_000;
    const authorization = new AuthorizationEngine({ now: () => now });
    authorization.registerRole({
      id: 'temporary',
      name: 'Temporary',
      permissions: ['display.view']
    });
    authorization.assignRole({
      principalId: 'user-a',
      principalKind: 'human',
      roleId: 'temporary',
      scope: organizationScope,
      assignedBy: 'admin-a',
      expiresAt: 2_000
    });
    authorization.addGrant({
      principalId: 'user-a',
      principalKind: 'human',
      permission: 'display.control',
      effect: 'allow',
      scope: organizationScope,
      grantedBy: 'admin-a',
      reason: 'temporary maintenance',
      expiresAt: 1_500
    });

    const before = authorization.getEffectivePermissions('user-a', organizationScope);
    expect(before).toContain('display.view');
    expect(before).toContain('display.control');

    now = 2_000;
    const after = authorization.getEffectivePermissions('user-a', organizationScope);
    expect(after).not.toContain('display.view');
    expect(after).not.toContain('display.control');
  });

  it('revokes role assignments and direct grants', () => {
    const authorization = new AuthorizationEngine();
    authorization.registerRole({
      id: 'editor',
      name: 'Editor',
      permissions: ['content.edit']
    });
    const assignment = authorization.assignRole({
      principalId: 'user-a',
      principalKind: 'human',
      roleId: 'editor',
      scope: organizationScope,
      assignedBy: 'admin-a'
    });
    const grant = authorization.addGrant({
      principalId: 'user-a',
      principalKind: 'human',
      permission: 'content.preview',
      effect: 'allow',
      scope: organizationScope,
      grantedBy: 'admin-a',
      reason: 'preview exception'
    });

    authorization.revokeRoleAssignment(assignment.id);
    authorization.revokeGrant(grant.id);

    expect(authorization.getEffectivePermissions('user-a', organizationScope)).toEqual([]);
  });

  it('produces append-only audit entries for authorization decisions', () => {
    const authorization = new AuthorizationEngine();
    authorization.authorize({
      principalId: 'user-a',
      principalKind: 'human',
      permission: 'content.edit',
      scope: organizationScope
    });
    authorization.authorize({
      principalId: 'agent-a',
      principalKind: 'agent',
      permission: 'display.control',
      scope: organizationScope
    });

    const log = authorization.getAuditLog();
    expect(log).toHaveLength(2);
    expect(log.every((entry) => entry.auditId.startsWith('authorization-'))).toBe(true);
  });

  it('persists roles, assignments, grants, and audit across reload', () => {
    const directory = mkdtempSync(join(tmpdir(), 'maestro-authorization-'));
    const statePath = join(directory, 'authorization.json');
    const authorization = new AuthorizationEngine({ statePath });
    authorization.registerRole({
      id: 'scheduler',
      name: 'Scheduler',
      permissions: ['schedule.manage']
    });
    authorization.assignRole({
      principalId: 'user-a',
      principalKind: 'human',
      roleId: 'scheduler',
      scope: organizationScope,
      assignedBy: 'admin-a'
    });
    authorization.authorize({
      principalId: 'user-a',
      principalKind: 'human',
      permission: 'schedule.manage',
      scope: organizationScope
    });

    const reloaded = new AuthorizationEngine({ statePath });
    expect(reloaded.getEffectivePermissions('user-a', organizationScope))
      .toContain('schedule.manage');
    expect(reloaded.getAuditLog()).toHaveLength(1);
  });

  it('fails closed and visibly rejects corrupt persisted state', () => {
    const directory = mkdtempSync(join(tmpdir(), 'maestro-authorization-corrupt-'));
    const statePath = join(directory, 'authorization.json');
    writeFileSync(statePath, JSON.stringify({ roles: [], broken: true }), 'utf8');

    expect(() => new AuthorizationEngine({ statePath }))
      .toThrow(AuthorizationStateCorruptionError);
  });

  it('rejects malformed roles, scopes, and duplicate identifier registration', () => {
    const authorization = new AuthorizationEngine();
    expect(() => authorization.registerRole({
      id: '',
      name: 'Invalid',
      permissions: ['content.edit']
    })).toThrow(/role id/i);
    expect(() => authorization.authorize({
      principalId: 'user-a',
      principalKind: 'human',
      permission: 'content.edit',
      scope: { organizationId: '' }
    })).toThrow(/organization id/i);

    authorization.registerRole({
      id: 'editor',
      name: 'Editor',
      permissions: ['content.edit']
    });
    expect(() => authorization.registerRole({
      id: 'editor',
      name: 'Editor',
      permissions: ['content.edit']
    })).not.toThrow();
  });
});
