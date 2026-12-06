<!-- markdownlint-disable MD013 MD024 -->

# Screen Inventory (Historical Context)

## Historical Context

This inventory is retained as legacy planning history and is not active Maestro scope guidance.

**Authority:** [INFORMATION-ARCHITECTURE.md](INFORMATION-ARCHITECTURE.md)

## 1. Inventory Rules

A screen must have:

- one purpose;
- explicit user goals;
- named inputs and outputs;
- a primary action;
- navigation paths;
- normal and recovery states.

## 2. Overview Module

### Overview

- Purpose: orient the user and identify urgent work.
- User goals: understand status, find work, continue a workflow.
- Inputs: role, organization, alert state, recent objects.
- Outputs: navigation choices and action requests.
- Major actions: create content, review content, open alert, open display.
- Paths: Content, Calendar, Displays, Approvals, Analytics.

### Notification Center

- Purpose: collect relevant and consequential notices.
- Inputs: events, subscriptions, severity, resolution state.
- Outputs: acknowledgments and navigation.
- Major actions: open object, resolve, acknowledge.
- Paths: affected content, display, schedule, or approval.

## 3. Content Module

### Content Library

- Purpose: find and manage content.
- Inputs: search, filters, status, owner, type.
- Outputs: selected content, bulk action targets.
- Major actions: create, edit, duplicate, archive, submit.
- Paths: Editor, Preview, Detail, Approval.

### Content Detail

- Purpose: show content identity and lifecycle.
- Inputs: content version, status, owner, schedule.
- Outputs: navigation and lifecycle decisions.
- Major actions: edit, preview, schedule, submit, archive.
- Paths: Library, Editor, Preview, Schedule, History.

### Content Editor

- Purpose: create or edit one content item.
- Inputs: title, assets, template, layout, metadata.
- Outputs: draft or saved version.
- Major actions: save, preview, submit, cancel.
- Paths: Library, Asset Picker, Preview.

### Asset Library

- Purpose: find reusable media and files.
- Inputs: search, type, owner, tags.
- Outputs: selected assets.
- Major actions: upload, view, edit metadata, replace, archive.
- Paths: Editor, Asset Detail.

### Asset Detail

- Purpose: inspect provenance and usage.
- Inputs: asset metadata, preview, usage references.
- Outputs: asset action.
- Major actions: replace, edit metadata, add to content, archive.
- Paths: Asset Library, Content references.

### Template Library

- Purpose: provide approved starting layouts.
- Inputs: category, owner, dimensions, status.
- Outputs: selected template.
- Major actions: preview, create content, duplicate, retire.
- Paths: Template Detail, Content Editor.

### Template Detail

- Purpose: inspect template rules and example output.
- Inputs: layout, fields, assets, supported targets.
- Outputs: template selection.
- Major actions: create content, preview, edit if authorized.
- Paths: Template Library, Editor.

### Preview

- Purpose: verify content in the target context.
- Inputs: content, dimensions, display profile, schedule.
- Outputs: preview decision.
- Major actions: rotate target, change sample state, return, submit.
- Paths: Editor, Target Display, Approval.

### Version History

- Purpose: compare and inspect content changes.
- Inputs: versions, author, timestamp, diff.
- Outputs: selected version.
- Major actions: compare, restore under authorization, open version.
- Paths: Content Detail.

## 4. Approval Module

### Approval Queue

- Purpose: prioritize items requiring review.
- Inputs: assignee, organization, due state.
- Outputs: selected review.
- Major actions: open, filter, assign.
- Paths: Review Detail.

### Review Detail

- Purpose: make a decision with complete context.
- Inputs: content, diff, targets, schedule, evidence.
- Outputs: approval or return decision.
- Major actions: approve, reject, return, request change.
- Paths: Preview, Schedule, Content Detail, Decision History.

### Decision History

- Purpose: audit review decisions.
- Inputs: object, reviewer, timestamp, reason.
- Outputs: evidence and navigation.
- Major actions: filter, open object, export.
- Paths: Approval and Audit areas.

## 5. Calendar Module

### Calendar

- Purpose: visualize and manage publication timing.
- Inputs: date range, display or group, schedule state.
- Outputs: schedule selections.
- Major actions: create schedule, move item, inspect conflict, filter.
- Paths: Schedule Editor, Content Detail, Display Detail.

### Schedule Editor

