<!-- markdownlint-disable MD013 MD024 -->

# Product Strategy (Historical Context)

## Historical Context

This strategy document is retained as legacy planning history and is not active Maestro scope guidance.

**Authority:** [PROJECT-VISION.md](../../PROJECT-VISION.md) is the intended
product-vision authority. At the time this strategy is written, that file is
not present in the repository. This document therefore derives from the
current Otto/BellForge governance documents and must be reconciled to a
ratified project vision before binding product commitments are approved.

**Governance authorities:**

- [OTTO-UX-CONSTITUTION.md](OTTO-UX-CONSTITUTION.md)
- [OTTO-DESIGN-SYSTEM.md](OTTO-DESIGN-SYSTEM.md)
- [OTTO-WORKFLOW-PATTERNS.md](OTTO-WORKFLOW-PATTERNS.md)
- [OTTO-UI-REVIEW-CHECKLIST.md](OTTO-UI-REVIEW-CHECKLIST.md)
- [AI-IMPLEMENTATION-RULES.md](AI-IMPLEMENTATION-RULES.md)

## 1. Product Definition

Otto/BellForge is a governed content and display operations platform. It
allows organizations to create, edit, schedule, publish, monitor, and manage
content across one or more displays or other presentation endpoints.

The platform is designed to make the common task fast while preserving
accuracy, authorization, recoverability, and operational visibility.

### Strategic statement

BellForge should help the right people publish the right content to the right
audience at the right time without duplicating work or losing control.

Otto should provide the shared infrastructure, registry, command services,
identity, state, events, telemetry, security, and runtime needed to operate
BellForge reliably.

## 2. Intended Users

### Primary users

1. Content creators who produce information and media.
2. Editors and reviewers who verify accuracy and presentation.
3. Schedulers who control timing and availability.
4. Display managers who register, organize, and operate endpoints.
5. Administrators who manage users, permissions, settings, and integrations.

### Secondary users

1. Executives and stakeholders who review content and reach.
2. Facilities or IT operators who troubleshoot displays and devices.
3. Auditors who inspect publication and approval history.
4. Vendors or partners who provide approved resources or integrations.

### Organizational contexts

- a small school or office with a few displays;
- a distributed organization with regional operators;
- an education institution with role separation;
- a multi-campus or multi-tenant organization;
- a regulated environment requiring approval and audit evidence.

## 3. Problems Solved

| Problem | Consequence | BellForge response |
| --- | --- | --- |
| Content is created in disconnected tools | Duplicate work and inconsistent information | One governed content workflow |
| Publishing is manual and error-prone | Wrong screens receive wrong content | Preview, validation, targeting, and confirmation |
| Scheduling requires separate systems | Late or stale content | Native schedule and publication state |
| Display health is unknown | Outages go unnoticed | Inventory, health, status, and alerts |
| Approval is informal | Unauthorized or inaccurate content appears | Review, approval, and audit state |
| Operators lack context | Slow troubleshooting and unsafe changes | Object identity, history, and remediation |
| Organizations scale inconsistently | Every location invents its own process | Shared templates, policies, roles, and patterns |

## 4. Primary Personas

### Maya, content creator

- Goal: create and submit engaging content quickly.
- Environment: one or multiple campuses.
- Pain: unclear asset rules and approval status.
- Success: content is complete, previewed, submitted, and rescheduled easily.

### Daniel, reviewer

- Goal: verify accuracy and presentation.
- Environment: regularly receives items for approval.
- Pain: no context or evidence for why an item should publish.
- Success: review exact content, schedule, target, and history in one view.

### Priya, display manager

- Goal: keep every display correct and operational.
- Environment: many locations and changing schedules.
- Pain: offline devices, inconsistent naming, and unclear ownership.
- Success: identify and remedy affected displays before users report issues.

### Alex, administrator

- Goal: set safe, understandable organizational rules.
- Environment: users, locations, integrations, and policies change frequently.
- Pain: permission drift and settings without ownership.
- Success: roles, groups, and configuration remain clear and auditable.

### Sam, executive or stakeholder

