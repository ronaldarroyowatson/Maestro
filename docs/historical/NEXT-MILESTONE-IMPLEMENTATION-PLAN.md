<!-- markdownlint-disable MD013 -->

# Next Milestone Implementation Plan

**Milestone:** Workbench-to-Agent Profile Draft Workflow Completion  
**Authority:** [USER-VALUE-GAP-ANALYSIS.md](../audits/USER-VALUE-GAP-ANALYSIS.md), [NEXT-MILESTONE-ANALYSIS.md](NEXT-MILESTONE-ANALYSIS.md), [ARCHITECTURE-LAWS.md](../architecture/ARCHITECTURE-LAWS.md)

## Objectives

1. enable builders to create Agent Profile drafts directly from Workbench sessions;
2. remove manual re-entry of prompt/context references between Workbench and Agent Profiles;
3. keep the workflow fully command-service-backed and parity-compliant.

## Scope

- extend Workbench UI with “Create profile draft” workflow controls;
- map selected Workbench session prompt/context references into profile-create payloads;
- require model-binding inputs needed for profile creation;
- navigate directly to created Agent Profile for immediate continuation.

## Dependencies

- existing command contracts:
  - `maestro.workbench.get`
  - `maestro.profile.create`
  - `maestro.context.get`
- existing Workbench and Agent Profile domain services.

## Screens

- [ui/maestro-shell/app.js](ui/maestro-shell/app.js)
  - add profile-creation inputs to the Workbench session form;
  - add `Create profile draft` action (`data-workbench-action=\"create-profile\"`);
  - execute command-backed creation and route to Agent Profiles detail.

## Command contracts

No new command IDs required. Workflow composes existing commands:

1. read session via `maestro.workbench.get`;
2. read context classification/freshness via `maestro.context.get`;
3. create profile via `maestro.profile.create`.

## Accessibility requirements

- all new controls are labeled form fields and keyboard operable;
- status/error output remains in existing live status regions;
- no state is conveyed by color alone.

## Acceptance criteria

1. user can create an Agent Profile draft from a saved Workbench session;
2. prompt/context references are transferred from session to profile payload;
3. created profile opens immediately in Agent Profiles view;
4. parity/governance validation remains passing.

## Test strategy

- `npm run typecheck`
- `npm test -- tests/maestro-ui-runtime.test.ts tests/command-architecture-parity.test.ts features/agent-profile/tests/agent-profile.test.ts`
- `npm run generate:parity`
- `npm run validate:governance`
