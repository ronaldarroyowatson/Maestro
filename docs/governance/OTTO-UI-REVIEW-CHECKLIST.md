<!-- markdownlint-disable MD013 MD024 -->

# Otto UI Review Checklist (Historical Context)

## Historical Context

This checklist is retained as legacy planning history and is not active Maestro scope guidance.

**Authority:** [OTTO-UX-CONSTITUTION.md](OTTO-UX-CONSTITUTION.md)

**Related standards:** [OTTO-DESIGN-SYSTEM.md](OTTO-DESIGN-SYSTEM.md) and
[OTTO-WORKFLOW-PATTERNS.md](OTTO-WORKFLOW-PATTERNS.md)

**Purpose:** Decide whether a screen or workflow may be approved, returned
for revision, or blocked.

## Approval Rule

A feature is approved only when it passes the Quick Review and all applicable
Full Review criteria. High-risk findings block approval regardless of visual
quality.

## Finding Severity

| Severity | Meaning | Approval effect |
| --- | --- | --- |
| Critical | Safety, authorization, accessibility, or data-loss failure | Block |
| Major | Severe ambiguity, repeated error, or broken recovery | Block until fixed |
| Minor | Local inconsistency or polish issue | Fix before release or record waiver |
| Observation | Improvement opportunity without a release defect | Track |

## Quick Review Checklist

Use this checklist during initial design review.

### Comprehension

- [ ] A first-time user understands the screen within 3 seconds.
- [ ] The page purpose is stated by title or obvious context.
- [ ] The primary action is identifiable immediately.
- [ ] The selected object or user context is visible.
- [ ] Status is written in plain language.
- [ ] Technical terms have a nearby explanation.

### Action

- [ ] There is one clear primary action.
- [ ] Secondary actions do not compete with the primary action.
- [ ] Every action has a clear target and outcome.
- [ ] Consequential actions show scope and side effects.
- [ ] Delete, publish, execute, and approve actions are explicit.

### Pattern and hierarchy

- [ ] The workflow follows an approved pattern.
- [ ] Similar objects use existing components.
- [ ] Navigation uses stable, user-oriented labels.
- [ ] Content is ordered from purpose to detail to action.
- [ ] Advanced complexity is progressively disclosed.

### Recovery

- [ ] Mistakes can be corrected or reversed.
- [ ] Unsaved state is visible.
- [ ] Validation preserves entered data.
- [ ] Errors explain what failed and what to do next.
- [ ] Retry is used only for safe operations.

### Accessibility

- [ ] Keyboard users can complete the workflow.
- [ ] Focus is visible and predictable.
- [ ] Controls have accessible names and relationships.
- [ ] Text and component contrast are sufficient.
- [ ] Status is not communicated by color alone.
- [ ] Reduced motion is supported.

### Constitution

- [ ] The design complies with the UX Constitution.
- [ ] Usability wins over novelty or aesthetic preference.
- [ ] No private route or hidden UI-owned business logic is introduced.
- [ ] No AI output is presented as approved system fact.

## Full Review Checklist

### 1. Information architecture

- [ ] Every screen belongs to a named product area.
- [ ] Navigation labels reflect user goals.
- [ ] Breadcrumb, context header, or equivalent identifies location.
- [ ] Related objects and actions are grouped consistently.
- [ ] Users can move forward and backward without losing intent.
- [ ] Deep links and direct navigation preserve valid state.

### 2. First-use experience

- [ ] The user can explain the purpose without training.
- [ ] The first task has a safe starting state.
- [ ] Existing resources are discovered before creating duplicates.
- [ ] Required setup is minimized.
- [ ] Defaults are safe and understandable.
- [ ] Users can inspect before committing.

### 3. Cognitive load

- [ ] The screen presents one main decision at a time.
- [ ] Related fields are visually grouped.
- [ ] Choices use familiar labels and values.
- [ ] Repeated entries are minimized.
- [ ] Tables show only high-value columns by default.
- [ ] Advanced controls are not part of the critical path unless required.

