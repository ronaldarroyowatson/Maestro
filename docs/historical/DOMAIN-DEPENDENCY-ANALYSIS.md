<!-- markdownlint-disable MD013 MD024 -->

# Maestro Domain Dependency Analysis

**Status:** Planning analysis

**Authority:** [MAESTRO-DOMAIN-MODEL.md](MAESTRO-DOMAIN-MODEL.md)

**Supporting authorities:**

- [PRIMARY-DOMAIN-HANDOFF.md](PRIMARY-DOMAIN-HANDOFF.md)
- [MAESTRO_EXECUTION_PLAN.md](MAESTRO_EXECUTION_PLAN.md)
- [ROADMAP.md](ROADMAP.md)
- [ENTITY_CATALOG.md](../architecture/ENTITY_CATALOG.md)
- [LIFECYCLE_CATALOG.md](../architecture/LIFECYCLE_CATALOG.md)
- [AGENT-ARCHITECTURE.md](docs/governance/AGENT-ARCHITECTURE.md)
- [AGENT-PROFILE-STANDARD.md](docs/governance/AGENT-PROFILE-STANDARD.md)

## 1. Completed Foundations

### Platform Foundation

- application shell;
- design tokens and component classes;
- navigation and responsive behavior;
- accessibility baseline;
- command-style UI gateway;
- validation and test infrastructure.

### Registry Foundation

- canonical provider/model registry concepts;
- resource lifecycle;
- owner and owner-layer metadata;
- SQLite repository;
- duplicate detection;
- health and lifecycle events.

### Prompt Library Domain

- persisted prompt assets;
- immutable prompt versions;
- Draft/Shared/Deprecated/Archived lifecycle;
- prompt validation;
- prompt preview;
- prompt events;
- application-shell integration.

These foundations prove that domain services, repositories, validation, events,
UI, command-style dispatch, and tests can work together.

## 2. Remaining Domain Dependencies

```text
Prompt Library
  └── Context Library
      ├── Agent Profile
      ├── Prompt + Context Binding
      └── Workbench Configuration

Canonical Registry
  ├── Provider
  ├── Model
  ├── Context
  ├── Prompt
  ├── Tool
  ├── Knowledge Source
  └── Agent Profile

Agent Profile
  ├── Model Binding
  ├── Prompt Version
  ├── Context Version
  ├── Tool Grants
  ├── Knowledge Source
  ├── Permission Profile
  ├── Evidence
  └── Trust Record

Evidence
  ├── Test Suite
  ├── Evaluation
  ├── Benchmark
  └── Prompt/Context/Model Binding Versions

Trust
  ├── Evidence
  ├── Approval
  ├── Policy
  └── Lifecycle

Workflow
  ├── Agent Profiles
  ├── Context
  ├── Prompt
  ├── Tools
  └── Human Gates
```

## 3. Shared Entities

The following entities appear across multiple domains:

- `ownerId`;
- `ownerLayer`;
- `contentHash`;
- `semantic version`;
- `lifecycleState`;
- `registry identity`;
- `promptId` and `promptVersion`;
- `contextId` and `contextVersion`;
- `providerId` and `modelId`;
- `toolId` and `commandVersion`;
- `knowledgeSourceId`;
- `evidenceId`;
- `trustRecordId`;
- `approvalId`;
- `eventId`;
- `correlationId`;
- timestamps and provenance.

Shared entities must be defined once and referenced by version. UI
implementations must not create separate copies.

## 4. Reusable Services

### Registry Services

- resource registration;
- resource lookup;
- lifecycle transitions;
- duplicate detection;
- health and completeness summaries;
- registry event publication.

### Prompt Services

- prompt persistence;
- prompt versioning;
- prompt rendering;
- prompt lifecycle;
- prompt event publication.

### Context Services

Existing context primitives provide:

- document context;
- vocabulary;
- layout hints;
- historical context;
- serialized context.

These primitives require persistence, lifecycle, validation, and a repository
to become a reusable Maestro domain.

### Shared Platform Services

- application shell;
- navigation;
- command-style dispatch;
- validation;
- SQLite repository;
- event bus;
- audit history;
- security/sandbox primitives.

## 5. Platform Impacts

### Immediate

- Context Library becomes the next Maestro asset domain;
- future Agent Profile creation can reference prompt and context versions;
- Workbench configuration gains canonical data;
- evidence and evaluation can identify context versions;
- retrieval and knowledge behavior can reuse context identity.

### Medium Term

- Tool and MCP registry assets become profile dependencies;
- Agent Profile becomes a real aggregate;
- trust and evidence attach to exact profile/binding/context versions;
- workflows reference proven profiles;
- operations gains traces and rollback targets.

### Long Term

- workflow composition;
- governed execution;
- federated registry;
- profile marketplace;
- cross-product reuse;
- incident and trust operations.

## 6. Remaining Blockers

### Agent and Profile Blockers

Agent architecture and profile governance remain ratification-dependent:

- managed-agent runtime;
- agent delegation;
- agent orchestration;
- agent-to-agent workflow execution;
- Agent Profile promotion;
- production approval.

### Evidence and Trust Blockers

- canonical evidence store;
- test suite and benchmark contracts;
- evidence validity and invalidation;
- trust lifecycle transition service;
- approval and separation-of-duty policy.

### Infrastructure Blockers

- Otto-owned persistence adapter;
- canonical command-service registration for all new domain operations;
- browser accessibility automation;
- contract drift testing;
- federated registry synchronization.

## 7. Dependency-Reduction Decision

Context Library should be implemented next because it:

- has the smallest unresolved dependency chain;
- directly supports the completed Prompt Library;
- reuses existing context-engine primitives;
- unlocks Agent Profile data composition;
- does not require managed-agent runtime;
- does not require evidence or trust approval;
- establishes the data shape needed for the Workbench.
