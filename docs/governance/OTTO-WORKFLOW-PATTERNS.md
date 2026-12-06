<!-- markdownlint-disable MD013 MD024 -->

# Otto Workflow Patterns (Historical Context)

## Historical Context

This workflow-patterns document is retained as legacy planning history and is not active Maestro scope guidance.

**Authority:** [OTTO-UX-CONSTITUTION.md](OTTO-UX-CONSTITUTION.md)

**Purpose:** Establish familiar, repeatable interaction sequences across Otto
and BellForge applications.

## Pattern Use Rules

Use an approved pattern before introducing a new workflow. If a workflow
does not fit an existing pattern, document the user goal, alternatives
considered, and evidence that a new pattern is necessary.

## Navigation Pattern

### User goal

Move between product areas and retain context while doing work.

### Expected sequence

1. Identify the current area.
2. Select a destination.
3. Preserve relevant filters or draft context when safe.
4. Show the destination title and selected object.
5. Provide a path back without losing work.

### UX rationale

Stable navigation reduces orientation cost and makes the next action
predictable.

### Common mistakes

- navigation state is reset between areas;
- the current area is not identifiable;
- menus use implementation names instead of user goals;
- important context is lost after navigation.

### Anti-patterns

- unrelated pages replace the shell;
- hidden navigation contains primary tasks;
- navigation is based on role-specific names that users do not recognize;
- links imitate buttons or buttons imitate routes.

## Content Creation Pattern

### Standard template

#### Create -> Configure -> Preview -> Publish

### User goal

Create a new artifact with the minimum required input and review it before
making it available.

### Expected sequence

1. **Create:** name and type are established.
2. **Configure:** required fields and safe defaults are presented.
3. **Preview:** the system shows what was created and how it will appear.
4. **Publish:** the user sees scope and confirmation before publication.

### UX rationale

This sequence separates identity, configuration, evidence, and effect.
Drafting remains possible before governance approval.

### Common mistakes

- configuration requires information not needed to create the object;
- preview omits permissions or downstream effects;
- publish and save are treated as the same action;
- cancel destroys draft work without warning.

### Anti-patterns

- one modal contains creation, configuration, and approval;
- the user must publish to discover validation errors;
- the system creates an object before identity is confirmed.

## Editing Pattern

### User goal

Modify an existing object with a clear view of current state and
unsaved changes.

### Expected sequence

1. Open the object in edit mode.
2. Show its current identity and lifecycle state.
3. Preserve values and field context.
4. Validate affected fields.
5. Save a draft or apply a governed change.
6. Show result and preserve undo or recovery when available.

### UX rationale

Editing should be reversible and preserve intent. Users need to know whether
changes are local, saved, approved, or already in use.

### Common mistakes

- save state is ambiguous;
- fields reset after validation;
- editing a shared object silently changes production state;
- navigation discards unsaved changes.

### Anti-patterns

- no distinction between draft and live records;
- edits execute immediately when the user intended to stage;
- hidden fields are overwritten by defaults.

## Publishing Pattern

### Standard template

#### Prepare -> Validate -> Confirm -> Publish -> Feedback

### User goal

Make a draft available with a clear view of scope and consequences.

### Expected sequence

1. Prepare the content or configuration.
2. Run validation and show blocking and warning states.
3. Show exact target, audience, version, dependencies, and permissions.
4. Require confirmation at the appropriate risk level.
5. Publish through the registered command contract.
6. Report success or partial failure and provide recovery.

### UX rationale

Publishing is a state transition with operational consequences. The interface
must show the exact effect before changing state.

### Common mistakes

- hidden dependencies block publication late;
- `Publish` is enabled with unresolved errors;
- confirmation repeats a generic warning;
- partial success is shown as complete success.

### Anti-patterns

- automatic publication after edit;
- publishing with no version or audit record;
- UI calls a private endpoint to bypass approval.

## Settings Pattern

### User goal

Change a rule or preference without accidental or unrelated side effects.

### Expected sequence

1. Organize settings by user goal.
2. Show current effective value and source.
3. Identify override and inherited values.
4. Preview the consequence where it is not obvious.
5. Require save or apply.
6. Confirm success and show any required restart or reauthorization.

### UX rationale

Settings are configuration, not transient content. Users need provenance,
scope, and recoverability.

### Common mistakes

- changes apply before review;
- inherited policy is confused with local configuration;
- reset affects unrelated settings;
- save confirmation omits restart requirements.

### Anti-patterns

- settings scattered across unrelated screens;
- no way to distinguish default and custom values;
- theme controls changing semantics or accessibility.

