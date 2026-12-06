<!-- markdownlint-disable MD013 MD024 -->

# Wireframe Blueprints (Historical Context)

## Historical Context

This wireframe document is retained as legacy planning history and is not active Maestro scope guidance.

**Authority:** [OTTO-DESIGN-SYSTEM.md](OTTO-DESIGN-SYSTEM.md)

These are text-based layout blueprints. They define regions, hierarchy,
navigation, and action placement without visual artwork.

## Global Shell

### Desktop

```text
+--------------------------------------------------------------------+
| Organization context | Global search | Help | Alerts | User        |
+----------+---------------------------------------------------------+
|          | Page title                    | Scope | Status          |
| Primary  +---------------------------------------------------------+
| nav      | Primary content area                                   |
|          |                                                         |
|          |                                                         |
|          +---------------------------------------------------------+
|          | Context/action footer where applicable                  |
+----------+---------------------------------------------------------+
```

### Tablet

```text
+--------------------------------------------------------------+
| Menu | Page title | Search | Alerts | User                   |
+--------------------------------------------------------------+
| Scope | Status                                                |
+--------------------------------------------------------------+
| Primary content                                             |
+--------------------------------------------------------------+
| Persistent primary action or context bar                    |
+--------------------------------------------------------------+
```

### Mobile

```text
+--------------------------------+
| Menu | Page title | Alerts     |
+--------------------------------+
| Scope and status               |
+--------------------------------+
| Primary content                |
|                                |
+--------------------------------+
| Bottom primary action if needed|
+--------------------------------+
```

## Overview

### Desktop

```text
+--------------------------------------------------------------------+
| Welcome | status summary                                           |
+----------------------+----------------------+----------------------+
| Needs attention      | Recent activity       | Published status     |
+----------------------+----------------------+----------------------+
| Continue work        | Health summary        | Upcoming schedule    |
+--------------------------------------------------------------------+
```

### Tablet

```text
+---------------------------------------------+
| Status summary                              |
+---------------------------------------------+
| Needs attention                             |
+---------------------------------------------+
| Continue work                                |
+----------------------+----------------------+
| Health                | Upcoming schedule    |
+----------------------+----------------------+
```

### Mobile

```text
+--------------------------+
| Needs attention          |
+--------------------------+
| Continue work            |
+--------------------------+
| Health summary           |
+--------------------------+
| Upcoming schedule        |
+--------------------------+
```

## Content Library

### Desktop

```text
+--------------------------------------------------------------------+
| Title | Search | Filter | View | [Create content]                  |
+--------------------------------------------------------------------+
| Status tabs                                                      |
+----------------------+---------------------------------------------+
| Saved filters        | Content table/cards                        |
|                       | identity | status | owner | schedule       |
|                       | ...                                      |
+----------------------+---------------------------------------------+
```

### Tablet

```text
+------------------------------------------------+
| Title | Search | [Create content]             |
+------------------------------------------------+
| Filters                                        |
+------------------------------------------------+
| Content cards                                  |
+------------------------------------------------+
```

### Mobile

```text
+----------------------+
| Title | [Create]     |
+----------------------+
| Search               |
+----------------------+
| Filter chips         |
+----------------------+
| Content card         |
+----------------------+
```

## Content Editor

### Desktop

```text
+--------------------------------------------------------------------+
| Content title | Draft/saved state | [Save] [Preview] [Submit]      |
+----------------------+---------------------------------------------+
| Tool panel           | Canvas/editor                               |
| template             |                                             |
| assets               |                                             |
| layout fields        |                                             |
+----------------------+---------------------------------------------+
| Validation | unsaved changes | version                                |
+--------------------------------------------------------------------+
```

### Tablet

```text
+------------------------------------------------+
| Title | state | actions                        |
+------------------------------------------------+
| Canvas/editor                                  |
+------------------------------------------------+
| Tools drawer / validation                      |
+------------------------------------------------+
```

### Mobile

```text
+----------------------+
| Title | state        |
+----------------------+
| Canvas/editor        |
+----------------------+
| Edit panel           |
+----------------------+
| [Save] [Preview]     |
+----------------------+
```

## Preview

### Desktop

