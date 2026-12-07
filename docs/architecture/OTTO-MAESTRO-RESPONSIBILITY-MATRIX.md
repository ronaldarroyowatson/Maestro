# Otto/Maestro Responsibility Matrix

Date: 2026-12-06

## Ownership Matrix

| Capability | Owner | Rationale |
| --- | --- | --- |
| Installation orchestration | Otto | Platform lifecycle operation, reusable beyond Maestro |
| Dependency acquisition | Otto | Infrastructure responsibility across products |
| Package validation and integrity | Otto | Trust boundary must be centralized |
| Manifest schema enforcement | Otto | Shared lifecycle mechanism |
| Config initialization engine | Otto | Generic system capability |
| Environment validation | Otto | Host/runtime concern, not AI domain logic |
| Service lifecycle management | Otto | OS/platform integration concern |
| Update orchestration | Otto | Shared platform lifecycle concern |
| Rollback engine | Otto | Transaction safety belongs to platform layer |
| Backup/restore engine | Otto | Recovery primitive for all Otto products |
| Diagnostics framework | Otto | Shared observability capability |
| Telemetry transport and retention | Otto | Shared infra concern |
| Failure remediation workflows | Otto | Platform self-healing concern |
| Distribution pipeline trust controls | Shared Infrastructure | CI/release + Otto runtime policy alignment |
| Maestro payload declaration | Maestro | Product-specific artifact definition |
| Maestro lifecycle hooks content | Maestro | Product-specific pre/post tasks |
| Maestro command contracts | Maestro (defined), Otto (executed) | Maestro defines AI semantics; Otto provides command infrastructure |
| Maestro UI/module contracts | Maestro | Product integration metadata |
| Maestro post-install functional checks | Maestro | Product behavior verification |
| Agent/domain feature behavior | Maestro | AI capability semantics belong to Maestro |

## Shared Infrastructure Clarification

Shared Infrastructure indicates coordinated ownership:

- CI/release systems enforce signing and provenance.
- Otto runtime enforces verification and lifecycle policies.
- Maestro provides signed payload and metadata expected by Otto verification.

## Ownership Guardrails

1. If capability is reusable platform-management logic, it belongs to Otto.
2. Maestro may not bypass Otto with private lifecycle services.
3. If missing in Otto, add to Otto roadmap and implement there first.

## Current Milestone Status Notes

- Deployment Core V1: completed
- Recovery Core V1: completed
- Service Parity V1: completed (cross-platform `service.*` command routing in Otto command-service)
- Autonomous Remediation V1: completed (`otto.install.verify.*`, `otto.package.acquire.*`, `otto.contract.validate.*`, `otto.recovery.repair.*`, `otto.recovery.policy.*`)