## Confirmation Pattern

### Standard template

#### Review -> Confirm -> Execute -> Feedback

### User goal

Complete a consequential action with explicit authorization and reliable
result feedback.

### Expected sequence

1. Review the exact object and scope.
2. Show side effects, permissions, and required approvals.
3. Obtain confirmation or delegated approval.
4. Execute once through the registered command.
5. Report exact success, partial success, denial, or failure.

### UX rationale

Confirmation protects against accidental side effects, but should not be
routine for reversible low-risk actions.

### Common mistakes

- confirmation names only the action, not the objects;
- exact arguments or permissions are hidden;
- repeated retry may execute twice;
- generic failure is not linked to recovery.

### Anti-patterns

- confirmation copy is vague or deceptive;
- cancel and confirm look equally prominent;
- approval dialog allows a user to approve without seeing scope;
- UI submits directly instead of using command contracts.

## Error Recovery Pattern

### User goal

Understand a failure and return to a safe, valid state.

### Expected sequence

1. Preserve the user's work.
2. State what failed and what was not changed.
3. Classify validation, denied, unavailable, degraded, stale, or system error.
4. Provide a specific recovery action.
5. Link to audit or diagnostic detail when appropriate.
6. Retain context after retry.

### UX rationale

Recovery succeeds when users know whether to correct, retry, wait, or stop.

### Common mistakes

- raw stack traces replace plain-language explanation;
- retry is offered for non-idempotent actions;
- the form resets on validation failure;
- security denial is presented as unknown failure.

### Anti-patterns

- one generic error page for every failure;
- automatic retries without user awareness;
- silent fallback that changes target or permissions;
- a success notice after partial failure.

## Onboarding Pattern

### User goal

Reach the first successful and safe outcome with minimal training.

### Expected sequence

1. Explain the outcome.
2. Ask only the minimum setup questions.
3. Detect existing resources and prevent duplicate setup.
4. Use a safe example or real local environment.
5. Complete one tracer workflow.
6. Show what was created and what requires configuration.
7. Offer an immediate relevant next task.

### UX rationale

Users learn by completing a meaningful task. Product tour copy is weaker than
a controlled success path.

### Common mistakes

- onboarding explains features instead of outcomes;
- setup is disconnected from the user's first goal;
- existing resources are not discovered;
- completion is celebrated before configuration is valid.

### Anti-patterns

- forced tours that block core work;
- required account setup for local work;
- demo data presented as real state;
- steps cannot be paused or resumed.

## Search Pattern

### Standard template

#### Search -> Filter -> Review -> Act

### User goal

Find the right existing resource quickly and act on it without duplication.

### Expected sequence

1. Provide a clear search purpose.
2. Search names, descriptions, IDs, owners, type, and lifecycle as relevant.
3. Add filters progressively.
4. Preserve search and filter state.
5. Review identity, status, provenance, and compatibility.
6. Act on the selected resource.

### UX rationale

Search should lead to comparison and decision, not a large undifferentiated
result set.

### Common mistakes

- search starts before a resource category is understood;
- filters reset when changing pages;
- result ranking hides identity or trust state;
- search offers execute actions for unregistered resources.

### Anti-patterns

- result cards contain every possible action;
- free text is the only filter;
- duplicate resources appear with no provenance explanation;
- search criteria cannot be saved or shared.

## Dashboard Pattern

### User goal

Understand system state and decide what requires attention.

### Expected sequence

1. Define the user's role and primary objective.
2. Surface urgent or actionable items.
3. Summarize system health and recent change.
4. Provide direct drill-down to affected resources.
5. Separate information from required action.
6. Preserve filters and refresh state.

### UX rationale

Dashboards exist to support decisions. Decorative metrics increase cognitive
load and rarely help recovery.

### Common mistakes

- equal visual weight is given to every metric;
- values lack units or freshness;
- charts do not link to detail;
- stale data looks live.

### Anti-patterns

- 20 unrelated widgets;
- executive decoration without action;
- red status with no explanation;
- refresh resetting the user's position.

## Standardized Templates

### Create Template

1. Create
2. Configure
3. Validate
4. Preview
5. Publish
6. Feedback

### Search Template

1. Search
2. Filter
3. Compare
4. Review
5. Act

### Execute Template

1. Review
2. Confirm
3. Execute
4. Monitor
5. Feedback

### Recover Template

1. Detect
2. Preserve state
3. Explain
4. Offer safe recovery
5. Resume or stop

### Review Template

1. Identify object and version
2. Inspect evidence and scope
3. Compare changes
4. Approve, reject, or return
5. Record decision and reason
