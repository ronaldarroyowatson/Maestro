<!-- markdownlint-disable MD013 MD024 -->

# User Flows (Historical Context)

## Historical Context

This user-flow document is retained as legacy planning history and is not active Maestro scope guidance.

**Authority:** [OTTO-WORKFLOW-PATTERNS.md](OTTO-WORKFLOW-PATTERNS.md)

## 1. Create Content

### Entry point

Overview, Content Library, Template Library, or direct create command.

### Steps

1. Select create content.
2. Choose template or blank format.
3. Enter title and required content.
4. Add approved assets.
5. Save draft.
6. Preview in representative target sizes.
7. Submit for review or save for later.

### Success state

Draft is saved with identity, owner, version, and next action.

### Error states

- missing required fields;
- unsupported asset;
- preview unavailable;
- save failure;
- permission failure.

### Recovery paths

Preserve draft values, identify the affected field, offer template or asset
replacement, and allow save retry when safe.

## 2. Edit Content

### Entry point

Content Detail or Content Library.

### Steps

1. Open an editable version.
2. Show current published and draft state.
3. Edit fields or assets.
4. Validate changes.
5. Save a draft or propose update.
6. Preview affected targets.
7. Submit or return to the prior state.

### Success state

Changes are saved as a new draft or version, with unsaved state resolved.

### Error states

- stale version;
- permission change;
- asset unavailable;
- validation failure;
- concurrent edit.

### Recovery paths

Preserve edits, show version conflict, compare changes, and offer branch or
retry.

## 3. Schedule Content

### Entry point

Content Detail, Calendar, or approved content.

### Steps

1. Select content and target displays or groups.
2. Choose start, end, timezone, and recurrence.
3. Validate conflicts and display compatibility.
4. Preview exact scope.
5. Confirm or request approval.
6. Activate schedule.
7. Monitor publication.

### Success state

Schedule is validated, confirmed, and visible in the calendar.

### Error states

- target incompatible;
- timezone ambiguous;
- conflicting schedule;
- insufficient permission;
- offline display.

### Recovery paths

Adjust target or timing, resolve conflict explicitly, or save a draft for later.

## 4. Publish Content

### Entry point

Review Detail, Schedule Editor, or approved content.

### Steps

1. Validate content and schedule.
2. Show exact audience and target scope.
3. Confirm required approvals.
4. Execute registered publication command.
5. Report full or partial success.
6. Link to schedule and audit record.

### Success state

Approved publication is active and visible in the calendar and displays.

### Error states

- approval missing;
- target unavailable;
- schedule invalid;
- partial publication;
- command denied.

### Recovery paths

Keep the draft or schedule, identify affected targets, stop further rollout,
and offer targeted retry.

## 5. Manage Displays

### Entry point

Display Inventory or health alert.

### Steps

1. Search or select a display or group.
2. Inspect identity, location, health, schedule, and owner.
3. Apply a safe operation.
4. Confirm consequential effect.
5. Monitor state change.
6. Resolve or escalate an incident.

### Success state

Display state is current and the change is recorded.

### Error states

- display unreachable;
- stale health;
- registration conflict;
- permission denied;
- partial group change.

### Recovery paths

Show last-known state, preserve target scope, offer refresh or safe retry.

## 6. Review Analytics

### Entry point

Overview or Analytics navigation.

### Steps

1. Select report scope and period.
2. Review summary and operational state.
3. Drill into content or display.
4. Compare affected values.
5. Open source evidence.
6. Export or create a follow-up action.

### Success state

The user can explain the result and reach the source object.

### Error states

- stale data;
- partial events;
- no data;
- report unavailable;
- unsupported scope.

### Recovery paths

Name freshness and limitations, offer a smaller scope or source link.

## 7. Manage Users

### Entry point

Administration, Users, or organization settings.

### Steps

1. Find or create a user.
2. Inspect effective roles and scope.
3. Add or change role.
4. Preview effective permissions.
5. Confirm.
6. Record audit event.
7. Notify the user if required.

### Success state

The user receives the intended access and the change is auditable.

### Error states

- last administrator protection;
- role conflict;
- duplicate user;
- scope invalid;
- invitation failure.

### Recovery paths

Explain the restriction, preserve the prior role, and offer retry or role
correction.

## 8. System Settings

### Entry point

Administration.

### Steps

1. Select settings area.
2. Show current and inherited values.
3. Change one coherent setting group.
4. Preview scope and consequence.
5. Validate.
6. Confirm.
7. Save and show required restart or reauthorization.

### Success state

Effective configuration is clear and persisted.

### Error states

- invalid combination;
- inherited policy conflict;
- permission denied;
- partial integration failure.

### Recovery paths

Preserve prior effective state and offer reset or targeted correction.
