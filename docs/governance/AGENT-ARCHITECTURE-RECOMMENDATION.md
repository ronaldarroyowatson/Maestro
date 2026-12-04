<!-- markdownlint-disable MD013 MD024 -->

# Agent Architecture Ratification Recommendation

**Decision status:** Recommendation

**Authority:** [AGENT-ARCHITECTURE.md](AGENT-ARCHITECTURE.md)

## Recommendation

Maestro must treat Agent Architecture and the Agent Profile Standard as
prerequisites before implementing managed-agent runtime behavior, agent
delegation, workflow nodes, or production agent promotion.

Implementation should pause for:

- agent taxonomy;
- authority and escalation model;
- communication contracts;
- lifecycle and promotion rules;
- Agent Profile schema ratification;
- agent creation and retirement process.

## Why It Is a Prerequisite

1. Agent identity and profile are foundational entities in the Maestro domain
   model.
2. Workflows compose Agent Profile versions, not ad hoc agent implementations.
3. Agent authority affects policy, sandbox, approval, evidence, and audit.
4. Orchestrators and sub-agents can widen authority if delegation is implicit.
5. Agent communication determines event, retry, escalation, and replay behavior.
6. Agent lifecycle determines trust and production eligibility.
7. Agent overlap creates duplication and responsibility ambiguity.

## What May Proceed Before Ratification

Read-only registry and schema design may proceed if it:

- does not grant agent execution authority;
- does not activate managed agents;
- does not bypass command contracts;
- does not infer trust or approval;
- remains an implementation draft linked to the pending ratification.

The following may proceed as documentation or data-model work:

- Agent Profile entity and type definitions;
- registry relationship design;
- lifecycle and state-transition validation;
- CEC and duplicate detection rules;
- audit event schemas.

## What Must Pause

Do not implement or activate:

- managed runtime agents;
- orchestrator agents;
- sub-agent delegation;
- agent self-approval;
- workflow agent nodes;
- production profile promotion;
- agent-to-agent direct execution;
- ad hoc agent communication channels;
- agent-owned policy or audit state.

## Risks of Not Pausing

- agents duplicate existing domain services;
- agent authority becomes ambient;
- profile and runtime identity diverge;
- workflow nodes execute unverified profiles;
- approval and audit are bypassed;
- tests validate implementation details instead of governed behavior;
- retrospective refactoring becomes more expensive.

## Ratification Gates

Agent implementation may resume when:

- [ ] Agent Architecture is approved;
- [ ] Agent Profile Standard is approved;
- [ ] Agent Creation Process is approved;
- [ ] reference profiles are reviewed;
- [ ] authority and separation-of-duty decisions are ratified;
- [ ] registry and lifecycle schemas are aligned;
- [ ] command and event contracts exist;
- [ ] sandbox and approval integration tests exist;
- [ ] CEC checks can detect duplicate agents and responsibilities.

## Final Decision

Pause managed-agent implementation until the governance suite is ratified.
Continue only with documentation, schema design, registry data model, and
read-only analysis.