- Goal: understand reach and outcomes.
- Environment: reviews broad reports rather than daily operations.
- Pain: metric dashboards do not explain operational quality.
- Success: see useful summaries and inspect sources.

## 5. Jobs-to-be-Done

| Job | Desired outcome |
| --- | --- |
| Create content | Produce an accurate draft with approved assets |
| Reuse content | Avoid duplication while preserving local control |
| Review content | Decide with complete evidence |
| Schedule content | Publish at the right time and for the right duration |
| Manage displays | Keep endpoints named, grouped, healthy, and authorized |
| Publish content | Reach the intended audience without unintended reach |
| Diagnose display issues | Find root problems and safe next actions |
| Measure impact | Understand reach, uptime, and failures |
| Manage users | Assign understandable roles and permissions |
| Configure the platform | Change settings with clear scope and rollback |

## 6. Core Product Pillars

### 1. Clarity

The system always shows current state, purpose, ownership, and next action.

### 2. Governed publishing

Drafting is fast. Consequential publication is validated, authorized, and
auditable.

### 3. Operational confidence

Schedules, displays, content, and health are visible together.

### 4. Familiar workflows

Create, edit, review, schedule, publish, monitor, and recover use one
consistent product model.

### 5. Accessibility

Creation, operation, and review are available to users across abilities,
devices, and input methods.

### 6. Reuse

Assets, templates, schedules, display groups, and approved content are
discoverable and reusable.

### 7. Sustainable extensibility

Otto provides infrastructure contracts. BellForge owns product semantics.
New capabilities extend shared mechanisms rather than create private copies.

## 7. Product Principles

1. A user should not require training to start a common task.
2. Content and display state must be explicit.
3. Approval and publication are separate until the workflow says otherwise.
4. Preview must represent the target context accurately.
5. Scheduling must expose timezone, conflict, and duration behavior.
6. Display groups must be named and owned.
7. Analytics must connect to the content and schedule that produced it.
8. Settings must show effective scope and inheritance.
9. Human authorization is required for consequential actions.
10. Every command, state change, and UI action follows registered contracts.

## 8. Scope Boundaries

### In scope

- content creation and editing;
- media library and templates;
- approval and scheduling;
- display inventory and grouping;
- device health and operations;
- analytics and audit;
- user and role administration;
- integrations and external endpoints.

### Not in scope for Core MVP

- a general-purpose page builder;
- artificial-intelligence media generation;
- programmatic advertising marketplace;
- autonomous publishing;
- custom serverless workflow authoring;
- bespoke analytics modeling;
- consumer social-network behavior.

## 9. Strategic Outcomes

The platform is successful when:

- a first-time operator completes a primary task without documentation;
- duplicate content or display setup is preventable;
- publication status is always visible;
- schedule conflicts are preventable;
- offline displays are visible within defined operational targets;
- review decisions are reproducible;
- role changes are auditable;
- the platform scales from a few devices to large organizations;
- new modules reuse shared navigation, components, and contracts.

## 10. Success Measures

| Measure | Target direction |
| --- | --- |
| Time to first published item | Decrease |
| Creation abandonment | Decrease |
| Review cycle time | Decrease |
| Scheduling conflicts | Decrease |
| Display configuration drift | Decrease |
| Offline recovery time | Decrease |
| Duplicate content and assets | Decrease |
| Unplanned publication | Approach zero |
| Keyboard task completion | Approach parity |
| Accessibility defects | Zero blocking defects |

## 11. Strategic Risks

1. A large feature set obscures primary workflows.
2. Display and content concepts are modeled inconsistently.
3. Preview differs materially from actual output.
4. Scheduling ambiguity creates unintended publication.
5. Role and permission complexity harms first-use usability.
6. Analytics become decorative rather than actionable.
7. Real-time device state overwhelms operational users.
8. Multi-tenant or multi-location features arrive before foundations exist.

## 12. Strategy Governance

All future product recommendations must pass:

1. project vision alignment;
2. UX Constitution compliance;
3. design-system compliance;
4. workflow-pattern compliance;
5. architecture and ownership review;
6. feature and screen inventory approval;
7. AI implementation validation.
