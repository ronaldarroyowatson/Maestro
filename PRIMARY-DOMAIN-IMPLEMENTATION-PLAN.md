<!-- markdownlint-disable MD013 MD024 -->

# Primary Domain Implementation Plan

**Selected domain:** Prompt Library

**Authority:** [PRIMARY-DOMAIN-SELECTION.md](PRIMARY-DOMAIN-SELECTION.md)

## Objectives

- create a canonical persisted Prompt entity;
- implement versioned lifecycle behavior;
- reuse existing prompt rendering and version primitives;
- provide a complete create/preview/save/share/list/open workflow;
- integrate with the Maestro application shell;
- preserve audit and lifecycle events;
- avoid agent runtime and approval behavior.

## Scope

### In Scope

- prompt draft creation;
- prompt draft editing;
- semantic versioning;
- variable declaration;
- prompt preview;
- prompt list and search;
- prompt detail;
- Share, Deprecate, and Archive transitions;
- immutable version history;
- validation;
- repository persistence;
- domain events;
- command-style UI dispatch;
- accessibility;
- test coverage.

### Out of Scope

- provider inference;
- agent profile binding;
- managed-agent runtime;
- agent delegation;
- orchestration;
- workflow nodes;
- Evaluated or Approved lifecycle transitions;
- human approval automation;
- analytics;
- legacy display-management features.

## Domain Entities

### Prompt Asset

- `promptId`;
- `promptName`;
- `ownerId`;
- `title`;
- `template`;
- `variables`;
- `intendedUse`;
- `prohibitedUse`;
- `knownLimitations`;
- `lifecycleState`;
- `promptVersion`;
- `contentHash`;
- timestamps.

### Prompt Version

- prompt ID;
- semantic version;
- serialized prompt;
- content hash;
- component versions;
- created and updated timestamps.

### Prompt Event

- event ID;
- event type;
- prompt ID and version;
- actor;
- timestamp;
- payload hash;
- reason.

## Lifecycle

```text
Draft -> Shared -> Deprecated -> Archived
```

Evaluated and Approved transitions are blocked pending evidence and approval
governance.

## State Transition Rules

- Create starts a Draft version.
- Edit Draft creates a new patch version.
- Shared is available for reuse.
- Editing Shared creates a new Draft version.
- Deprecated remains available for audit but not new reuse.
- Archived is terminal.
- Promoted/evaluated/approved states are not implemented.

## Services

- Prompt Library service;
- prompt validator;
- prompt repository;
- prompt event bus;
- existing prompt template manager;
- existing prompt versioning;
- existing prompt context injector.

## Repositories

SQLite tables:

- `prompt_versions`;
- `prompt_events`.

The repository persists immutable versions and append-only events.

## Workflows

### Create Prompt

Create -> Validate -> Save Draft -> Preview -> Share -> Feedback

### Edit Prompt

Open -> Edit -> Validate -> Save New Version -> Preview -> Feedback

### Retire Prompt

Open -> Deprecate -> Confirm -> Archive or remain deprecated

## UX Considerations

- clear primary action;
- prompt name and owner remain visible;
- template and variables are editable in one focused view;
- preview is one action away;
- lifecycle state is visible;
- deprecated and archived prompts cannot be accidentally reused;
- list is searchable;
- error messages preserve draft values.

## Accessibility

- full keyboard operation;
- visible focus;
- labeled fields;
- live save, share, deprecate, and archive feedback;
- status text alongside badges;
- no reliance on color;
- responsive form and table layout;
- reduced motion support.

## Test Requirements

- create draft;
- render preview;
- update draft creates new version;
- duplicate names are allowed only when explicitly scoped;
- shared prompt cannot be mutated in place;
- lifecycle transition rules;
- invalid template or secret-like content;
- missing variables;
- repository restart;
- event append;
- UI create/list/share flows;
- UI failure and retry.

## Acceptance Criteria

- a prompt draft can be created and saved;
- a prompt draft can be previewed and updated;
- update creates a new version;
- list and detail views expose lifecycle;
- shared prompts are visible and reusable;
- deprecation and archival prevent new reuse;
- audit events are persisted;
- UI works by keyboard;
- no agent runtime or approval behavior is introduced;
- full test suite passes.
