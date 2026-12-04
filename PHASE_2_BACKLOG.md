# PHASE_2_BACKLOG

Phase 2 scope: Agent Profile System.

## 1) Epics

### EPIC P2-E1 — Agent Profile Domain Model

**Goal:** implement canonical Agent Type/Profile/Model Binding/Instance structures.

#### Features and tasks

1. **F2.1 Agent Type contract**
   - Task: define agent type identity and capability class schema.
   - Task: define runtime compatibility constraints.
2. **F2.2 Agent Profile aggregate**
   - Task: define profile metadata (owner, intended/prohibited use, data ceiling, limitations).
   - Task: define references to prompts, contexts, tools, policies.
3. **F2.3 Model Binding aggregate**
   - Task: separate model binding from profile definition.
   - Task: define binding version and fallback policy metadata.
4. **F2.4 Agent Instance contract**
   - Task: define runtime instance identity and run linkage.

**Dependencies:** Phase 1 schemas and registry contracts, ADR-0002  
**Security implications:** missing ownership metadata, privilege metadata drift.  
**Acceptance criteria:**
- all four entities have canonical schema and identity requirements;
- profile and binding are separable and versioned.
**Validation criteria:**
- schema tests;
- identity uniqueness tests;
- malformed relationship tests.

---

### EPIC P2-E2 — Profile Persistence and Versioning

**Goal:** support draft mutation and immutable promoted versions with lineage.

#### Features and tasks

1. **F2.5 Draft lifecycle operations**
   - Task: create/update/save draft profile commands.
   - Task: enforce validation before promotion eligibility.
2. **F2.6 Promotion and immutable versions**
   - Task: implement promote operation that creates immutable profile version.
   - Task: prevent in-place mutation of promoted versions.
3. **F2.7 Lineage and diff metadata**
   - Task: track parent-child version lineage.
   - Task: support deterministic version diff metadata.

**Dependencies:** P2-E1, Phase 1 registry lifecycle semantics  
**Security implications:** unauthorized profile mutation, version spoofing.  
**Acceptance criteria:**
- draft updates work;
- promoted versions are immutable;
- lineage is queryable.
**Validation criteria:**
- CRUD + promote tests;
- immutable mutation rejection tests;
- concurrent update conflict tests.

---

### EPIC P2-E3 — Trust Records and Evidence Links

**Goal:** attach governance state and evidence to profile versions.

#### Features and tasks

1. **F2.8 Trust Record model**
   - Task: define trust state transitions for profile versions.
   - Task: enforce required evidence for transitions.
2. **F2.9 Evidence reference model**
   - Task: define evidence identity and attachment contracts.
   - Task: define evidence validity window and expiration metadata.
3. **F2.10 Drift invalidation rules**
   - Task: define invalidation triggers on model/prompt/tool/context/policy changes.

**Dependencies:** ADR-0013, Phase 1 lifecycle framework  
**Security implications:** false trust promotion, stale evidence misuse.  
**Acceptance criteria:**
- trust record exists for each promoted profile;
- evidence links are required for trusted transitions;
- drift invalidates trust/evidence as defined.
**Validation criteria:**
- transition gate tests;
- missing evidence rejection tests;
- drift invalidation tests.

---

### EPIC P2-E4 — Permission Metadata and Approval Hooks

**Goal:** embed default-deny and scoped permission metadata into profile lifecycle.

#### Features and tasks

1. **F2.11 Permission metadata schema**
   - Task: define tool/data/network/path permission metadata at profile level.
   - Task: define delegation narrowing rules.
2. **F2.12 Effective permission resolution contract**
   - Task: define profile-to-command permission resolution contract.
   - Task: define preflight resolution outputs for UI/workbench use.
3. **F2.13 Approval hook metadata**
   - Task: define command risk classes linked to profile operations.
   - Task: define approval-required transition behavior.

**Dependencies:** security model in [SECURITY.md](./SECURITY.md), command contract model  
**Security implications:** privilege escalation, silent permission widening.  
**Acceptance criteria:**
- profiles default to denied grants;
- effective permissions can be resolved deterministically;
- approval hooks are represented in profile transitions.
**Validation criteria:**
- permission baseline tests;
- delegation narrowing tests;
- approval-required transition tests.

---

### EPIC P2-E5 — Phase 2 Integration with Existing Runtime

**Goal:** integrate profile system with existing discovery, provider, and workflow foundations without breaking current runtime.

#### Features and tasks

1. **F2.14 Provider/model reference integration**
   - Task: bind profiles to provider/model registry entries.
2. **F2.15 Workflow compatibility contract**
   - Task: define profile version reference format for workflow nodes.
3. **F2.16 Backward compatibility/migration**
   - Task: map existing runtime configs to profile drafts where applicable.

**Dependencies:** P2-E1..E4, Phase 1 complete  
**Security implications:** inconsistent authority mapping across legacy/runtime paths.  
**Acceptance criteria:**
- profiles can reference registry entities;
- workflow systems can consume profile references (read path);
- migration path documented and tested.
**Validation criteria:**
- integration tests with provider registry;
- compatibility tests with node-graph/workflow runtime;
- migration edge-case tests.

---

## 2) Phase 2 Dependency Graph

`P2-E1 -> P2-E2 -> P2-E3`  
`P2-E1 -> P2-E4`  
`P2-E2 + P2-E3 + P2-E4 -> P2-E5 -> Phase 2 Exit`

## 3) Phase 2 Exit Criteria

1. Canonical Agent Profile model implemented.
2. Draft and promoted version behavior enforced.
3. Trust Records and Evidence links operational.
4. Permission metadata and effective-permission contracts implemented.
5. Profile references compatible with downstream workflow composition.
