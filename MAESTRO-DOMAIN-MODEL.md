<!-- markdownlint-disable MD013 MD024 -->

# Maestro Domain Model

**Authority:** [MAESTRO_FOUNDATION.md](MAESTRO_FOUNDATION.md)

**Supporting authorities:**

- [PRODUCT_REQUIREMENTS.md](PRODUCT_REQUIREMENTS.md)
- [ARCHITECTURE.md](ARCHITECTURE.md)
- [ROADMAP.md](ROADMAP.md)
- [MAESTRO_EXECUTION_PLAN.md](MAESTRO_EXECUTION_PLAN.md)
- [ENTITY_CATALOG.md](ENTITY_CATALOG.md)
- [LIFECYCLE_CATALOG.md](LIFECYCLE_CATALOG.md)
- [SECURITY.md](SECURITY.md)
- [AI_AGENT.md](AI_AGENT.md)

## Purpose

This document defines the canonical Maestro domain model and corrects
planning assumptions introduced while organizing the Otto/BellForge
experience.

Maestro is the AI development and governance platform for the Otto ecosystem.
It is not a display-management product, content-management product, scheduler,
analytics suite, or standalone chat product.

## Agent Architecture Prerequisite

Agent runtime, orchestration, delegation, and production promotion must wait
for ratification of:

- [AGENT-ARCHITECTURE.md](docs/governance/AGENT-ARCHITECTURE.md);
- [AGENT-PROFILE-STANDARD.md](docs/governance/AGENT-PROFILE-STANDARD.md);
- [AGENT-CREATION-PROCESS.md](docs/governance/AGENT-CREATION-PROCESS.md);
- [AGENT-REFERENCE-PROFILES.md](docs/governance/AGENT-REFERENCE-PROFILES.md);
- [AGENT-ARCHITECTURE-RECOMMENDATION.md](docs/governance/AGENT-ARCHITECTURE-RECOMMENDATION.md).

Registry and Agent Profile data-model work may proceed as read-only or
non-executing design work. Managed-agent runtime implementation is blocked
until the architecture, authority, lifecycle, and approval boundaries are
approved.

## Product System Context

Maestro answers five questions for AI capabilities:

1. What exists?
2. Whether it can be trusted?
3. Whether it works?
4. What is it allowed to do?
5. What is it doing now?

The primary system context is:

- discover AI resources;
- configure governed Agent Profiles;
- evaluate configurations;
- promote and reuse proven profiles;
- compose workflows from immutable profile versions;
- execute through Otto infrastructure;
- approve, monitor, contain, and recover operations.

## Core Business Domains

### 1. Registry and Capability Discovery Domain

This domain maintains the authoritative identity and discoverability of all
AI and integration resources.

It owns:

- discovery findings;
- registered providers and models;
- Agent Types and profiles;
- tools and MCP servers;
- contexts and knowledge sources;
- prompts;
- workflows;
- commands and services;
- registry lifecycle and provenance;
- duplicate, stale, orphaned, and drift findings.

This is the enabling infrastructure domain. It answers "what exists" and
must be authoritative before execution or promotion.

Otto owns registry storage and discovery plumbing. Maestro owns AI meaning,
classification, trust relationships, and profile semantics.

### 2. Agent Configuration Domain

This is the primary Maestro business domain.

It owns:

- Agent Type;
- Agent Profile;
- Model Binding;
- prompt reference;
- context reference;
- knowledge reference;
- tool grant;
- permission grant;
- data and network constraints;
- intended use;
- prohibited use;
- known limitations;
- profile version and owner.

The Agent Profile is the canonical Maestro content object. It is a versioned,
testable, promotable bundle of configuration and governed intent. It is not a
chat session or a workflow.

### 3. Evaluation and Evidence Domain

This domain determines whether a profile or workflow works.

It owns:

- test suites;
- benchmark definitions;
- evaluation runs;
- repeat-run variance;
- cost and latency evidence;
- provider/model version identity;
- dataset and environment identity;
- evidence validity and expiry;
- drift and invalidation triggers.

Evidence belongs to the exact tested identity and immutable versions.
Evidence does not become valid because a UI displays a positive result.

### 4. Trust and Governance Domain

This domain decides whether a resource may be shared or used.

It owns:

- trust lifecycle;
- trust record;
- evaluation sufficiency;
- policy state;
- approvals;
- separation of duties;
- scope and expiry;
- suspension;
- retirement;
- waivers and exceptions.

