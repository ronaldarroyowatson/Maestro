<!-- markdownlint-disable MD013 MD024 -->

# Otto UX Constitution (Historical Context)

## Historical Context

This constitution document is retained as legacy planning history and is not active Maestro scope guidance.

**Authority:** This document is the permanent UX/UI constitution for Otto and
BellForge. Derived product-specific rules may be stricter; they may not
weaken these rules.

**Applies to:** desktop applications, web applications, command surfaces,
dashboards, administration screens, setup flows, notifications, help,
developer tools, and AI-generated interfaces.

## Purpose

This constitution makes every Otto and BellForge experience immediately
understandable, forgiving, consistent, accessible, and governable. It is
operational guidance for designers, developers, reviewers, product owners,
and coding agents.

The objective is not to make every screen look identical. The objective is
to make every screen behave according to a shared model of clarity,
hierarchy, safety, and recovery.

## Product Philosophy

Otto and BellForge serve real work. Users should understand:

- where they are;
- what is available;
- what they can do next;
- what action is primary;
- what changed;
- what failed;
- how to recover;
- whether their action affects one item or the whole system.

Usability is a correctness requirement. Branding and novelty may not hide
meaning, obscure status, or make an interface harder to operate.

## Constitutional Principles

### 1. Clarity Before Power

**Explanation:** The default view communicates purpose, state, and the next
safe action before exposing advanced controls.

**Why it matters:** Advanced capability does not compensate for unclear
hierarchy. Users should not need domain knowledge or documentation to find
the primary task.

**Compliance examples:**

- A setup screen names the outcome before listing configuration fields.
- A primary action is visually and linguistically distinct.
- Advanced settings are grouped and clearly named.
- Technical identifiers appear only when they help the task.

**Violation examples:**

- A feature-rich toolbar is presented before page purpose.
- Icons replace clear labels on consequential actions.
- Advanced options are enabled by default.
- Users must inspect technical data to determine what a screen does.

### 2. Progressive Complexity

**Explanation:** Reveal complexity in stages based on user intent and
experience. Preserve a reliable path to advanced controls.

**Why it matters:** The common workflow should remain fast while expert
capability remains available.

**Compliance examples:**

- Default forms contain required fields and a clearly labeled advanced
  section.
- Complex search starts simple and adds filters progressively.
- Context-sensitive help appears near the point of need.

**Violation examples:**

- Every option is exposed at once.
- Novice settings require navigating technical sections.
- Expert controls are hidden with no discoverable route.
- Progressive disclosure removes required context or confirmation.

### 3. One Action, One Purpose

**Explanation:** A control must have one clear meaning and predictable
effect.

**Why it matters:** Mixed-purpose controls create hesitation and accidental
actions.

**Compliance examples:**

- `Save` persists the current draft.
- `Publish` makes the version available to its stated audience.
- `Create` creates one named object and opens or identifies the result.
- Destructive actions have explicit labels such as `Delete Deployment`.

**Violation examples:**

- `Continue` sometimes saves, sometimes publishes, and sometimes exits.
- A single menu item changes state and navigation.
- Toolbar icons perform context-dependent actions.
- A generic `Submit` control hides irreversible consequences.

### 4. Self-Explanatory Design

**Explanation:** Labels, layout, defaults, and status should explain the
interface without requiring separate documentation.

**Why it matters:** Documentation should supplement understanding, not
repair ambiguous design.

**Compliance examples:**

- Field labels describe the expected value, such as `Environment name`.
- Empty states explain the purpose and offer a single next action.
- Status text says `Pending approval` rather than only showing a clock.
- Help text explains the consequence of a choice.

**Violation examples:**

- Jargon is used without contextual explanation.
- Empty pages contain only an icon.
- Validation messages say `Invalid value`.
- A feature is discoverable only through its tooltip or documentation.

### 5. Consistency Beats Creativity

**Explanation:** Use established project patterns before inventing a new
interaction. Brand expression must not change basic behavior.

**Why it matters:** Familiar patterns reduce learning cost and prevent
errors across products and deployments.

