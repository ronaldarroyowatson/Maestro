<!-- markdownlint-disable MD013 MD024 -->

# Next Domain Justification

**Selected domain:** Prompt and Context Composition Workbench

**Status:** Recommendation

**Authority:** [POST-CONTEXT-CAPABILITY-REVIEW.md](../architecture/POST-CONTEXT-CAPABILITY-REVIEW.md)

## Recommendation

The next domain should be a non-agent **Prompt and Context Composition
Workbench**.

It should select exact Prompt and Context versions, compose inputs, preview
outputs locally, save sessions, inspect metadata, and validate assets.

It must not execute providers, agents, workflows, or approved operations.

## Why the Workbench Maximizes Reuse

The Workbench reuses:

- Registry Browser resource discovery;
- Prompt Library repository and lifecycle;
- Context Library repository and lifecycle;
- exact prompt/context version identity;
- Prompt + Context preview composition;
- application shell and navigation;
- design tokens and component patterns;
- command-style dispatch;
- SQLite repository and event conventions;
- validation and error handling.

No new domain repository or independent rendering engine is required.

## Alternatives Considered

### Knowledge Source Library

Business value is high, but external retrieval, provenance, ingestion, and
freshness add dependencies. It should follow the Workbench once prompt/context
composition is stable.

### Agent Profile

Agent Profile is the canonical product object, but it remains blocked by
Agent Architecture, profile governance, evidence, approval, and runtime
dependencies.

### Evaluation Domain

Evaluation requires profile/binding identity and a test execution boundary.
These are not stable enough for the next domain.

### Workflow Domain

Workflow composition depends on trusted profiles, evidence, approvals,
orchestration, and agent governance. It is premature.

### Provider/Model Execution

Provider execution creates external effects and runtime/security requirements
that should follow profile and sandbox foundations.

## Workbench Benefits

- validates prompt/context composition in real UI;
- establishes the future profile editor interaction model;
- provides a safe end-to-end local tracer;
- exposes metadata and exact versions;
- supports repeatable testing;
- introduces session persistence before Agent Profiles;
- reduces future Workbench rework;
- proves registry, prompt, context, repository, and event boundaries together.

## Dependencies

Required:

- Prompt Library;
- Context Library;
- canonical registry;
- application shell;
- command-style gateway;
- session persistence;
- validation;
- audit and event infrastructure.

Not required:

- managed agent runtime;
- provider inference;
- Agent Profile promotion;
- approval;
- evidence/trust;
- workflow orchestration.

## Risks

- Workbench scope may drift into agent runtime;
- session metadata may invent profile semantics;
- prompt/context previews may imply provider execution;
- UI state may diverge from persisted assets;
- browser-only state may replace repository state;
- too many configuration options may increase cognitive load.

Mitigation:

- keep sessions as composition records, not Agent Profiles;
- label preview as local and non-executing;
- persist exact Prompt/Context versions;
- use existing component and workflow patterns;
- exclude provider, tool, approval, and execution controls.

## Architectural Fit

The Workbench is presentation plus composition orchestration. It must not:

- own policy;
- own registry data;
- execute agents;
- implement private routes;
- replace domain repositories;
- infer trust or approval.

It consumes registered command projections and domain services.

## UX Fit

The Workbench follows:

- select;
- configure;
- preview;
- save;
- inspect;
- recover.

It must show exact asset versions, lifecycle, owner, classification, freshness,
missing variables, and unsaved state.

## Future Leverage

A completed Composition Workbench enables:

- Agent Profile draft editor reuse;
- prompt/context comparison;
- evidence preview;
- run trace scaffolding;
- session replay;
- Workbench navigation consistency;
- future tool and model binding panels.
