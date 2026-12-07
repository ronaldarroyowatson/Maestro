<!-- markdownlint-disable MD013 MD024 -->

# Maestro Domain Implementation Analysis

**Authority:** [MAESTRO-DOMAIN-MODEL.md](MAESTRO-DOMAIN-MODEL.md)

**Supporting authorities:**

- [MAESTRO_FOUNDATION.md](MAESTRO_FOUNDATION.md)
- [PRODUCT_REQUIREMENTS.md](PRODUCT_REQUIREMENTS.md)
- [ARCHITECTURE.md](ARCHITECTURE.md)
- [ROADMAP.md](ROADMAP.md)
- [MAESTRO_EXECUTION_PLAN.md](MAESTRO_EXECUTION_PLAN.md)
- [ENTITY_CATALOG.md](../architecture/ENTITY_CATALOG.md)
- [LIFECYCLE_CATALOG.md](../architecture/LIFECYCLE_CATALOG.md)

## Domain Review

### Core Domain

The core Maestro domain is the Registry and Agent Capability Domain.

The enabling foundation is the registry: providers, models, Agent Types,
profiles, tools, MCP servers, contexts, prompts, knowledge sources, workflows,
and commands require canonical identity, lifecycle, owner, provenance, and
version semantics.

The primary governed business object is the Agent Profile.

### Supporting Domains

1. Provider and Model Configuration
2. Prompt, Context, and Knowledge Configuration
3. Tool and Command Grants
4. Evaluation and Evidence
5. Trust and Approval
6. Run and Trace
7. Workflow Composition
8. Operations and Audit

### Shared Entities

The shared entities are:

- Registry Entry
- Provider
- Model
- Agent Type
- Agent Profile
- Model Binding
- Prompt
- Context
- Knowledge Source
- Tool
- Command
- Lifecycle State
- Owner
- Evidence
- Trust Record
- Approval

### Domain Dependencies

```text
Registry
  -> Provider and Model
  -> Agent Profile
  -> Prompt and Context
  -> Tool and Command
  -> Evidence and Trust
  -> Workflow
  -> Run and Operations
```

An Agent Profile depends on registry identities and version references. Evidence
depends on exact profile and binding versions. Trust depends on evidence.
Workflows depend on trusted profile versions. Execution depends on profile
grants and Otto infrastructure.

### Foundational Business Objects

The foundational business objects are:

- Registry Entry
- Agent Profile
- Model Binding
- Agent Profile Lifecycle
- Profile Version
- Profile Validation Result
- Profile Audit Event

The Agent Profile is selected for the first vertical slice because it is the
canonical object identified by the Foundation and PRD.

## Why This Is the Correct Implementation Target

The Agent Profile Registry slice is correct because it:

- directly implements the Foundation's primary object;
- precedes the Workbench tracer bullet;
- creates a reusable version and lifecycle model;
- proves registry, service, repository, event, validation, UI, and audit layers
  together;
- provides the data base for prompt, tool, context, model, evidence, and trust
  relationships;
- avoids speculative workflows, dashboards, and execution features;
- uses existing repository conventions and SQLite patterns;
- provides measurable failure and recovery behavior.

## Authority and Assumption Resolution

The repository does not contain `PROJECT-VISION.md`. The legacy planning
documents use content, display, schedule, and organization assumptions that are
not Maestro authority. This analysis therefore uses:

- MAESTRO Foundation;
- Maestro PRD;
- Maestro Architecture;
- Maestro domain model;
- Entity and lifecycle catalogs;
- Maestro execution plan and roadmap;
- AI implementation and UX governance.

## Selected Vertical Slice

The first complete workflow is:

Create Agent Profile Draft -> Validate -> Save -> List -> Open -> Update Draft.

This slice demonstrates:

- domain types;
- profile lifecycle;
- immutable versioning;
- validation;
- SQLite repository;
- application service;
- domain events and audit;
- command-style UI dispatch;
- accessible workbench presentation;
- normal and failure handling;
- focused tests.

## Excluded Work

This slice does not implement:

- provider account discovery;
- provider or model adapters;
- profile execution;
- evidence and benchmarks;
- trust promotion;
- approval;
- workflow composition;
- legacy organization/location/display/scheduling assumptions;
- dashboards or analytics;
- authentication UI.