**Compliance examples:**

- Every list uses the same search, filter, sort, selection, and bulk-action
  model.
- Confirmation dialogs consistently identify object, effect, and scope.
- The primary action occupies a stable position within a workflow.

**Violation examples:**

- Every page introduces a different navigation model.
- A standard action is renamed for stylistic reasons.
- Component behavior changes by theme or deployment.
- A new interaction replaces an established pattern without a strong
  measured need.

### 6. Visibility Over Discovery

**Explanation:** Important actions, status, risk, and dependencies must be
visible or immediately discoverable.

**Why it matters:** Hidden system state encourages missed consequences,
duplicate work, and support requests.

**Compliance examples:**

- Unsaved changes remain visible.
- Required approval and effective permissions are shown before execution.
- A selected item is visible in context.
- Degraded and offline states remain distinguishable from loading.

**Violation examples:**

- Core actions exist only in hover menus.
- System status appears only in a footer tooltip.
- An error disappears before the user can recover.
- Hidden tabs contain actions required to finish the workflow.

### 7. Progressive Disclosure of Risk

**Explanation:** Ordinary work remains calm and fast. Elevated risk appears
with more detail, stronger confirmation, and explicit boundaries.

**Why it matters:** High-impact actions deserve attention while low-risk
actions remain efficient.

**Compliance examples:**

- Draft deletion offers undo.
- Production deletion names the affected resources and requires confirmation.
- Privileged actions show scope and requested duration.
- Approval screens show exact arguments and side effects.

**Violation examples:**

- The same confirmation is used for every action.
- A high-risk action requires no review.
- A preview omits affected resources or downstream effects.
- Risk is communicated only through red color.

### 8. Forgiving Interfaces

**Explanation:** Prevent mistakes, make safe mistakes reversible, and preserve
user intent when recovery is possible.

**Why it matters:** Trust depends on the ability to inspect, undo, and
recover.

**Compliance examples:**

- `Cancel` closes an editor without losing an explicitly saved draft.
- Deleted records offer undo or a recovery period.
- Validation identifies affected fields and preserves entered values.
- Dangerous operations can be reviewed before execution.

**Violation examples:**

- Navigation discards unsaved work without warning.
- Validation clears the form.
- Destructive actions provide no rollback or confirmation.
- Error recovery resets unrelated settings.

### 9. Feedback That Answers Three Questions

**Explanation:** Feedback must say what happened, what did not happen, and
what the user can do next.

**Why it matters:** Generic success or failure messages leave uncertainty.

**Compliance examples:**

- `Draft saved. 2 validation warnings remain.`
- `Publication failed. Nothing was published. Review missing configuration.`
- `3 users invited. 1 address was invalid.`

**Violation examples:**

- `Success`
- `Something went wrong`
- `Operation completed`
- `Loading...` with no scope or duration context

### 10. Cognitive Load Reduction

**Explanation:** Reduce simultaneous choices, repeated decisions, and
unnecessary context switching.

**Why it matters:** User working memory is limited. Good layout preserves
attention for decisions rather than interface mechanics.

**Compliance examples:**

- Forms use logical groups and a clear reading order.
- Large tables prioritize identity and primary status.
- Wizards show completed, current, and remaining steps.
- Search filters remain visible while results change.

**Violation examples:**

- A screen combines unrelated workflows.
- Tables display every available field.
- Filters are hidden behind repeated modal operations.
- Users must re-enter the same value across steps.

### 11. Direct Manipulation With Explicit State

**Explanation:** Actions may feel direct, but the resulting state must remain
explicit and reversible.

**Why it matters:** Drag-and-drop and visual editing can hide exact effects.

**Compliance examples:**

- A drag preview shows destination and resulting order.
- Graph changes show affected nodes and a reviewable diff.
- Selection actions report the count and scope.

**Violation examples:**

- Reordering occurs without a visible save state.
- A dropped item changes configuration without confirmation.
- Bulk selection applies to unseen items.

### 12. Accessible by Default

**Explanation:** Accessibility is a base implementation requirement, not a
review-stage feature.

