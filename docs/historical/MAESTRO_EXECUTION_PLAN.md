<!-- markdownlint-disable MD013 -->

# MAESTRO_EXECUTION_PLAN

- **Purpose:** Operational implementation guide for Maestro delivery.
- **Authority chain:** [MAESTRO_FOUNDATION.md](./MAESTRO_FOUNDATION.md) →
  [PRODUCT_REQUIREMENTS.md](./PRODUCT_REQUIREMENTS.md) →
  [ARCHITECTURE.md](./ARCHITECTURE.md) → [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md)
  → [SECURITY.md](./SECURITY.md) → [AI_AGENT.md](./AI_AGENT.md) →
  [ROADMAP.md](./ROADMAP.md)

## Planning constraints

- Discovery before execution
- Validation before scaling
- Governance before autonomy
- Security before trust
- Reuse before creation
- Measure before optimization

---

## 1) Current Repository Assessment (Execution Baseline)

### 1.1 What exists and is strong

1. **Feature-first runtime structure** is implemented across `features/*` with
   tests.
2. **Core runtime slices** exist:
   - graph service and node graph orchestration
     ([features/node-graph/](./features/node-graph))
   - workflow runtime state/checkpoint/event bus
     ([features/workflow-runtime/](./features/workflow-runtime))
   - provider discovery/classification/selection
     ([features/provider-registry/](./features/provider-registry))
   - sandbox/history/security engine modules
     ([features/security/](./features/security))
   - local AI discovery and registry foundations
     ([features/local-ai-discovery/](./features/local-ai-discovery))
3. **Contract and integration utilities** exist under
   [src/shared/](./src/shared) and [scripts/](./scripts).
4. **Validation maturity is high for current scope**: 92 test files / 303 tests
   passing (from
   [docs/MAESTRO-DOCUMENTATION-AUDIT.md](../audits/MAESTRO-DOCUMENTATION-AUDIT.md)).

### 1.2 What is production-ready vs partial vs PoC

| Capability area | Current state | Classification |
| --- | --- | --- |
| Feature-first module layout and unit/integration harness | Implemented and stable | **Production-ready foundation** |
| Local discovery scanning and inventory graph | Implemented with validations | **Production-ready for local/discovery scope** |
| Provider adapter registry + health/policy selection | Implemented and tested | **Production-ready for current adapter scope** |
| Workflow runtime lifecycle/checkpoint/event publication | Implemented core transitions | **Partially complete** (needs governed execution gates) |
| Security engine (approval, path scope, audit/history) | Implemented in feature modules | **Partially complete** (needs full command-service integration path) |
| Prompt Library domain | Persistent versioned prompts, lifecycle, preview, events, and UI integration | **Production-ready foundation** |
| Context Library domain | Persistent versioned contexts, lifecycle, serialization, events, Prompt + Context preview | **Production-ready foundation** |
| UI shell ([ui/maestro-shell/server.mjs](./ui/maestro-shell/server.mjs), [ui/maestro-shell/app.js](./ui/maestro-shell/app.js)) | Foundation shell, accessible navigation, design tokens, and runtime interactions implemented; profile workbench incomplete | **Foundation complete / workbench partial** |
| Agent Profile domain model (full Foundation shape) | Not implemented as canonical domain yet | **Missing** |
| Trust record + evidence lifecycle model | Not implemented as canonical domain yet | **Missing** |
| Workbench end-to-end profile flow (discover→configure→run→prove→save) | Partial UI capabilities and command calls | **Partially complete / PoC mix** |
| Workflow composition from promoted profiles | Node graph exists; profile-governed composition not complete | **Partially complete** |
| Operations/governed deployment/federation | Mostly directional in docs | **Missing** |

### 1.3 Current architectural friction

From
[docs/ecosystem-architecture-audit.md](../audits/ecosystem-architecture-audit.md):

- command-surface centralization remains incomplete across ecosystem boundaries;
- shell/server ownership boundaries still need hardening;
- canonical contract-derived navigation and command routing need completion;
- cross-repo Otto server/UI command route consistency remains a dependency.

---

## 2) Repository Gap Analysis (Against Governing Docs)

### 2.1 Capability gaps

