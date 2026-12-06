# Otto Extraction Candidates

Date: 2026-12-06

## Purpose

Identify recent Maestro implementation areas that should be generalized into Otto reusable capabilities.

## Candidate Matrix

| Candidate | Current location | Target Otto capability | Priority | Rationale |
| --- | --- | --- | --- | --- |
| Manifest-driven install verification routines | `installer/windows/minimal-installer.ps1` | `otto.install.verify.*` / `otto.package.acquire.*` | High | Generic validation/acquisition patterns are reusable across Otto products |
| Installer preflight environment checks in scripts | bootstrap/minimal installer scripts | `otto.env.validate.*` expansion | High | Avoid divergent prerequisite logic |
| Install state healing heuristics | minimal installer repair path | `otto.recovery.repair.*` policy flows | High | Recovery should be centrally governed and reusable |
| Contract-file presence validation | Maestro installer + diagnostics checks | `otto.contract.validate.*` (future) | Medium | Reusable integrity gate for any Otto product module |
| Diagnostics package catalog defaults | command-service diagnostics handler | Otto diagnostics catalog provider | Medium | Centralize package definitions and reduce static coupling |
| Retention and snapshot policy behavior | Recovery Core state files | `otto.backup.policy.*` | Medium | Needed for enterprise-safe retention governance |
| Telemetry event shaping for deployment lifecycle | mixed payload + handlers | `otto.telemetry.lifecycle.*` | Medium | Reusable deployment observability model |

## Not Extraction Candidates (Remain Maestro)

- Maestro UI/module registration metadata
- Maestro payload content and product-specific lifecycle hooks
- Agent/domain governance semantics and AI capability behavior

## Recommended Extraction Order

1. Install verification/acquisition helper extraction
2. Recovery policy abstraction (retry/escalation/thresholds)
3. Contract integrity validator abstraction
4. Telemetry and diagnostics policy normalization
