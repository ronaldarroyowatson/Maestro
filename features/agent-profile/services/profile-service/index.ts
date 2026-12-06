import { createHash, randomUUID } from 'node:crypto';
import type {
  AgentProfile,
  AgentProfileEvent,
  AgentProfileLifecycleAction,
  CreateAgentProfileInput,
  GovernanceArtifacts,
  PermissionProfile,
  ProfileTrustState,
  PromotionReadiness,
  UpdateAgentProfileDraftInput
} from '../../models/types.js';
import { AgentProfileEventBus } from '../profile-event-bus/index.js';
import { AgentProfileRepository } from '../profile-repository/index.js';
import {
  AgentProfileValidationError,
  AgentProfileValidator
} from '../profile-validator/index.js';
import type { PromptLibraryStore } from '../../../prompt-engine/services/prompt-library-store/index.js';
import type { ContextLibraryStore } from '../../../context-engine/services/context-library-store/index.js';

const DEFAULT_PERMISSION_PROFILE: PermissionProfile = {
  filesystemRead: false,
  filesystemWrite: false,
  networkAccess: false,
  secretAccess: false,
  externalEffect: false,
  dataClassification: 'internal'
};

const DEFAULT_GOVERNANCE_ARTIFACTS: GovernanceArtifacts = {
  evidenceRefIds: []
};

export class AgentProfileService {
  readonly validator = new AgentProfileValidator();
  readonly eventBus: AgentProfileEventBus;

  constructor(
    private readonly repository: AgentProfileRepository,
    private readonly promptStore: PromptLibraryStore,
    private readonly contextStore: ContextLibraryStore
  ) {
    this.eventBus = new AgentProfileEventBus(repository);
  }

  createDraft(input: CreateAgentProfileInput, actorId: string): AgentProfile {
    this.requireActor(actorId);
    this.validator.validateCreate(input);
    this.assertPromptReferencesExist(input.promptReferences ?? []);
    this.assertContextReferencesExist(input.contextReferences ?? []);

    const now = new Date().toISOString();
    const governanceArtifacts = this.normalizeGovernanceArtifacts(input.governanceArtifacts);
    const profile: AgentProfile = {
      profileId: `profile-${randomUUID()}`,
      profileName: input.profileName.trim(),
      ownerId: input.ownerId.trim(),
      description: input.description?.trim() ?? '',
      intendedUse: input.intendedUse.trim(),
      prohibitedUse: input.prohibitedUse?.trim() || 'None stated',
      knownLimitations: [...(input.knownLimitations ?? [])],
      modelBinding: { ...input.modelBinding },
      promptReferences: [...(input.promptReferences ?? [])],
      contextReferences: [...(input.contextReferences ?? [])],
      knowledgeSourceIds: [...(input.knowledgeSourceIds ?? [])],
      toolGrants: [...(input.toolGrants ?? [])],
      permissionProfile: input.permissionProfile ?? { ...DEFAULT_PERMISSION_PROFILE },
      governanceArtifacts,
      trustState: this.getTrustState(governanceArtifacts),
      evidenceInvalidationReasons: [],
      parentProfileVersion: null,
      changeSummary: input.changeSummary?.trim() || 'Initial draft version',
      lifecycleState: 'Draft',
      profileVersion: '1.0.0',
      contentHash: '',
      createdAt: now,
      updatedAt: now
    };
    profile.contentHash = this.hash(profile);
    this.validator.validateProfile(profile);
    this.repository.save(profile);
    this.eventBus.publish('profile.created', profile, actorId, 'Agent Profile draft created');
    return this.withAvailableActions(profile);
  }

