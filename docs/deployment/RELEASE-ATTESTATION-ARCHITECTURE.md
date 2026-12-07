<!-- markdownlint-disable MD013 -->

# Release Attestation Architecture

Date: 2026-12-07

## Objective

Define release attestation architecture for promotion evidence and rollback accountability across DEV/PREVIEW/RC/STABLE rings.

## Evidence Categories

1. **Artifact attestation**
   - package identity, digest, signer metadata, platform, channel
2. **Promotion evidence**
   - release run identity, target ring, policy version, command outcomes
3. **Approval evidence**
   - approver identity, scope, timestamp, decision
4. **Distribution evidence**
   - release/distribution trust decisions and policy check results
5. **Rollback evidence**
   - rollback plan or rollback execution record tied to promotion transaction

## Attestation Command Flow

1. `otto.release.attest.collect.v1`
   - normalize attestation/evidence inputs for candidate promotion
2. `otto.release.evidence.validate.v1`
   - enforce ring-specific evidence requirements
3. `otto.release.promote.decide.v1`
   - combine evidence validity + trust decisions into allow/deny
4. `otto.release.rollback.request.v1`
   - request rollback route when attempted promotion is denied or fails

Baseline trust dependencies:

- `otto.release.trust.decide`
- `otto.distribution.trust.decide`

## Fail-Closed Rules

- missing required evidence => deny
- invalid attestation => deny
- trust decision deny => deny
- ring/channel mismatch => deny
- denied attempted promotion => rollback requested

## Pipeline Evidence Artifacts

Generated artifacts:

- `release-promotion-gate-report.json`
- `release-governance-simulation-report.json`

These are uploaded by:

- [release-promotion-governance.yml](../../.github/workflows/release-promotion-governance.yml)

## Validation Scenarios

The architecture includes deterministic simulation for:

- promotion (allow path)
- rejection
- rollback
- invalid attestation
- missing evidence
- channel violation

This simulation is executable through:

- [release-trust-gate-simulate.ts](../../scripts/release-trust-gate-simulate.ts)
