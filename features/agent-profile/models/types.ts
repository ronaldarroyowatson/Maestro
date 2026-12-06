export type AgentProfileLifecycle =
  | 'Draft'
  | 'Sandboxed Testing'
  | 'Evaluated'
  | 'Approved'
  | 'Production'
  | 'Suspended'
  | 'Retired';

export type ModelBinding = {
  providerId: string;
  modelId: string;
  modelVersion: string;
  fallbackPolicy: 'none' | 'registered-only';
  parametersHash: string;
};

export type PromptReference = {
  promptId: string;
  promptVersion: string;
};

export type ContextReference = {
  contextId: string;
  contextVersion: string;
  classification: 'public' | 'internal' | 'confidential' | 'restricted';
  freshnessTimestamp: string;
};

export type ToolGrant = {
  toolId: string;
  commandId: string;
  commandVersion: string;
  riskClass: 'low' | 'medium' | 'high' | 'critical';
  approvalRequired: boolean;
};

export type PermissionProfile = {
  filesystemRead: boolean;
  filesystemWrite: boolean;
  networkAccess: boolean;
  secretAccess: boolean;
  externalEffect: boolean;
  dataClassification: 'public' | 'internal' | 'confidential' | 'restricted';
};

export type GovernanceArtifacts = {
  evidenceRefIds: string[];
  approvalReference?: string;
  lastEvaluatedAt?: string;
};

export type PromotionReadiness = {
  ready: boolean;
  missingRequirements: string[];
  sandboxed: boolean;
  hasEvidence: boolean;
  hasApproval: boolean;
};

export type ProfileTrustState =
  | 'Unverified'
  | 'Evidence Attached'
  | 'Ready for Review'
  | 'Needs Re-evaluation';

export type AgentProfile = {
  profileId: string;
  profileName: string;
  ownerId: string;
  description: string;
  intendedUse: string;
  prohibitedUse: string;
  knownLimitations: string[];
  modelBinding: ModelBinding;
  promptReferences: PromptReference[];
  contextReferences: ContextReference[];
  knowledgeSourceIds: string[];
  toolGrants: ToolGrant[];
  permissionProfile: PermissionProfile;
  governanceArtifacts: GovernanceArtifacts;
  trustState: ProfileTrustState;
  evidenceInvalidationReasons: string[];
  parentProfileVersion?: string | null;
  changeSummary: string;
  lifecycleState: AgentProfileLifecycle;
  profileVersion: string;
  contentHash: string;
  createdAt: string;
  updatedAt: string;
  availableLifecycleActions?: AgentProfileLifecycleAction[];
  promotionReadiness?: PromotionReadiness;
};

export type CreateAgentProfileInput = {
  profileName: string;
  ownerId: string;
  description?: string;
  intendedUse: string;
  prohibitedUse?: string;
  knownLimitations?: string[];
  modelBinding: ModelBinding;
  promptReferences?: PromptReference[];
  contextReferences?: ContextReference[];
  knowledgeSourceIds?: string[];
  toolGrants?: ToolGrant[];
  permissionProfile?: PermissionProfile;
  governanceArtifacts?: GovernanceArtifacts;
  changeSummary?: string;
};

export type UpdateAgentProfileDraftInput = {
  profileId: string;
  profileName?: string;
  ownerId?: string;
  description?: string;
  intendedUse?: string;
  prohibitedUse?: string;
  knownLimitations?: string[];
  modelBinding?: ModelBinding;
  promptReferences?: PromptReference[];
  contextReferences?: ContextReference[];
  knowledgeSourceIds?: string[];
  toolGrants?: ToolGrant[];
  permissionProfile?: PermissionProfile;
  governanceArtifacts?: GovernanceArtifacts;
  changeSummary?: string;
};

export type AgentProfileEventType =
  | 'profile.created'
  | 'profile.updated'
  | 'profile.sandboxed';

export type AgentProfileEvent = {
  eventId: string;
  eventType: AgentProfileEventType;
  profileId: string;
  profileVersion: string;
  actorId: string;
  timestamp: string;
  payloadHash: string;
  reason: string;
};

export type AgentProfileLifecycleAction = 'sandbox';
