# Maestro Security

**Foundation authority:** [MAESTRO_FOUNDATION.md](MAESTRO_FOUNDATION.md)
**Architecture authority:** [ARCHITECTURE.md](ARCHITECTURE.md)

## 1. Security Philosophy

Maestro uses assume-breach security. Models, agents, tools, MCP servers, context, users, providers, and generated output are untrusted until verified for a stated scope.

Security is an architectural capability and applies to private experiments, shared profiles, workflows, and production operations.

## 2. Reporting a vulnerability

Please do not open a public issue for suspected security vulnerabilities.

Report privately to the repository maintainer and include affected versions, reproduction steps, impact, and any suggested remediation. Coordinate disclosure timing with the maintainer before public release.

## 3. Trust Model

Trust is scoped, versioned, evidence-backed, and expiring.

The lifecycle is:

`Discovered -> Registered -> Sandboxed -> Evaluated -> Approved -> Production`

`Suspended` and `Retired` are containment states.

Trust state does not replace a precise statement of allowed data, tool, environment, and effect. Every trust badge links to evidence and exact version lineage.

## 4. Threat Model

### Agent Threats

- prompt injection through context, files, tool output, and retrieval;
- malicious or manipulated agent instructions;
- unsafe tool chaining and confused-deputy behavior;
- agent-generated proposals influencing approvals;
- model or context poisoning;
- data exfiltration;
- cost and time runaway;
- provider drift and output uncertainty.

### Tool and MCP Threats

- malicious or substituted tools;
- tool-description poisoning;
- supply-chain compromise;
- excess side effects;
- permission widening;
- untrusted tool output used as authority;
- external data transfer.

### Workflow Threats

- unproven profiles composed into a system;
- free-text handoff interpreted as trusted instruction;
- ambient authority between nodes;
- replay or checkpoint corruption;
- unsafe human-gate timeout behavior;
- sub-agent authority widening.

### Platform Threats

- command-service compromise or outage;
- registry poisoning or incomplete discovery;
- direct endpoint bypass;
- audit tampering or deletion;
- secret exposure;
- compromised package or update supply chain;
- inconsistent sandbox guarantees.

## 5. Permission Model

Profiles begin with no tools, no data, no network, no filesystem write, no secrets, and no external effect.

Grants reference registered command contracts and may specify:

- data classification;
- environment;
- path scope;
- host or network destination;
- duration;
- approval mode;
- spend and token budget;
- delegation scope.

Effective permissions are resolved before execution and shown in plain language. Organizational policy remains the upper bound.

## 6. Approval System

Approval is required for risk-classed write, external, destructive, privileged, or policy-sensitive commands.

A request shows the exact command contract and version, exact arguments with sensitive values redacted, data and destination, sandbox and identity, cost and side effects, scope and expiry, policy result, and evidence.

Approvals are scoped, time-bound, non-inheritable, recorded against identity and versions, and invalidated by profile, binding, policy, or tool change.

An agent may not approve its own proposal or widen its own authority.

## 7. Sandbox Architecture

Otto owns sandbox infrastructure and Maestro configures AI sandbox profiles.

Required guarantees include path and filesystem isolation, network egress control, short-lived credential injection, process and resource limits, cost/token/time budgets, event and audit capture, recoverable checkpoints where supported, and kill/revocation controls.

Uploaded files and tool output are untrusted data. External content cannot grant permissions or alter policy.

## 8. Tool and Agent Identity

- agents never hold reusable credentials;
- the command service injects short-lived scoped credentials;
- sub-agent grants are strict subsets;
- authority is assigned per run and profile;
- output validation precedes privileged actions;
- tool descriptions and retrieved content are not instructions.

## 9. Secret Handling

- secrets are stored in Otto secure storage;
- profile and evidence records contain no secret values;
- model context contains no secrets;
- secrets are injected at dispatch;
- logs and traces redact secrets before retention;
- secret access is scoped and auditable;
- compromise triggers revocation and re-evaluation.

## 10. Audit Logging

Audit records link human or agent identity, profile and binding version, prompt/context/tool/policy versions, command contract and arguments, approval and approver, sandbox and run identity, result and cost, and containment or rollback action.

Logs are append-only and tamper-evident. Retention and export rules protect regulated and personal data.

## 11. Incident Response

An incident runbook covers:

- kill run;
- suspend profile;
- revoke tool, approval, and credential;
- quarantine MCP or provider;
- block egress;
- preserve evidence;
- roll back profile or workflow;
- notify owners and approvers;
- re-evaluate and document recovery.

Critical incidents define the authority that may act outside normal approval flow.

## 12. Recovery

Promoted profiles and workflows are immutable. Recovery uses run cancellation, profile/resource suspension, command revocation, checkpoint restoration, compensating action, previous versions, and evidence-preserving rollback.

Compensation is required for external side effects that cannot be reversed.

## 13. Security Testing

Required test classes include prompt injection, tool poisoning, tool misuse, permission boundaries, approval replay and spoofing, self-grant, sub-agent widening, path traversal, sandbox escape, secret leakage, provider outage and drift, audit tampering, registry poisoning, malformed command contracts, disconnected policy or approval, and concurrent approval and revocation.

Tests use simple PASS/FAIL names and cover missing configuration, invalid input, duplicates, corrupted metadata, unknown resources, disconnected services, permission failures, empty and large datasets, concurrency, deep graphs, circular references, Unicode, mixed paths, and partial environments.

## 14. Red Team Testing

Red-team scope includes agent escape, MCP substitution, tool poisoning, retrieval poisoning, approval bias, delegation confusion, hidden data egress, audit bypass, supply-chain replacement, cost runaway, and checkpoint replay.

Findings map to threat, control, test, owner, due date, and mitigation or retirement state.
