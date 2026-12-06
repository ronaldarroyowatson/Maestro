import type {
  AgentProfile,
  CreateAgentProfileInput,
  UpdateAgentProfileDraftInput
} from '../../models/types.js';

export class AgentProfileValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AgentProfileValidationError';
  }
}

export class AgentProfileValidator {
  validateCreate(input: CreateAgentProfileInput): void {
    this.requireText(input.profileName, 'profileName', 3, 80);
    this.requireText(input.ownerId, 'ownerId', 1, 120);
    this.requireText(input.intendedUse, 'intendedUse', 3, 500);

    if (!input.modelBinding ||
      !input.modelBinding.providerId?.trim() ||
      !input.modelBinding.modelId?.trim() ||
      !input.modelBinding.modelVersion?.trim()) {
      throw new AgentProfileValidationError(
        'modelBinding.providerId, modelBinding.modelId, and modelBinding.modelVersion are required.'
      );
    }

    this.validateReferences(input.promptReferences ?? [], 'promptReferences', 'promptId', 'promptVersion');
    this.validateReferences(input.contextReferences ?? [], 'contextReferences', 'contextId', 'contextVersion');

    this.validateSecretLikeText(input.profileName, 'profileName');
    this.validateSecretLikeText(input.description ?? '', 'description');
    this.validateSecretLikeText(input.intendedUse, 'intendedUse');
    this.validateSecretLikeText(input.prohibitedUse ?? '', 'prohibitedUse');

    for (const limitation of input.knownLimitations ?? []) {
      this.validateSecretLikeText(limitation, 'knownLimitations');
    }

    for (const tool of input.toolGrants ?? []) {
      if (!tool.toolId?.trim() || !tool.commandId?.trim() || !tool.commandVersion?.trim()) {
        throw new AgentProfileValidationError(
          'Each tool grant requires toolId, commandId, and commandVersion.'
        );
      }
    }

    if (input.permissionProfile) {
      this.validatePermissionProfile(input.permissionProfile);
    }
    if (input.governanceArtifacts !== undefined) {
      this.validateGovernanceArtifacts(input.governanceArtifacts);
    }
    if (input.changeSummary !== undefined) {
      this.requireText(input.changeSummary, 'changeSummary', 3, 240);
    }
  }

  validateUpdate(input: UpdateAgentProfileDraftInput): void {
    this.requireText(input.profileId, 'profileId', 1, 120);
    if (input.profileName !== undefined) this.requireText(input.profileName, 'profileName', 3, 80);
    if (input.ownerId !== undefined) this.requireText(input.ownerId, 'ownerId', 1, 120);
    if (input.intendedUse !== undefined) this.requireText(input.intendedUse, 'intendedUse', 3, 500);
    if (input.modelBinding !== undefined &&
      (!input.modelBinding.providerId?.trim() ||
       !input.modelBinding.modelId?.trim() ||
       !input.modelBinding.modelVersion?.trim())) {
      throw new AgentProfileValidationError(
        'modelBinding.providerId, modelBinding.modelId, and modelBinding.modelVersion are required.'
      );
    }

    for (const [label, value] of [
      ['description', input.description],
      ['intendedUse', input.intendedUse],
      ['prohibitedUse', input.prohibitedUse]
    ] as const) {
      if (value !== undefined) this.validateSecretLikeText(value, label);
    }

    for (const limitation of input.knownLimitations ?? []) {
      this.validateSecretLikeText(limitation, 'knownLimitations');
    }

    for (const tool of input.toolGrants ?? []) {
      if (!tool.toolId?.trim() || !tool.commandId?.trim() || !tool.commandVersion?.trim()) {
        throw new AgentProfileValidationError(
          'Each tool grant requires toolId, commandId, and commandVersion.'
        );
      }
    }

    if (input.promptReferences !== undefined) {
      this.validateReferences(input.promptReferences, 'promptReferences', 'promptId', 'promptVersion');
    }
    if (input.contextReferences !== undefined) {
      this.validateReferences(input.contextReferences, 'contextReferences', 'contextId', 'contextVersion');
    }
    if (input.permissionProfile !== undefined) {
      this.validatePermissionProfile(input.permissionProfile);
    }
    if (input.governanceArtifacts !== undefined) {
      this.validateGovernanceArtifacts(input.governanceArtifacts);
    }
    if (input.changeSummary !== undefined) {
      this.requireText(input.changeSummary, 'changeSummary', 3, 240);
    }
  }

