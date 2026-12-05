<!-- markdownlint-disable MD013 MD024 -->

# Next Domain Recommendation

**Selected domain:** Context Library

**Status:** Recommended, ready for implementation planning

**Authority:** [MAESTRO-DOMAIN-MODEL.md](MAESTRO-DOMAIN-MODEL.md)

## Recommendation

Implement the Context Library as the next primary Maestro domain.

The Context Library is the most valuable next domain because it:

- directly composes with the completed Prompt Library;
- supports future Agent Profile data;
- reuses existing context-engine primitives;
- unlocks Workbench configuration;
- reduces later evidence and run-trace design risk;
- does not require managed-agent runtime approval;
- does not require Agent Profile activation;
- creates reusable, versioned data assets.

## Dependency Reduction

The Context Library reduces dependency risk by:

- defining context identity before Agent Profile binding;
- defining context classification before evidence capture;
- defining context freshness before run execution;
- defining context versioning before prompt/context comparison;
- defining context repository behavior before profile persistence;
- separating document, vocabulary, layout, and historical context concerns.

This prevents the Workbench from inventing ad hoc context data structures.

## Business Value

The Context Library enables:

- reusable context assets;
- owned and classified context;
- version comparison;
- stale-context detection;
- repeatable prompt/context composition;
- future knowledge-source reuse;
- profile-ready context references.

## Platform Leverage

The Context Library is reused by:

- Prompt Library preview;
- Agent Profile draft configuration;
- Workbench run configuration;
- evaluation datasets;
- evidence lineage;
- context-aware retrieval;
- run trace and audit.

## Reuse Potential

Reuse existing:

- DocumentContextBuilder;
- VocabularyStore;
- LayoutHintStore;
- HistoricalContextStore;
- ContextSerializer;
- prompt rendering patterns;
- registry and lifecycle patterns;
- SQLite repository patterns;
- event and audit patterns;
- application-shell patterns.

## Blocked Alternatives

Agent Profile implementation remains blocked until Agent Architecture,
Agent Profile Standard, lifecycle, authority, evidence, and approval governance
are ratified.

Knowledge Source implementation may follow Context Library but has additional
provenance, retrieval, and data-source dependencies.

## Readiness Decision

Ready for implementation planning.

It is not ready for agent runtime or profile execution.
