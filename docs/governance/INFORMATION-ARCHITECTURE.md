<!-- markdownlint-disable MD013 MD024 -->

# Information Architecture (Historical Context)

## Historical Context

This information architecture is retained as legacy planning history and is not active Maestro scope guidance.

**Authority:** [PRODUCT-STRATEGY.md](PRODUCT-STRATEGY.md)

## 1. IA Objectives

The platform must always answer:

- where am I;
- what am I working with;
- what can I do now;
- what requires attention;
- where do I go next.

## 2. Global Information Model

The primary domain objects are:

- Content;
- Asset;
- Template;
- Schedule;
- Display;
- Display Group;
- Location;
- Organization;
- User;
- Role;
- Approval;
- Publication;
- Incident or alert;
- Analytics event;
- Audit record.

Each object view must show identity, status, owner, scope, and relevant next
action.

## 3. Primary Navigation

### Left navigation

1. Overview
2. Content
3. Calendar
4. Displays
5. Analytics
6. Approvals
7. Administration

### Top context

- organization or location context;
- current page title;
- search;
- notification center;
- help;
- user menu.

### Context inspector

The context inspector provides object-specific details, status, history,
permissions, and actions.

## 4. Module Structure

| Module | Purpose | Primary objects |
| --- | --- | --- |
| Overview | orient users and surface action | status, alerts, recent items |
| Content | create and manage publishable resources | content, asset, template |
| Calendar | inspect and change timing | schedule, content, display |
| Displays | inventory and operate endpoints | display, group, location |
| Analytics | understand reach and operational quality | report, event, trend |
| Approvals | review and authorize publication | draft, evidence, approval |
| Administration | govern users and platform settings | user, role, policy, integration |

## 5. Module Relationships

```mermaid
flowchart LR
    Overview --> Content
    Overview --> Calendar
    Overview --> Displays
    Overview --> Approvals
    Content --> Calendar
    Content --> Approvals
    Content --> Analytics
    Calendar --> Displays
    Calendar --> Analytics
    Displays --> Analytics
    Administration --> Content
    Administration --> Displays
    Administration --> Approvals
```

## 6. Site Map

```text
Otto/BellForge
├── Overview
├── Content
│   ├── All content
│   ├── Drafts
│   ├── Pending review
│   ├── Approved
│   ├── Scheduled
│   ├── Published
│   ├── Archived
│   ├── Assets
│   └── Templates
├── Calendar
│   ├── Schedule
│   ├── Conflicts
│   └── Publication history
├── Displays
│   ├── Display inventory
│   ├── Groups
│   ├── Locations
│   ├── Health
│   └── Device detail
├── Analytics
│   ├── Summary
│   ├── Content performance
│   ├── Display reach
│   └── Operational reports
├── Approvals
│   ├── Review queue
│   ├── Assigned reviews
│   └── Decision history
└── Administration
    ├── Organization
    ├── Users
    ├── Roles
    ├── Permissions
    ├── Integrations
    ├── Policies
    ├── Audit
    └── System settings
```

## 7. Module Map

### Content lifecycle

1. Draft
2. Ready for review
3. Approved
4. Scheduled
5. Published
6. Completed
7. Archived

Only the user with the required action sees the most appropriate next
transition.

### Display lifecycle

1. Discovered
2. Pending registration
3. Registered
4. Active
5. Degraded
6. Offline
7. Retired

### Schedule lifecycle

1. Draft
2. Validated
3. Approved
4. Active
5. Completed
6. Cancelled
7. Archived

## 8. Navigation Map

| From | Common next destination | Reason |
| --- | --- | --- |
| Content library | Editor | modify or create |
| Editor | Preview | verify target and layout |
| Preview | Approval | submit for review |
| Approval | Calendar | confirm timing |
| Calendar | Display selector | choose targets |
| Display inventory | Display detail | inspect health |
| Display detail | Schedule | inspect or change publication |
| Analytics | Content detail | investigate a result |
| Alert | Display detail or content detail | recover affected state |

## 9. User Pathways

### Creator pathway

Create -> Configure -> Preview -> Submit -> Revise -> Approved -> Scheduled

### Reviewer pathway

Open queue -> Inspect content -> Compare changes -> Approve or return

### Scheduler pathway

Select content -> Choose audience -> Choose time -> Validate conflicts ->
Confirm -> Monitor

### Display manager pathway

View alerts -> Open display -> Diagnose -> Apply safe action -> Verify

### Administrator pathway

Inspect effective state -> Change scoped setting -> Confirm -> Audit

## 10. Search and Discoverability

Global search must support:

- content title;
- asset name;
- display name;
- location;
- owner;
- status;
- identifier;
- schedule;
- approval state.

Global search should rank registered and relevant objects before discovery
findings or duplicate candidates.

## 11. Future Growth Areas

The following modules may be added only after the foundations are stable:

- campaigns;
- recurring campaign templates;
- media and signage networks;
- audience segmentation;
- emergency broadcast;
- service integrations;
- tenant-level policy management;
- external API and partner console;
- workspace and location management.

New areas must extend the global shell rather than introduce a separate
navigation system.
