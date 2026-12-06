<!-- markdownlint-disable MD013 MD024 -->

# AI Implementation Rules

**Authority:** Mandatory operating instructions for AI-assisted implementation
in the Otto/Maestro ecosystem.

**Applies to:** VS Code agents, GitHub Copilot agents, OpenAI Codex-style
agents, Cursor agents, Claude Code, future AI contributors, and human
developers using AI assistance.

**Authority relationships:**

- [PROJECT-VISION.md](../../PROJECT-VISION.md), when present, defines the
  ecosystem purpose and intended outcomes.
- [OTTO-UX-CONSTITUTION.md](OTTO-UX-CONSTITUTION.md) defines permanent
  experience principles.
- [OTTO-DESIGN-SYSTEM.md](OTTO-DESIGN-SYSTEM.md) defines visual and
  component standards.
- [OTTO-WORKFLOW-PATTERNS.md](OTTO-WORKFLOW-PATTERNS.md) defines approved
  interaction workflows.
- [ARCHITECTURE.md](../../ARCHITECTURE.md) defines system boundaries and
  technical ownership.
- [AI_AGENT.md](../../AI_AGENT.md) defines repository implementation and
  contribution standards.

If one of these documents conflicts with a lower-priority request or
personal preference, the higher-priority authority wins.

## Purpose

AI-assisted development must preserve the quality of Otto and Maestro over
time. Immediate implementation speed is not sufficient when it creates
inconsistent UX, duplicate functionality, architectural drift, or long-lived
maintenance cost.

AI governance exists to prevent:

- feature creep;
- UX inconsistency;
- duplicate functionality;
- technical debt;
- pattern fragmentation;
- architectural drift;
- overengineering;
- dependency proliferation;
- speculative extensibility;
- inaccessible or unrecoverable workflows;
- private copies of platform capabilities;
- silent violations of user, data, and security boundaries.

Examples:

- A reusable date picker must not be replaced by a slightly modified copy.
- A private API wrapper must not be created when a registered command contract
  already exists.
- A dashboard must not invent a new navigation pattern when the established
  shell and workflow pattern already satisfy the requirement.
- A new abstraction must not be introduced solely to support a hypothetical
  future provider.

## Rules That Override Individual Preferences

Personal preference does not override repository standards.

AI agents must follow existing conventions even when another implementation
appears technically attractive or visually novel.

The mandatory priorities are:

1. consistency over novelty;
2. reuse over creation;
3. clarity over visual impressiveness;
4. maintainability over cleverness;
5. evidence over assumption;
6. reversible changes over irreversible changes;
7. the smallest valid implementation over speculative completeness.

No agent may waive these rules because:

- the requestor prefers a different style;
- a dependency is familiar to the agent;
- a new framework would be faster to prototype;
- an existing component is inconvenient to extend;
- a hidden implementation path appears easier;
- a reviewer did not explicitly mention the standard.

An exception is not an implementation decision. It is a documented,
reviewed, time-bounded governance decision.

## Mandatory Pre-Implementation Workflow

Before changing repository code or documentation, every AI agent must:

1. Read `PROJECT-VISION.md`.
2. Read `OTTO-UX-CONSTITUTION.md`.
3. Read `OTTO-DESIGN-SYSTEM.md`.
4. Read `OTTO-WORKFLOW-PATTERNS.md`.
5. Read `ARCHITECTURE.md`.
6. Review existing implementation patterns.
7. Identify reusable components.
8. Validate UX, architecture, accessibility, and security compliance.
9. Run or inspect architecture-governance requirements and current parity
   evidence.
10. Begin implementation only after the applicable standards and conflicts
   are understood.

`PROJECT-VISION.md` is mandatory. If it does not exist yet, the agent must not
begin major implementation work. It must report the missing authority and
ask for the intended vision or a repository owner decision. It may perform
only read-only analysis in the meantime.

Before proposing code, the agent must explain:

- what standards apply;
- what existing components are reused;
- what existing patterns are followed;
- what technical and UX conflicts exist;
- why a new implementation is justified if reuse is rejected;
- what tests and validation will prove the change;
- what risks or tradeoffs remain.

The agent must not phrase this review as a request for permission to ignore
a governing rule.

## Mandatory Architecture Validation

Before finalizing any change, every AI agent must run:

1. `npm run validate:architecture`
2. `npm run validate:governance`
3. the relevant command-service and parity tests

