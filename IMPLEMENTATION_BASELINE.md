<!-- markdownlint-disable MD013 -->

# IMPLEMENTATION_BASELINE

Purpose: complete Phase 0 capability inventory and classify current maturity before Phase 1 implementation.

## 1) Existing Working Features (Production-Ready Foundation)

| Capability | Description | Current location | Current maturity | Recommendation |
| --- | --- | --- | --- | --- |
| Feature-first module architecture | Runtime organized by feature with tests and shared contracts | [features/](./features), [src/shared/](./src/shared) | Production-ready foundation | **Reuse** |
| Test and typecheck harness | Broad suite coverage with consistent scripts and CI-ready commands | [package.json](./package.json), [tests/](./tests) | Production-ready foundation | **Reuse** |
| Local AI discovery baseline | Deterministic local scanning, graph normalization, inventory behavior | [features/local-ai-discovery/](./features/local-ai-discovery) | Production-ready for local/discovery baseline | **Enhance** |
| Provider registry baseline | Adapter registration, discovery refresh, health snapshots, preference logic | [features/provider-registry/](./features/provider-registry) | Production-ready for current adapter scope | **Enhance** |
| Node graph baseline | Graph validation, ordering, in-memory graph persistence and orchestration helpers | [features/node-graph/](./features/node-graph) | Production-ready for graph foundation | **Enhance** |
| Workflow runtime baseline | Run lifecycle transitions, checkpoints, event bus publication | [features/workflow-runtime/](./features/workflow-runtime) | Production-ready foundation slice | **Enhance** |
| Security engine baseline | Sandbox enforcement, approval checks, history/audit snapshots | [features/security/](./features/security) | Production-ready security primitive | **Wrap** |
| Otto observability bridge | Adapter boundary for observability forwarding and diagnostics | [features/otto-observability-bridge/](./features/otto-observability-bridge) | Production-ready adapter baseline | **Reuse** |
| Prompt Library domain | Versioned prompt drafts, lifecycle, repository, events, preview, and shell integration | [features/prompt-engine/](./features/prompt-engine) | Production-ready foundation | **Reuse** |
| Context Library domain | Versioned context assets, lifecycle, repository, events, serialization, and Prompt + Context preview | [features/context-engine/](./features/context-engine) | Production-ready foundation | **Reuse** |

## 2) Partial Implementations (Present but Incomplete)

| Capability | Description | Current location | Current maturity | Recommendation |
| --- | --- | --- | --- | --- |
| Command-only execution boundary | Partial migration to command-backed flows; not complete across all shell/runtime actions | [ui/maestro-shell/server.mjs](./ui/maestro-shell/server.mjs), [docs/ecosystem-architecture-audit.md](./docs/ecosystem-architecture-audit.md) | Partial | **Refactor** |
| Registry lifecycle semantics | Discovery inventory strong, but canonical lifecycle and trust semantics are incomplete for all entity classes | [features/local-ai-discovery/services/registry/](./features/local-ai-discovery/services/registry) | Partial | **Enhance** |
| Workbench UX | Foundation shell provides accessible navigation, tokens, component classes, and runtime panels; the complete profile-governed workbench loop remains missing | [ui/maestro-shell/app.js](./ui/maestro-shell/app.js), [ui/maestro-shell/styles.css](./ui/maestro-shell/styles.css) | Foundation complete / workbench partial | **Enhance** |
| Workflow governance integration | Runtime exists, but profile trust gating and system-level evidence integration are not complete | [features/workflow-runtime/](./features/workflow-runtime), [features/node-graph/](./features/node-graph) | Partial | **Enhance** |
| Security-policy centralization | Security engine exists, but policy/approval integration is not fully centralized at generated command boundaries | [features/security/](./features/security) | Partial | **Wrap** |

## 3) Proof-of-Concept Features (Require Redesign or Tightening)

| Capability | Description | Current location | Current maturity | Recommendation |
| --- | --- | --- | --- | --- |
| UI shell runtime ownership | Shell still contains runtime-serving logic and local helper execution patterns | [ui/maestro-shell/server.mjs](./ui/maestro-shell/server.mjs) | PoC transition | **Refactor** |
| Mixed navigation authority | UI navigation and command interaction patterns need stricter contract derivation | [ui/maestro-shell/app.js](./ui/maestro-shell/app.js) | PoC transition | **Refactor** |
| Historical architecture authorities | Some historical docs still require careful supersession management | [docs/maestro-master-architecture-plan.md](./docs/maestro-master-architecture-plan.md), [docs/maestro-current-state.md](./docs/maestro-current-state.md) | PoC/historical | **Retire** (as authority), **Reuse** (as evidence) |

## 4) Missing Features (Expected by Foundation + Execution Plan)

| Capability | Description | Current location | Current maturity | Recommendation |
| --- | --- | --- | --- | --- |
| Agent Profile canonical model | Agent Type/Profile/Model Binding/Instance schema and lifecycle contracts | Not yet canonicalized | Missing | **Create (via Enhance + new modules)** |
| Trust Record model | Explicit trust state transitions with evidence requirements | Not yet canonicalized | Missing | **Create** |
| Evidence model | Evaluation, benchmark, and evidence retention/invalidation contracts | Not yet canonicalized | Missing | **Create** |
| Workflow node profile binding | Profile-version-based workflow composition rules and trust floor checks | Partially implied only | Missing | **Create** |
| CEC enforcement tooling | Automated CEC checks in CI and review gates | Not yet operationalized | Missing | **Create** |
| Canonical lifecycle catalog | Shared state vocabulary across entities and workflows | Not yet codified | Missing | **Create** |

## 5) Baseline Recommendations Summary

- **Reuse:** feature-first architecture, test harness, observability bridge.
- **Enhance:** discovery/registry, provider registry, node graph, workflow runtime.
- **Wrap:** security engine behind command-boundary governance contracts.
- **Refactor:** shell/server ownership boundaries, command-only execution path, workbench implementation path.
- **Replace:** none currently required at system level.
- **Retire:** historical documents as implementation authority only (retain as evidence artifacts).

## 6) Phase 0 Exit Statement

This baseline confirms that Maestro should **not** rebuild core runtime primitives.  
Implementation should proceed by extending existing modules, codifying missing governance entities, and hardening ownership boundaries.
