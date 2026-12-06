<!-- markdownlint-disable MD013 -->

# Next Milestone Implementation Plan

**Milestone:** Agent Profile Promotion and Trust-Readiness Foundations  
**Authority:** [NEXT-MILESTONE-ANALYSIS.md](NEXT-MILESTONE-ANALYSIS.md), [PHASE_2_BACKLOG.md](PHASE_2_BACKLOG.md), [ARCHITECTURE-LAWS.md](ARCHITECTURE-LAWS.md), [AI_AGENT.md](AI_AGENT.md)

## Objectives

1. strengthen profile version lineage and immutable non-draft behavior;
2. support draft branching from non-draft profile versions;
3. add promotion-readiness metadata driven by governance artifacts;
4. preserve command-service-first architecture and 100% GUI/CLI parity.

## Scope

- Agent Profile domain model and service enhancements for lineage/readiness.
- Agent Profile UI metadata and authoring flow enhancements.
- Domain and UI tests for branching/readiness behavior.
- Documentation updates (capability map, roadmap, milestone reports, handoff).

## Dependencies

- existing profile domain contracts (`maestro.profile.create|update|list|get|sandbox`);
- Prompt/Context repositories for reference validation reuse;
- architecture/parity governance tooling.

## Screens

- [ui/maestro-shell/app.js](ui/maestro-shell/app.js): Agent Profiles panel
  - add change summary input;
  - add governance artifact fields (evidence references, approval reference);
  - surface parent-version lineage and promotion-readiness state.

## Services

- [features/agent-profile/services/profile-service/index.ts](features/agent-profile/services/profile-service/index.ts)
  - branch non-draft updates into new draft versions;
  - compute promotion-readiness projection from lifecycle + artifacts.
- [features/agent-profile/services/profile-validator/index.ts](features/agent-profile/services/profile-validator/index.ts)
  - validate governance artifact structures and change summary constraints.
- [features/agent-profile/services/profile-repository/index.ts](features/agent-profile/services/profile-repository/index.ts)
  - deterministic latest-version retrieval order.

## Data models

- [features/agent-profile/models/types.ts](features/agent-profile/models/types.ts)
  - `governanceArtifacts` metadata;
  - `parentProfileVersion` lineage pointer;
  - `changeSummary`;
  - `promotionReadiness` projection.

## Command contracts

No new command IDs in this milestone. Existing contracts remain authoritative:

- `maestro.profile.create`
- `maestro.profile.update`
- `maestro.profile.list`
- `maestro.profile.get`
- `maestro.profile.sandbox`

Payload usage is extended through existing `profile` object fields.

## Accessibility requirements

- new form fields retain visible labels and keyboard operation;
- status and validation feedback remains in live regions;
- new readiness metadata is text-visible (not color-only).

## Acceptance criteria

1. updating a non-draft profile creates a new draft branch with lineage metadata;
2. non-draft versions remain immutable;
3. promotion-readiness metadata is returned via profile reads;
4. UI surfaces lineage/readiness/governance metadata;
5. command parity and governance validation remain at 100%;
6. targeted tests cover new branching and readiness behavior.

## Test strategy

- unit/domain tests in [features/agent-profile/tests/agent-profile.test.ts](features/agent-profile/tests/agent-profile.test.ts);
- architecture and parity validation:
  - `npm run generate:parity`
  - `npm run validate:architecture`
  - `npm run validate:governance`
- type checks and focused UI/runtime tests as needed.

## Governance requirements

- no UI-owned business logic;
- no repository imports in UI;
- all GUI behavior through command contracts;
- no new private command gateways;
- unchanged parity thresholds (warning <95%, failure <90%).