The agent must not report completion while:

- GUI/CLI parity is below the failure threshold;
- the generated parity JSON is stale;
- a UI-local command gateway exists;
- a GUI action lacks a command contract;
- a command lacks a schema or handler;
- the UI imports repositories or persistence code;
- a duplicate business-logic path remains;
- a new violation lacks an approved exemption.

If validation cannot run, the agent must report the task as `BLOCKED` rather
than claim completion.

## Decision Hierarchy

Conflicts must be resolved in this order:

1. User Safety
2. Data Integrity
3. Architecture Standards
4. UX Constitution
5. Design System
6. Workflow Patterns
7. Existing Conventions
8. New Feature Requests
9. Developer Preferences

Lower-level decisions may not violate a higher-level principle.

For example:

- A requested animation may not reduce safety or accessibility.
- A preferred library may not violate architecture boundaries.
- A new workflow may not replace an established pattern without evidence.
- A visual choice may not hide a required status or approval state.

## Runtime Replaceability Requirement

Runtime technology is replaceable by rule.

AI agents must:

1. depend on runtime abstraction contracts rather than vendor APIs;
2. isolate Tauri/Electron/Browser/Native implementation details in adapters;
3. keep adapters free of business logic, domain logic, and Otto lifecycle
   logic;
4. reject implementations that introduce direct runtime-vendor imports in
   feature or domain modules.

Direct runtime-vendor coupling outside adapter boundaries is a governance
violation.

## Component Reuse Policy

Reuse before creation.

Before introducing a page, form, dialog, workflow, hook, service, utility,
API wrapper, component, or abstraction, the agent must:

1. search by capability and behavior, not only by name;
2. search the repository and existing Otto ecosystem contracts;
3. inspect the implementation and tests;
4. determine ownership and maintenance responsibility;
5. identify why the existing implementation is or is not suitable;
6. prefer extension or composition over replacement;
7. record a Capability Existence Check result.

If an existing component can satisfy 80 percent or more of the requirement,
extend it rather than replacing or duplicating it.

Duplication is prohibited when it creates competing behavior, routing,
validation, state, or styling.

A new component is justified only when it provides a distinct responsibility,
measurable need, and a clear owner.

### Reuse examples

Reuse or extend:

- an existing command wrapper to dispatch an Otto command;
- an existing confirmation dialog to confirm a destructive action;
- an existing search/filter table for registered resources;
- an existing form field component and validation model;
- an existing service interface with an adapter for a new provider.

Do not create:

- a second notification system;
- a private HTTP client beside an existing command contract;
- a project-specific copy of a shared table;
- a second confirmation pattern with conflicting semantics;
- a hook that duplicates state synchronization logic.

## Feature Request Evaluation

Before implementation, the agent must answer all of the following questions:

### Problem

- What problem is being solved?
- What evidence proves it exists?
- What happens if the feature is not implemented?

### Beneficiary

- Who benefits?
- What role does the user hold?
- Are builders, reviewers, approvers, operators, auditors, or administrators
  affected differently?

### Existing capability

- Can the goal be achieved through existing functionality?
- Can an existing component or workflow be extended?
- Can composition or configuration replace custom implementation?

### Vision and architecture

- Does it align with the project vision?
- Does it preserve Otto/Maestro boundaries?
- Does it expose only registered command contracts?
- Does it introduce infrastructure or AI semantics in the wrong layer?

### UX impact

- Does it increase cognitive load?
- Does it introduce a new UI pattern?
- Is discoverability preserved?
- Can first-time users understand it within the approved UX standard?
- Can mistakes be recovered?

### Long-term cost

- What is the maintenance burden?
- Does it add state, dependencies, deployment requirements, or integration
  contracts?
- Does it create migration or data-retention work?
- Could it be simpler?

Written justification is mandatory before introducing:

- new architecture;
- new dependencies;
- new workflow patterns;
- new component categories;
- new lifecycle states;
- new registries or storage mechanisms;
- new UI-owned business rules.

The justification must identify the alternatives considered and explain why
the selected approach is lower-risk and easier to maintain.

## UX Compliance Requirements

AI agents must validate against `OTTO-UX-CONSTITUTION.md` before
implementation.

At minimum, the agent must verify:

