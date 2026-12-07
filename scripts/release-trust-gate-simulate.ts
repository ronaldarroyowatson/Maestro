import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadCommandSchemas } from "@otto/command-service";
import {
  collectAttestation,
  createSimulationScenarios,
  decideReleasePromotion,
  requestReleaseRollback,
  type ReleaseGovernanceInput,
  type ReleaseRing,
  RELEASE_RINGS
} from "../src/shared/release/releaseGovernance.js";

type ScenarioReport = {
  name: string;
  pass: boolean;
  decision: ReturnType<typeof decideReleasePromotion>;
  rollback: ReturnType<typeof requestReleaseRollback>;
  attestation: ReturnType<typeof collectAttestation>;
  expectedAllowed: boolean;
  expectedRollbackRequired: boolean;
};

const REQUIRED_BASELINE_COMMANDS = [
  "otto.release.trust.decide",
  "otto.distribution.trust.decide"
] as const;

function readArg(name: string): string | undefined {
  const prefix = `--${name}=`;
  const hit = process.argv.find((arg) => arg.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : undefined;
}

function parseBool(value: string | undefined, defaultValue: boolean): boolean {
  if (!value) return defaultValue;
  return value === "true";
}

function parseRing(value: string | undefined, fallback: ReleaseRing): ReleaseRing {
  if (!value) return fallback;
  if (RELEASE_RINGS.includes(value as ReleaseRing)) {
    return value as ReleaseRing;
  }
  throw new Error(`Invalid ring '${value}'. Expected one of: ${RELEASE_RINGS.join(", ")}`);
}

async function assertBaselineCommandsPresent() {
  const schemas = await loadCommandSchemas();
  const names = new Set(schemas.map((schema) => schema.name));
  const missing = REQUIRED_BASELINE_COMMANDS.filter((name) => !names.has(name));
  if (missing.length > 0) {
    throw new Error(
      `Missing required command-service trust schemas: ${missing.join(", ")}`
    );
  }
}

function runScenarios(): ScenarioReport[] {
  return createSimulationScenarios().map((scenario) => {
    const attestation = collectAttestation(scenario.input);
    const decision = decideReleasePromotion(scenario.input);
    const rollback = requestReleaseRollback(scenario.input, decision);
    const pass =
      decision.allowed === scenario.expectedAllowed &&
      rollback.rollbackRequired === scenario.expectedRollbackRequired;

    return {
      name: scenario.name,
      pass,
      decision,
      rollback,
      attestation,
      expectedAllowed: scenario.expectedAllowed,
      expectedRollbackRequired: scenario.expectedRollbackRequired
    };
  });
}

function runGateEvaluation(input: ReleaseGovernanceInput) {
  const attestation = collectAttestation(input);
  const decision = decideReleasePromotion(input);
  const rollback = requestReleaseRollback(input, decision);

  const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const outputPath = path.join(repoRoot, "release-promotion-gate-report.json");
  writeFileSync(
    outputPath,
    `${JSON.stringify(
      {
        version: "1.0.0",
        commandFamilies: {
          promote: ["otto.release.promote.decide.v1"],
          attest: ["otto.release.attest.collect.v1"],
          evidenceValidate: ["otto.release.evidence.validate.v1"],
          rollback: ["otto.release.rollback.request.v1"]
        },
        requiredBaselineCommands: [...REQUIRED_BASELINE_COMMANDS],
        input,
        attestation,
        decision,
        rollback
      },
      null,
      2
    )}\n`
  );

  if (!decision.allowed) {
    console.error(
      `Release promotion denied for ring '${input.targetRing}'. Reasons: ${decision.reasons.join(", ")}`
    );
    process.exit(1);
  }

  console.log(`Release promotion gate PASS for ring '${input.targetRing}'.`);
  console.log(`Report: ${outputPath}`);
}

async function main() {
  await assertBaselineCommandsPresent();
  const mode = readArg("mode") ?? "simulate";

  if (mode === "gate") {
    const targetRing = parseRing(readArg("ring"), "rc");
    const artifactChannel = parseRing(readArg("artifactChannel"), targetRing);
    const input: ReleaseGovernanceInput = {
      targetRing,
      artifactChannel,
      platform: (readArg("platform") as "windows" | "macos" | "linux") ?? "linux",
      artifactAttestation: parseBool(readArg("artifactAttestation"), false),
      promotionEvidence: parseBool(readArg("promotionEvidence"), false),
      approvalEvidence: parseBool(readArg("approvalEvidence"), false),
      distributionEvidence: parseBool(readArg("distributionEvidence"), false),
      rollbackEvidence: parseBool(readArg("rollbackEvidence"), false),
      releaseTrustDecision: parseBool(readArg("releaseTrustAllow"), false) ? "allow" : "deny",
      distributionTrustDecision: parseBool(readArg("distributionTrustAllow"), false)
        ? "allow"
        : "deny",
      attemptedPromotion: true
    };
    runGateEvaluation(input);
    return;
  }

  const reports = runScenarios();
  const failed = reports.filter((report) => !report.pass);

  const output = {
    version: "1.0.0",
    commandFamilies: {
      promote: ["otto.release.promote.decide.v1"],
      attest: ["otto.release.attest.collect.v1"],
      evidenceValidate: ["otto.release.evidence.validate.v1"],
      rollback: ["otto.release.rollback.request.v1"]
    },
    requiredBaselineCommands: [...REQUIRED_BASELINE_COMMANDS],
    reports
  };

  const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const outputPath = path.join(repoRoot, "release-governance-simulation-report.json");
  writeFileSync(outputPath, `${JSON.stringify(output, null, 2)}\n`);

  if (failed.length > 0) {
    console.error(
      `Release trust-gate simulation FAILED (${failed.length}/${reports.length} scenarios).`
    );
    for (const report of failed) {
      console.error(
        ` - ${report.name}: allowed=${report.decision.allowed} expected=${report.expectedAllowed}, rollback=${report.rollback.rollbackRequired} expected=${report.expectedRollbackRequired}`
      );
    }
    process.exit(1);
  }

  console.log(
    `Release trust-gate simulation PASS (${reports.length}/${reports.length} scenarios).`
  );
  console.log(`Report: ${outputPath}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
