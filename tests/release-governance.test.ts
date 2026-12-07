import { describe, expect, it } from "vitest";
import {
  createSimulationScenarios,
  decideReleasePromotion,
  requestReleaseRollback
} from "../src/shared/release/releaseGovernance.js";

describe("release governance trust-gate simulation", () => {
  it("enforces expected outcomes for all required scenarios", () => {
    const scenarios = createSimulationScenarios();
    expect(scenarios).toHaveLength(6);

    for (const scenario of scenarios) {
      const decision = decideReleasePromotion(scenario.input);
      const rollback = requestReleaseRollback(scenario.input, decision);
      expect(decision.allowed, scenario.name).toBe(scenario.expectedAllowed);
      expect(rollback.rollbackRequired, scenario.name).toBe(
        scenario.expectedRollbackRequired
      );
    }
  });

  it("fails closed when evidence is missing for stable promotion", () => {
    const decision = decideReleasePromotion({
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
    });

    expect(decision.allowed).toBe(false);
    expect(decision.reasons).toContain("missing_evidence");
  });
});
