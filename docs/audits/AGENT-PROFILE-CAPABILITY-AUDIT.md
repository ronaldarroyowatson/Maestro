<!-- markdownlint-disable MD013 -->

# Agent Profile Capability Audit

**Assessment date:** 2026-12-05  
**Audit basis:** source code and tests in [features/agent-profile/](features/agent-profile), command integration in [otto/maestro-commands.json](otto/maestro-commands.json), UI integration in [ui/maestro-shell/app.js](ui/maestro-shell/app.js), and executed tests.

## Verification evidence executed

- `npm run typecheck` PASS
- `npm test -- features/agent-profile/tests/agent-profile.test.ts tests/command-architecture-parity.test.ts tests/maestro-ui-runtime.test.ts` PASS (47/47)

## Implemented

| Capability | Reality status | Evidence |
| --- | --- | --- |
| Draft profile create/update/list/get/sandbox lifecycle | Implemented | [profile-service](features/agent-profile/services/profile-service/index.ts), [maestro-commands](otto/maestro-commands.json), [agent-profile tests](features/agent-profile/tests/agent-profile.test.ts) |
| Versioned profile persistence (immutable per version row) | Implemented | [profile-repository](features/agent-profile/services/profile-repository/index.ts) |
| Prompt/context reference validation | Implemented | [profile-service](features/agent-profile/services/profile-service/index.ts), [agent-profile tests](features/agent-profile/tests/agent-profile.test.ts) |
| Draft branching from non-draft versions with lineage metadata | Implemented | [profile-service](features/agent-profile/services/profile-service/index.ts), [types](features/agent-profile/models/types.ts), tests: branch scenario |
| Governance artifact metadata and promotion-readiness projection | Implemented | [types](features/agent-profile/models/types.ts), [profile-service](features/agent-profile/services/profile-service/index.ts), [ui app](ui/maestro-shell/app.js) |
| Drift invalidation of evidence metadata on governed field changes | Implemented | [profile-service](features/agent-profile/services/profile-service/index.ts), tests: drift invalidation scenario |
| UI command-service integration for profile domain | Implemented | [ui app](ui/maestro-shell/app.js), [maestro-gui-capabilities](ui/navigation/maestro-gui-capabilities.json), parity tests |

## Partially implemented

| Capability | Reality status | Gap |
| --- | --- | --- |
| Agent Type / Model Binding / Agent Instance complete canonical model (P2-E1) | Partial | ModelBinding exists; Agent Type and Agent Instance are not first-class domain entities yet. |
| Profile persistence and versioning (P2-E2) | Partial | Draft versioning and lineage exist; explicit promote operation and immutable promoted version model are not yet command-complete. |
| Trust/evidence lifecycle (P2-E3) | Partial | Evidence references, trust-state projection, and drift invalidation now exist; explicit trust record aggregate and transition engine are missing. |
| Permission metadata and approval hooks (P2-E4) | Partial | Permission profile and approval reference metadata exist; effective-permission resolver and approval gate enforcement are not implemented. |
| Provider/model integration (P2-E5) | Partial | Model binding stores provider/model IDs; no strict registry-identity validation contract yet. |

## Planned (documented, not implemented)

| Capability | Plan source |
| --- | --- |
| Explicit evaluate/approve/promote/suspend/retire transitions | [PHASE_2_BACKLOG.md](../historical/PHASE_2_BACKLOG.md) |
| Trust record persistence and lifecycle transitions | [PHASE_2_BACKLOG.md](../historical/PHASE_2_BACKLOG.md), [MAESTRO-DOMAIN-MODEL.md](MAESTRO-DOMAIN-MODEL.md) |
| Evidence validity windows and expiration policy | [PHASE_2_BACKLOG.md](../historical/PHASE_2_BACKLOG.md) |
| Workflow-node compatibility contracts tied to promoted profile versions | [PHASE_2_BACKLOG.md](../historical/PHASE_2_BACKLOG.md), [MAESTRO-DOMAIN-MODEL.md](MAESTRO-DOMAIN-MODEL.md) |

## Not implemented

| Capability | Current reality |
| --- | --- |
| First-class Trust Record repository/service | Absent from profile feature module. |
| Command contracts for explicit promotion transitions (`promote`, `evaluate`, `approve`) | Not present in [otto/maestro-commands.json](otto/maestro-commands.json). |
| Effective permission resolution contract | Not present in profile service or command layer. |
| Profile-to-workflow immutable promotion bridge | Not present as executable profile command capability. |

## Summary

The Agent Profile domain is operational for draft lifecycle, lineage, readiness projection, and evidence-drift invalidation, but remains incomplete for full governance transitions. The highest-value remaining gap is explicit trust/promotion transition capability with command-backed contracts.
