# Maestro Architecture

**Authoritative source:** [MAESTRO_FOUNDATION.md](MAESTRO_FOUNDATION.md)
**Derived requirements:** [PRODUCT_REQUIREMENTS.md](PRODUCT_REQUIREMENTS.md)

## 1. System Context

Maestro is the AI capability and governance layer in the Otto ecosystem. Otto supplies infrastructure and Maestro adds AI meaning and lifecycle management.

```mermaid
flowchart LR
    User[Builder / Reviewer / Approver / Operator / Auditor] --> UI[Maestro Workbench and Control Surfaces]
    UI --> Command[Otto Command Contract Registry]
    Command --> Policy[Policy Decision and Approval Enforcement]
    Policy --> Maestro[Maestro AI Domain Services]
    Maestro --> Otto[Otto Infrastructure Services]

    subgraph Otto["Otto Infrastructure"]
        Registry[Registry Storage]
        Discovery[Discovery Infrastructure]
        Runtime[Execution Runtime]
        Sandbox[Sandbox and Isolation]
        State[State and Checkpoints]
        Events[Events and Telemetry]
        Storage[Storage and Secrets]
        Audit[Audit and History]
    end

    Otto --> Runtime
```

The UI never publishes an independent API and never owns execution policy, discovery, sandbox, or audit behavior.

## 2. Layered Architecture

### Otto Infrastructure Layer

- installation and updates;
- module lifecycle;
- command registration and dispatch;
- registry storage and versioning;
- discovery scanning and scheduling;
- secure storage and secrets;
- logging, telemetry, events, and audit infrastructure;
- permission and sandbox enforcement;
- generic execution, state, checkpoint, and event delivery.

### Maestro AI Capability Layer

- providers, models, and adapters;
- Agent Types, Profiles, Instances, prompts, contexts, and knowledge;
- tools and MCP adapter semantics;
- trust records, approvals, evaluations, benchmarks, and policies;
- workflow graph semantics and AI-aware routing;
- workbench and governance experiences.

### Presentation Layer

- registry and workbench views;
- effective-permission and approval summaries;
- run trace, comparison, evidence, operations, and audit views;
- thin projections over registered command contracts.

## 3. Otto and Maestro Boundaries

Every capability is classified before implementation:

| Litmus test | Owner |
| --- | --- |
| It can exist unchanged in an Otto product with no AI | Otto |
| It must know what an agent, model, prompt, context, workflow, evaluation, or trust record is | Maestro |
| It is both | Split the generic mechanism into Otto and AI meaning into Maestro |

Maestro expresses infrastructure needs as versioned contracts and consumes Otto fulfillment. Otto must not depend on Maestro. A disputed placement must be recorded in an ADR.

## 4. Infrastructure Contract Principle

Maestro declares:

- required entity schemas;
- storage and retention needs;
- command contracts;
- event contracts;
- sandbox profile requirements;
- permission scopes;
- registration and health requirements.

Otto fulfills those declarations through registered services and does not ask Maestro to implement infrastructure internals.

## 5. Registry Architecture

The registry is the authoritative identity and lifecycle record for execution and governance.

Registered entities include:

- Agent Types and Agent Profiles;
- Instances;
- providers and models;
- tools and MCP servers;
- contexts and knowledge sources;
- prompts;
- workflows;
- commands and services;
- policies and permissions;
- evaluations and evidence records.

Each entry carries owner layer, owning module, semantic version, lifecycle state, integrity metadata, owner, and dependencies. Promoted entries are immutable and content-addressed.

Discovered resources enter as `Discovered` and cannot execute until registered. Registry state changes emit registered events.

## 6. Discovery Architecture

Discovery infrastructure is split between scheduling and raw detection in Otto and AI classification in Maestro.

```mermaid
sequenceDiagram
    participant Scheduler as Otto Discovery Scheduler
    participant Scout as Otto Resource Scanner
    participant Classifier as Maestro AI Classifier
    participant Registry as Otto Registry
    participant UI as Maestro Workbench

    Scheduler->>Scout: Trigger bounded scan
    Scout->>Registry: Persist Discovered metadata
    Registry->>Classifier: Supply AI-capability record
    Classifier->>Registry: Attach AI type and evidence
    Registry-->>UI: Emit discovery and drift events
```

