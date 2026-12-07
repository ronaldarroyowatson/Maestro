<!-- markdownlint-disable MD013 -->

# Next Sprint Implementation Plan

**Sprint target:** Agent Profile Draft Management  
**Authority:** [NEXT-SPRINT-RECOMMENDATION.md](NEXT-SPRINT-RECOMMENDATION.md), [MAESTRO-DOMAIN-MODEL.md](MAESTRO-DOMAIN-MODEL.md), [ARCHITECTURE-LAWS.md](../architecture/ARCHITECTURE-LAWS.md)

## Scope

- Agent Profile draft domain service and repository completion.
- Command contracts:
  - `maestro.profile.create`
  - `maestro.profile.update`
  - `maestro.profile.list`
  - `maestro.profile.get`
  - `maestro.profile.sandbox`
- Agent Profiles GUI panel consuming only command contracts.
- Command parity/governance/test updates.

## Screens

- Agent Profiles list/detail panel.
- Agent Profile draft create/edit form.
- Profile metadata/inspection panel.

## Services

- Agent Profile service for draft lifecycle.
- Existing Prompt/Context stores for reference validation reuse.
- Otto command-service handler integration.

## Entities

- Agent Profile draft aggregate.
- Model Binding metadata.
- Prompt/Context version references.
- Permission profile defaults (default deny baseline).
- Profile lifecycle event records.

## Workflows

1. Create draft profile from existing prompt/context versions.
2. Update draft as versioned patch.
3. Inspect and list profiles.
4. Transition draft to Sandboxed Testing.

## UX considerations

- Clear non-executing labeling.
- Exact prompt/context version visibility.
- Explicit lifecycle state visibility.
- No runtime/approval/delegation controls.

## Accessibility considerations

- Form labels and keyboard operability.
- Live status region for command outcomes.
- Text-visible lifecycle badges and metadata.
- Responsive single-column fallback at narrow widths.

## Test strategy

- Unit/domain tests for create/update/sandbox/persistence/failure modes.
- Command-service integration tests for new profile commands.
- GUI runtime tests for Agent Profiles panel and command routing.
- Architecture/parity/governance validation checks.

## Readiness validation gates

- Architecture readiness: pass `validate:architecture`.
- Governance readiness: pass `validate:governance`.
- Command-service readiness: all new schemas + handlers + generated surfaces present.
- Domain readiness: profile tests pass.
- Test readiness: no parity or contract regression.
