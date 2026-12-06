# Otto Ownership Audit

Date: 2026-12-06

## Scope

Audited deployment and operations capabilities across Maestro, `otto-command-service`, and generated OttoUpdate command surfaces after Deployment Core + Recovery Core + Service Parity implementation.

Compliance labels:

- **COMPLIANT**: owner and implementation placement match Otto/Maestro model.
- **PARTIAL**: mostly aligned, but residual overlap, coupling, or extraction debt exists.
- **VIOLATION**: implementation is primarily in the wrong owning layer.

## Ownership Validation Matrix

| Capability | Correct owner | Actual owner | Compliance | Notes |
| --- | --- | --- | --- | --- |
| Deployment orchestration contracts | Otto | Otto (`otto.install.orchestrate`) | COMPLIANT | Maestro consumes via command surfaces |
| Installation lifecycle management | Otto | Otto + Maestro bootstrap scripts | PARTIAL | Core contract is Otto; Maestro bootstrap logic still contains reusable lifecycle concerns |
| Recovery orchestration | Otto | Otto (`otto.backup.*`, `otto.restore.*`, `otto.rollback.*`) | COMPLIANT | Recovery primitives now Otto-owned |
| Repair orchestration | Otto | Otto diagnostics + Maestro repair hook path | PARTIAL | Flow is Otto-owned; repair implementation still invokes Maestro-specific hook behavior |
| Update orchestration contracts | Otto | Otto (`maestro.update` route + OttoUpdate) | COMPLIANT | Policy depth still pending |
| Diagnostics framework | Otto | Otto (`otto.diagnostics.*`) | COMPLIANT | Reusable platform diagnostics available |
| Environment validation | Otto | Otto (`otto.env.validate.*`) | COMPLIANT | Baseline commands implemented |
| Package validation | Otto | Otto (`otto.package.verify.manifest`) | COMPLIANT | Signature/provenance depth remains future work |
| Artifact verification | Otto | Otto (`otto.artifact.verify.checksum`) | COMPLIANT | Signature-chain verification still pending |
| Package acquisition | Otto | Split (Otto payload + Maestro installer workflows) | PARTIAL | Acquisition strategy remains partly repo/workflow-driven |
| Rollback execution | Otto | Otto (`otto.rollback.*`) | COMPLIANT | Trigger expansion pending |
| Backup creation/listing | Otto | Otto (`otto.backup.*`) | COMPLIANT | Retention/export policy pending |
| Restore execution | Otto | Otto (`otto.restore.*`) | COMPLIANT | External backup targets pending |
| Service lifecycle management | Otto | Otto (`service.*` parity commands) | COMPLIANT | Linux/macOS/Windows command parity added |
| Telemetry transport | Otto | Otto (`otto.telemetry.snapshot`) + Maestro event sources | PARTIAL | Event standards and alerting policies still maturing |
| Logging export/settings | Otto | Otto (`otto.logs.*`) | COMPLIANT | Retention governance still maturing |
| Health-check aggregation | Otto | Otto diagnostics + Maestro-specific checks | PARTIAL | Generic health gate still incomplete |

## Findings Summary

- No major ownership violations were found in newly added Deployment/Recovery/Service Parity capabilities.
- Highest residual ownership debt is in installer/workflow logic that still resides in Maestro and should progressively move toward Otto reusable mechanisms.