- Purpose: define a complete publication schedule.
- Inputs: content, targets, start, end, timezone, recurrence.
- Outputs: validated schedule.
- Major actions: validate, preview, save, publish.
- Paths: Content, Displays, Preview, Calendar.

### Conflict Review

- Purpose: explain overlap or precedence.
- Inputs: schedule candidates and conflict rules.
- Outputs: resolution decision.
- Major actions: adjust, replace, confirm exception.
- Paths: Schedule Editor, Calendar.

### Publication History

- Purpose: reconstruct what was scheduled and published.
- Inputs: time range, object, status.
- Outputs: audit evidence.
- Major actions: filter, inspect, open affected item.
- Paths: Schedule Detail, Content, Display.

## 6. Displays Module

### Display Inventory

- Purpose: find displays and groups.
- Inputs: search, location, status, owner.
- Outputs: selected display targets.
- Major actions: register, group, filter, open.
- Paths: Display Detail, Display Group, Location.

### Display Detail

- Purpose: inspect and operate one endpoint.
- Inputs: identity, health, schedule, content, history.
- Outputs: display action.
- Major actions: preview, refresh, pause, troubleshoot, retire.
- Paths: Inventory, Schedule, Analytics, Incidents.

### Display Group

- Purpose: organize displays for reuse and targeting.
- Inputs: name, members, location, owner.
- Outputs: updated group.
- Major actions: add or remove members, preview, save.
- Paths: Inventory, Schedule Editor.

### Location

- Purpose: organize displays by physical or logical location.
- Inputs: hierarchy, owner, displays.
- Outputs: location grouping.
- Major actions: edit, view displays, create schedule.
- Paths: Inventory, Display Detail.

### Health Dashboard

- Purpose: identify degraded, offline, and stale endpoints.
- Inputs: health events, time range.
- Outputs: operational work.
- Major actions: filter, open display, acknowledge, create incident.
- Paths: Display Detail, Analytics.

### Registration

- Purpose: authorize and register a discovered endpoint.
- Inputs: discovered identity, name, location, owner.
- Outputs: registered display.
- Major actions: validate, register, reject, assign.
- Paths: Inventory, Display Detail.

## 7. Analytics Module

### Analytics Summary

- Purpose: summarize publication and operational performance.
- Inputs: date range, scope, metric set.
- Outputs: reports and navigation.
- Major actions: filter, export, drill down.
- Paths: Content Analytics, Display Analytics.

### Content Analytics

- Purpose: inspect content reach and delivery evidence.
- Inputs: content, display, time, event state.
- Outputs: content result.
- Major actions: compare, open schedule, open content.
- Paths: Content Detail, Analytics Summary.

### Display Analytics

- Purpose: inspect uptime and endpoint reach.
- Inputs: display or group, time.
- Outputs: operational evidence.
- Major actions: compare, open display, export.
- Paths: Display Detail, Health.

### Report Detail

- Purpose: explain a metric and source.
- Inputs: report query, provenance, timestamp.
- Outputs: evidence and export.
- Major actions: filter, export, inspect source.
- Paths: Analytics Summary.

## 8. Administration Module

### Organization Settings

- Purpose: configure organization identity and defaults.
- Inputs: name, locale, timezone, policy defaults.
- Outputs: effective settings.
- Major actions: edit, validate, save.
- Paths: Settings navigation.

### Users

- Purpose: manage access.
- Inputs: user, role, status, group.
- Outputs: membership change.
- Major actions: invite, assign role, suspend, remove.
- Paths: User Detail.

### User Detail

- Purpose: inspect identity and effective access.
- Inputs: memberships, roles, activity.
- Outputs: access decision.
- Major actions: edit role, suspend, audit.
- Paths: Users, Audit.

### Roles and Permissions

- Purpose: define bounded authority.
- Inputs: role, permission, scope.
- Outputs: effective permission.
- Major actions: create, edit, compare, retire.
- Paths: Users, Audit.

### Integrations

- Purpose: manage external registered capabilities.
- Inputs: integration identity, credentials, contract state.
- Outputs: configured integration.
- Major actions: connect, test, disable, rotate.
- Paths: Detail, Audit.

### Audit

- Purpose: reconstruct platform decisions.
- Inputs: actor, object, action, time.
- Outputs: evidence.
- Major actions: filter, inspect, export.
- Paths: affected object detail.
