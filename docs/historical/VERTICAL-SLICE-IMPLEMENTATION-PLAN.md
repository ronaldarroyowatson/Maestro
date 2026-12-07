<!-- markdownlint-disable MD013 MD024 -->

# Vertical Slice Implementation Plan

**Status:** Ready for implementation

**Authority:** [VERTICAL-SLICE-RECOMMENDATION.md](VERTICAL-SLICE-RECOMMENDATION.md)

## Selected Slice

### Register a Provider and Model, List the Registry, and Report Registry Health

## Why It Was Selected

The slice is the smallest complete path that proves the canonical Maestro
architecture without managed-agent runtime approval.

It validates:

- canonical resource identity;
- provider/model relationships;
- owner and owner-layer metadata;
- discovery and registered states;
- duplicate detection;
- lifecycle transitions;
- repository persistence;
- service and validation layers;
- typed command-style dispatch;
- application-shell navigation;
- accessible registry UX;
- error and recovery behavior.

## Business Value

The result provides the platform with:

- authoritative provider registration;
- canonical model registration;
- provider-to-model relationship visibility;
- registry health summaries;
- lifecycle and provenance state;
- foundation data for future Agent Profiles;
- foundation data for workbench and trust views.

## Scope

### In Scope

- provider registration;
- model registration linked to provider;
- registry list and filter;
- registry detail lookup;
- registry health summary;
- duplicate detection;
- lifecycle activation, deprecation, and retirement;
- accessible shell navigation;
- inline success and error feedback;
- automated tests.

### Out of Scope

- managed agents;
- Agent Profile runtime;
- provider inference;
- model execution;
- agent approval;
- agent orchestration;
- workflow nodes;
- legacy display-management screens;
- analytics or dashboards.

## Implementation Sequence

1. Extend the canonical registry command manifest.
2. Add a local registered-command gateway in the Maestro UI server.
3. Add provider/model registration views to the existing shell.
4. Connect UI actions to registry commands.
5. Add validation and inline recovery.
6. Add keyboard and screen-reader behavior.
7. Add service, command, and UI tests.
8. Run full validation.
9. Produce the UX and architecture handoff.

## Service Architecture

```text
Registry Screen
  -> Registered Command Gateway
  -> Canonical Registry Service
  -> Canonical Registry Validator
  -> Canonical Registry Store
  -> SQLite
```

Domain events emit after registration and lifecycle changes.

## UI Architecture

The Registry Browser is an existing shell destination. It will contain:

- registry health summary;
- provider/model registration form;
- resource table;
- lifecycle status;
- owner and owner-layer metadata;
- provider/model relationship;
- error and success announcements.

The UI will not calculate registry policy or persistence.

## Acceptance Criteria

- Provider and model can be registered.
- Model metadata identifies its provider.
- Duplicate provider/model combinations are rejected.
- Registry list returns canonical records.
- Registry health reports total and lifecycle/health counts.
- Lifecycle transitions follow allowed states.
- UI can complete create and list operations.
- UI handles validation and repository errors.
- Keyboard users can complete all controls.
- Status is visible with text and semantic state.
- Existing runtime behavior remains passing.
- No agent or approval behavior is introduced.
