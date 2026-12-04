# ADR 0002: Agent Profile as the Primary Governed Object

## Status

Accepted

## Context

The Foundation requires a stable unit that can be tested, benchmarked, approved, reused, promoted, and retired.

## Decision

Use the Agent Profile as the primary governed object. Separate Agent Type, Agent Profile, Model Binding, and Agent Instance.

Promoted profiles are immutable and evidence-linked. Workflows compose profile versions and do not replace profiles.

## Consequences

- Profile lifecycle and evidence become first-class contracts.
- Binding changes invalidate or trigger re-evaluation.
- Workflow nodes reference profile versions.
- Profile and workflow schemas must remain composable.
