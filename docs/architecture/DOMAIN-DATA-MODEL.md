<!-- markdownlint-disable MD013 MD024 -->

# Maestro Domain Data Model

**Authority:** [DOMAIN-IMPLEMENTATION-ANALYSIS.md](../historical/DOMAIN-IMPLEMENTATION-ANALYSIS.md)

## 1. Core Entities

### Agent Profile

Purpose: A versioned, governed configuration intended for reuse.

Fields:

- `profileId`;
- `profileName`;
- `ownerId`;
- `description`;
- `intendedUse`;
- `prohibitedUse`;
- `knownLimitations`;
- `modelBinding`;
- `promptIds`;
- `contextIds`;
- `knowledgeSourceIds`;
- `toolGrants`;
- `permissionProfile`;
- `lifecycleState`;
- `profileVersion`;
- `contentHash`;
- `createdAt`;
- `updatedAt`.

Identity: `profileId + profileVersion`.

Only one draft or sandbox-testing version may be mutable at a time. Promoted
and production versions are immutable.

### Agent Type

Purpose: Describes the capability class and required runtime contract.

Fields:

- `agentTypeId`;
- `name`;
- `description`;
- `contractVersion`;
- `requiredCapabilities`;
- `lifecycleState`.

### Model Binding

Purpose: Pairs a provider and model version for a profile.

Fields:

- `providerId`;
- `modelId`;
- `modelVersion`;
- `fallbackPolicy`;
- `parametersHash`.

### Prompt Reference

Purpose: Identifies an immutable prompt asset version.

Fields:

- `promptId`;
- `promptVersion`.

### Context Reference

Purpose: Identifies a context or knowledge source attached to a profile.

Fields:

- `contextId`;
- `contextVersion`;
- `classification`;
- `freshnessTimestamp`.

### Tool Grant

Purpose: Binds a profile to a registered command or tool contract.

Fields:

- `toolId`;
- `commandId`;
- `commandVersion`;
- `riskClass`;
- `approvalRequired`;

### Permission Profile

Purpose: Captures effective profile authority.

Fields:

- `filesystemRead`;
- `filesystemWrite`;
- `networkAccess`;
- `secretAccess`;
- `externalEffect`;
- `dataClassification`.

Default values are deny.

### Evidence Reference

Purpose: Links an immutable test or benchmark result to a profile version.

Fields:

- `evaluationId`;
- `evidenceId`;
- `evidenceHash`;
- `validUntil`;

### Trust Record

Purpose: Holds current trust state and approval lineage.

Fields:

- `trustRecordId`;
- `subjectProfileId`;
- `subjectProfileVersion`;
- `lifecycleState`;
- `evidenceIds`;
- `approvalIds`;

### Profile Audit Event

Purpose: Records profile-domain state transitions.

Fields:

- `eventId`;
- `eventType`;
- `profileId`;
- `profileVersion`;
- `actorId`;
- `timestamp`;
- `payloadHash`;
- `reason`.

## 2. Relationships

```text
Agent Type 1 ---- many Agent Profiles
Agent Profile 1 ---- 1 Model Binding
Agent Profile 1 ---- many Prompt References
Agent Profile 1 ---- many Context References
Agent Profile 1 ---- many Tool Grants
Agent Profile 1 ---- 1 Permission Profile
Agent Profile 1 ---- many Evidence References
Agent Profile 1 ---- 0..1 Trust Record
Agent Profile 1 ---- many Profile Versions
Agent Profile 1 ---- many Audit Events
Tool Grant many ---- 1 Registered Command
Evidence Reference many ---- 1 Evaluation
Trust Record many ---- many Approvals
```

## 3. Lifecycle

### Profile Lifecycle

```text
Draft
  -> Sandboxed Testing
  -> Evaluated
  -> Approved
  -> Production
  -> Suspended
  -> Retired
```

Only the first vertical slice transitions from:

```text
Draft -> Sandboxed Testing
```

The UI does not permit promotion, approval, or production transitions.

## 4. State Transition Rules

### Create Draft

