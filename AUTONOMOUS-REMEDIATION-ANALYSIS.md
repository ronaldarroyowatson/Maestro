# Autonomous Remediation Analysis

Date: 2026-12-06

## Scope

Analyzed High Priority extraction candidates from [OTTO-EXTRACTION-CANDIDATES.md](D:/OneDrive/Documents/GitHub/Maestro/OTTO-EXTRACTION-CANDIDATES.md):

1. install verification routines
2. package acquisition routines
3. environment validation expansion
4. install-state healing heuristics

## Candidate Review

| Candidate | Current implementation | Extraction complexity | Ownership impact | Migration strategy |
| --- | --- | --- | --- | --- |
| Install verification routines | Primarily in `installer/windows/minimal-installer.ps1` | Medium | High positive (moves reusable validation to Otto) | Add `otto.install.verify.manifest` and invoke from installer |
| Package acquisition routines | Primarily in `minimal-installer.ps1` git clone/update flow | Medium-High | High positive | Add `otto.package.acquire.repository` and route acquisition through Otto remediation flow |
| Environment validation expansion | Baseline in `otto.env.validate.*`, script-level checks still present | Medium | Medium-High positive | Keep script checks as fallback, expand Otto verification orchestration in remediation flow |
| Install-state healing heuristics | Script-local retry/repair/reset logic | Medium | High positive | Add `otto.recovery.repair.execute` + `otto.recovery.policy.evaluate` with retry/rollback/escalation decisions |

## Ownership Impact Summary

- Extracting these candidates into Otto materially reduces platform-management logic in Maestro scripts.
- Maestro remains responsible for product hooks and payload declarations.
- Otto becomes primary owner for reusable install/recovery intelligence.

## Recommended Migration Sequence

1. Introduce Otto autonomous remediation contracts and handlers.
2. Integrate Maestro installer to prefer Otto remediation flow (fallback to legacy local logic only when unavailable).
3. Re-run ownership and boundary audits and reclassify capability placement.