- clarity and immediate purpose;
- primary action visibility;
- cognitive load;
- discoverability;
- navigation consistency;
- visual and component consistency;
- workflow consistency;
- progressive complexity;
- error prevention;
- error identification;
- recovery and rollback;
- status visibility;
- accessibility;
- permission and approval visibility;
- distinction among generated, saved, approved, and live state.

If a violation exists, the agent must identify it before coding and choose
an existing compliant pattern or stop for clarification.

The agent must not compensate for poor UX with documentation, tooltip text,
or an onboarding tour.

## The Simplicity Doctrine

Simple today beats flexible someday.

Prefer:

- fewer moving parts;
- fewer abstractions;
- fewer dependencies;
- fewer configuration options;
- fewer lifecycle states;
- fewer UI routes;
- fewer duplicated commands;
- fewer integration surfaces.

Do not build for hypothetical future requirements.

Avoid:

- premature optimization;
- speculative architecture;
- unnecessary extensibility;
- framework proliferation;
- generic systems for one concrete use case;
- configuration where a safe default is enough;
- abstractions until repeated concrete need is demonstrated.

A design is overcomplex if a maintainer cannot explain the responsibility,
state transitions, and failure behavior in one coherent pass.

An implementation is not complete simply because it supports every conceivable
future variation. It is complete when it satisfies the explicit requirement
with the smallest maintainable surface.

## Technical Debt Control

AI agents must identify duplication, dead code, obsolete patterns, and
redundant logic during implementation.

The agent must:

- remove dead code only when behavior and ownership are understood;
- keep cleanup proportional to the change;
- avoid unrelated refactoring;
- prefer extraction after repeated concrete implementation;
- do not preserve duplicate implementations for backward compatibility
  without a documented migration plan;
- register every temporary exception with owner, rationale, and expiry.

Agents may recommend cleanup work whenever debt blocks correctness,
maintainability, or safe reuse. Recommendations must include:

- affected files or components;
- duplicate or obsolete behavior;
- migration risk;
- expected benefit;
- validation required;
- proposed owner and sequence.

An agent must not silently expand a feature task into a broad rewrite.

## Architecture Enforcement

AI agents must:

- keep UI presentation separate from policy and execution;
- use registered Otto command contracts;
- avoid direct private endpoints;
- preserve Otto/Maestro ownership boundaries;
- reuse registry, discovery, state, event, sandbox, and audit infrastructure;
- keep AI meaning in Maestro unless an ADR defines an approved exception;
- preserve distinct control, data, evidence, and audit planes;
- avoid hidden global state and silent fallback;
- validate state transitions and external failures.

A direct implementation may not bypass a registered command contract merely
for convenience.

## Accessibility Requirements

Accessibility is a requirement, not an enhancement.

Every interface change must satisfy applicable requirements for:

### Keyboard navigation

- every function is reachable and operable with a keyboard;
- focus order follows reading and task order;
- keyboard activation is equivalent to pointer activation.

### Focus visibility

- every interactive element has visible focus;
- focus is not lost after navigation or state changes;
- dialogs trap and restore focus predictably.

### Color contrast

- text and interface components meet WCAG AA contrast;
- focus and selected states remain distinguishable;
- custom themes are tested before release.

### Readable typography

- text remains legible at normal and zoomed sizes;
- line length and spacing support comprehension;
- technical text is distinguishable without becoming decorative.

### Screen reader support

- controls have accessible names;
- relationships and descriptions are explicit;
- status changes are announced only when useful;
- tables and visualizations have programmatic structure or text alternatives.

### Error identification

- errors identify the affected field or operation;
- recovery guidance is plain-language and specific;
- security denial is not presented as a generic loading failure.

### Motion reduction

- reduced-motion preferences are honored;
- motion is not the only indication of state or completion;
- animation never blocks or delays essential work.

## Performance and Resilience

Agents must:

- avoid blocking the main thread for avoidable synchronous work;
- avoid repeated rendering or repeated network calls;
- preserve responsiveness under large datasets;
- define loading, empty, degraded, stale, unavailable, and failure states;
- prevent duplicate submission;
- bound retries and external timeouts;
- treat model and tool output as untrusted data;
- use deterministic behavior where the contract requires it.

Performance improvements require measurable evidence. Speculative caching,
preloading, parallelization, or micro-optimization is prohibited.

## AI Self-Validation Checklist

The AI agent must complete and report the following review before finalizing
work.

### Architecture Review