- profile identity is generated;
- version begins at `1.0.0`;
- lifecycle begins as `Draft`;
- content hash is computed;
- owner and intended use are required;
- permission defaults are deny;
- audit event `profile.created` is emitted.

### Update Draft

- updating a `Draft` profile creates a new semantic patch version;
- updating a non-draft profile creates a new `Draft` branch version;
- promoted and production versions remain unchanged;
- branch versions retain `parentProfileVersion` lineage metadata;
- changes to model, prompt, context, tool, or permission contracts invalidate attached evidence metadata;
- invalidated profiles are marked `Needs Re-evaluation` with explicit invalidation reasons;
- content hash changes;
- audit event `profile.updated` is emitted.

### Begin Sandboxed Testing

- lifecycle must be `Draft`;
- model binding must be complete;
- default-deny permissions remain bounded;
- promotion readiness metadata is recalculated from lifecycle and governance artifacts;
- no evidence is implied;
- audit event `profile.sandboxed` is emitted.

### Invalid Transitions

- `Evaluated` to `Draft` is invalid;
- `Approved` to `Draft` is invalid;
- `Production` to `Draft` is invalid;
- editing a promoted version is invalid;
- unknown lifecycle state is invalid.

## 5. Validation Rules

Create and update reject:

- empty or short profile name;
- missing owner;
- missing intended use;
- missing provider or model in model binding;
- unknown lifecycle state;
- secret-like values in profile text;
- network or external-effect permission that is not explicitly approved;
- tool grant without command identity and version;
- invalid semantic version;
- invalid content hash.

Valid profile drafts require:

- one owner;
- one clear intended use;
- explicit prohibited use or `none`;
- explicit known limitations;
- one model binding;
- default-deny permission profile.

## 6. Permissions

The profile domain uses five authorization-independent profile capabilities:

- `profile.read`;
- `profile.create`;
- `profile.update`;
- `profile.promote`;
- `profile.retire`.

The vertical slice implements:

- `profile.read`;
- `profile.create`;
- `profile.update`.

Promotion and retirement are not implemented. Permission checks belong to
future policy and command boundaries, not UI components.

## 7. Audit Requirements

Every profile mutation emits:

- immutable event ID;
- profile ID and version;
- actor;
- timestamp;
- event type;
- payload hash;
- reason or operation.

Audit must:

- preserve create and update history;
- preserve original and changed payload hashes;
- prevent UI-only audit bypass;
- link to the registered command contract;
- be exportable and tamper-evident in later Otto infrastructure.

## 8. Application Architecture

### Domain Layer

- Agent Profile entity rules;
- lifecycle transition rules;
- semantic version rules;
- validation rules;
- content hash calculation.

### Service Layer

- create draft;
- update draft;
- get profile;
- list profiles;
- begin sandbox testing;
- publish domain events.

### Repository Layer

- save immutable profile version;
- fetch profile and version;
- list latest profiles;
- persist audit events;
- transactionally persist profile and event.

### Validation Layer

- validate create input;
- validate update input;
- validate lifecycle transition;
- validate permission defaults;
- validate secret and tool constraints.

### Event Layer

- `profile.created`;
- `profile.updated`;
- `profile.sandboxed`;

Events carry profile identity and version, not mutable UI state.

## 9. Storage Schema

### Agent Profile Versions

```text
agent_profile_versions(
  profileId,
  profileVersion,
  profileName,
  ownerId,
  lifecycleState,
  serializedProfile,
  contentHash,
  createdAt,
  updatedAt,
  PRIMARY KEY(profileId, profileVersion)
)
```

### Agent Profile Events

```text
agent_profile_events(
  eventId,
  eventType,
  profileId,
  profileVersion,
  actorId,
  timestamp,
  payloadHash,
  reason
)
```

## 10. Command Contracts

The vertical slice uses:

- `maestro.profile.create`;
- `maestro.profile.update`;
- `maestro.profile.get`;
- `maestro.profile.list`;
- `maestro.profile.sandbox`.

The UI dispatches these commands through the local registered command gateway.
It does not call repository or service code directly.