  updateDraft(input: UpdateAgentProfileDraftInput, actorId: string): AgentProfile {
    this.requireActor(actorId);
    this.validator.validateUpdate(input);

    const current = this.normalizeProfile(this.repository.get(input.profileId));

    if (input.promptReferences !== undefined) {
      this.assertPromptReferencesExist(input.promptReferences);
    }
    if (input.contextReferences !== undefined) {
      this.assertContextReferencesExist(input.contextReferences);
    }

    const now = new Date().toISOString();
    const next: AgentProfile = {
      ...current,
      profileName: input.profileName?.trim() ?? current.profileName,
      ownerId: input.ownerId?.trim() ?? current.ownerId,
      description: input.description?.trim() ?? current.description,
      intendedUse: input.intendedUse?.trim() ?? current.intendedUse,
      prohibitedUse: input.prohibitedUse?.trim() ?? current.prohibitedUse,
      knownLimitations: input.knownLimitations ? [...input.knownLimitations] : current.knownLimitations,
      modelBinding: input.modelBinding ? { ...input.modelBinding } : current.modelBinding,
      promptReferences: input.promptReferences ? [...input.promptReferences] : current.promptReferences,
      contextReferences: input.contextReferences ? [...input.contextReferences] : current.contextReferences,
      knowledgeSourceIds: input.knowledgeSourceIds ? [...input.knowledgeSourceIds] : current.knowledgeSourceIds,
      toolGrants: input.toolGrants ? [...input.toolGrants] : current.toolGrants,
      permissionProfile: input.permissionProfile ? { ...input.permissionProfile } : current.permissionProfile,
      governanceArtifacts: this.normalizeGovernanceArtifacts(
        input.governanceArtifacts ?? current.governanceArtifacts
      ),
      trustState: current.trustState,
      evidenceInvalidationReasons: [],
      parentProfileVersion: current.lifecycleState === 'Draft'
        ? current.parentProfileVersion ?? null
        : current.profileVersion,
      changeSummary: input.changeSummary?.trim() ||
        (current.lifecycleState === 'Draft'
          ? 'Draft metadata updated'
          : `Draft branch created from ${current.lifecycleState}`),
      lifecycleState: 'Draft',
      profileVersion: this.nextPatchVersion(current.profileVersion),
      updatedAt: now
    };
    const invalidationReasons = this.getEvidenceInvalidationReasons(current, next);
    if (invalidationReasons.length > 0) {
      next.governanceArtifacts = { ...DEFAULT_GOVERNANCE_ARTIFACTS };
      next.trustState = 'Needs Re-evaluation';
      next.evidenceInvalidationReasons = invalidationReasons;
    } else {
      next.trustState = this.getTrustState(next.governanceArtifacts);
    }
    if (current.lifecycleState !== 'Draft') {
      next.createdAt = now;
    }
    next.contentHash = this.hash(next);
    this.validator.validateProfile(next);
    this.repository.save(next);
    this.eventBus.publish(
      'profile.updated',
      next,
      actorId,
      current.lifecycleState === 'Draft'
        ? 'Agent Profile draft updated'
        : `Draft branch created from ${current.lifecycleState} profile`
    );
    return this.withAvailableActions(next);
  }

  get(profileId: string, profileVersion?: string): AgentProfile {
    if (!profileId.trim()) {
      throw new AgentProfileValidationError('profileId is required.');
    }
    return this.withAvailableActions(this.repository.get(profileId, profileVersion));
  }

  list(options: { nameContains?: string; lifecycleState?: AgentProfile['lifecycleState']; ownerId?: string } = {}): AgentProfile[] {
    const nameContains = options.nameContains?.toLowerCase().trim();
    return this.repository
      .list()
      .filter((profile) => {
        if (nameContains && !profile.profileName.toLowerCase().includes(nameContains)) return false;
        if (options.lifecycleState && profile.lifecycleState !== options.lifecycleState) return false;
        if (options.ownerId && profile.ownerId !== options.ownerId) return false;
        return true;
      })
      .map((profile) => this.withAvailableActions(profile));
  }

  sandbox(profileId: string, actorId: string, reason: string): AgentProfile {
    this.requireActor(actorId);
    if (!reason.trim()) {
      throw new AgentProfileValidationError('Lifecycle transition reason is required.');
    }
    const current = this.normalizeProfile(this.repository.get(profileId));
    if (current.lifecycleState !== 'Draft') {
      throw new AgentProfileValidationError('Only Draft profiles can enter Sandboxed Testing.');
    }
    const next: AgentProfile = {
      ...current,
      lifecycleState: 'Sandboxed Testing',
      profileVersion: this.nextPatchVersion(current.profileVersion),
      updatedAt: new Date().toISOString()
    };
    next.trustState = this.getTrustState(next.governanceArtifacts);
    next.evidenceInvalidationReasons = [];
    next.contentHash = this.hash(next);
    this.repository.save(next);
    this.eventBus.publish('profile.sandboxed', next, actorId, reason);
    return this.withAvailableActions(next);
  }

  listEvents(profileId?: string): AgentProfileEvent[] {
    return this.repository.listEvents(profileId);
  }

  private withAvailableActions(profile: AgentProfile): AgentProfile {
    const normalized = this.normalizeProfile(profile);
    const availableLifecycleActions: AgentProfileLifecycleAction[] =
      normalized.lifecycleState === 'Draft' ? ['sandbox'] : [];
    return {
      ...normalized,
      availableLifecycleActions,
      promotionReadiness: this.getPromotionReadiness(normalized)
    };
  }

  private assertPromptReferencesExist(promptReferences: AgentProfile['promptReferences']): void {
    for (const reference of promptReferences) {
      try {
        this.promptStore.get(reference.promptId, reference.promptVersion);
      } catch (error) {
        throw new AgentProfileValidationError(
          `Prompt reference could not be resolved: ${reference.promptId}@${reference.promptVersion}${error instanceof Error ? ` (${error.message})` : ''}`
        );
      }
    }
  }

  private assertContextReferencesExist(contextReferences: AgentProfile['contextReferences']): void {
    for (const reference of contextReferences) {
      try {
        this.contextStore.get(reference.contextId, reference.contextVersion);
      } catch (error) {
        throw new AgentProfileValidationError(
          `Context reference could not be resolved: ${reference.contextId}@${reference.contextVersion}${error instanceof Error ? ` (${error.message})` : ''}`
        );
      }
    }
  }

