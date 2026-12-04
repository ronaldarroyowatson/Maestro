# ADR 0001: Repository Purpose and Boundaries

## Status

Accepted

## Context

Maestro is the AI capability and governance layer for Otto. It must not reimplement Otto infrastructure or own infrastructure semantics that belong in adjacent Otto repositories.

## Decision

Maestro owns providers, models, Agent Profiles, agents, prompts, contexts, tools, MCP semantics, evaluations, trust records, AI governance, workflows, experimentation, and AI orchestration.

Otto owns infrastructure, registry storage, discovery machinery, command infrastructure, state, events, runtime, logging, permissions, sandbox, and audit mechanisms.

This ADR is governed by [MAESTRO_FOUNDATION.md](../../MAESTRO_FOUNDATION.md) and is subordinate to it.

## Consequences

- Clear ownership boundaries across the Otto ecosystem
- Reduced duplication and drift across repositories
- Easier compatibility validation and upgrade paths
- Better traceability for commands, permissions, and runtime contracts