Execution is a privilege granted by governance. Governance does not replace
the builder's private experiment, but it controls shared, promoted, deployed,
and operational use.

### 5. Execution Domain

This domain resolves and runs governed assets.

It owns:

- Agent Instance;
- run request;
- effective permission resolution;
- command selection;
- sandbox profile;
- credential injection;
- budgets and egress;
- run trace;
- start, event, completion, denial, cancellation, and containment records.

Otto owns runtime, sandbox, state, checkpoint, and event infrastructure.
Maestro owns AI-aware run configuration and the meaning of profile, binding,
tool, context, and evaluation relationships.

### 6. Workflow Domain

This domain composes proven profiles into governed systems.

It owns:

- workflow definition;
- workflow version;
- workflow node;
- immutable profile reference;
- typed edge;
- human gate;
- checkpoint and replay policy;
- workflow budget;
- workflow evidence;
- workflow approval.

The workflow is not the primary governed object. It references proven profile
versions and creates system-level evidence.

### 7. Operations Domain

This domain keeps approved systems running and recoverable.

It owns:

- deployment state;
- environment and staged rollout;
- health and incident state;
- budget and cost state;
- drift state;
- kill and containment;
- rollback;
- run and workflow recovery.

### 8. Workbench and Presentation Domain

This domain is a thin presentation and interaction layer over registered
commands.

It owns:

- discovery views;
- workbench layout;
- profile editor;
- effective-permission summary;
- run and trace views;
- test and comparison views;
- approval views;
- workflow composition views;
- operations and audit views.

The UI must not implement discovery logic, policy resolution, execution,
sandbox enforcement, or audit storage.

## Canonical Content Model

The canonical Maestro content hierarchy is:

```text
Registry
├── Provider
│   └── Model
├── Agent Type
├── Agent Profile
│   ├── Model Binding
│   │   └── Provider + Model
│   ├── Prompt
│   ├── Context
│   ├── Knowledge Source
│   ├── Tool Grant
│   ├── Policy and Permission Grants
│   ├── Intended Use
│   └── Prohibited Use
├── Tool
│   └── Registered Command Contract
├── Context
├── Knowledge Source
├── Prompt
├── Test Suite
├── Evaluation
│   ├── Profile Version
│   ├── Model Binding Version
│   ├── Environment
│   ├── Dataset
│   └── Evidence
├── Trust Record
│   ├── Evidence
│   ├── Approval
│   └── Lifecycle State
├── Workflow
│   └── Workflow Node
│       └── Immutable Agent Profile Version
└── Command
```

### Canonical Root Aggregate

The Agent Profile is the canonical authored and governed object.

An Agent Profile is immutable when promoted. Editing creates a new draft
version. Every production reference points to an immutable identity and
semantic version.

### Canonical Execution Record

An execution record includes:

- Agent Type;
- Agent Profile version;
- Model Binding version;
- Prompt and context versions;
- tool and MCP versions;
- policy and effective permission version;
- approval;
- sandbox;
- run trace;
- cost and result;
- audit and evidence references.

## Domain Relationships

```mermaid
flowchart LR
    Registry --> Profile
    Registry --> Provider
    Registry --> Model
    Registry --> Tool
    Registry --> Context
    Registry --> Prompt

    Provider --> Model
    Model --> Binding
    Profile --> Binding
    Profile --> Prompt
    Profile --> Context
    Profile --> Tool
    Profile --> Policy

    Profile --> Evaluation
    Evaluation --> Evidence
    Evidence --> Trust
    Trust --> Approval
    Approval --> Profile

    Profile --> AgentInstance
    AgentInstance --> Run
    Run --> Trace
    Trace --> Evidence

    Profile --> WorkflowNode
    WorkflowNode --> Workflow
    Workflow --> Approval

    Trust --> Operations
    Run --> Operations
    Workflow --> Operations
```

## Relationship Invariants

1. A workflow node must reference an immutable Agent Profile version.
2. A trust record must reference evidence and immutable subject identity.
3. An evaluation must identify the profile, binding, environment, and dataset.
4. A tool grant must reference a registered command contract.
5. An approved profile cannot change; changes create a new draft version.
6. An Agent Instance cannot exceed profile or effective permission grants.
7. A run trace must identify profile, binding, tools, policy, approval, and
   sandbox versions.
8. Registry ownership and owner-layer metadata are mandatory.

## Information Architecture