### 4. Workflow fit

- [ ] Create, edit, publish, search, settings, confirmation, or recovery
  pattern is explicitly identified.
- [ ] Sequence is complete and no step is unexplained.
- [ ] Back, cancel, save, and exit behave consistently.
- [ ] Partial completion can be resumed or abandoned safely.
- [ ] The workflow explains itself from visible labels and states.

### 5. Forms

- [ ] Field labels remain visible.
- [ ] Required and optional fields are explicit.
- [ ] Input format is explained before entry.
- [ ] Validation identifies field and recovery.
- [ ] Form values survive validation failures.
- [ ] Submit describes the operation.
- [ ] Unsaved changes are visible.

### 6. Tables and search

- [ ] Search purpose and scope are clear.
- [ ] Filters are discoverable and persistent.
- [ ] Selected records report count and scope.
- [ ] Sort and filter state remain visible.
- [ ] Empty and filtered-empty states differ.
- [ ] Pagination or loading behavior preserves context.
- [ ] Unregistered resources have no execute action.

### 7. Status and feedback

- [ ] Loading, empty, success, warning, error, denied, unknown, degraded,
  unavailable, stale, and offline states are implemented where applicable.
- [ ] State names are consistent across components.
- [ ] Status includes text and icon or visual form.
- [ ] Success feedback says what changed.
- [ ] Failure feedback says what changed and what did not.
- [ ] Notifications link to the affected object.

### 8. Notifications

- [ ] Notifications have the correct severity.
- [ ] Consequential notices persist until resolved.
- [ ] Repeated events are grouped.
- [ ] Dismissal does not delete evidence or authorization state.
- [ ] Notification content is not the only place users receive required
  instructions.

### 9. Destructive actions

- [ ] Object identity and scope are shown.
- [ ] Cascading effects are visible.
- [ ] Required confirmation is appropriate to risk.
- [ ] Irreversible actions use clear labels.
- [ ] Rollback or undo is available where possible.
- [ ] Confirmation and cancel are visually distinct.

### 10. Security and authorization

- [ ] Permissions begin denied.
- [ ] Effective permissions are visible before execution.
- [ ] Approval shows exact arguments and side effects.
- [ ] Human and AI changes are distinguishable.
- [ ] Tool and model output is visually distinct from instructions.
- [ ] Secret values are not rendered in text, traces, or logs.
- [ ] Kill, stop, rollback, and audit routes remain reachable.
- [ ] Security denial is distinguishable from an implementation error.

### 11. AI-generated interfaces

- [ ] Generated content is labeled.
- [ ] Generated content is editable or dismissible.
- [ ] Provenance and source are visible.
- [ ] Confidence or evidence is not overstated.
- [ ] Model output is not executable without authorization.
- [ ] Tool calls use registered contracts.
- [ ] The UI prevents prompt text from being presented as trusted instructions.

### 12. Accessibility

- [ ] WCAG 2.2 AA requirements are met.
- [ ] All functions work by keyboard.
- [ ] Focus order follows the reading and task order.
- [ ] Focus remains visible across themes.
- [ ] Dialog focus is trapped and restored correctly.
- [ ] Labels and descriptions use accessible names.
- [ ] Tables and charts expose structure or text alternatives.
- [ ] Text reflows at 200 percent zoom.
- [ ] Reduced motion is honored.
- [ ] Forced-colors or high-contrast mode remains usable.

### 13. Responsive behavior

- [ ] Identity and primary action remain visible on small screens.
- [ ] Navigation is reachable and recoverable.
- [ ] Tables preserve identity and primary action.
- [ ] Panels and dialogs fit available viewport space.
- [ ] Long names, IDs, and localized text do not break layout.
- [ ] Touch, pointer, and keyboard input all remain complete.

### 14. Localization and internationalization

- [ ] Text supports expansion.
- [ ] Layout does not depend on English word length.
- [ ] Dates, numbers, units, and time zones are explicit.
- [ ] Bidirectional text is supported where required.
- [ ] Status labels are translated without changing meaning.