```text
+--------------------------------------------------------------------+
| Content title | preview status | [Back] [Submit]                   |
+----------------------+---------------------------------------------+
| Target/context       | Preview surface                             |
| size                 |                                             |
| display profile      |                                             |
| schedule             |                                             |
+----------------------+---------------------------------------------+
| Validation and approval summary                                   |
+--------------------------------------------------------------------+
```

### Tablet and Mobile

Use the same hierarchy with the target/context controls collapsed beneath
the preview. The submit action remains visible and no preview state is
lost.

## Approval Queue and Review

### Desktop

```text
+--------------------------------------------------------------------+
| Approval queue                                                     |
+----------------------+---------------------------------------------+
| Review list          | Content preview                             |
|                      +---------------------------------------------+
|                      | Change summary | target | schedule          |
|                      +---------------------------------------------+
|                      | [Return] [Request changes] [Approve]       |
+----------------------+---------------------------------------------+
```

### Tablet

```text
+------------------------------------------+
| Review list or current review toggle     |
+------------------------------------------+
| Preview                                  |
+------------------------------------------+
| Scope and evidence                       |
+------------------------------------------+
| Actions                                  |
+------------------------------------------+
```

### Mobile

```text
+-------------------------+
| Review title            |
+-------------------------+
| Preview                 |
+-------------------------+
| Evidence and scope      |
+-------------------------+
| [Return] [Approve]     |
+-------------------------+
```

## Calendar

### Desktop

```text
+--------------------------------------------------------------------+
| Date range | Scope | Filters | [Create schedule]                 |
+--------------------------------------------------------------------+
| Month/week/day calendar                                           |
| schedule item | schedule item | conflict indicator                 |
+--------------------------------------------------------------------+
| Selected schedule inspector                                        |
+--------------------------------------------------------------------+
```

### Tablet

```text
+--------------------------------------+
| Scope | date | [Create]              |
+--------------------------------------+
| Week/list calendar                   |
+--------------------------------------+
| Selected schedule                    |
+--------------------------------------+
```

### Mobile

```text
+----------------------+
| Date | [Create]      |
+----------------------+
| Agenda/list           |
+----------------------+
| Schedule detail       |
+----------------------+
```

## Display Inventory

### Desktop

```text
+--------------------------------------------------------------------+
| Title | Search | Filter | [Register display]                      |
+----------------------+---------------------------------------------+
| Group/location tree  | Display table/cards                        |
|                      | identity | location | health | schedule    |
+----------------------+---------------------------------------------+
```

### Tablet

```text
+----------------------------------------------+
| Title | Search | [Register]                  |
+----------------------------------------------+
| Filters                                      |
+----------------------------------------------+
| Display cards                                |
+----------------------------------------------+
```

### Mobile

```text
+--------------------------+
| Title | [Register]       |
+--------------------------+
| Search/filter            |
+--------------------------+
| Display card             |
| status | location        |
+--------------------------+
```

## Display Detail

### Desktop

```text
+--------------------------------------------------------------------+
| Display name | location | status | [Safe action menu]             |
+----------------------+---------------------------------------------+
| Health summary       | Current/next schedule                      |
+----------------------+---------------------------------------------+
| Recent activity      | Diagnostics/action details                 |
+--------------------------------------------------------------------+
```

### Tablet and Mobile

Preserve display identity and status first, then health, schedule, activity,
and safe actions in an ordered stack.

## Analytics

### Desktop

```text
+--------------------------------------------------------------------+
| Report title | date range | scope | export                         |
+----------------------+----------------------+----------------------+
| KPI 1               | KPI 2               | KPI 3               |
+----------------------+----------------------+----------------------+
| Main visualization                         | Source/context panel |
+--------------------------------------------+----------------------+
| Evidence table                                                     |
+--------------------------------------------------------------------+
```

### Tablet

```text
+--------------------------------+
| Report title | controls        |
+--------------------------------+
| KPIs                           |
+--------------------------------+
| Visualization                  |
+--------------------------------+
| Source/evidence                |
+--------------------------------+
```

### Mobile

```text
+----------------------+
| Report title         |
+----------------------+
| Scope/date           |
+----------------------+
| KPI cards            |
+----------------------+
| Text/chart summary   |
+----------------------+
| Evidence link        |
+----------------------+
```
