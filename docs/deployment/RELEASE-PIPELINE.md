<!-- markdownlint-disable MD013 -->

# Release Pipeline

Date: 2026-12-06

## Pipeline Objective

Produce release artifacts that are built, signed, verified, promoted, released, and rollback-capable under Otto trust/transaction policy.

## Stage 1 — Build

1. Build desktop shell stage (`npm run tauri:desktop:stage`).
2. Build platform package (`npm run tauri:build -- --bundles nsis` for Windows RC path).
3. Generate parity/governance evidence:
   - `npm run typecheck`
   - `npm run validate:architecture`
   - `npm run validate:governance`

## Stage 2 — Sign

1. Sign build artifacts per platform policy:
   - Windows Authenticode + timestamp
   - macOS Developer ID + notarization + staple
   - Linux package/repository signing
2. Persist signer identity and signing metadata.

## Stage 3 — Verify

1. Validate trust gate decisions:
   - `otto.release.trust.decide`
   - `otto.distribution.trust.decide`
2. Validate attestation and evidence command families:
   - `otto.release.attest.collect.v1`
   - `otto.release.evidence.validate.v1`
   - `otto.release.promote.decide.v1`
   - `otto.release.rollback.request.v1`
3. Verify transaction-safety hooks for updater path:
   - begin/update apply/commit
   - abort + rollback path on failure
4. Validate shell policy controls (least-privilege command and URL policy).

## Stage 4 — Promote

1. Promote artifact only if all trust checks are allow.
2. Enforce channel governance:
   - stable: strict full policy
   - preview: strict signing + controlled audience
   - dev: explicit non-production warnings
3. Record immutable promotion evidence package.

## Stage 5 — Release

1. Publish artifact + manifest + checksums + trust evidence.
2. Publish channel metadata and rollback instructions.
3. Capture post-release telemetry health checks.

## Stage 6 — Rollback

1. Trigger rollback on trust regression, update transaction failure, or incident signal.
2. Execute Otto rollback/recovery contracts.
3. Publish rollback incident record and remediation status.

## Minimum Release Gate Checklist

- [ ] Trust decisions enforce allow before promotion.
- [ ] Signed artifacts verified.
- [ ] Transactional updater checks green.
- [ ] Rollback simulation passed.
- [ ] Architecture/governance validations green.
- [ ] Cross-platform readiness report attached.

## Governance Enforcement Workflow

Pipeline trust-gate enforcement is implemented in:

- [release-promotion-governance.yml](../../.github/workflows/release-promotion-governance.yml)