Maestro's primary IA is:

```text
Maestro
├── Discover
│   ├── Providers
│   ├── Models
│   ├── Agent Types
│   ├── Existing Profiles
│   ├── Tools
│   ├── MCP Servers
│   ├── Contexts
│   └── Knowledge Sources
├── Workbench
│   ├── Profile Configuration
│   ├── Prompt and Context
│   ├── Tools and Permissions
│   ├── Sandboxed Run
│   └── Run Trace
├── Evidence
│   ├── Tests
│   ├── Benchmarks
│   ├── Comparisons
│   ├── Drift
│   └── Evidence Validity
├── Approvals
│   ├── Review Queue
│   ├── Promotion Review
│   ├── Scope and Expiry
│   └── Decision History
├── Workflows
│   ├── Workflow Editor
│   ├── Profile Nodes
│   ├── Typed Edges
│   ├── Human Gates
│   └── Replay and Rollback
├── Operations
│   ├── Runs
│   ├── Health
│   ├── Budgets
│   ├── Incidents
│   └── Containment
├── Audit
│   ├── Timeline
│   ├── Evidence Lineage
│   ├── Policy Decisions
│   └── Export
└── Settings
    ├── Providers
    ├── Registries
    ├── Policies
    ├── Sandboxes
    ├── Secrets
    └── Local/Shared Modes
```

This IA is the authority for future Maestro screens.

## User Personas

### Builder

Goal: turn an idea into a tested and reusable profile.

Primary tasks:

- discover existing capabilities;
- configure a profile;
- run safely;
- inspect traces;
- run tests and benchmarks;
- save and compare profile drafts.

### Reviewer

Goal: determine whether evidence and configuration are complete.

Primary tasks:

- inspect diffs;
- review evidence validity;
- confirm intended and prohibited use;
- identify policy gaps;
- return or approve review.

### Approver

Goal: authorize a specific scope and effect.

Primary tasks:

- inspect exact permissions;
- inspect environment and data scope;
- inspect evidence;
- approve or reject with reason;
- manage time-bounded authority.

### Operator

Goal: run and recover production systems.

Primary tasks:

- inspect live health;
- monitor budgets;
- stop or contain runs;
- roll back profiles or workflows;
- respond to incidents.

### Auditor

Goal: reconstruct decisions and verify governance.

Primary tasks:

- inspect immutable versions;
- trace approvals and policy decisions;
- verify evidence lineage;
- export tamper-evident records.

## System Boundaries

### Otto Infrastructure

Otto owns:

- installation and updates;
- command registration and dispatch;
- registry storage;
- discovery plumbing;
- state and checkpoints;
- runtime and event infrastructure;
- sandbox and isolation;
- secrets and secure storage;
- generic audit and telemetry infrastructure.

### Maestro AI Capability Domain

Maestro owns:

- provider/model AI semantics;
- Agent Profiles;
- prompt, context, and knowledge semantics;
- tool trust and capability semantics;
- evaluations and evidence;
- trust records;
- approvals and promotion semantics;
- workflow AI semantics;
- workbench governance.

### Presentation Boundary

Maestro presentation components consume registered command projections.
They do not execute private APIs or own policy, runtime, or audit behavior.

### External Boundaries

- provider APIs;
- MCP servers;
- tools;
- local model runtimes;
- remote registries;
- cloud execution environments;
- customer identity and policy systems.

External output and retrieved content are untrusted. External capabilities
must pass the Otto command and registry boundaries.

## Which Domain Is the Foundation

The Registry and Capability Discovery Domain is the enabling foundation.

The Agent Profile Domain is the canonical Maestro product domain built on it.

The foundation decision is therefore:

**Discover and register authoritative capabilities first; shape those
capabilities into versioned Agent Profiles second.**

Registry and discovery do not replace the Agent Profile as the primary product
object. They make the Agent Profile possible by providing canonical resources,
identity, lifecycle, ownership, and duplicate detection.

Without a registry, profiles cannot reliably reuse providers, models, tools,
contexts, prompts, or evidence.

Without a profile, discovery remains a catalog rather than a governed builder
and execution model.

## BellForge Assumption Audit

The following planning artifacts and implementation areas reflect a
BellForge or display-management priority that is not authoritative for
Maestro:

| Artifact or assumption | BellForge-specific content | Required Maestro correction |
| --- | --- | --- |
| `PROJECT-VISION-DRAFT.md` | assumes BellForge is a content and display operations platform | Replace or ratify; do not use as Maestro product authority |
| `PRODUCT-STRATEGY.md` | defines creators, schedulers, displays, locations, analytics, and governed publishing | Retain only as historical planning; derive Maestro strategy from the Foundation and PRD |
| `INFORMATION-ARCHITECTURE.md` | defines Overview, Content, Calendar, Displays, and Analytics modules | Replace with Discover, Workbench, Evidence, Approvals, Workflows, Operations, Audit, and Settings |
| `FEATURE-INVENTORY.md` | lists content editors, assets, schedules, displays, and campaigns | Remove from Maestro priority planning; retain no BellForge feature as a Maestro requirement |
| `SCREEN-INVENTORY.md` | lists content, calendar, display, and analytics screens | Replace with Maestro workbench, registry, evidence, approval, workflow, and operations screens |
| `USER-FLOWS.md` | maps content creation, scheduling, display management, and analytics | Replace with discovery, profile configuration, test, comparison, promotion, workflow, and recovery flows |
| `WIREFRAME-BLUEPRINTS.md` | defines BellForge content and display layouts | Treat as non-authoritative visual planning |
| `IMPLEMENTATION-ROADMAP.md` | sequences Foundation, Core Platform, Content, Display, Scheduling, and Analytics | Replace the Maestro sequence with registry/profile/evaluation/governance/workflow/execution/operations |
| `AI-DEVELOPMENT-PLAYBOOK.md` | uses content/display implementation phases | Rebase on Maestro entities and the execution plan |
| `CORE-PLATFORM-IMPLEMENTATION-PLAN.md` | selects authorization and Organization/Location context | Restore the Maestro priority: registry and Agent Profile foundations |
| `CORE-PLATFORM-HANDOFF.md` | recommends Organization/Location next | Replace with a registry or Agent Profile recommendation |
| Authorization implementation under `features/authorization/` | introduces Organization/Location BellForge scope assumptions | Quarantine for reclassification; do not make it Maestro policy without ADR and owner |

BellForge-specific documents may remain in the repository as historical
Otto/BellForge planning only if clearly labeled and not linked as Maestro
authority.

## Assumptions to Remove

Remove or reframe the following assumptions:

- Maestro is primarily a content and display-management platform;
- organization and location are canonical Maestro scopes;
- content, assets, templates, schedules, and displays are core Maestro domains;
- a dashboard or analytics interface is the next primary feature;
- authorization is a Maestro core domain independent of profile and command
  contracts;
- user, role, and workspace management must precede Agent Profile and registry
  foundations;
- BellForge navigation hierarchy applies to Maestro.

## Assumptions to Preserve

Preserve these Maestro-aligned assumptions:

- Otto owns infrastructure;
- Maestro owns AI semantics;
- the Agent Profile is the primary product object;
- workflows compose proven profiles;
- local-first operation remains available;
- governance and security apply progressively;
- evidence and trust precede promotion;
- command contracts are the only execution door;
- the workbench is the primary MVP tracer bullet;
- registry reuse precedes creation.

## Recommended Next Sprint

Recommended next sprint: **Core Registry and Agent Capability Infrastructure**.

Scope the sprint to:

1. complete provider and model registry semantics;
2. complete Agent Type and Agent Profile registration;
3. define canonical IDs and version rules;
4. add tool, MCP, context, prompt, and knowledge source registrations;
5. implement discover, register, get, query, list, deprecate, and retire
   contracts;
6. add duplicate, stale, orphaned, drift, and owner-validation checks;
7. expose registry health and completeness diagnostics;
8. preserve registry lifecycle and provenance metadata;
9. integrate a one-profile Agent Profile draft aggregate only when the registry
   foundation is stable.

Do not implement:

- BellForge organization/location features;
- a Maestro authorization product independent of command and policy contracts;
- dashboard or analytics screens;
- content, display, or scheduling experiences;
- feature UI before canonical registry and profile contracts exist.

## Completion Definition

A registry sprint is complete only when:

- resources are discoverable;
- resources are registered with canonical identity and owner;
- unregistered findings cannot execute;
- profile and registry lifecycle states are queryable;
- duplicate and stale findings are deterministic;
- command contracts are the only execution route;
- provider, model, tool, context, prompt, and profile relationships are typed;
- drift and corruption have tests;
- audit and ownership metadata are preserved;
- the workbench can consume registry data without owning registry logic.