| Required capability (governing docs) | Gap summary | Impact |
| --- | --- | --- |
| Unified registries for Provider/Model/Agent/Tool/Context with lifecycle semantics | discovery and registry exist, but full Agent/Profile/Trust lifecycle entities are incomplete | blocks governed promotion |
| Agent Profile as primary object | no canonical profile aggregate with immutable promoted versions + lineage + intended/prohibited use contracts | blocks Phase 2+ |
| Workbench as MVP tracer bullet | shell supports pieces, but not full governed single-agent development flow | blocks product validation |
| Evidence model (tests, benchmarks, trust links, invalidation) | partial test infra exists, but no complete evidence lifecycle service | blocks trust transitions |
| Approval + policy + effective permission end-to-end command path | security services exist; boundary integration is partial | blocks safe scaling |
| Workflow composition from proven profiles | graph runtime exists, but profile-governed node semantics incomplete | blocks Phase 6 |
| Governed execution and operations controls | mostly unimplemented at product level | blocks production operation |

### 2.2 Technical debt and shortcuts

1. Shell remains a mixed runtime/presentation artifact.
2. Registry semantics are stronger for discovery resources than for governed
   Agent Profile entities.
3. Documentation and historical phase reports are rich, but operational
   execution tracking is not centralized.
4. Some cross-repo Otto route and command ownership assumptions remain
   unresolved.

### 2.3 Missing abstractions

- `AgentProfile` aggregate + `ModelBinding` aggregate + immutable promoted
  artifact storage contract.
- `TrustRecord` aggregate and lifecycle transition service.
- `EvidenceStore` abstraction with invalidation triggers.
- `ApprovalPolicy` + `EffectivePermissionResolver` service boundary aligned to
  command contracts.
- `WorkflowNodeProfileBinding` abstraction (profile reference, trust floor,
  required capabilities).
- Program-level milestone and dependency state model.

---

## 3) Recommended Build Order (Optimized Sequence)

1. **Phase 0 Architecture Validation** — remove ambiguity, lock boundaries,
   convert open assumptions into executable work items.
2. **Phase 1 Core Registry Infrastructure** — complete authoritative resource
   identity and queryability across required entity classes.
3. **Phase 2 Agent Profile System** — create the primary governed object before
   expanding UI and workflows.
4. **Phase 3 Agent Development Workbench** — deliver the end-to-end builder
   tracer bullet over real profile contracts.
5. **Phase 4 Evaluation and Benchmarking** — produce objective evidence required
   for trust and promotion.
6. **Phase 5 Security and Governance Expansion** — expand and harden controls
   already introduced in earlier phases.
7. **Phase 6 Workflow Composition** — compose proven profiles only after
   evidence and governance are real.
8. **Phase 7 Workflow Execution** — harden execution reliability, observability,
   and failure handling.
9. **Phase 8 Operations and Ecosystem Governance** — federation, deployment
   support, long-term operations.

**Why this order:** it follows Foundation dependencies: identity/registry →
profile authority → workbench prove loop → governance hardening → composition →
execution scale → operations.
**Important adjustment:** security and governance are not deferred to Phase 5.
They are baseline gates in Phase 0 and mandatory acceptance criteria in Phases 1
and 2.

---

## 4) Phase-Based Implementation Roadmap

Status legend: `Planned | In Progress | Blocked | Complete`

### Phase 0 — Architecture Validation

- **Status:** Complete
- **Purpose:** Confirm documentation and code boundaries are executable and
  non-conflicting.
- **Scope:**
  - repository-to-foundation conformance checks;
  - owner-layer validation for major capabilities;
  - Otto integration assumption validation;
  - ADR completion for open architecture decisions.
- **Deliverables:**
  - execution-ready gap closure backlog;
  - ADR decision package for unresolved Foundation decisions;
  - repository alignment report (tracked updates to historical docs).
- **Dependencies:**
  - governing docs are present and authoritative (done);
  - access to Otto command-service and Otto UI/Server integration assumptions.
- **Risks:**
  - unresolved cross-repo ownership causes rework;
  - hidden direct-route logic bypasses command contracts.
- **Technical debt focus:**
  - retire or mark stale implementation authorities;
  - centralize architectural compliance checks in CI.
