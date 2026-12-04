import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import type {
  AuthorizationAuditEntry,
  AuthorizationDecision,
  AuthorizationEngineOptions,
  AuthorizationRequest,
  AuthorizationRole,
  AuthorizationScope,
  AuthorizationState,
  DirectPermissionGrant,
  RoleAssignment
} from '../../models/types.js';

export class AuthorizationStateCorruptionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthorizationStateCorruptionError';
  }
}

export class AuthorizationEngine {
  private readonly roles = new Map<string, AuthorizationRole>();
  private readonly roleAssignments = new Map<string, RoleAssignment>();
  private readonly directGrants = new Map<string, DirectPermissionGrant>();
  private readonly auditEntries: AuthorizationAuditEntry[] = [];
  private readonly statePath?: string;
  private readonly now: () => number;

  constructor(options: AuthorizationEngineOptions = {}) {
    this.statePath = options.statePath ? resolve(options.statePath) : undefined;
    this.now = options.now ?? Date.now;
    if (this.statePath) {
      this.loadState();
    }
  }

  registerRole(role: AuthorizationRole): void {
    this.validateRequiredString(role.id, 'role id');
    this.validateRequiredString(role.name, 'role name');
    if (!Array.isArray(role.permissions) || role.permissions.some((permission) => !permission.trim())) {
      throw new TypeError('Role permissions must be a non-empty string list.');
    }
    this.roles.set(role.id, {
      ...role,
      permissions: [...new Set(role.permissions)]
    });
    this.persistState();
  }

  unregisterRole(roleId: string): void {
    if (!this.roles.delete(roleId)) {
      throw new RangeError(`Authorization role "${roleId}" is not registered.`);
    }
    this.persistState();
  }

  assignRole(
    assignment: Omit<RoleAssignment, 'id' | 'assignedAt'> & Partial<Pick<RoleAssignment, 'assignedAt' | 'id'>>
  ): RoleAssignment {
    if (!this.roles.has(assignment.roleId)) {
      throw new RangeError(`Authorization role "${assignment.roleId}" is not registered.`);
    }
    this.validateScope(assignment.scope);
    this.validateRequiredString(assignment.principalId, 'principal id');
    this.validateRequiredString(assignment.assignedBy, 'assignedBy');

    const assigned: RoleAssignment = {
      ...assignment,
      id: assignment.id ?? `role-assignment-${randomUUID()}`,
      assignedAt: assignment.assignedAt ?? this.now()
    };
    this.roleAssignments.set(assigned.id, assigned);
    this.persistState();
    return assigned;
  }

  revokeRoleAssignment(assignmentId: string): void {
    if (!this.roleAssignments.delete(assignmentId)) {
      throw new RangeError(`Role assignment "${assignmentId}" is not registered.`);
    }
    this.persistState();
  }

  addGrant(
    grant: Omit<DirectPermissionGrant, 'id' | 'createdAt'> &
      Partial<Pick<DirectPermissionGrant, 'createdAt' | 'id'>>
  ): DirectPermissionGrant {
    this.validateRequiredString(grant.principalId, 'principal id');
    this.validateRequiredString(grant.permission, 'permission');
    this.validateRequiredString(grant.grantedBy, 'grantedBy');
    this.validateRequiredString(grant.reason, 'grant reason');
    this.validateScope(grant.scope);
    if (grant.effect !== 'allow' && grant.effect !== 'deny') {
      throw new TypeError('Grant effect must be "allow" or "deny".');
    }

    const added: DirectPermissionGrant = {
      ...grant,
      id: grant.id ?? `permission-grant-${randomUUID()}`,
      createdAt: grant.createdAt ?? this.now()
    };
    this.directGrants.set(added.id, added);
    this.persistState();
    return added;
  }

  revokeGrant(grantId: string): void {
    if (!this.directGrants.delete(grantId)) {
      throw new RangeError(`Permission grant "${grantId}" is not registered.`);
    }
    this.persistState();
  }

  authorize(request: AuthorizationRequest): AuthorizationDecision {
    this.validateRequiredString(request.principalId, 'principal id');
    this.validateRequiredString(request.permission, 'permission');
    this.validateScope(request.scope);

    const matchedRoles: string[] = [];
    for (const assignment of this.roleAssignments.values()) {
      if (!this.assignmentIsActive(assignment)) continue;
      if (assignment.principalId !== request.principalId) continue;
      if (!this.scopeContains(assignment.scope, request.scope)) continue;
      const role = this.roles.get(assignment.roleId);
      if (!role) continue;
      if (role.permissions.includes(request.permission)) {
        matchedRoles.push(role.id);
      }
    }

    const matchedDenyGrants: string[] = [];
    const matchedAllowGrants: string[] = [];
    for (const grant of this.directGrants.values()) {
      if (!this.grantIsActive(grant)) continue;
      if (grant.principalId !== request.principalId) continue;
      if (grant.permission !== request.permission) continue;
      if (!this.scopeContains(grant.scope, request.scope)) continue;
      if (grant.effect === 'deny') matchedDenyGrants.push(grant.id);
      if (grant.effect === 'allow') matchedAllowGrants.push(grant.id);
    }

    const allowed = matchedDenyGrants.length === 0 &&
      (matchedRoles.length > 0 || matchedAllowGrants.length > 0);
    const reason = matchedDenyGrants.length > 0
      ? 'Denied by a matching explicit deny grant.'
      : allowed
        ? 'Allowed by a matching role or direct allow grant.'
        : 'Denied by default: no active matching allow was found.';

    const auditId = `authorization-${randomUUID()}`;
    const timestamp = this.now();
    const decision: AuthorizationDecision = {
      allowed,
      reason,
      principalId: request.principalId,
      permission: request.permission,
      scope: { ...request.scope },
      matchedRoles: [...new Set(matchedRoles)],
      matchedAllowGrants,
      matchedDenyGrants,
      auditId
    };

    const entry: AuthorizationAuditEntry = {
      ...decision,
      timestamp,
      principalKind: request.principalKind
    };
    this.auditEntries.push(entry);
    this.persistState();
    return decision;
  }

