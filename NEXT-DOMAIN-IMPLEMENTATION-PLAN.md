<!-- markdownlint-disable MD013 MD024 -->

# Workbench Implementation Plan

**Status:** Recommendation for implementation planning

**Authority:** [NEXT-DOMAIN-JUSTIFICATION.md](NEXT-DOMAIN-JUSTIFICATION.md)

## 1. Domain Objective

Implement a non-agent Prompt and Context Composition Workbench.

The MVP allows users to:

- select a Prompt asset;
- select a Context asset;
- provide preview values;
- preview the exact composed input;
- inspect Prompt and Context metadata;
- save a composition session;
- reopen and modify a session;
- validate missing variables or stale context.

The Workbench does not execute providers or agents.

## 2. Scope

### In Scope

- Workbench navigation and layout;
- Prompt/Context asset selection;
- exact Prompt/Context version resolution;
- preview value editing;
- local Prompt + Context composition;
- session draft persistence;
- session metadata;
- asset validation;
- stale context and missing variable warnings;
- session list and reopen;
- error and retry states;
- keyboard and screen-reader support.

### Out of Scope

- provider inference;
- agent runtime;
- agent profile promotion;
- agent execution;
- agent delegation;
- orchestration;
- tool execution;
- workflow composition;
- approval;
- evidence and trust promotion;
- external retrieval;
- knowledge-source ingestion.

## 3. Screens

### Workbench Shell

- purpose: compose and inspect local assets;
- regions:
  - asset navigator;
  - Prompt inspector;
  - Context inspector;
  - preview;
  - session metadata;
- primary action: preview composition;
- secondary action: save session.

### Asset Selector

- purpose: choose exact Prompt and Context versions;
- shows lifecycle, owner, version, classification, and freshness;
- filters by name and lifecycle;
- excludes deprecated or archived assets from default selection.

### Preview

- purpose: show exact local composition;
- displays Prompt text;
- displays serialized Context;
- identifies Prompt/Context versions;
- highlights missing variables;
- identifies stale or missing context;
- never presents preview as provider output.

### Session List

- purpose: reopen saved compositions;
- fields: name, owner, prompt version, context version, updated state;
- actions: open, duplicate, archive.

### Session Detail

- purpose: inspect and edit a saved composition;
- shows exact asset versions;
- shows preview values and metadata;
- shows validation state;
- supports save and reset.

## 4. Domain Services

### Workbench Session Service

- create session;
- update draft;
- list sessions;
- get session;
- archive session.

### Workbench Resolver

- resolve exact Prompt version;
- resolve exact Context version;
- return missing asset and stale-context status.

### Workbench Validator

- validate selected assets;
- validate preview values;
- identify missing variables;
- identify stale context;
- reject conflicting lifecycle selections.

### Workbench Preview Service

- compose Prompt + Context locally;
- preserve exact versions;
- return deterministic preview;
- never invoke a provider or agent.

### Workbench Event Bus

- session created;
- session updated;
- session opened;
- session archived;
- preview composed;
- preview validation failed.

## 5. Entities

### Workbench Session

- `sessionId`;
- `sessionName`;
- `ownerId`;
- `promptId`;
- `promptVersion`;
- `contextId`;
- `contextVersion`;
- `previewValues`;
- `validationState`;
- `lifecycleState`;
- `contentHash`;
- timestamps.

### Workbench Selection

- Prompt identity and version;
- Context identity and version;
- selection source;
- validation status.

### Workbench Preview

- composed prompt;
- serialized context;
- exact asset versions;
- missing variables;
- stale-context status;
- metadata.

### Workbench Event

- event ID;
- event type;
- session identity;
- Prompt/Context versions;
- actor;
- timestamp;
- payload hash;
- reason.

## 6. Workflows

### Create Composition

Open Workbench -> Select Prompt -> Select Context -> Enter Preview Values ->
Validate -> Preview -> Save Session

### Reopen Session

Open Session -> Resolve Asset Versions -> Restore Values -> Validate -> Preview

### Missing Variable Recovery

Detect Missing Variable -> Highlight Field -> Enter Value -> Revalidate ->
Preview

### Stale Context Recovery

Detect Stale Context -> Explain Freshness -> Re-select or Explicitly Continue

### Archive Session

Open Session -> Choose Archive -> Confirm -> Archive -> Feedback

## 7. UX Considerations

- primary action is Preview or Save, depending on work stage;
- exact Prompt/Context versions remain visible;
- missing and stale state is specific;
- preview is visually distinct from provider output;
- asset names do not hide versions;
- unsaved session state is visible;
- reset requires confirmation;
- no execution or run controls appear;
- no approval UI is implied.

## 8. Accessibility Considerations

- complete keyboard navigation;
- visible focus;
- accessible names for asset selectors;
- live preview validation;
- status text alongside icons and color;
- labeled preview values;
- reflow for narrow layouts;
- zoom support;
- reduced-motion support;
- no focus loss after save or reselect.

## 9. Test Strategy

- create and reopen session;
- exact Prompt/Context version resolution;
- missing variable detection;
- stale context detection;
- prompt/context serialization;
- session persistence restart;
- invalid and malformed values;
- duplicate session names;
- lifecycle/archive behavior;
- event audit;
- UI keyboard flow;
- responsive layout;
- no provider or agent dispatch.

## 10. Acceptance Criteria

- one Prompt and one Context can be selected;
- exact versions are visible and persisted;
- preview is deterministic;
- missing variables are identified;
- stale context is identified;
- sessions can be saved, reopened, duplicated, and archived;
- no provider, agent, workflow, or approval action is available;
- UI operations use command-style dispatch;
- repository state survives restart;
- events are auditable;
- full test suite and accessibility baselines pass.