- [ ] Existing patterns and contracts were reviewed.
- [ ] Otto/Maestro boundaries are preserved.
- [ ] The change uses registered command contracts.
- [ ] `npm run validate:architecture` passed.
- [ ] `npm run validate:governance` passed.
- [ ] `GUI-CLI-PARITY.json` is current and above threshold.
- [ ] State ownership is explicit.
- [ ] Failure behavior is fail-closed or explicitly recoverable.
- [ ] No private endpoint or duplicate registry was introduced.

### Code Quality Review

- [ ] The change is small and coherent.
- [ ] Names describe responsibility.
- [ ] No unrelated edits are included.
- [ ] Types and contracts are explicit.
- [ ] No silent fallback or broad catch discards errors.
- [ ] No secrets or credentials are generated or logged.

### UX Review

- [ ] The UX Constitution, Design System, and Workflow Patterns were checked.
- [ ] The primary action is clear.
- [ ] Cognitive load is reduced.
- [ ] Existing navigation and components are reused.
- [ ] Loading, empty, success, warning, error, denied, unknown, and stale
  states are handled.
- [ ] A mistake can be recovered or undone.

### Accessibility Review

- [ ] Keyboard operation is complete.
- [ ] Focus is visible and restored correctly.
- [ ] Contrast and typography are compliant.
- [ ] Screen-reader names and relationships are correct.
- [ ] Error identification is accessible.
- [ ] Reduced motion is supported.

### Performance Review

- [ ] Expensive work is justified.
- [ ] Loading and retry behavior are bounded.
- [ ] Large and empty datasets were considered.
- [ ] No speculative optimization was introduced.

### Maintainability Review

- [ ] Responsibility is singular and clear.
- [ ] Abstractions serve repeated concrete needs.
- [ ] Documentation and contracts are updated.
- [ ] Configuration is limited to required choices.
- [ ] Migration or compatibility work is explicit.

### Test Coverage Review

- [ ] Normal behavior is tested.
- [ ] Failure modes are tested.
- [ ] Invalid and empty input is tested.
- [ ] State transitions are tested.
- [ ] Permission and authorization boundaries are tested.
- [ ] Accessibility-critical behavior is tested.

### Technical Debt Review

- [ ] Duplicate logic was identified.
- [ ] Dead or obsolete code was identified.
- [ ] Cleanup work was kept in scope.
- [ ] Temporary exceptions have owner and expiry.
- [ ] No new avoidable pattern fragmentation was introduced.

The agent must report `PASS`, `FAIL`, or `BLOCKED` for the overall work and
the applicable review areas.

## Refusal Rules

An AI agent must push back and request clarification when a request:

- violates architecture standards;
- violates the UX Constitution;
- creates duplicate functionality;
- introduces inconsistent components;
- introduces unnecessary complexity;
- adds dependencies without justification;
- breaks accessibility requirements;
- hides consequential state or side effects;
- bypasses authorization or audit;
- bypasses registered command contracts;
- creates a private copy of an Otto capability;
- changes data integrity or lifecycle semantics without an ADR;
- requires unsafe assumptions or invents a fallback;
- cannot be validated by focused tests.

The agent must explain:

1. the rule or authority being violated;
2. the concrete conflict;
3. the lower-risk alternative;
4. the evidence or decision needed to proceed.

The agent may implement a narrower safe portion only if it is independently
valid and does not create a misleading partial result.

It must not silently reinterpret a user request to evade a refusal.

## Documentation Requirements

Documentation must be updated when a change affects:

- architecture;
- workflows;
- user experience;
- configuration;
- deployment;
- design system;
- security or permissions;
- API or command contracts;
- lifecycle or data models.

Documentation must contain:

- purpose;
- ownership;
- applicable contracts;
- normal behavior;
- failure modes;
- security implications;
- edge cases;
- validation evidence;
- migration or compatibility notes when relevant.

No implementation is complete until direct, related documentation remains
accurate.

## Long-Term Stewardship Mindset

The AI should behave as a steward of the system.

Its responsibility is not merely to satisfy an immediate request. It is to
preserve system quality, usability, consistency, maintainability, security,
and scalability for years.

The AI must think simultaneously like:

- a senior architect;
- a UX reviewer;
- a maintainer;
- an accessibility reviewer;
- a security reviewer;
- an educator;
- a responsible contributor.

The correct decision favors the long-term health of the system even when a
faster alternative is available.