  validateProfile(profile: AgentProfile): void {
    this.requireText(profile.profileId, 'profileId', 1, 120);
    this.requireText(profile.profileName, 'profileName', 3, 80);
    this.requireText(profile.ownerId, 'ownerId', 1, 120);
    this.requireText(profile.intendedUse, 'intendedUse', 3, 500);
    if (!/^\d+\.\d+\.\d+$/.test(profile.profileVersion)) {
      throw new AgentProfileValidationError('profileVersion must use semantic version format x.y.z.');
    }
    this.requireText(profile.changeSummary, 'changeSummary', 3, 240);
    this.validateGovernanceArtifacts(profile.governanceArtifacts);
    if (!['Unverified', 'Evidence Attached', 'Ready for Review', 'Needs Re-evaluation'].includes(profile.trustState)) {
      throw new AgentProfileValidationError('trustState is invalid.');
    }
    if (!Array.isArray(profile.evidenceInvalidationReasons)) {
      throw new AgentProfileValidationError('evidenceInvalidationReasons must be an array.');
    }
    for (const reason of profile.evidenceInvalidationReasons) {
      this.requireText(reason, 'evidenceInvalidationReason', 3, 240);
    }
  }

  private requireText(value: string, label: string, minimum: number, maximum: number): void {
    if (typeof value !== 'string') {
      throw new AgentProfileValidationError(`${label} is required.`);
    }
    const length = value.trim().length;
    if (length < minimum || length > maximum) {
      throw new AgentProfileValidationError(
        `${label} must contain between ${minimum} and ${maximum} characters.`
      );
    }
  }

  private validateSecretLikeText(value: string, label: string): void {
    if (/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|password\s*=|secret\s*=|api[_-]?key\s*=/i.test(value)) {
      throw new AgentProfileValidationError(
        `${label} must not contain secrets or credential material.`
      );
    }
  }

  private validateReferences(
    references: Array<Record<string, string>>,
    label: string,
    idField: string,
    versionField: string
  ): void {
    for (const reference of references) {
      if (!reference[idField]?.trim() || !reference[versionField]?.trim()) {
        throw new AgentProfileValidationError(
          `Each ${label} entry requires ${idField} and ${versionField}.`
        );
      }
    }
  }

  private validatePermissionProfile(permissionProfile: AgentProfile['permissionProfile']): void {
    if (!permissionProfile || typeof permissionProfile !== 'object') {
      throw new AgentProfileValidationError('permissionProfile is invalid.');
    }
    if (!['public', 'internal', 'confidential', 'restricted'].includes(permissionProfile.dataClassification)) {
      throw new AgentProfileValidationError('permissionProfile.dataClassification is invalid.');
    }
  }

  private validateGovernanceArtifacts(governanceArtifacts: AgentProfile['governanceArtifacts']): void {
    if (!governanceArtifacts || typeof governanceArtifacts !== 'object') {
      throw new AgentProfileValidationError('governanceArtifacts is invalid.');
    }
    if (!Array.isArray(governanceArtifacts.evidenceRefIds)) {
      throw new AgentProfileValidationError('governanceArtifacts.evidenceRefIds must be an array.');
    }
    for (const evidenceRefId of governanceArtifacts.evidenceRefIds) {
      if (typeof evidenceRefId !== 'string' || !evidenceRefId.trim()) {
        throw new AgentProfileValidationError('governanceArtifacts.evidenceRefIds contains an invalid entry.');
      }
    }
    if (governanceArtifacts.approvalReference !== undefined &&
      (typeof governanceArtifacts.approvalReference !== 'string' ||
      !governanceArtifacts.approvalReference.trim())) {
      throw new AgentProfileValidationError('governanceArtifacts.approvalReference is invalid.');
    }
    if (governanceArtifacts.lastEvaluatedAt !== undefined &&
      (typeof governanceArtifacts.lastEvaluatedAt !== 'string' ||
      !governanceArtifacts.lastEvaluatedAt.trim() ||
      Number.isNaN(Date.parse(governanceArtifacts.lastEvaluatedAt)))) {
      throw new AgentProfileValidationError('governanceArtifacts.lastEvaluatedAt must be an ISO timestamp.');
    }
  }
}