- **Security focus:**
  - verify no direct bypass paths for privileged operations;
  - confirm fail-closed behavior when policy/approval unavailable.
- **Definition of Done:**
  - conformance checklist merged;
  - unresolved decisions converted to ADRs with owner and target date;
  - architecture compliance checks added to CI.
- **Validation Criteria:**
  - `PASS` conformance report;
  - automated detection of forbidden direct-route patterns;
  - successful regression tests.

---

### Phase 1 — Core Registry Infrastructure

- **Status:** Planned
- **Purpose:** Establish authoritative discover/register/query foundation for
  all first-class entities.
- **Scope:**
  - provider/model/agent/tool/context registry entity completion;
  - owner-layer, lifecycle, provenance, and trust metadata;
  - query/filter/search APIs through command contracts;
  - duplicate detection and drift reconciliation.
- **Deliverables:**
  - unified registry schema set;
  - command contracts for register/query/list/get/update state;
  - registry health and completeness diagnostics.
- **Dependencies:**
  - Phase 0 conformance outcomes;
  - command-service schema and route generation path.
- **Risks:**
  - schema drift across entities;
  - overfitting registry to current local discovery only.
- **Technical debt focus:**
  - remove ad hoc resource metadata fields;
  - normalize status and lifecycle vocabulary.
- **Security focus:**
  - enforce registration boundary as execution gate;
  - integrity and immutability rules for promoted entities.
- **Definition of Done:**
  - all required entity classes are registerable/queryable with typed contracts;
  - unregistered entities are non-executable by design;
  - duplicate and stale handling is deterministic.
- **Validation Criteria:**
  - resource registration tests;
  - query/filter/search contract tests;
  - drift and duplicate suppression tests;
  - failure-mode tests for malformed entities and missing owner metadata.

---

### Phase 2 — Agent Profile System

- **Status:** Planned
- **Purpose:** Implement the primary governed object and lifecycle.
- **Scope:**
  - `AgentType`, `AgentProfile`, `ModelBinding`, `AgentInstance` domain model;
  - draft vs promoted immutable versions;
  - profile persistence and version lineage;
  - trust record linkage;
  - evidence and approval references.
- **Deliverables:**
  - profile schema/contracts;
  - profile service and persistence adapters;
  - profile lifecycle command contracts (create/save/promote/suspend/retire).
- **Dependencies:**
  - Phase 1 registry and identity;
  - command-service contract path.
- **Risks:**
  - blending profile definition with model binding;
  - mutable promoted profile states.
- **Technical debt focus:**
  - eliminate profile-like behavior hidden in UI/runtime configs;
  - enforce immutable promoted versions.
- **Security focus:**
  - default-deny grants in profile baseline;
  - prohibited use, intended use, and data ceiling captured as required
    metadata.
- **Definition of Done:**
  - profiles can be created, loaded, updated as draft, promoted immutably, and
    retrieved by version;
  - trust/evidence references are attached and queryable.
- **Validation Criteria:**
  - profile CRUD/version tests;
  - lifecycle transition tests;
  - invalid transition and duplicate version tests;
  - permission baseline tests.

---

### Phase 3 — Agent Development Workbench

- **Status:** Planned
- **Purpose:** Deliver the single-agent end-to-end builder experience (MVP
  tracer bullet).
- **Scope:**
  - provider/model/tool/context/prompt selection backed by registry;
  - file attachment and governed chat/run;
  - effective permissions panel and preflight approvals;
  - run trace and save-profile flow.
- **Deliverables:**
  - workbench UI routes/components aligned to
    [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md);
  - command-backed workbench actions only;
  - discover→configure→run→save workflow.
- **Dependencies:**
  - Phase 2 profile system;
  - Phase 1 registries;
  - baseline security contracts.
- **Risks:**
  - shell accrues business logic;
  - UI bypasses command contracts.
- **Technical debt focus:**
  - remove non-contract route behaviors;
  - derive nav and actions from contract metadata.
- **Security focus:**
  - enforce sandbox-only execution for workbench runs;
  - ensure explicit user visibility of side effects, scope, and budget.
- **Definition of Done:**
  - a builder can fully configure and test a single agent and save versioned
    profile drafts;
  - all actions route through registered commands.
