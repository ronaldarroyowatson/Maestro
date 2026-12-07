<!-- markdownlint-disable MD013 MD024 -->

# Maestro Vertical Slice Recommendation

**Status:** Recommendation only

**Authority:** [POST-GOVERNANCE-READINESS-REVIEW.md](../audits/POST-GOVERNANCE-READINESS-REVIEW.md)

## Recommended Future Slice

The highest-value production-quality first vertical slice is:

### Register a Provider and Model, List the Registry, and Report Registry Health

No managed-agent behavior is involved.

## Why This Slice

It validates:

- canonical resource identity;
- provider/model relationships;
- owner and owner-layer metadata;
- discovery-to-registration transition;
- lifecycle state;
- duplicate detection;
- health and completeness reporting;
- repository persistence;
- domain events;
- service and validation layers;
- command-style read and write behavior.

It does not require:

- agent runtime;
- agent delegation;
- agent orchestration;
- agent approval;
- workflow execution;
- UI feature screens.

## Proposed Sequence

1. Discover or receive one provider/model resource.
2. Validate provider and model identity.
3. Register the provider and model.
4. Link model to provider.
5. Emit registration events.
6. Query provider and model list.
7. Detect duplicate registration.
8. Mark stale or deprecated resources.
9. Report registry health and completeness.

## Expected User or Operator Outcome

The operator can prove:

- what provider exists;
- what models belong to it;
- whether it is registered or only discovered;
- who owns it;
- whether it is active, deprecated, stale, or retired;
- how registration changed state;
- whether a duplicate or orphan exists.

## Why Not Agent Profile as the First Slice

The Agent Profile is the canonical Maestro product object, but its governance,
runtime, lifecycle, and approval boundaries are not yet ratified. Implementing
it now would couple registry code to blocked managed-agent behavior.

The provider/model registry is foundational and reusable across Agent Profiles
and other Maestro capabilities.

## Implementation Boundary

This slice may proceed after the registry foundation exists.

It must not include:

- Agent Profile activation;
- agent execution;
- agent approval;
- orchestration;
- workflow nodes;
- legacy product feature assumptions.
