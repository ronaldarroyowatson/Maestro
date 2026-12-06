# Release Candidate Readiness

Date: 2026-12-06

## Current Baseline

- Runtime readiness: **88 / 100**
- Packaging readiness: **84 / 100**
- Program completion estimate: **80%** ([DEPLOYMENT-PROGRAM-STATUS.md](D:/OneDrive/Documents/GitHub/Maestro/DEPLOYMENT-PROGRAM-STATUS.md))
- Production readiness aggregate: **74%** ([PRODUCTION-READINESS-SCORECARD.md](D:/OneDrive/Documents/GitHub/Maestro/PRODUCTION-READINESS-SCORECARD.md))

## Remaining Blockers

1. **Distribution trust-gate enforcement depth**
   - release-trust and distribution-trust decisions must be mandatory release gates across channels.
2. **Cross-platform attestation depth**
   - Windows signing policy enforcement, macOS notarization+stapling enforcement, Linux repository metadata signing enforcement.
3. **Updater production hardening**
   - transactional update orchestration and rollback evidence must be release-grade for desktop update paths.
4. **Desktop shell policy hardening**
   - shell command and URL policy controls must be least-privilege and auditable by default.

## Remaining Risks

| Risk | Severity | Impact |
| --- | --- | --- |
| Incomplete trust-gate enforcement in release workflow | High | Untrusted artifact promotion |
| Incomplete certificate/notarization policy automation | High | Cross-platform distribution rejection or trust failure |
| Updater rollback path gaps under failure | Medium-High | Partial update state and support burden |
| Over-permissive desktop shell command execution | Medium | Local attack surface expansion |

## Release Prerequisites

1. Enforced trust decisions for release and distribution channels.
2. Transactional updater + rollback policy integration with Otto command contracts.
3. Desktop shell least-privilege policy enforcement active by default.
4. Signed package verification checks in pipeline before promote.
5. Cross-platform evidence package generated per candidate build.

## Recommended Release Path

1. **RC1 Internal Candidate**  
   Build and distribute to internal/beta ring only after trust gate + updater + shell policy hardening checks pass.
2. **RC1 External Candidate**  
   Allow external RC only after platform attestation gates are fully automated.
3. **Public distribution preparation**  
   Promote only when cross-platform signing/notarization/repository trust checks are green and rollback drills pass.

## Readiness Projection After Successful Internal RC1 Validation

If RC1 internal validation completes with no unresolved Sev-1/Sev-2 defects:

- **Runtime readiness projection:** 88 → **93**
- **Packaging readiness projection:** 84 → **90**
- **Aggregate production readiness projection:** 74% → **82%**

## Expected Remaining Public-Release Blockers After RC1

1. Full automated signing/notarization/repository-trust enforcement across all public channels.
2. Cross-platform attestation and promotion evidence automation in the release pipeline.
3. Final policy-as-code gate hardening for public stable-channel promotion.