  private nextPatchVersion(version: string): string {
    const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
    if (!match) {
      throw new AgentProfileValidationError('Current profile version is not semantic.');
    }
    return `${match[1]}.${match[2]}.${Number(match[3]) + 1}`;
  }

  private requireActor(actorId: string): void {
    if (!actorId.trim()) {
      throw new AgentProfileValidationError('actorId is required.');
    }
  }

  private hash(profile: AgentProfile): string {
    const payload = {
      profileId: profile.profileId,
      profileName: profile.profileName,
      ownerId: profile.ownerId,
      description: profile.description,
      intendedUse: profile.intendedUse,
      prohibitedUse: profile.prohibitedUse,
      knownLimitations: profile.knownLimitations,
      modelBinding: profile.modelBinding,
      promptReferences: profile.promptReferences,
      contextReferences: profile.contextReferences,
      knowledgeSourceIds: profile.knowledgeSourceIds,
      toolGrants: profile.toolGrants,
      permissionProfile: profile.permissionProfile,
      governanceArtifacts: profile.governanceArtifacts,
      trustState: profile.trustState,
      evidenceInvalidationReasons: profile.evidenceInvalidationReasons,
      parentProfileVersion: profile.parentProfileVersion ?? null,
      changeSummary: profile.changeSummary,
      lifecycleState: profile.lifecycleState,
      profileVersion: profile.profileVersion
    };
    return createHash('sha256').update(JSON.stringify(payload)).digest('hex');
  }

  private normalizeGovernanceArtifacts(artifacts?: GovernanceArtifacts): GovernanceArtifacts {
    if (!artifacts) {
      return { ...DEFAULT_GOVERNANCE_ARTIFACTS };
    }
    return {
      evidenceRefIds: [...(artifacts.evidenceRefIds ?? [])],
      approvalReference: artifacts.approvalReference?.trim() || undefined,
      lastEvaluatedAt: artifacts.lastEvaluatedAt?.trim() || undefined
    };
  }

  private normalizeProfile(profile: AgentProfile): AgentProfile {
    return {
      ...profile,
      governanceArtifacts: this.normalizeGovernanceArtifacts(profile.governanceArtifacts),
      trustState: profile.trustState ?? this.getTrustState(this.normalizeGovernanceArtifacts(profile.governanceArtifacts)),
      evidenceInvalidationReasons: [...(profile.evidenceInvalidationReasons ?? [])],
      parentProfileVersion: profile.parentProfileVersion ?? null,
      changeSummary: profile.changeSummary?.trim() || 'Legacy profile version'
    };
  }

  private getTrustState(artifacts: GovernanceArtifacts): ProfileTrustState {
    const hasEvidence = artifacts.evidenceRefIds.length > 0;
    const hasApproval = Boolean(artifacts.approvalReference);
    if (hasEvidence && hasApproval) return 'Ready for Review';
    if (hasEvidence) return 'Evidence Attached';
    return 'Unverified';
  }

  private getEvidenceInvalidationReasons(current: AgentProfile, next: AgentProfile): string[] {
    const currentHasEvidence = current.governanceArtifacts.evidenceRefIds.length > 0
      || Boolean(current.governanceArtifacts.approvalReference);
    if (!currentHasEvidence) {
      return [];
    }
    const reasons: string[] = [];

    if (JSON.stringify(current.modelBinding) !== JSON.stringify(next.modelBinding)) {
      reasons.push('Model binding changed');
    }
    if (JSON.stringify(current.promptReferences) !== JSON.stringify(next.promptReferences)) {
      reasons.push('Prompt references changed');
    }
    if (JSON.stringify(current.contextReferences) !== JSON.stringify(next.contextReferences)) {
      reasons.push('Context references changed');
    }
    if (JSON.stringify(current.toolGrants) !== JSON.stringify(next.toolGrants)) {
      reasons.push('Tool grants changed');
    }
    if (JSON.stringify(current.permissionProfile) !== JSON.stringify(next.permissionProfile)) {
      reasons.push('Permission profile changed');
    }

    return reasons;
  }

  private getPromotionReadiness(profile: AgentProfile): PromotionReadiness {
    const sandboxed = profile.lifecycleState !== 'Draft';
    const hasEvidence = profile.governanceArtifacts.evidenceRefIds.length > 0;
    const hasApproval = Boolean(profile.governanceArtifacts.approvalReference);
    const missingRequirements: string[] = [];

    if (!sandboxed) {
      missingRequirements.push('Profile must be in at least Sandboxed Testing lifecycle state');
    }
    if (!hasEvidence) {
      missingRequirements.push('At least one evidence reference is required');
    }
    if (!hasApproval) {
      missingRequirements.push('Approval reference is required');
    }

    return {
      ready: missingRequirements.length === 0,
      missingRequirements,
      sandboxed,
      hasEvidence,
      hasApproval
    };
  }
}
