<!-- markdownlint-disable MD013 MD024 -->

# Agent Creation and Retirement Process

**Authority:** [AGENT-ARCHITECTURE.md](AGENT-ARCHITECTURE.md)

## Purpose

This process defines how agents are proposed, reviewed, approved, introduced,
evaluated, promoted, suspended, and retired.

No agent is implemented or activated by a feature request alone.

## 1. Proposal

A proposal must include:

- agent name and owner;
- one taxonomy role;
- problem statement;
- intended and prohibited responsibilities;
- user and system beneficiaries;
- required capabilities;
- required context;
- authority level;
- dependencies;
- reuse and overlap analysis;
- success metrics;
- security and failure analysis;
- lifecycle and retirement plan.

## 2. Capability Existence Check

Before proposal acceptance:

1. search existing agents;
2. search registered domain services;
3. search tools and command contracts;
4. search workflows and orchestrators;
5. classify infrastructure or AI ownership;
6. identify reuse, extension, or composition opportunities.

Creation is rejected when an existing agent or service can satisfy at least
80 percent of the requirement without creating a material architectural
conflict.

## 3. Responsibility Assignment

Responsibilities must be assigned according to:

- domain ownership;
- bounded authority;
- command contract availability;
- separation of duties;
- evidence requirements;
- recovery ownership;
- escalation role.

No agent may own both:

- policy and execution;
- recommendation and self-approval;
- infrastructure and unrelated AI semantics;
- orchestration and unrestricted sub-agent authority.

## 4. Duplicate and Overlap Prevention

Overlap is evaluated across:

- purpose;
- inputs;
- outputs;
- domain;
- capabilities;
- tools;
- provider bindings;
- authority;
- lifecycle;
- success metrics.

When overlap exists:

- prefer composition;
- prefer specialization with typed handoff;
- prefer an existing orchestrator;
- reject duplicate names or responsibilities;
- document a shared contract and owner.

## 5. Profile Design

The proposal becomes a Draft Agent Profile following
[AGENT-PROFILE-STANDARD.md](AGENT-PROFILE-STANDARD.md).

The draft must specify:

- deny-by-default permissions;
- exact command grants;
- required context;
- communication and event contracts;
- data and network boundaries;
- success metrics;
- escalation behavior;
- retirement trigger.

## 6. Architecture Review

Architecture review validates:

- Otto/Maestro ownership;
- registry-first identity;
- command-contract-only exposure;
- minimal responsibility;
- typed communication;
- state and audit ownership;
- failure and containment;
- dependency and reuse;
- no speculative extensibility.

## 7. Security Review

Security review validates:

- default-deny permissions;
- effective authority;
- approval and separation of duties;
- secret and data handling;
- prompt and tool supply-chain risk;
- delegation narrowing;
- sandbox and egress;
- audit and kill controls.

## 8. UX and Documentation Review

For agents that interact with users:

- purpose is clear;
- authority and confidence are visible;
- recommendations remain distinguishable from decisions;
- approval scopes are exact;
- errors and escalation are understandable;
- no policy or hidden action is implied.

Documentation must include:

- role;
- limitations;
- dependencies;
- escalation;
- metrics;
- known failure modes;
- retirement behavior.

## 9. Sandbox Testing

Before evaluation:

- execute in an isolated environment;
- use synthetic or explicitly approved data;
- test malformed input;
- test denied commands;
- test self-grant attempts;
- test delegated authority;
- test provider failures;
- test prompt and tool poisoning;
- test stale evidence;
- test event and retry behavior;
- test cancellation and containment.

Sandbox testing does not imply trust or approval.

## 10. Evaluation

Evaluation must include:

- repeat-run consistency;
- task success;
- latency and cost;
- evidence quality;
- escalation quality;
- policy denial behavior;
- recovery behavior;
- security findings;
- known limitations.

Evidence must link to exact profile and binding versions.

## 11. Approval

Approval is required for:

- registered and evaluated status;
- shared or production use;
- additional permissions;
- delegation;
- external effects;
- privileged infrastructure operations.

The profile author cannot be the sole production approver.

Agents cannot approve their own registration or promotion.

## 12. Activation

Activation requires:

- active registered identity;
- immutable promoted profile version;
- effective permissions;
- required approvals;
- sandbox guarantees;
- audit and telemetry;
- kill and containment route;
- rollback or compensation plan.

## 13. Suspension

Suspend an agent for:

- evidence invalidation;
- provider or tool compromise;
- model or prompt drift;
- approval replay;
- privilege widening;
- repeated unsafe behavior;
- unresolved incident;
- policy or dependency failure.

Suspension must preserve audit evidence and state.

## 14. Retirement

Retire an agent when:

- responsibilities are superseded;
- the domain owner retires;
- overlap cannot be resolved;
- evidence no longer supports trust;
- the agent cannot meet security or maintenance requirements;
- no valid owner or dependency path exists.

Retirement requires:

- deactivation;
- dependency and workflow impact analysis;
- migration or replacement route;
- preservation of evidence and audit;
- terminal lifecycle state.
