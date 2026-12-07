<!-- markdownlint-disable MD013 -->

# PHASE_1_BACKLOG

Phase 1 scope: Core Registry Infrastructure.

## 1) Epics

### EPIC P1-E1 — Canonical Registry Schema Foundation

**Goal:** define and implement canonical registry schemas for Provider, Model, Agent Type, Agent, Tool, Context, Prompt, Command references.

#### P1-E1 features and tasks

1. **F1.1 Entity schema contracts**
   - Task: define entity IDs and owner-layer metadata.
   - Task: define required provenance, lifecycle, and status fields.
   - Task: map entities to [ENTITY_CATALOG.md](../architecture/ENTITY_CATALOG.md).
2. **F1.2 Lifecycle fields and transition constraints**
   - Task: codify allowed transitions per [LIFECYCLE_CATALOG.md](../architecture/LIFECYCLE_CATALOG.md).
   - Task: reject invalid transitions at service boundary.
3. **F1.3 Registry serialization/versioning**
   - Task: ensure immutable promoted entry handling.
   - Task: add schema version and migration strategy.

**Dependencies:** ADR-0008, ADR-0009  
**Security implications:** owner-layer spoofing, lifecycle tampering, malformed registration payloads.  
**Acceptance criteria:**

- all entity schemas compile and validate;
- invalid identity/ownership/lifecycle payloads are rejected;
- promoted records are immutable.

**Validation criteria:**

- schema validation tests;
- invalid transition tests;
- duplicate identity tests;
- corruption handling tests.

---

### EPIC P1-E2 — Registry Service and Query APIs

**Goal:** provide command-contract-based register/list/get/query/update-state operations.

#### P1-E2 features and tasks

1. **F1.4 Command contracts for registry operations**
   - Task: define command contracts for register/get/list/query/updateState.
   - Task: map risk class and side-effect semantics.
2. **F1.5 Query/filter/search**
   - Task: implement deterministic filtering by entity type, status, owner, tags.
   - Task: add provenance and dependency query views.
3. **F1.6 Completeness/drift diagnostics**
   - Task: compare discovered resources against registered entities.
   - Task: produce unregistered, duplicate, stale, and orphaned reports.

**Dependencies:** P1-E1, command-service integration capabilities  
**Security implications:** query overexposure, unauthorized state mutation.  
**Acceptance criteria:**

- resources are registerable and queryable via command contracts;
- unauthorized state changes are denied;
- drift diagnostics available.

**Validation criteria:**

- command contract tests;
- authz/approval tests for state-changing commands;
- drift detection tests;
- missing entity and empty query edge-case tests.

---

### EPIC P1-E3 — CEC and Ownership Enforcement

**Goal:** operationalize Capability Existence Check and owner-layer rules for all new capabilities.

#### P1-E3 features and tasks

1. **F1.7 CEC record and parser tooling**
   - Task: add CEC record template and validation script.
   - Task: enforce required CEC fields.
2. **F1.8 Duplicate capability detection**
   - Task: implement capability fingerprint matching against catalog.
   - Task: fail PR checks on unresolved duplicates.
3. **F1.9 Owner-layer enforcement**
   - Task: add checks for Otto↔Maestro dependency direction.
   - Task: add direct endpoint bypass detection.

**Dependencies:** [CEC_ENFORCEMENT_PLAN.md](CEC_ENFORCEMENT_PLAN.md), ADR-0016, ADR-0017
**Security implications:** governance bypass by unregistered/private capability creation.
**Acceptance criteria:**

- CEC checks run in CI;
- owner-layer violations are blocked;
- duplicate capability creation is flagged before merge.

**Validation criteria:**

- CI simulation tests;
- false-positive/false-negative review set;
- policy bypass tests.

---

### EPIC P1-E4 — Integration and Migration Alignment

**Goal:** align current implementations with canonical Phase 1 registry architecture without breaking working systems.

#### P1-E4 features and tasks

1. **F1.10 Existing local discovery registry adapter**
   - Task: map existing `ResourceRegistry` records to canonical entity schemas.
   - Task: preserve backward compatibility where needed.
2. **F1.11 Historical doc and contract reconciliation**
   - Task: mark old patterns as retired authority.
   - Task: update integration docs to reference canonical registry contracts.
3. **F1.12 Baseline migration checks**
   - Task: add migration tests for existing data snapshots.

**Dependencies:** P1-E1, P1-E2  
**Security implications:** migration data integrity and trust-state correctness.  
**Acceptance criteria:**

- existing discovery/registry data can be loaded/mapped without loss;
- canonical contracts become source of truth.

**Validation criteria:**

- migration tests;
- regression test suite pass;
- audit trace continuity checks.

---

## 2) Phase 1 Dependency Graph

`P1-E1 -> P1-E2 -> P1-E4`  
`P1-E1 -> P1-E3`  
`P1-E2 + P1-E3 -> Phase 1 Exit`

## 3) Phase 1 Exit Criteria

1. Canonical registry schemas implemented and validated.
2. Core registry command contracts live and tested.
3. CEC + owner-layer checks operational in CI.
4. Discovery-to-registry drift diagnostics functional.
5. Security and governance checks active (not deferred).
