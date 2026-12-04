# Maestro Design System

**Foundation authority:** [MAESTRO_FOUNDATION.md](MAESTRO_FOUNDATION.md)
**Implementation posture:** VS Code-like workbench feel with governed control-room behavior

## 1. Design Philosophy

Maestro is a workbench, not a dashboard and not a chat window. It helps people discover, configure, test, compare, approve, operate, and recover AI systems.

The UI follows four principles:

- exploration is fast and safe;
- trust and risk are always visible;
- evidence is one click from a claim;
- consequential actions show exact effect before approval.

## 2. UX Principles

1. Answer what exists, what changed, what is connected, what is trusted, what can execute, what requires approval, and what is running.
2. Use progressive disclosure: defaults stay calm, depth is immediately reachable.
3. Warnings are specific and rare.
4. Loading, degraded, unavailable, unknown, offline, and denied are distinct states.
5. Business logic and permissions remain outside UI components.
6. Roles are considered explicitly: builder, reviewer, approver, operator, and auditor.
7. Keyboard-first operation is mandatory.

## 3. Information Architecture

Primary areas:

- **Discover:** registry search and resource browsing;
- **Workbench:** profile configuration, run, test, benchmark, and compare;
- **Evidence:** test, evaluation, benchmark, and drift records;
- **Approvals:** review queue and approval history;
- **Workflows:** composition and graph validation;
- **Operations:** runs, health, incidents, budgets, rollback, and kill switches;
- **Audit:** immutable timeline and export;
- **Settings:** local, shared registry, policy, providers, secrets, and platform mode.

Implementation may combine areas when workspace density requires it, but route and state boundaries remain distinct.

## 4. Navigation Model

- left rail for primary areas;
- persistent context header for owner, profile, environment, and trust state;
- persistent workbench status rail for sandbox, effective permissions, budget, and stop control;
- right inspector for properties and evidence;
- bottom panel for traces and run output;
- command palette for registered commands and keyboard navigation.

Navigation must be contract-derived when used in Otto UI. Duplicate route definitions are defects.

## 5. Workbench Layout

### Three zones

1. **Configure:** resource picker, prompts, context, tools, permissions, and security.
2. **Run:** conversation or task surface, live trace, budget, and stop control.
3. **Prove:** tests, benchmarks, comparisons, evidence, and promotion status.

Zones are resizable, but the stop control and effective-permission summary remain visible. Draft, evaluated, approved, production, suspended, and retired states are visible in the profile header.

## 6. Registry Experience

Registry cards and detail views must show:

- name and identity;
- owner and owner layer;
- type and version;
- health;
- trust state;
- evidence summary;
- compatibility;
- provenance;
- intended use;
- dependencies.

Unregistered discovery findings are marked as detected only and have no execute action. Trust labels never substitute for evidence.

## 7. Workflow Builder Experience

- only sufficiently trusted profile versions appear as workflow nodes;
- node properties show exact profile version and effective authority;
- edges show typed contracts and validation state;
- approval and human-gate nodes are explicit;
- test coverage is system-level, not inferred;
- graph changes show diff and affected runs.

## 8. Component Guidelines

Reusable components must:

- separate presentation from command dispatch;
- accept typed models;
- expose loading, empty, error, unknown, and unavailable states;
- preserve keyboard focus;
- avoid implicit commands;
- emit no direct API calls.

Required governance components:

- trust badge;
- evidence link;
- risk chip;
- effective-permissions panel;
- approval request card;
- version diff viewer;
- run trace timeline;
- budget meter;
- stop/kill control;
- registry resource card;
- lifecycle state control;
- policy decision detail.

## 9. Visual System

- use restrained neutral surfaces;
- reserve strong color for state and risk;
- never communicate state by color alone;
- keep status text adjacent to icons;
- use consistent symbols for lifecycle and trust states;
- use monospaced text for versions, hashes, identifiers, and diffs;
- keep operational views high-contrast and low-clutter.

## 10. Design Tokens

The implementation should define semantic tokens rather than component-specific colors:

- surfaces: canvas, panel, raised, overlay;
- text: primary, secondary, muted, inverse;
- borders: default, strong, interactive, danger;
- status: discovered, registered, sandboxed, evaluated, approved, production, suspended, retired;
- semantic: success, warning, danger, info, unknown;
- spacing: 1x through 8x;
- typography: UI, label, code, heading;
- motion: none, minimal, transient.

## 11. Interaction Patterns

- selection is explicit and reversible;
- configuration changes create a draft or proposal;
- run confirmation lists exact tools and data effects;
- approval displays data class, tool scope, environment, expiry, and consequence;
- destructive actions require confirmation and offer rollback when possible;
- reset, undo, and branch remain available when safe.

## 12. Error Handling

Errors show:

- what failed;
- what was not executed;
- whether state changed;
- exact recovery or next action;
- a trace or audit link;
- retry only when idempotency permits.

Security denial is not represented as a generic loading failure.

## 13. Notifications

Notifications are:

- contextual, persisted when consequential;
- severity matched;
- linked to the affected resource;
- non-blocking unless approval or risk requires attention;
- cleared only by acknowledgment or resolution.

Approval automation must not hide changed arguments or scope.

## 14. Security UX

- permissions start denied;
- approval prompts show exact arguments and effects;
- tool output is visually distinguished from instructions;
- agent-generated changes are proposals, not decisions;
- provenance identifies human, agent, and mixed changes;
- secrets are never displayed in prompts or traces;
- remote egress is visible and policy checked;
- kill and rollback controls remain persistent in operational views.

## 15. Accessibility

- WCAG 2.2 AA minimum;
- full keyboard operation;
- visible focus;
- accessible names and relationships;
- no reliance on color;
- screen-reader announcement of status changes and approvals;
- reduced-motion support;
- zoom and reflow support.

## 16. Validation

The Design System is complete only with:

- component contract tests;
- keyboard navigation tests;
- contrast and screen-reader checks;
- workbench end-to-end tests;
- approval and risk interaction tests;
- empty, loading, degraded, unknown, offline, and denied states;
- responsive layouts and long resource names;
- Unicode and mixed-path display tests.