### 15. Performance and resilience

- [ ] Loading has a bounded and understandable presentation.
- [ ] Expensive operations show progress or allow cancellation.
- [ ] Partial results are clearly identified.
- [ ] Offline and unavailable states remain actionable.
- [ ] Stale data is dated.
- [ ] Duplicate submission is prevented.

### 16. Governance and implementation

- [ ] UX design is traceable to the approved Constitution.
- [ ] Components use semantic design tokens.
- [ ] Commands use existing contracts.
- [ ] Direct endpoints or private route copies are absent.
- [ ] Tests cover normal, error, and recovery paths.
- [ ] Exceptions have owners and expiry dates.

## AI Agent Validation Checklist

An AI coding agent must verify all applicable items before proposing
completion.

### Before implementation

- [ ] Read the UX Constitution, Design System, and Workflow Patterns.
- [ ] Search for an existing component or workflow.
- [ ] Use the Capability Existence Check.
- [ ] Identify the owning feature and UI responsibility.
- [ ] Confirm whether the change affects a shared pattern.
- [ ] Identify accessibility and security requirements.
- [ ] Identify affected state types and lifecycle transitions.

### During implementation

- [ ] Reuse approved components and semantic tokens.
- [ ] Preserve existing labels and action hierarchy unless a pattern requires
  change.
- [ ] Keep UI free of direct service calls or private endpoint copies.
- [ ] Keep permissions and consequential effects in the command/service
  boundary.
- [ ] Label generated and untrusted content.
- [ ] Implement loading, empty, success, warning, error, denied, unknown,
  degraded, unavailable, stale, and offline states where applicable.
- [ ] Avoid broad catch behavior that replaces security or validation errors.
- [ ] Preserve focus, keyboard order, and screen-reader relationships.
- [ ] Add tests for normal, failure, and recovery paths.

### Before completion

- [ ] Run component and workflow tests.
- [ ] Run keyboard navigation tests.
- [ ] Run contrast and accessibility checks.
- [ ] Run responsive and zoom checks.
- [ ] Verify exact action scope and confirmation text.
- [ ] Verify no new duplication or private route exists.
- [ ] Document visual or interaction exceptions.
- [ ] Update the Design System or Workflow Patterns if a genuinely approved
  pattern is introduced.

## Human Reviewer Checklist

Human reviewers should use this checklist in design, code, and release review.

### Three-second test

- [ ] I can name the purpose of the screen.
- [ ] I can identify the primary object.
- [ ] I can identify the primary action.
- [ ] I can see whether work is draft, saved, approved, running, or failed.

### Five-minute test

- [ ] I can complete the target workflow without a help article.
- [ ] I can understand a warning without training.
- [ ] I can recover from a wrong action or invalid input.
- [ ] I can distinguish generated, saved, and approved state.
- [ ] I can identify what is executing and what authority it has.

### Authority test

- [ ] The design does not imply approval that has not occurred.
- [ ] The design does not imply success when only partial success occurred.
- [ ] The design does not imply that a hidden action has permission.
- [ ] The design does not expose sensitive values.

### Consistency test

- [ ] I have seen this pattern elsewhere in the project.
- [ ] Component and action behavior match its closest approved pattern.
- [ ] Any intentional difference is documented and justified.

### Accessibility test

- [ ] I can complete it by keyboard.
- [ ] I can use it with text zoom.
- [ ] I can use it with reduced motion.
- [ ] I can understand status without relying on color.

## Review Report Template

Each review should record:

1. Feature or screen.
2. Target workflow and primary user goal.
3. Applicable Constitution principles.
4. Applicable design components and workflow patterns.
5. Findings by severity.
6. Evidence: screenshot, recording, test, or trace.
7. Accessibility results.
8. Security and authorization results.
9. Decision: approved, blocked, or approved with recorded exception.
10. Owner and due date for each follow-up.