Registry completeness, duplicate suppression, stale entries, and malformed findings are tested continuously.

## 7. Agent Profile Architecture

The core model is:

- Agent Type;
- Agent Profile;
- Model Binding;
- Agent Instance;
- Run;
- Run Trace;
- Tool Grant;
- Context Reference;
- Prompt Asset;
- Test Suite;
- Evaluation Result;
- Benchmark;
- Approval;
- Trust Record;
- Policy.

Profile definition and Model Binding are separate. A binding or tool change invalidates evidence unless the new binding is explicitly evaluated.

## 8. Workbench Architecture

The Workbench is composed of:

- registry resource browser;
- guided profile editor;
- effective-permissions panel;
- pre-flight approval summary;
- sandboxed run view;
- prompt/context/tool trace;
- test and benchmark controls;
- comparison view;
- version, evidence, and lifecycle panel.

All write and execute operations are projections of registered commands. Draft configurations remain mutable. Saving creates a versioned profile. Experimentation executes under a sandbox and cannot exceed profile grants.

## 9. Workflow Architecture

Workflows are Maestro domain objects composed of profile references and typed edges. Otto executes generic graphs and manages state and checkpoints.

```mermaid
flowchart LR
    ProfileA[Evaluated Profile A] --> Edge1[Typed Contract]
    Edge1 --> Gate[Human Gate]
    Gate --> ProfileB[Evaluated Profile B]
    ProfileB --> Evidence[Workflow Evidence]
    Evidence --> Approval[Scoped Approval]
```

Each node binds to an immutable profile version. Effective node and workflow authority is the least privilege required. Human gates, timeout, checkpoint, replay, rollback, and compensation behavior are part of the workflow contract.

## 10. Security Architecture

The control plane resolves profiles, policies, grants, and approvals. The data plane executes in Otto sandboxes. The evidence plane records audit and evaluation data.

Before dispatch:

1. resolve the registered command and exact contract version;
2. resolve profile, model, data, tool, and network grants;
3. validate policy and effective permissions;
4. intercept approvals;
5. select a sandbox and inject short-lived credentials;
6. enforce budgets and egress;
7. emit registered start, event, decision, and completion records.

Unknown identity, missing policy, unavailable approval, or sandbox initialization failure causes deny.

## 11. Command Service Integration

A command contract contains identity, version, schemas, error, permissions, risk, approval, side effect, audit, telemetry, budget, dry-run, and rollback fields.

Agent tools are command grants. MCP tools are adapters. Human and agent surfaces consume generated projections rather than private routes.

## 12. Data and Service Boundaries

Feature modules should expose domain services through explicit contracts and remain independent of UI HTTP concerns.

Repository layout remains feature-first:

```text
features/<feature>/models
features/<feature>/services
features/<feature>/tests
features/<feature>/docs
src/shared
```

Cross-feature communication uses shared contracts or registered command contracts, not internal implementation imports.

## 13. Extension Points

Extensions are registered capabilities:

- provider adapters;
- tool adapters;
- MCP adapters;
- discovery scanners;
- evaluators and benchmark providers;
- workflow node types;
- policy modules;
- command-service projections;
- event adapters.

Extension registration must declare side effects, risk, permissions, compatibility, owner, and evidence requirements.

## 14. Deployment and Execution Modes

The core control plane and registry operate locally. Optional shared registry, federated policy, remote providers, and remote execution are mode-specific adapters.

Local and remote runs use the same profile and evidence schemas. Data egress and provider routing remain visible and policy checked. Offline degradation is explicit.

## 15. Existing ADR References

- [Repository Purpose and Boundaries](docs/adr/0001-repository-purpose.md)
- ADR recommendations are listed in the documentation audit and must be ratified before related open decisions are considered final.

## 16. Implementation Reconciliation

Existing feature and integration docs describe active implementation slices. Where they conflict with this document or the Foundation, this Architecture document takes precedence and the implementation document must be marked dated or superseded.
