<!-- markdownlint-disable MD013 -->

# Next Milestone Implementation Plan

**Milestone:** Agent Profile Trust-State Hardening and Evidence Drift Invalidation  
**Authority:** [AGENT-PROFILE-CAPABILITY-AUDIT.md](AGENT-PROFILE-CAPABILITY-AUDIT.md), [CAPABILITY-COMPLETENESS-MATRIX.md](CAPABILITY-COMPLETENESS-MATRIX.md), [PHASE_2_BACKLOG.md](PHASE_2_BACKLOG.md), [ARCHITECTURE-LAWS.md](ARCHITECTURE-LAWS.md)

## Objectives

1. add explicit trust-state metadata to profile versions;
2. invalidate attached evidence metadata when governed profile inputs drift;
3. expose trust state and invalidation results in Agent Profiles UI;
4. preserve command-service-first architecture and 100% parity enforcement.

## Scope

- extend profile model for trust-state and invalidation reasons;
- extend profile service to compute trust state and drift invalidation;
- extend validator coverage for trust-state metadata rules;
- extend profile tests for drift invalidation behavior;
- update Agent Profiles metadata panel to display trust state and invalidation reasons.

## Dependencies

- existing profile commands (`maestro.profile.create|update|list|get|sandbox`);
- existing profile repository/version history semantics;
- architecture and governance validation checks.

## Screens

- [ui/maestro-shell/app.js](ui/maestro-shell/app.js)
  - show trust-state output;
  - show evidence invalidation reasons;
  - keep form and status interactions keyboard-accessible and command-backed.

## Services

- [features/agent-profile/services/profile-service/index.ts](features/agent-profile/services/profile-service/index.ts)
  - trust-state projection;
  - drift invalidation when model/prompt/context/tool/permission contracts change.
- [features/agent-profile/services/profile-validator/index.ts](features/agent-profile/services/profile-validator/index.ts)
  - trust-state/invalidation metadata validation.

## Data models

- [features/agent-profile/models/types.ts](features/agent-profile/models/types.ts)
  - `trustState`;
  - `evidenceInvalidationReasons`.

## Command contracts

No new command IDs. Existing profile commands remain authoritative.

## Accessibility requirements

- new trust/invalidation metadata is text-rendered, not color-only;
- all updates remain available via live status messaging and keyboard flow.

## Acceptance criteria

1. profile versions include trust-state metadata;
2. evidence metadata is invalidated on governed drift inputs;
3. invalidation reasons are persisted and surfaced in UI;
4. parity and governance checks remain passing.

## Test strategy

- `npm run typecheck`
- `npm test -- features/agent-profile/tests/agent-profile.test.ts tests/command-architecture-parity.test.ts tests/maestro-ui-runtime.test.ts`
- `npm run generate:parity`
- `npm run validate:governance`
