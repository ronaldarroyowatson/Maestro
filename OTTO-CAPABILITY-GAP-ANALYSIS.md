# Otto Capability Gap Analysis

Date: 2026-12-06  
Authority principle: Otto owns platform-management capabilities; Maestro consumes them.

## Classification Scale

- **Implemented**: capability exists with command contract and usable behavior.
- **Partially Implemented**: capability exists but lacks required scope, platform parity, or hardened behavior.
- **Missing**: no sufficient Otto capability contract/implementation found.

## Capability Matrix

| Capability | Status | Evidence | Gap |
| --- | --- | --- | --- |
| Installation | Partially Implemented | `maestro.install`, platform bootstrap scripts, payload manifests, `otto.install.orchestrate` | Needs full transactional install execution with policy-driven remediation depth |
| Dependency management | Partially Implemented | `otto/maestro-payload.json` packages + artifact declarations | Needs runtime dependency validation and reconciliation contracts across OSes |
| Package acquisition | Partially Implemented | Installer workflows clone/build Otto modules and publish artifacts | Needs artifact provenance policy and signed package verification flow |
| Package validation | Partially Implemented | Minimal installer required-file checks, payload schema-driven structure, `otto.package.verify.manifest` | Needs cryptographic signature/provenance enforcement and policy gates |
| Artifact verification | Partially Implemented | `otto.artifact.verify.checksum` | Needs signature-chain and provenance verification beyond checksum matching |
| Manifest processing | Implemented | `otto/payload.json`, `otto/maestro-payload.json`, command manifests | Needs compatibility/version policy enforcement between Otto core and payloads |
| Configuration initialization | Partially Implemented | Payload defaults copy config assets into Otto config path | Needs idempotent migration/versioned config upgrade contracts |
| Environment validation | Implemented | `otto.env.validate.host`, `otto.env.validate.runtime`, `otto.env.validate.paths` | Needs broader enterprise policy profiles but baseline command family exists |
| Service lifecycle management | Implemented | `service.install`, `service.start`, `service.stop`, `service.status`, `service.uninstall` with cross-platform routing | Needs enterprise policy constraints and richer status semantics |
| Health checks | Partially Implemented | `otto.diagnostics.*`, install-status diagnostics package | Needs comprehensive post-install health gate and SLO/error budget contracts |
| Diagnostics | Implemented | diagnostics command schemas + handlers + package execution | Needs centralized incident bundle/export standards for support |
| Repair operations | Partially Implemented | `maestro.repair`, diagnostics install-status repair trigger, integrated backup/rollback in diagnostics repair flow | Needs policy-driven remediation thresholds and broader failure playbooks |
| Rollback operations | Implemented | `otto.rollback.validate.state`, `otto.rollback.execute.state` | Needs update-channel transactional policy integration and broader trigger coverage |
| Backup and restore | Implemented | `otto.backup.create.snapshot`, `otto.backup.list.snapshots`, `otto.restore.execute.snapshot` | Needs retention policy governance and externalized backup target support |
| Update management | Partially Implemented | `maestro.update`, OttoUpdate integration and manifests | Needs staged rollout policies, rollback, and channel governance |
| Version management | Partially Implemented | payload versions + release workflows | Needs compatibility matrix and enforced version handshake contracts |
| Distribution support | Partially Implemented | Linux/macOS/Windows installer workflows and durable URLs | Needs trust/signing requirements enforced as release gates |
| Offline installation | Missing/Partial | No validated offline package bundle + verification workflow in reviewed contracts | Needs signed offline bundle format + dependency closure validation |
| Logging | Implemented | `otto.logs.export`, notification persistence | Needs retention policy governance + immutable incident snapshots |
| Telemetry | Partially Implemented | payload telemetry events and telemetry snapshot command | Needs deployment lifecycle telemetry standards and alert hooks |
| Recovery workflows | Partially Implemented | Recovery Core command family + install/diagnostics integration | Needs full policy engine, escalation automation, and wider lifecycle coverage |

## Priority Gap Clusters

### Cluster 1: Release trust and package integrity

- Signature/provenance verification contract
- Mandatory signing/notarization gate policy
- Provenance + checksum enforcement

### Cluster 2: Transactional lifecycle safety

- Update/install transactional boundaries

### Cluster 3: Cross-platform operations parity

- OS-specific environment and prerequisite validation

### Cluster 4: Autonomous remediation and recovery

- Standard failure taxonomy
- Remediation playbooks encoded as Otto commands
- Recovery decisioning and escalation model

## Recommended Otto Roadmap Inserts

1. **Otto Deployment Core v1**: env validation, checksum/artifact validation baseline, install orchestration contracts. **Status: Completed**
2. **Otto Recovery Core v1**: backup, restore, rollback command family. **Status: Completed**
3. **Otto Service Parity v1**: service lifecycle handlers for Linux/macOS/Windows parity. **Status: Completed**
4. **Otto Autonomous Remediation v1**: policy-driven repair and escalation workflows. **Status: Pending**

## Integration Rule for Maestro

Maestro must not implement these gaps internally. For each missing/partial platform capability, Maestro should consume the Otto contract only after Otto implementation and validation are complete.