- **Validation Criteria:**
  - end-to-end workbench tests;
  - accessibility and state-honesty tests;
  - command-boundary tests;
  - security prompt and approval-flow tests.

---

### Phase 4 — Evaluation and Benchmarking

- **Status:** Planned
- **Purpose:** Turn subjective behavior into objective evidence.
- **Scope:**
  - test suite execution;
  - benchmark comparisons;
  - evidence storage and retrieval;
  - trace review and variance metrics;
  - evidence invalidation triggers.
- **Deliverables:**
  - evaluation service + benchmark service;
  - evidence schema and command contracts;
  - profile-level comparison and scoring views.
- **Dependencies:**
  - Phase 2 profile identities and versions;
  - Phase 3 run traces;
  - telemetry/event contracts.
- **Risks:**
  - noisy or non-reproducible benchmarks;
  - stale evidence used for promotion.
- **Technical debt focus:**
  - normalize evaluation datasets and metadata contracts;
  - eliminate ad hoc benchmark scripts not tied to profiles.
- **Security focus:**
  - ensure test datasets follow classification boundaries;
  - sanitize traces and evidence records.
- **Definition of Done:**
  - configurations are compared objectively with reproducible metadata;
  - evidence links to exact versions and expires/invalidate on drift.
- **Validation Criteria:**
  - repeat-run variance tests;
  - benchmark regression tests;
  - invalidation trigger tests;
  - adversarial prompt/tool misuse suites.

---

### Phase 5 — Security and Governance Expansion

- **Status:** Planned
- **Purpose:** Expand and harden policy and trust lifecycle controls after
  baseline controls are already operational in earlier phases.
- **Scope:**
  - effective permission resolver;
  - approval model and queues;
  - command risk classes and enforcement;
  - audit logging completeness;
  - trust lifecycle transitions with required evidence.
- **Deliverables:**
  - governance policy modules;
  - approval command contracts and review flow;
  - trust transition guardrails;
  - incident baseline runbooks.
- **Dependencies:**
  - Phase 2 profile lifecycle;
  - Phase 4 evidence services;
  - command-service integration maturity.
- **Risks:**
  - approval fatigue and workflow friction;
  - hidden privileged actions.
- **Technical debt focus:**
  - replace any remaining implicit permission behavior;
  - centralize policy checks at command boundary.
- **Security focus:**
  - replay/self-grant/confused-deputy protection;
  - append-only audit chain integrity.
- **Definition of Done:**
  - unsafe actions require explicit approval;
  - audit records are generated for every governed action;
  - trust transitions are blocked without required evidence.
- **Validation Criteria:**
  - approval enforcement tests;
  - permission narrowing/delegation tests;
  - audit completeness tests;
  - fail-closed outage tests.

---

### Phase 6 — Workflow Composition

- **Status:** Planned
- **Purpose:** Compose governed profiles into workflow definitions.
- **Scope:**
  - profile promotion to workflow nodes;
  - node trust requirements;
  - workflow editor/storage/versioning;
  - typed edge contracts and validation.
- **Deliverables:**
  - workflow composition service;
  - workflow schema + command contracts;
  - node/profile trust compatibility checks.
- **Dependencies:**
  - Phase 2 profile model;
  - Phase 5 governance enforcement;
  - Phase 4 evidence standards.
- **Risks:**
  - composing profiles without system-level guarantees;
  - schema mismatch at edges.
- **Technical debt focus:**
  - remove node semantics not tied to profile references;
  - standardize workflow metadata and lineage.
- **Security focus:**
  - no ambient authority between nodes;
  - enforce intersection-of-authority policy.
- **Definition of Done:**
  - promoted profiles can be selected as workflow nodes;
  - workflows are versioned, validated, and saved with typed contracts.
- **Validation Criteria:**
  - workflow schema validation tests;
  - trust floor tests;
  - edge compatibility tests;
  - composition failure-mode tests.

---

### Phase 7 — Workflow Execution

- **Status:** Planned
- **Purpose:** Execute workflows reliably with governed runtime behavior.
- **Scope:**
  - runtime orchestration hardening;
  - error handling/recovery;
  - checkpoint/resume/replay/rollback;
  - monitoring and runtime observability.
