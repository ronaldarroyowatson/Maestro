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
| Installation | Implemented (baseline) | `otto.install.orchestrate`, `otto.install.verify.manifest`, `otto.install.transaction.begin/commit/abort` | Needs multi-transaction concurrency controls and enterprise policy packs |
| Dependency management | Partially Implemented | `otto/maestro-payload.json`, orchestrated repo/package hydration | Needs cross-OS dependency reconciliation and policy enforcement |
| Package acquisition | Implemented (baseline) | `otto.package.acquire.repository`, transactional acquisition stage in `otto.update.transaction.apply` | Needs enterprise acquisition policy profiles |
| Package validation | Implemented (baseline) | `otto.package.verify.manifest`, `otto.package.verify.provenance` | Needs certificate-chain and attestation depth |
| Artifact verification | Implemented (baseline) | `otto.artifact.verify.checksum`, `otto.artifact.verify.signature` | Needs revocation/certificate-chain enforcement depth |
| Manifest processing | Implemented | payload + command manifests, `otto.contract.validate.manifest`, `otto.manifest.verify.provenance` | Needs richer schema-evolution governance policy |
| Configuration initialization | Partially Implemented | payload defaults and bootstrap initialization | Needs idempotent migration/versioned config upgrade contracts |
| Environment validation | Implemented | `otto.env.validate.host`, `otto.env.validate.runtime`, `otto.env.validate.paths` | Needs broader enterprise policy profiles |
| Service lifecycle management | Implemented | `service.install/start/stop/status/uninstall` parity handlers | Needs richer service-state semantics and enterprise constraints |
| Health checks | Partially Implemented | `otto.diagnostics.*`, install-status package, remediation verify steps | Needs explicit post-install health gate and SLO/error budget contracts |
| Diagnostics | Implemented | diagnostics command schemas + handlers + package execution | Needs standardized incident bundle/export profile |
| Repair operations | Implemented (baseline) | `otto.recovery.repair.execute`, `otto.recovery.policy.evaluate`, diagnostics repair integration | Needs broader failure playbook coverage and policy packs |
| Rollback operations | Implemented | `otto.rollback.validate.state`, `otto.rollback.execute.state` | Needs tighter update-channel transactional coupling |
| Backup and restore | Implemented | `otto.backup.create.snapshot`, `otto.backup.list.snapshots`, `otto.restore.execute.snapshot` | Needs retention governance and external backup target options |
| Update management | Implemented (baseline) | `maestro.update`, OttoUpdate integration, `otto.update.transaction.apply` | Needs staged rollout policy packs and enterprise release orchestration |
| Version management | Implemented (baseline) | payload versions + release workflows + `otto.compat.validate.handshake` | Needs compatibility matrix governance at enterprise scale |
| Distribution support | Partially Implemented | Linux/macOS/Windows installer workflows + `otto.distribution.trust.decide` | Needs release-pipeline enforcement and platform attestation depth |
| Offline installation | Missing/Partial | No validated signed offline bundle in command contracts | Needs signed offline bundle format and dependency closure validation |
| Logging | Implemented | `otto.logs.export`, notification persistence/log settings | Needs retention policy governance and immutable incident snapshots |
| Telemetry | Partially Implemented | telemetry snapshot + payload telemetry events | Needs deployment lifecycle telemetry standards + alert hooks |
| Recovery workflows | Implemented (baseline) | Recovery Core + autonomous remediation policy/evaluation flow + transaction abort rollback path | Needs larger failure taxonomy and enterprise escalation policy packs |

## Priority Gap Clusters

### Cluster 1: Release trust and package integrity hardening

- certificate-chain and revocation enforcement
- mandatory signing/notarization gate integration in release pipelines
- attestation bundle export standards

### Cluster 2: Transactional lifecycle hardening

- concurrency/locking policy for transactions
- enterprise durability and replay policy

### Cluster 3: Deployment governance hardening

- Channel governance, compatibility handshake, rollout policy

### Cluster 4: Enterprise recovery policy packs

- Expanded failure taxonomy
- Standardized escalation bundles
- Organization-level remediation policy profiles

## Recommended Otto Roadmap Inserts

1. **Otto Deployment Core v1**: env validation, checksum/artifact validation baseline, install orchestration contracts. **Status: Completed**
2. **Otto Recovery Core v1**: backup, restore, rollback command family. **Status: Completed**
3. **Otto Service Parity v1**: service lifecycle handlers for Linux/macOS/Windows parity. **Status: Completed**
4. **Otto Autonomous Remediation v1**: policy-driven repair and escalation workflows. **Status: Completed**
5. **Otto Trust and Transaction Hardening v1**: signing/provenance + transactional install/update policy. **Status: Completed**
6. **Otto Distribution Trust Gate Hardening v1**: release-pipeline enforcement, certificate-chain depth, attestation export. **Status: Recommended next**

## Integration Rule for Maestro

Maestro must not implement these gaps internally. For each missing/partial platform capability, Maestro should consume the Otto contract only after Otto implementation and validation are complete.