**Why it matters:** A usable interface must work across abilities, input
methods, viewport sizes, assistive technologies, and motion preferences.

**Compliance examples:**

- Full keyboard operation with visible focus.
- Text and controls meet contrast requirements.
- Status has text as well as color or icon.
- Layout reflows without losing action or context.

**Violation examples:**

- Function depends on hover.
- Focus is trapped or lost.
- Status is communicated only by red or green.
- Text becomes unreadable after browser zoom.

### 13. Data Conservatism and Trust

**Explanation:** Display the minimum necessary data, clearly identify
provenance, and never imply certainty that the system does not have.

**Why it matters:** Users must distinguish source data, estimates, generated
content, and approved state.

**Compliance examples:**

- Generated text is labeled and editable.
- Stale data displays its last-known timestamp.
- Confidence or evidence is linked to a claim.
- Unknown status is visually distinct from failure.

**Violation examples:**

- Synthetic or cached data is presented as live.
- A model output is shown as a verified fact.
- A profile appears approved without evidence.
- A missing value is replaced with a convincing placeholder.

### 14. Governance in the Workflow

**Explanation:** Governance appears at the point of effect. It does not turn
all interaction into a gate.

**Why it matters:** Users should retain exploratory freedom while
consequential execution remains controlled.

**Compliance examples:**

- Drafting is available without approval.
- Publishing prompts for evidence and scope review.
- Effective permissions are visible before execution.
- Auditing, rollback, and stop actions remain reachable.

**Violation examples:**

- Sandbox work is blocked for non-consequential configuration.
- Security terms appear only after a failure.
- Approval bypasses exact scope or arguments.
- AI-generated proposals are presented as executed decisions.

### 15. Brand Serves Recognition, Not Confusion

**Explanation:** Branding may establish identity and hierarchy, but it must
not weaken semantics or accessibility.

**Why it matters:** A theme is a presentation layer, not a different UX
model.

**Compliance examples:**

- Themes preserve contrast, status text, spacing, and component behavior.
- Brand color never replaces labels or structural hierarchy.
- Custom themes can be audited against semantic token requirements.

**Violation examples:**

- A brand theme removes visible focus.
- Orange and blue are used as arbitrary decoration.
- Custom CSS changes action placement or confirmation behavior.
- Status meaning changes between deployments.

## Rules That Override Personal Preference

The following rules are mandatory and may not be waived for aesthetics,
innovation, implementation convenience, or personal preference:

1. Usability wins whenever it conflicts with visual impressiveness.
2. Every primary workflow must follow an approved interaction pattern.
3. Every consequential action must identify object, scope, effect, and recovery.
4. Every screen must have a clear purpose and immediately identifiable
   primary action.
5. Every user-facing state must distinguish loading, empty, success, warning,
   error, denied, unknown, degraded, and unavailable where applicable.
6. Every action must have a named target and visible result.
7. Every component must support keyboard, screen reader, reduced motion,
   zoom, and text reflow.
8. Every destructive or privilege-changing action requires appropriate
   confirmation.
9. Every AI-generated proposal, model output, and tool output must remain
   distinguishable from trusted system state.
10. Every theme must preserve semantic meaning and contrast.
11. Every new command must use an existing project contract rather than a
    private UI endpoint or hidden implementation route.
12. Every new pattern requires evidence, approval, and a migration/reuse
    plan before adoption.

## Decision Priority

When requirements conflict, resolve them in this order:

1. safety and regulatory obligations;
2. correctness and command semantics;
3. human authorization and permission boundaries;
4. accessibility;
5. error prevention and recovery;
6. cognitive-load reduction;
7. consistency with existing patterns;
8. brand expression;
9. novelty.

## Exceptions

Exceptions require:

- a written user problem;
- an explicit alternative;
- affected principles and components;
- test evidence;
- review by product, UX, security, and engineering owners;
- an expiry date;
- a follow-up removal or adoption plan.

No exception may remove keyboard access, authorization, auditability,
meaningful recovery, or security boundaries.
