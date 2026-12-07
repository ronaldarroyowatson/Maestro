# CAPABILITY_CATALOG

Canonical capability catalog using Foundation ownership principles.

## 1) Capability Catalog

| Capability | Owner classification | Responsibility | Current state | Dependencies | Primary consumers |
|---|---|---|---|---|---|
| Install/update/bootstrap lifecycle | Otto Infrastructure Capability | Install, update, repair, module lifecycle | External dependency | Otto platform services | Maestro module packaging/runtime |
| Command contract registry/dispatch | Otto Infrastructure Capability | Register, validate, dispatch commands; generate surfaces | External dependency + local integration utilities | Otto command service | UI, agents, workflows |
| Registry storage/versioning | Otto Infrastructure Capability | Durable authoritative storage and registration mechanics | External dependency; local resource registry baseline exists | Otto registry/state services | Discovery, profile, workflow, audit |
| Discovery scanning scheduler/plumbing | Otto Infrastructure Capability | Trigger scans, collect raw resources | Partial in Maestro local scanners; full Otto ownership target | Otto discovery infra + local scanners | Registry, workbench |
| Sandbox and permission enforcement framework | Otto Infrastructure Capability | Isolation, scope enforcement, permission evaluation | Partial local implementations in Maestro security modules | Otto sandbox/security engines | Workbench runs, workflow runs |
| Logging/telemetry/event transport | Otto Infrastructure Capability | Structured event transport and retention | Partial bridge in repo | Otto event/log services | Runtime monitor, audit, ops |
| Secret storage/injection | Otto Infrastructure Capability | Secure secret handling and runtime injection | Mostly external dependency | Otto secure storage | Providers, tools, runtime execution |
| Provider adapter registry | Maestro AI Capability | Model/provider integration semantics and health preference | Implemented baseline | command service, discovery, security policy | Workbench, profile runs |
| Model capability classification | Maestro AI Capability | Classify model/provider capabilities for selection | Implemented baseline | provider registry + discovery | Workbench, workflow routing |
| Local AI discovery normalization | Maestro AI Capability | AI resource recognition and graph normalization | Implemented baseline | filesystem/process/network probes | Registry, workbench |
| Agent Profile system | Maestro AI Capability | Canonical profile definition, versioning, trust/evidence links | Missing canonical implementation | registry, command contracts, security | Workbench, workflow composition |
| Agent run orchestration semantics | Maestro AI Capability | AI-run semantics on top of runtime | Partial | workflow runtime, provider registry, security | Workbench, workflows |
| Trust lifecycle semantics | Maestro AI Capability | Discovered→Registered→Sandboxed→Evaluated→Approved→Production transitions | Missing canonical implementation | evidence model, approval system | Governance, promotion |
| Evaluation and benchmark semantics | Maestro AI Capability | Quality, cost, latency, variance evidence | Partial test infrastructure; missing canonical services | runtime traces, datasets, profile versions | Governance, selection, promotion |
| Workflow composition semantics | Maestro AI Capability | Compose trusted profile versions into node graphs | Partial foundations | node graph + profile model + trust rules | Builders, operators |
| Workflow governance semantics | Maestro AI Capability | Edge contracts, trust floors, authority intersection | Missing/incomplete | profile model, policy model | Workflow runtime |
| Workbench UX orchestration | Maestro AI Capability | Builder-facing discover-configure-run-prove flow | Partial/PoC | registry, profile, command surfaces | Builders |
| Approval + policy semantics | Maestro AI Capability | Human authorization requirements and AI governance policies | Partial | security engine + command contracts | Reviewers, approvers |
| Audit evidence linkage semantics | Maestro AI Capability | Link outputs to versions, approvals, identities, evidence | Partial | event/audit infra + profile/evidence schemas | Auditors, operators |

## 2) Governance Rules for Catalog Maintenance

1. Every new capability must be added here with owner classification.
2. Every capability must map to `Reuse`, `Enhance`, `Wrap`, `Refactor`, `Replace`, or `Retire`.
3. Ownership disputes require ADR updates before implementation.
4. Capabilities without catalog entries are not implementation-ready.