- **Deliverables:**
  - workflow execution engine hardening;
  - runtime policy enforcement integration;
  - operational run state views and controls.
- **Dependencies:**
  - Phase 6 workflow definitions;
  - Phase 5 governance and policy;
  - robust event and state handling.
- **Risks:**
  - non-deterministic failure handling;
  - incomplete containment controls.
- **Technical debt focus:**
  - replace implicit default transitions with explicit state machines;
  - isolate provider-specific runtime behaviors via adapters.
- **Security focus:**
  - enforce budget/time/token ceilings;
  - ensure kill-switch and rollback reliability.
- **Definition of Done:**
  - governed workflows execute reliably with recoverability and bounded
    behavior.
- **Validation Criteria:**
  - orchestration integration tests;
  - chaos/failure injection scenarios;
  - rollback/compensation tests;
  - monitoring and alert correctness tests.

---

### Phase 8 — Operations and Ecosystem Governance

- **Status:** Planned
- **Purpose:** Support long-term production operation and ecosystem-scale
  governance.
- **Scope:**
  - registry federation/synchronization strategy;
  - deployment support and change control;
  - operational monitoring and incident management;
  - ecosystem governance and contribution loops.
- **Deliverables:**
  - federation architecture and sync conflict policies;
  - operations dashboards and runbooks;
  - long-term retention/export controls;
  - ecosystem capability contribution workflow.
- **Dependencies:**
  - stable Phase 1–7 contracts;
  - resolved Foundation Decision Needed items;
  - Otto ecosystem integration maturity.
- **Risks:**
  - local vs shared state conflict complexity;
  - enterprise assurance gaps for audit and attestation.
- **Technical debt focus:**
  - formalize sync conflict resolution and reconciliation;
  - remove temporary single-node assumptions.
- **Security focus:**
  - end-to-end attestation path for local-to-shared evidence;
  - policy consistency across environments.
- **Definition of Done:**
  - platform supports sustainable operation with governance continuity.
- **Validation Criteria:**
  - federation consistency tests;
  - disaster recovery drills;
  - security red-team exercises;
  - operational SLO and containment metrics.

---

## 5) Major Dependency Register

| ID | Dependency | Type | Affects phases | Mitigation |
| --- | --- | --- | --- | --- |
| D1 | Otto command-service schema/route capabilities | External/platform | 0-8 | maintain contract compatibility tests and sync cadence |
| D2 | Otto UI/server command-boundary alignment | External/platform | 0,3,5 | track integration blockers with ADR-linked issues |
| D3 | Registry schema ownership and hosting decisions | Governance | 0-2 | resolve through ADRs early |
| D4 | Local sandbox guarantee baseline per OS | Security/platform | 0,3,5,7 | define minimum guarantee matrix and test suite |
| D5 | Data classification + provider routing policy | Security/governance | 2-8 | implement before broad sharing/promotion |
| D6 | Evaluation dataset governance | Product/security | 4-8 | enforce dataset contracts and handling rules |
| D7 | Sync/federation model | Architecture/ops | 8 | define before federated rollout |

---

## 6) Major Risk Register

| ID | Risk | Probability | Impact | Owner area | Mitigation |
| --- | --- | --- | --- | --- | --- |
| R1 | Direct route/service bypass of command contracts | Medium | High | Architecture | CI checks + explicit command-only policy tests |
| R2 | Agent Profile model delayed, blocking downstream phases | Medium | High | Product/Architecture | Phase 2 priority lock and scope protection |
| R3 | Governance friction causes workaround behavior | Medium | High | Product/Security | risk-tiered approvals + UX simplification |
| R4 | Evaluation quality insufficient for trust decisions | Medium | High | AI systems | repeat-run variance, benchmark standards, evidence expiry |
| R5 | Security assumptions diverge across OS environments | Medium | High | Security/Platform | platform guarantee matrix + red-team testing |
| R6 | Cross-repo Otto dependency delays | High | Medium | Program | integration milestones and dependency board |
| R7 | Scope sprawl into speculative features | Medium | Medium | Program/Product | strict phase DoD and non-goal enforcement |
| R8 | Documentation/implementation drift | Medium | Medium | Architecture/Program | doc conformance checks in CI |

