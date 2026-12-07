<!-- markdownlint-disable MD013 -->

# Release Ring Governance

Date: 2026-12-07

## Objective

Define authoritative release-ring governance for promotion decisions that are command-service-first, evidence-driven, and fail-closed.

## Rings

| Ring | Purpose | Allowed audience | Promotion policy |
| --- | --- | --- | --- |
| DEV | fast internal iteration | maintainers only | minimal ring policy + trust checks still required |
| PREVIEW | wider internal validation | internal testers + partner testers | attestation and approval evidence required |
| RC | release candidate hardening | controlled internal/partner cohorts | full trust + evidence + rollback evidence required |
| STABLE | public distribution | general users | strictest policy with all gates mandatory |

## Command-Service-First Governance Model

Promotion uses release-governance command families:

- `otto.release.attest.*` (attestation collection and normalization)
- `otto.release.evidence.validate.*` (ring policy evidence validation)
- `otto.release.promote.*` (authorization decision and promotion execution)
- `otto.release.rollback.*` (rollback trigger and recovery routing)

Trust decisions consumed from Otto command service:

- `otto.release.trust.decide`
- `otto.distribution.trust.decide`

## Ring Enforcement Rules

1. **Fail closed:** missing evidence, trust deny, invalid attestation, or ring/channel mismatch denies promotion.
2. **Channel alignment:** artifact channel must equal target ring channel.
3. **Evidence minimums by ring:**
   - DEV: artifact attestation + promotion evidence
   - PREVIEW: DEV + approval evidence + distribution evidence
   - RC/STABLE: PREVIEW + rollback evidence
4. **No manual bypass in workflow path:** denial exits non-zero and blocks promotion job.

## Approval and Separation of Duties

- Approval evidence must identify approver identity and scope.
- Promotion execution and policy authoring must remain separable responsibilities.
- Promotion evidence artifacts are immutable attachments to release runs.

## Workflow Integration

GitHub enforcement workflow:

- [release-promotion-governance.yml](../../.github/workflows/release-promotion-governance.yml)

Behavior:

- executes trust-gate authorization for target ring;
- validates failure-mode simulations;
- uploads promotion and simulation evidence artifacts.

## Governance Outcome

Release promotion is no longer based on manual judgment alone; it is bounded by trust decisions and required evidence per ring.
