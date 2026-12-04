export type AuthorizationPrincipalKind = 'human' | 'agent' | 'service';

export type AuthorizationScope = {
  organizationId: string;
  locationId?: string;
  resourceType?: string;
  resourceId?: string;
};

export type AuthorizationRole = {
  id: string;
  name: string;
  description?: string;
  permissions: string[];
};

export type RoleAssignment = {
  id: string;
  principalId: string;
  principalKind: AuthorizationPrincipalKind;
  roleId: string;
  scope: AuthorizationScope;
  assignedBy: string;
  assignedAt: number;
  expiresAt?: number;
};

export type DirectPermissionGrant = {
  id: string;
  principalId: string;
  principalKind: AuthorizationPrincipalKind;
  permission: string;
  effect: 'allow' | 'deny';
  scope: AuthorizationScope;
  grantedBy: string;
  reason: string;
  createdAt: number;
  expiresAt?: number;
};

export type AuthorizationRequest = {
  principalId: string;
  principalKind: AuthorizationPrincipalKind;
  permission: string;
  scope: AuthorizationScope;
  context?: Record<string, unknown>;
};

export type AuthorizationDecision = {
  allowed: boolean;
  reason: string;
  principalId: string;
  permission: string;
  scope: AuthorizationScope;
  matchedRoles: string[];
  matchedAllowGrants: string[];
  matchedDenyGrants: string[];
  auditId: string;
};

export type AuthorizationAuditEntry = AuthorizationDecision & {
  timestamp: number;
  principalKind: AuthorizationPrincipalKind;
};

export type AuthorizationState = {
  roles: AuthorizationRole[];
  roleAssignments: RoleAssignment[];
  directGrants: DirectPermissionGrant[];
  auditEntries: AuthorizationAuditEntry[];
};

export type AuthorizationEngineOptions = {
  statePath?: string;
  now?: () => number;
};