---

## 7) Progress Tracking Model (Living Tracker)

Use this table as the primary execution tracker.

| Phase | Status | Target start | Target end | Owner | Exit gate | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 0 Architecture Validation | Complete | Completed | Completed | Arch + TPM | Conformance checks + ADR package | Baseline artifacts published |
| 1 Core Registry Infrastructure | Planned | TBD | TBD | Platform/AI | Resources discoverable/registerable/queryable | |
| 2 Agent Profile System | Planned | TBD | TBD | AI Systems | Versioned profile lifecycle operational | |
| 3 Agent Development Workbench | Planned | TBD | TBD | Product + UX + Eng | Single-agent full configure/test/save flow | |
| 4 Evaluation and Benchmarking | Planned | TBD | TBD | AI Systems | Objective comparison + evidence validity | |
| 5 Security and Governance | Planned | TBD | TBD | Security + Platform | Approval and audit enforced | |
| 6 Workflow Composition | Planned | TBD | TBD | Workflow Eng | Profiles become validated nodes | |
| 7 Workflow Execution | Planned | TBD | TBD | Runtime Eng | Reliable governed execution | |
| 8 Operations and Ecosystem Governance | Planned | TBD | TBD | Ops + Program | Sustainable long-term operations | |

### Milestone tracking recommendation

- Track each phase with:
  - `Planned`
  - `In Progress`
  - `Blocked` (include blocker ID and owner)
  - `Complete` (include validation report link)
- Require phase closeout report format:
  - Feature
  - Tests Executed
  - Results (PASS/FAIL)
  - Failure Modes Tested
  - Edge Cases Tested
  - Known Limitations
  - Recommended Improvements

---

## 8) Success Criteria (Program-Level)

Program success is achieved when:

1. **Foundation conformance is enforceable** in CI (not manual).
2. **Agent Profile lifecycle is real** (draft, evaluated, approved, suspended,
   retired with immutable promoted versions).
3. **Workbench tracer bullet is complete** for one agent end to end using only
   command contracts.
4. **Evidence-driven trust exists** and stale evidence cannot silently promote
   assets.
5. **Security controls are enforced by architecture** (default deny, approval,
   audit, containment, recovery).
6. **Workflow composition is governed by profile trust** and typed contracts.
7. **Execution is bounded and recoverable** with replay/rollback and incident
   controls.
8. **Operations and federation support sustained governance** across local and
   shared environments.

---

## 9) Immediate Next Actions (First 30–45 Days)

1. Begin Phase 1 implementation using
   [PHASE_1_BACKLOG.md](PHASE_1_BACKLOG.md).
2. Begin Phase 2 implementation design using
   [PHASE_2_BACKLOG.md](PHASE_2_BACKLOG.md).
3. Execute CEC operationalization from
   [CEC_ENFORCEMENT_PLAN.md](CEC_ENFORCEMENT_PLAN.md).
4. Execute canonical schema/lifecycle design from
   [ENTITY_CATALOG.md](../architecture/ENTITY_CATALOG.md) and
   [LIFECYCLE_CATALOG.md](../architecture/LIFECYCLE_CATALOG.md).
5. Track ADR backlog from [ADR_PACKAGE.md](ADR_PACKAGE.md) and close priority
   ADRs before coding dependent features.

---

## 10) Phase 0 Review Findings and Plan Adjustments

### Findings

1. **Security requirements originally appeared too late** if interpreted
   literally as a Phase 5 concern.
2. **Governance requirements originally appeared too late** for registry and
   profile layers.
3. **Registry requirements were directionally clear but needed canonical
   capability/entity/lifecycle baselines before implementation.**
4. **Trust and evidence were represented, but not yet broken down into
   implementation-ready schema and backlog artifacts.**

### Adjustments applied

- Security and governance are now explicit acceptance gates in Phase 0, Phase 1,
  and Phase 2 (not deferred).
- Phase 5 is treated as expansion/hardening, not initial introduction.
- New baseline artifacts now provide canonical capability/entity/lifecycle
  definitions and implementation backlogs for Phase 1 and Phase 2.
