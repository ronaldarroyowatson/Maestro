<!-- markdownlint-disable MD013 MD024 -->

# Post-Context Capability Review

**Status:** Capability review

**Authority:** [CONTEXT-LIBRARY-HANDOFF.md](../historical/CONTEXT-LIBRARY-HANDOFF.md)

**Supporting authorities:**

- [PRIMARY-DOMAIN-HANDOFF.md](../historical/PRIMARY-DOMAIN-HANDOFF.md)
- [MAESTRO-DOMAIN-MODEL.md](MAESTRO-DOMAIN-MODEL.md)
- [DOMAIN-DEPENDENCY-ANALYSIS.md](../historical/DOMAIN-DEPENDENCY-ANALYSIS.md)
- [MAESTRO-CAPABILITY-MAP.md](MAESTRO-CAPABILITY-MAP.md)
- [IMPLEMENTATION-ROADMAP.md](docs/governance/IMPLEMENTATION-ROADMAP.md)
- [ROADMAP.md](ROADMAP.md)
- [AGENT-ARCHITECTURE.md](docs/governance/AGENT-ARCHITECTURE.md)

## 1. Implemented Capabilities

### Platform Foundation

- application shell;
- responsive navigation;
- design tokens and component foundations;
- accessible landmarks and live status;
- command-style UI dispatch;
- SQLite repository patterns;
- lifecycle and event infrastructure;
- validation and test harnesses.

### Registry Foundation

- provider and model registration;
- provider/model relationship metadata;
- registry lifecycle;
- duplicate detection;
- registry listing and health;
- registered resource events.

### Prompt Library

- create and update prompt drafts;
- immutable semantic versions;
- variable declaration;
- prompt preview;
- list and detail views;
- Draft, Shared, Deprecated, and Archived lifecycle;
- prompt event audit;
- command-style UI integration.

### Context Library

- create and update context drafts;
- immutable context versions;
- document, vocabulary, layout, and historical context;
- classification and freshness;
- context serialization;
- Context lifecycle and events;
- list and detail views;
- Prompt + Context preview composition;
- command-style UI integration.

## 2. Workflows Now Possible

The platform now supports:

1. Register a provider.
2. Register a model linked to a provider.
3. Inspect registry health.
4. Activate, deprecate, or retire a registry resource.
5. Create a prompt draft.
6. Edit a draft as a new version.
7. Preview prompt variables.
8. Share, deprecate, or archive a prompt.
9. Create a context draft.
10. Edit context as a new version.
11. Serialize context with exact metadata.
12. Combine an exact prompt and context version locally.
13. Inspect lifecycle and event data.

These are production foundations for future Workbench configuration.

## 3. Workflows Remain Incomplete

The following workflows remain incomplete:

- select and save multiple prompt/context configurations as sessions;
- compare prompt/context combinations;
- bind a context or prompt to an Agent Profile;
- select model bindings and tools;
- resolve effective permissions;
- execute a model or agent;
- inspect run traces;
- run test suites and benchmarks;
- evaluate evidence validity;
- approve or promote assets;
- compose workflows;
- suspend or retire an Agent Profile;
- monitor and recover operations.

No incomplete workflow is presented as a completed capability.

## 4. Future Domain Dependencies

### Workbench

Depends on:

- Prompt Library;
- Context Library;
- canonical registry;
- session and draft persistence;
- exact prompt/context version references;
- accessible composition UI;
- metadata and validation.

It does not require managed-agent runtime for an initial composition MVP.

### Agent Profile

Depends on:

- registry foundation;
- Prompt Library;
- Context Library;
- model binding;
- tool and command registry;
- permission model;
- evidence and trust;
- ratified Agent Architecture and Profile Standard.

Managed-agent runtime and promotion remain blocked.

### Evidence and Evaluation

Depends on:

- Agent Profile or binding identity;
- exact prompt/context versions;
- test suites;
- datasets;
- benchmark results;
- evidence storage and invalidation.

### Workflow Composition

Depends on:

- trusted profile versions;
- workbench configuration;
- evidence;
- approval;
- typed contracts;
- human gates.

### Operations

Depends on:

- governed execution;
- trust and approval;
- run trace;
- incident and rollback services;
- provider and model health.

## 5. Platform Gaps

Remaining gaps include:

- session and configuration persistence;
- profile binding;
- evidence store;
- trust record;
- approval service;
- effective-permission resolver;
- knowledge-source library;
- browser accessibility automation;
- Otto-owned persistence adapters;
- external Otto command-contract finalization.

## 6. Architectural Readiness

The platform is ready for a non-agent Workbench MVP.

The Workbench should:

- compose existing prompt and context assets;
- display exact versions;
- preview local composition;
- save a bounded session;
- validate assets and missing values;
- inspect metadata;
- remain independent of provider inference and agent execution.
