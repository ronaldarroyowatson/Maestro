export const RELEASE_RINGS = ["dev", "preview", "rc", "stable"] as const;

export type ReleaseRing = (typeof RELEASE_RINGS)[number];
export type TrustDecision = "allow" | "deny";

export type ReleaseGovernanceInput = {
  targetRing: ReleaseRing;
  artifactChannel: ReleaseRing;
  platform: "windows" | "macos" | "linux";
  artifactAttestation: boolean;
  promotionEvidence: boolean;
  approvalEvidence: boolean;
  distributionEvidence: boolean;
  rollbackEvidence: boolean;
  releaseTrustDecision: TrustDecision;
  distributionTrustDecision: TrustDecision;
  attemptedPromotion?: boolean;
};

export type ReleaseEvidenceValidationResult = {
  command: "otto.release.evidence.validate.v1";
  ring: ReleaseRing;
  valid: boolean;
  missing: string[];
  checks: Array<{ name: string; ok: boolean }>;
};

export type ReleasePromotionDecisionResult = {
  command: "otto.release.promote.decide.v1";
  allowed: boolean;
  ring: ReleaseRing;
  reasons: string[];
  evidence: ReleaseEvidenceValidationResult;
};

export type ReleaseRollbackResult = {
  command: "otto.release.rollback.request.v1";
  rollbackRequired: boolean;
  reason: string;
};

type Requirement = keyof Pick<
  ReleaseGovernanceInput,
  | "artifactAttestation"
  | "promotionEvidence"
  | "approvalEvidence"
  | "distributionEvidence"
  | "rollbackEvidence"
>;

const ringRequirements: Record<ReleaseRing, Requirement[]> = {
  dev: ["artifactAttestation", "promotionEvidence"],
  preview: ["artifactAttestation", "promotionEvidence", "approvalEvidence", "distributionEvidence"],
  rc: ["artifactAttestation", "promotionEvidence", "approvalEvidence", "distributionEvidence", "rollbackEvidence"],
  stable: ["artifactAttestation", "promotionEvidence", "approvalEvidence", "distributionEvidence", "rollbackEvidence"]
};

export function collectAttestation(input: ReleaseGovernanceInput) {
  return {
    command: "otto.release.attest.collect.v1" as const,
    ring: input.targetRing,
    channelAligned: input.targetRing === input.artifactChannel,
    checks: [
      { name: "artifactAttestation", ok: input.artifactAttestation },
      { name: "promotionEvidence", ok: input.promotionEvidence },
      { name: "approvalEvidence", ok: input.approvalEvidence },
      { name: "distributionEvidence", ok: input.distributionEvidence },
      { name: "rollbackEvidence", ok: input.rollbackEvidence }
    ]
  };
}

export function validateReleaseEvidence(input: ReleaseGovernanceInput): ReleaseEvidenceValidationResult {
  const requirements = ringRequirements[input.targetRing];
  const missing: string[] = [];
  const checks = requirements.map((name) => {
    const ok = Boolean(input[name]);
    if (!ok) missing.push(name);
    return { name, ok };
  });

  return {
    command: "otto.release.evidence.validate.v1",
    ring: input.targetRing,
    valid: missing.length === 0,
    missing,
    checks
  };
}

export function decideReleasePromotion(input: ReleaseGovernanceInput): ReleasePromotionDecisionResult {
  const reasons: string[] = [];
  const evidence = validateReleaseEvidence(input);

  if (input.targetRing !== input.artifactChannel) {
    reasons.push("channel_violation");
  }
  if (!evidence.valid) {
    reasons.push("missing_evidence");
  }
  if (!input.artifactAttestation) {
    reasons.push("invalid_attestation");
  }
  if (input.releaseTrustDecision !== "allow") {
    reasons.push("release_trust_denied");
  }
  if (input.distributionTrustDecision !== "allow") {
    reasons.push("distribution_trust_denied");
  }

  return {
    command: "otto.release.promote.decide.v1",
    allowed: reasons.length === 0,
    ring: input.targetRing,
    reasons,
    evidence
  };
}

export function requestReleaseRollback(
  input: ReleaseGovernanceInput,
  decision: ReleasePromotionDecisionResult
): ReleaseRollbackResult {
  const attempted = Boolean(input.attemptedPromotion);
  if (!attempted || decision.allowed) {
    return {
      command: "otto.release.rollback.request.v1",
      rollbackRequired: false,
      reason: "not_required"
    };
  }

  return {
    command: "otto.release.rollback.request.v1",
    rollbackRequired: true,
    reason: decision.reasons[0] ?? "unknown"
  };
}

export type SimulationScenario = {
  name: string;
  input: ReleaseGovernanceInput;
  expectedAllowed: boolean;
  expectedRollbackRequired: boolean;
};

export function createSimulationScenarios(): SimulationScenario[] {
  return [
    {
      name: "promotion",
      input: {
        targetRing: "rc",
        artifactChannel: "rc",
        platform: "windows",
        artifactAttestation: true,
        promotionEvidence: true,
        approvalEvidence: true,
        distributionEvidence: true,
        rollbackEvidence: true,
        releaseTrustDecision: "allow",
        distributionTrustDecision: "allow",
        attemptedPromotion: true
      },
      expectedAllowed: true,
      expectedRollbackRequired: false
    },
    {
      name: "rejection",
      input: {
        targetRing: "stable",
        artifactChannel: "stable",
        platform: "macos",
        artifactAttestation: true,
        promotionEvidence: true,
        approvalEvidence: true,
        distributionEvidence: true,
        rollbackEvidence: true,
        releaseTrustDecision: "deny",
        distributionTrustDecision: "allow",
        attemptedPromotion: true
      },
      expectedAllowed: false,
      expectedRollbackRequired: true
    },
    {
      name: "rollback",
      input: {
        targetRing: "rc",
        artifactChannel: "rc",
        platform: "linux",
        artifactAttestation: true,
        promotionEvidence: true,
        approvalEvidence: true,
        distributionEvidence: true,
        rollbackEvidence: true,
        releaseTrustDecision: "allow",
        distributionTrustDecision: "deny",
        attemptedPromotion: true
      },
      expectedAllowed: false,
      expectedRollbackRequired: true
    },
    {
      name: "invalid_attestation",
      input: {
        targetRing: "rc",
        artifactChannel: "rc",
        platform: "windows",
        artifactAttestation: false,
        promotionEvidence: true,
        approvalEvidence: true,
        distributionEvidence: true,
        rollbackEvidence: true,
        releaseTrustDecision: "allow",
        distributionTrustDecision: "allow",
        attemptedPromotion: true
      },
      expectedAllowed: false,
      expectedRollbackRequired: true
    },
    {
      name: "missing_evidence",
      input: {
        targetRing: "stable",
        artifactChannel: "stable",
        platform: "linux",
        artifactAttestation: true,
        promotionEvidence: true,
        approvalEvidence: false,
        distributionEvidence: true,
        rollbackEvidence: true,
        releaseTrustDecision: "allow",
        distributionTrustDecision: "allow",
        attemptedPromotion: true
      },
      expectedAllowed: false,
      expectedRollbackRequired: true
    },
    {
      name: "channel_violation",
      input: {
        targetRing: "stable",
        artifactChannel: "dev",
        platform: "macos",
        artifactAttestation: true,
        promotionEvidence: true,
        approvalEvidence: true,
        distributionEvidence: true,
        rollbackEvidence: true,
        releaseTrustDecision: "allow",
        distributionTrustDecision: "allow",
        attemptedPromotion: true
      },
      expectedAllowed: false,
      expectedRollbackRequired: true
    }
  ];
}
