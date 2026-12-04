# ADR 0007: Human Authorization for Agent Proposals

## Status

Accepted

## Context

Agents can assist with discovery, testing, architecture, and change proposals but must not authorize their own work.

## Decision

Agents propose version-specific changes with rationale and evidence. A human author accepts or rejects the proposal. Pre-authorized autonomy is permitted only through a scoped, expiring, human-approved policy.

## Consequences

- proposal provenance is visible;
- agents cannot self-approve or widen authority;
- separation of duties applies to mixed agent/human proposals;
- approval automation bias and responsibility laundering are explicit security concerns.
