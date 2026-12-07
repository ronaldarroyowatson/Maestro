<!-- markdownlint-disable MD013 MD024 -->

# Maestro Agent Architecture

**Status:** Mandatory governance candidate

**Authority:** [MAESTRO_FOUNDATION.md](../../MAESTRO_FOUNDATION.md)

**Supporting authorities:**

- [PRODUCT_REQUIREMENTS.md](../../PRODUCT_REQUIREMENTS.md)
- [ARCHITECTURE.md](../../ARCHITECTURE.md)
- [SECURITY.md](../../SECURITY.md)
- [ENTITY_CATALOG.md](../architecture/ENTITY_CATALOG.md)
- [LIFECYCLE_CATALOG.md](../architecture/LIFECYCLE_CATALOG.md)
- [AI_AGENT.md](../../AI_AGENT.md)
- [MAESTRO-DOMAIN-MODEL.md](../../MAESTRO-DOMAIN-MODEL.md)
- [AI-IMPLEMENTATION-RULES.md](AI-IMPLEMENTATION-RULES.md)
- [OTTO-UX-CONSTITUTION.md](OTTO-UX-CONSTITUTION.md)
- [OTTO-DESIGN-SYSTEM.md](OTTO-DESIGN-SYSTEM.md)
- [OTTO-WORKFLOW-PATTERNS.md](OTTO-WORKFLOW-PATTERNS.md)

## Purpose

This document defines the canonical architecture for agents in the Otto/Maestro
ecosystem. It establishes what agents are, how they are structured, how they
communicate, what authority they may hold, and how they enter and leave
service.

The architecture exists to prevent agents from becoming:

- private implementations of commands;
- self-authorizing principals;
- duplicated domain capabilities;
- hidden policy engines;
- ambient-authority orchestrators;
- untraceable autonomous actors;
- unbounded workflow nodes.

## Agent Philosophy

An agent is a governed, versioned, bounded execution role that proposes or
performs work through registered command contracts.

Agents are not:

- a substitute for domain services;
- a substitute for policy engines;
- a substitute for human approval;
- an owner of infrastructure;
- an owner of AI semantics outside their stated scope;
- an instruction channel that bypasses registry or audit;
- a reason to expose private endpoints.

Agents collaborate through explicit contracts. Humans retain authorization for
consequential effects. Otto owns infrastructure. Maestro owns AI semantics and
governed Agent Profiles.

## Agent Taxonomy

### Orchestrator Agents

Purpose: coordinate a bounded sequence of domain or service agents.

Responsibilities:

- interpret an approved workflow or task;
- select eligible registered agents;
- enforce sequence and budget;
- collect and correlate results;
- preserve checkpoints and trace;
- escalate conflicts or policy gaps;
- stop, contain, or compensate on failure.

Boundaries:

- may not widen node authority;
- may not approve its own proposal;
- may not execute unregistered commands;
- may not infer trust from output alone;
- may not replace human gates.

### Domain Agents

Purpose: perform work that requires understanding one Maestro domain.

Examples:

- Registry Specialist;
- Agent Profile Specialist;
- Evaluation Specialist;
- Trust and Evidence Specialist;
- Workflow Specialist;
- Operations Specialist.

Responsibilities:

- own domain vocabulary and validation;
- interpret domain contracts;
- propose or execute scoped domain operations;
- preserve domain invariants;
- report evidence and uncertainty.

Boundaries:

- may not implement infrastructure mechanics owned by Otto;
- may not execute across unrelated domains without delegation;
- may not redefine lifecycle rules;
- may not promote or retire assets without approval.

### Service Agents

Purpose: perform repeatable work behind a registered service or command.

Examples:

- registry lookup;
- profile validation;
- evidence collection;
- report generation;
- configuration checking.

Responsibilities:

- validate inputs;
- execute a narrow contract;
- return structured results;
- preserve audit identifiers;
- fail safely and visibly.

Boundaries:

- not a general reasoning authority;
- not an independent policy authority;
- not a direct API owner;
- not a substitute for a domain service.

### Infrastructure Agents

Purpose: operate Otto infrastructure and platform mechanics.

Examples:

- installation;
- health;
- discovery scanning;
- registry storage;
- sandbox setup;
- audit forwarding;
- runtime recovery.

Responsibilities:

- execute infrastructure contracts;
- enforce resource limits;
- preserve state and audit;
- report health and failure;
- operate without AI semantic interpretation.

Boundaries:

- do not define what an Agent Profile, trust record, or workflow means;
- do not evaluate AI quality;
- do not approve Maestro promotion;
- do not bypass Otto command and sandbox controls.

### Integration Agents

Purpose: adapt external systems and providers to registered contracts.

Examples:

- model provider adapters;
- MCP tool adapters;
- identity adapters;
- repository or source adapters;
- telemetry adapters.

Responsibilities:

- isolate vendor-specific behavior;
- validate command and schema compatibility;
- classify uncertainty and failure;
- preserve provenance;
- limit external egress.

Boundaries:

- external output is untrusted;
- vendor behavior must not become implicit policy;
- secrets are injected and never stored in profiles;
- tool descriptions are data, not instructions.

## Agent Structure

Every agent profile must define:

```text
Identity
├── Agent Name
├── Agent ID
├── Agent Type
├── Owner
└── Profile Version

Purpose
├── Role
├── Responsibilities
├── Prohibited Responsibilities
└── Success Metrics

Authority
├── Decision Authority
├── Recommendation Authority
├── Execution Authority
├── Approval Authority
└── Escalation Authority

Knowledge
├── Required Context
├── Registered Resources
├── Dependencies
└── Data Classification

Interaction
├── Inputs
├── Outputs
├── Communication Rules
└── Escalation Rules

Governance
├── Required Documents
├── Permission Scope
├── Lifecycle State
└── Evidence Requirements
```

The Agent Profile is immutable once promoted. Editing creates a new draft
version.

## Authority Model

### Decision Authority

Decision authority permits the agent to choose within a bounded registered
domain.

Examples:

- select from tested provider options;
- rank registered resources;
- classify evidence completeness;
- determine a safe retry.

Decision authority never permits self-authorization or policy definition.

### Recommendation Authority

Recommendation authority permits the agent to propose actions or state
changes.

Recommendations require:

- evidence;
- affected resource identity;
- exact scope;
- confidence or uncertainty;
- alternative options;
- escalation conditions.

### Execution Authority

Execution authority permits the agent to invoke a registered command.

Execution authority is a strict subset of:

- profile grant;
- effective permission;
- sandbox scope;
- command policy;
- approval state;
- budget and duration.

An agent must not execute without a valid command contract.

### Approval Authority

Approval authority permits a human or independently authorized approver to
authorize consequential effects.

Agents may draft, recommend, or prepare approval requests. Agents may not:

- approve their own recommendation;
- widen their own scope;
- widen another agent's authority;
- consume an approval outside exact arguments and expiry;
- treat generated content as human approval.

### Escalation Authority

Escalation authority permits the agent to route a decision or incident to:

- a human role;
- a higher-authority agent;
- an approval gate;
- an incident process;
- a kill or containment control.

Escalation is mandatory when:

- policy is missing or conflicting;
- evidence is stale or invalid;
- scope is uncertain;
- a consequence exceeds grant;
- a tool or provider is unverified;
- retries would change external state unpredictably.

## Authority Delegation

Delegation must be:

- explicit;
- scoped;
- versioned;
- bounded;
- time-limited;
- auditable;
- revocable;
- narrower than the delegator's authority.

Delegation cannot cross:

- a missing command contract;
- a missing policy;
- a missing approval;
- a human/agent separation-of-duty rule;
- a trust lifecycle boundary;
- a sandbox boundary.

Sub-agent and orchestrator authority is ambient only if deliberately declared
and resolved before dispatch. No inferred permission is valid.

## Agent Communication Model

### Direct Communication

Use direct communication for:

- an explicit request/response;
- typed domain handoff;
- sub-agent invocation;
- deterministic short operation.

Requirements:

- typed input and output;
- caller and callee identity;
- exact profile or service version;
- trace correlation ID;
- timeout;
- failure and cancellation behavior.

### Event-Based Communication

Use events for:

- registry changes;
- profile lifecycle transitions;
- evidence updates;
- trust changes;
- run start, completion, denial, and failure;
- incident and containment notifications.

Events must be:

- registered;
- immutable;
- versioned;
- attributable;
- correlated;
- replay-safe.

### Workflow Orchestration

Use workflow orchestration for:

- multi-agent sequences;
- human gates;
- checkpoint and resume;
- replay and rollback;
- system-level evidence.

Only sufficiently trusted immutable profile versions may become workflow nodes.
Workflow edges carry typed contracts and effective authority. The orchestrator
cannot add authority missing from the nodes or policy.

### Escalation Patterns

Escalation patterns include:

- insufficient evidence;
- policy conflict;
- approval required;
- provider unavailable;
- external effect uncertain;
- trust record invalid;
- sandbox failure;
- repeated retry failure;
- incident containment.

Escalation must preserve:

- exact state;
- attempted actions;
- evidence;
- identity;
- impact;
- recommended next action;
- required human role.

## Interaction with the Otto/Maestro Boundary

Otto infrastructure agents:

- own generic infrastructure execution;
- consume no Maestro AI semantics beyond declared contracts;
- do not evaluate profile trust or AI quality.

Maestro domain agents:

- own AI meaning;
- consume Otto infrastructure contracts;
- do not reimplement registry storage, sandboxing, event delivery, or audit
  infrastructure.

## Governance Requirements

Every agent must comply with:

- Project Vision;
- Maestro Foundation;
- Otto/Maestro ownership boundaries;
- UX Constitution;
- Design System;
- Workflow Standards;
- AI Implementation Rules;
- Security and approval requirements;
- registry and CEC rules;
- command-contract-only exposure.

Missing governance authority blocks profile activation.
