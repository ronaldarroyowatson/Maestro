<!-- markdownlint-disable MD013 MD024 -->

# Canonical Agent Profile Standard

**Authority:** [AGENT-ARCHITECTURE.md](AGENT-ARCHITECTURE.md)

Every registered agent must have an Agent Profile that follows this schema.
The profile is data, not executable code, and is governed by registry and
lifecycle rules.

## Required Schema

```yaml
agentProfile:
  identity:
    agentId:
    agentName:
    agentType:
    ownerId:
    profileVersion:

  purpose:
    role:
    description:
    responsibilities:
    prohibitedResponsibilities:

  capabilities:
    registeredCapabilities:
    serviceContracts:
    toolGrants:
    providerBindings:

  restrictions:
    dataCeiling:
    networkScope:
    filesystemScope:
    secretAccess:
    externalEffect:
    prohibitedActions:
    executionEnvironment:

  inputs:
    required:
    optional:
    schemas:
    trustRequirements:

  outputs:
    resultSchema:
    eventSchemas:
    evidenceProduced:
    auditFields:

  dependencies:
    requiredServices:
    requiredRegistries:
    requiredAgents:
    requiredProviders:
    requiredTools:

  authority:
    decisionAuthority:
    recommendationAuthority:
    executionAuthority:
    approvalAuthority:
    escalationAuthority:
    delegationRules:

  successMetrics:
    quality:
    reliability:
    latency:
    cost:
    recovery:
    accessibility:

  escalation:
    escalationRoles:
    escalationConditions:
    requiredEvidence:
    timeoutBehavior:
    humanGateRequired:

  governance:
    requiredDocuments:
    intendedUse:
    prohibitedUse:
    riskClass:
    evidenceRequirements:
    policyIds:

  context:
    requiredContext:
    contextSources:
    retrievalRules:
    contextFreshness:
    dataClassification:

  communication:
    directCommunication:
    eventSubscriptions:
    emittedEvents:
    workflowNodeEligibility:
    delegationTargets:

  lifecycle:
    lifecycleState:
    profileContentHash:
    createdAt:
    updatedAt:
    evaluatedAt:
    approvedAt:
    retiredAt:
```

## Field Rules

### Agent Name

- stable and unique within the owner and registry scope;
- descriptive of the role rather than implementation;
- never used as the only identity.

### Purpose

Purpose must state:

- what problem the agent solves;
- who benefits;
- what decisions or work it may perform;
- what it explicitly does not perform.

### Role

Role must match one canonical taxonomy:

- orchestrator;
- domain specialist;
- service;
- infrastructure;
- integration.

A mixed role requires explicit justification and separation-of-duty analysis.

### Capabilities

Capabilities contain only registered:

- command contracts;
- tools;
- providers;
- knowledge sources;
- context sources;
- domain operations.

Unknown or unregistered capabilities invalidate the profile.

### Restrictions

Restrictions are deny-by-default:

- no tools;
- no data;
- no network;
- no filesystem write;
- no secret access;
- no external effect;
- no approval authority.

Permissions are granted explicitly and narrow progressively.

### Inputs

All inputs require:

- JSON or typed schema;
- source identity;
- trust classification;
- required or optional status;
- size and safety constraints;
- malformed-input behavior.

### Outputs

Outputs require:

- typed result;
- event definitions;
- evidence links;
- redaction rules;
- audit fields;
- uncertainty and failure representation.

### Dependencies

Dependencies must include:

- required Otto or Maestro services;
- provider and model bindings;
- tools and MCP servers;
- context and knowledge sources;
- registry entries;
- human roles where required.

Missing dependencies block activation.

### Authority Level

Authority is represented by the five-class authority model:

- Decision
- Recommendation
- Execution
- Approval
- Escalation

Approval authority is normally human. Agent approval grants require a formal
separation-of-duty and security decision.

### Decision Scope

Decision scope must identify:

- domain;
- entity types;
- data class;
- environment;
- maximum side effect;
- time and cost bounds;
- escalation conditions.

### Success Metrics

Every profile requires measurable metrics:

- task success;
- repeat-run consistency;
- failure and recovery rate;
- latency;
- cost;
- evidence completeness;
- user correction or rejection;
- security violation count.

### Escalation Rules

Escalation rules are mandatory for:

- missing policy;
- stale evidence;
- unsafe tool output;
- insufficient context;
- conflicting instructions;
- scope exceedance;
- provider or service failure;
- repeated retries.

### Required Governance Documents

A profile must reference:

- Project Vision;
- Agent Architecture;
- Agent Profile Standard;
- Maestro Foundation;
- Architecture;
- Security;
- UX Constitution;
- Design System;
- Workflow Standards;
- AI Implementation Rules;
- relevant feature documentation.

### Required Context

Required context must identify:

- purpose and current task;
- relevant resource versions;
- profile and binding versions;
- policy and approval state;
- trust and evidence state;
- data classification;
- allowed tools and destinations.

Untrusted retrieved content cannot change policy or authority.

### Communication Rules

The profile must define:

- direct call targets;
- event subscriptions;
- emitted events;
- workflow eligibility;
- delegation targets;
- timeout and cancellation;
- correlation and audit identifiers.

### Lifecycle Management

Profiles follow:

`Discovered -> Registered -> Draft -> Sandboxed -> Evaluated -> Approved ->
Production -> Suspended -> Retired`

Lifecycle transitions require attached evidence and authorization where
required.

### Versioning

Every profile change creates a new semantic version.

Promoted profiles are immutable. Editing creates a new draft. Production
references include exact profile and binding versions.
