<!-- markdownlint-disable MD013 MD024 -->

# Context Library Implementation Plan

**Status:** Implementation-ready planning document

**Authority:** [NEXT-DOMAIN-RECOMMENDATION.md](NEXT-DOMAIN-RECOMMENDATION.md)

## 1. Objectives

- create canonical reusable context assets;
- preserve context provenance, owner, classification, and freshness;
- provide versioned document, vocabulary, layout, and historical context;
- integrate context with prompt preview;
- establish the foundation for Agent Profile context references;
- reuse existing context-engine primitives;
- avoid agent runtime and approval behavior.

## 2. Scope

### In Scope

- context library create/list/get/update/archive;
- document context;
- vocabulary entries;
- layout hints;
- bounded historical context;
- context serialization;
- freshness status;
- prompt/context preview composition;
- lifecycle events;
- repository persistence;
- command-style dispatch;
- application-shell integration;
- validation and test coverage.

### Out of Scope

- managed-agent runtime;
- Agent Profile activation;
- evidence and trust promotion;
- knowledge-source retrieval;
- external data ingestion;
- provider inference;
- agent delegation or orchestration;
- approval automation.

## 3. Screens

### Context Library

- purpose: find reusable context assets;
- primary action: create context;
- status: Draft, Shared, Deprecated, Archived;
- fields: name, owner, source, classification, freshness;
- actions: open, share, deprecate, archive.

### Context Editor

- purpose: configure one context version;
- sections:
  - document context;
  - vocabulary;
  - layout hints;
  - historical context;
  - classification and provenance.
- primary action: save new draft version;
- secondary action: preview.

### Context Preview

- purpose: show the exact serialized context;
- inputs: document text or bounded context values;
- output: serialized context and metadata;
- status: freshness and missing required fields.

### Prompt with Context Preview

- purpose: prove Prompt + Context composition;
- inputs: prompt ID/version and context ID/version;
- output: composed preview;
- no provider execution.

## 4. Services

- Context Library service;
- Context Library validator;
- Context repository;
- Context event bus;
- Document context builder;
- Vocabulary store;
- Layout hint store;
- Historical context store;
- Context serializer;
- Prompt/Context composition preview.

## 5. Entities

### Context Asset

- `contextId`;
- `contextName`;
- `ownerId`;
- `sourceId`;
- `classification`;
- `freshnessTimestamp`;
- `lifecycleState`;
- `contextVersion`;
- `contentHash`;
- timestamps.

### Document Context

- `documentId`;
- `text`;
- `pageNumber`;
- `sourceVersion`;

### Vocabulary Entry

- `term`;
- `definition`;
- `classification`;
- `sourceVersion`.

### Layout Hint

- `name`;
- `value`;
- `scope`;

### Historical Context

- `runId`;
- `summary`;
- `timestamp`;
- `retentionState`.

### Context Event

- event ID;
- event type;
- context ID/version;
- actor;
- timestamp;
- payload hash;
- reason.

## 6. Workflows

### Create Context

Create -> Configure -> Classify -> Validate -> Preview -> Save Draft

### Update Context

Open -> Edit -> Validate -> Save New Version -> Preview

### Share Context

Select -> Verify provenance -> Confirm -> Shared

### Retire Context

Select -> Deprecate -> Confirm -> Archive

### Prompt/Context Preview

Select Prompt -> Select Context -> Resolve versions -> Preview composition

## 7. UX Considerations

- context purpose is visible before editing;
- classification and freshness are always visible;
- each context section has one responsibility;
- long documents remain bounded and scrollable;
- secret values are rejected or excluded;
- stale context is visually distinct from missing context;
- preview identifies exact prompt/context versions;
- destructive retirement requires confirmation;
- unsaved edits remain visible.

## 8. Accessibility Considerations

- labels remain visible;
- keyboard editing and navigation;
- visible focus;
- screen-reader names for file-like and context inputs;
- status text alongside badges;
- table headers and relationships;
- live preview announcements only when useful;
- text reflow at 200 percent zoom;
- reduced motion and forced-colors support.

## 9. Test Strategy

Tests must cover:

- create and update context;
- version increment;
- document, vocabulary, layout, and historical context;
- serialization;
- stale and missing context;
- secret-like content rejection;
- lifecycle transitions;
- repository restart;
- event history;
- prompt/context preview composition;
- duplicate context names;
- malformed input;
- UI keyboard and error flows.

## 10. Acceptance Criteria

- a context asset can be created and persisted;
- context versions are immutable after sharing;
- context classification and freshness are explicit;
- prompt/context preview is reproducible;
- context lifecycle transitions are validated;
- stale and missing context are distinguishable;
- repository and event state survive restart;
- UI can complete create, preview, share, deprecate, and archive flows;
- no managed-agent runtime or approval behavior is introduced;
- full tests and typecheck pass.
