# ADR_PACKAGE

Phase 0 ADR backlog and status package.

## 1) Existing Accepted ADRs

| ADR | Decision | Status | Rationale | Impact |
|---|---|---|---|---|
| [0001](./docs/adr/0001-repository-purpose.md) | Repository purpose and boundaries | Accepted | Preserve Otto/Maestro boundary discipline | Baseline ownership |
| [0002](./docs/adr/0002-agent-profile-primary-object.md) | Agent Profile as primary governed object | Accepted | Enables reuse, trust, and composition | Drives Phase 2 schema |
| [0003](./docs/adr/0003-otto-first-capability-existence-check.md) | Operational CEC model | Accepted | Prevents duplication and misplacement | Requires enforcement tooling |
| [0004](./docs/adr/0004-registry-first-and-command-contracts.md) | Registry-first + command contract execution | Accepted | One executable path and identity model | Blocks direct endpoints |
| [0005](./docs/adr/0005-local-first-cloud-capable.md) | Local-first, cloud-capable posture | Accepted | Supports privacy and progressive adoption | Affects mode/federation design |
| [0006](./docs/adr/0006-platform-responsibility-boundary.md) | Otto infra vs Maestro intelligence | Accepted | Reduces layer drift | Required for placement decisions |
| [0007](./docs/adr/0007-human-ai-collaboration.md) | Human authorization of agent proposals | Accepted | Preserves accountability | Governs approval model |

## 2) Priority ADR Backlog (Phase 0 Close / Phase 1 Start)

| Proposed ADR | Status | Rationale | Impact |
|---|---|---|---|
| ADR-0008: Canonical Entity and Identity Model | Proposed | Formalize identity requirements from [ENTITY_CATALOG.md](../architecture/ENTITY_CATALOG.md) | Unblocks Phase 1 schema |
| ADR-0009: Lifecycle State Taxonomy and Transition Rules | Proposed | Formalize lifecycle transitions from [LIFECYCLE_CATALOG.md](../architecture/LIFECYCLE_CATALOG.md) | Unblocks registry and governance transitions |
| ADR-0010: Registry Ownership/Hosting and Synchronization Model | Proposed | Resolve Foundation open decisions for local/shared registry operation | Unblocks Phase 1/8 |
| ADR-0011: Minimum Local Sandbox Guarantees Matrix | Proposed | Resolve cross-OS guarantee baseline | Unblocks secure execution gating |
| ADR-0012: Data Classification and Provider Routing Policy | Proposed | Required for context/prompt/evaluation governance | Unblocks Phases 2–5 |
| ADR-0013: Evidence Validity and Expiration Policy | Proposed | Define trust promotion requirements and drift invalidation | Unblocks Phase 4/5 |
| ADR-0014: Approval Trigger and Scope Policy | Proposed | Standardize risk class to approval requirements | Unblocks governance enforcement |
| ADR-0015: Workflow Node Profile Binding Contract | Proposed | Formalize profile-version workflow composition rule | Unblocks Phase 6 |
| ADR-0016: Command-Boundary Enforcement Policy | Proposed | Ban direct endpoint execution paths and define exceptions | Unblocks shell/server hardening |
| ADR-0017: CEC Enforcement Tooling and CI Gate Policy | Proposed | Make CEC operational by policy | Unblocks Phase 1 governance gate |

## 3) ADR Sequencing Recommendation

1. Close ADR-0008, 0009, 0010, 0016, 0017 before or at Phase 1 start.
2. Close ADR-0011, 0012, 0014 before Phase 2 development freeze.
3. Close ADR-0013 before Phase 4 implementation complete.
4. Close ADR-0015 before Phase 6 implementation start.