  getEffectivePermissions(principalId: string, scope: AuthorizationScope): string[] {
    this.validateRequiredString(principalId, 'principal id');
    this.validateScope(scope);

    const allowed = new Set<string>();
    const denied = new Set<string>();

    for (const roleAssignment of this.roleAssignments.values()) {
      if (!this.assignmentIsActive(roleAssignment)) continue;
      if (roleAssignment.principalId !== principalId) continue;
      if (!this.scopeContains(roleAssignment.scope, scope)) continue;
      const role = this.roles.get(roleAssignment.roleId);
      for (const permission of role?.permissions ?? []) {
        allowed.add(permission);
      }
    }

    for (const grant of this.directGrants.values()) {
      if (!this.grantIsActive(grant)) continue;
      if (grant.principalId !== principalId) continue;
      if (!this.scopeContains(grant.scope, scope)) continue;
      if (grant.effect === 'allow') allowed.add(grant.permission);
      if (grant.effect === 'deny') denied.add(grant.permission);
    }

    for (const permission of denied) {
      allowed.delete(permission);
    }
    return [...allowed].sort();
  }

  getAuditLog(): AuthorizationAuditEntry[] {
    return this.auditEntries.map((entry) => ({
      ...entry,
      scope: { ...entry.scope },
      matchedRoles: [...entry.matchedRoles],
      matchedAllowGrants: [...entry.matchedAllowGrants],
      matchedDenyGrants: [...entry.matchedDenyGrants]
    }));
  }

  exportState(): AuthorizationState {
    return {
      roles: [...this.roles.values()].map((role) => ({
        ...role,
        permissions: [...role.permissions]
      })),
      roleAssignments: [...this.roleAssignments.values()].map((assignment) => ({
        ...assignment,
        scope: { ...assignment.scope }
      })),
      directGrants: [...this.directGrants.values()].map((grant) => ({
        ...grant,
        scope: { ...grant.scope }
      })),
      auditEntries: this.getAuditLog()
    };
  }

  private assignmentIsActive(assignment: RoleAssignment): boolean {
    return assignment.expiresAt === undefined || assignment.expiresAt > this.now();
  }

  private grantIsActive(grant: DirectPermissionGrant): boolean {
    return grant.expiresAt === undefined || grant.expiresAt > this.now();
  }

  private scopeContains(grantScope: AuthorizationScope, requestScope: AuthorizationScope): boolean {
    if (grantScope.organizationId !== requestScope.organizationId) return false;
    if (grantScope.locationId !== undefined && grantScope.locationId !== requestScope.locationId) return false;
    if (grantScope.resourceType !== undefined &&
      grantScope.resourceType !== requestScope.resourceType) return false;
    if (grantScope.resourceId !== undefined &&
      grantScope.resourceId !== requestScope.resourceId) return false;
    return true;
  }

  private validateScope(scope: AuthorizationScope): void {
    this.validateRequiredString(scope.organizationId, 'organization id');
  }

  private validateRequiredString(value: string, label: string): void {
    if (typeof value !== 'string' || !value.trim()) {
      throw new TypeError(`${label} is required.`);
    }
  }

  private loadState(): void {
    if (!this.statePath || !existsSync(this.statePath)) return;

    let parsed: AuthorizationState;
    try {
      parsed = JSON.parse(readFileSync(this.statePath, 'utf8')) as AuthorizationState;
    } catch (error) {
      throw new AuthorizationStateCorruptionError(
        `Authorization state could not be parsed: ${error instanceof Error ? error.message : 'unknown error'}`
      );
    }

    if (!Array.isArray(parsed.roles) ||
      !Array.isArray(parsed.roleAssignments) ||
      !Array.isArray(parsed.directGrants) ||
      !Array.isArray(parsed.auditEntries)) {
      throw new AuthorizationStateCorruptionError(
        'Authorization state is missing required collections.'
      );
    }

    for (const role of parsed.roles) {
      this.roles.set(role.id, {
        ...role,
        permissions: [...new Set(role.permissions)]
      });
    }
    for (const assignment of parsed.roleAssignments) {
      this.roleAssignments.set(assignment.id, {
        ...assignment,
        scope: { ...assignment.scope }
      });
    }
    for (const grant of parsed.directGrants) {
      this.directGrants.set(grant.id, {
        ...grant,
        scope: { ...grant.scope }
      });
    }
    for (const entry of parsed.auditEntries) {
      this.auditEntries.push({
        ...entry,
        scope: { ...entry.scope },
        matchedRoles: [...entry.matchedRoles],
        matchedAllowGrants: [...entry.matchedAllowGrants],
        matchedDenyGrants: [...entry.matchedDenyGrants]
      });
    }
  }

  private persistState(): void {
    if (!this.statePath) return;
    mkdirSync(dirname(this.statePath), { recursive: true });
    writeFileSync(this.statePath, JSON.stringify(this.exportState(), null, 2), 'utf8');
  }
}
