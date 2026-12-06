<!-- markdownlint-disable MD013 MD024 -->

# Otto Design System (Historical Context)

## Historical Context

This design-system document is retained as legacy planning history and is not active Maestro scope guidance.

**Authority:** [OTTO-UX-CONSTITUTION.md](OTTO-UX-CONSTITUTION.md)

**Implementation posture:** Modern, calm, professional, educational, and
operational. The system supports branded experiences while preserving
predictable behavior.

## Visual Language

The Otto/BellForge visual language uses clear hierarchy, moderate density,
restraint, and evidence of state.

### Visual priorities

1. Identify the task and selected object.
2. Reveal the primary action.
3. Show status and risk.
4. Separate editable, generated, and approved content.
5. Keep secondary actions available without competing visually.

### Brand colors

- **Blue:** primary navigation, actions, selected state, links, and
  trust-building interface elements.
- **Orange:** emphasis, review attention, education prompts, and important
  warnings. Orange must not carry success or error meaning alone.
- **Neutral surfaces:** most canvas, content, and form backgrounds.
- **Semantic state colors:** reserved for success, warning, danger, info,
  unknown, disabled, and loading states.

Blue and orange may be adapted to approved brand themes, but contrast and
semantic meaning are invariant.

## Color Usage Philosophy

Color communicates emphasis and status, never meaning by itself.

Use:

- blue for primary actions and information hierarchy;
- orange for a focused prompt or needed human attention;
- red or a project-defined danger token for destructive or prohibited states;
- green for verified success only;
- yellow or amber for caution;
- neutral gray for structure and secondary text;
- text and icons alongside every state color.

Do not use:

- color alone to indicate a selected state;
- low-contrast brand gradients behind text;
- saturated backgrounds for large surfaces;
- decorative color to imply status;
- orange or red for ordinary selected rows.

### Required contrast

- normal text: WCAG AA minimum;
- large text and incidental text: WCAG AA minimum;
- interactive states: minimum 3:1 for component boundaries and focus;
- brand gradients: prohibited behind text unless separately contrast-tested;
- custom themes: validated before release.

## Typography Rules

Use a modern professional UI typeface with strong legibility and an optional
monospace face for identifiers and technical values.

Recommended hierarchy:

| Role | Guidance |
| --- | --- |
| Page title | 1 per view, concise, noun or task focused |
| Section title | Describes a cohesive group |
| Card title | Names the object or decision |
| Body | Short paragraphs and scannable sentences |
| Label | 1-3 words, not sentence fragments |
| Helper text | Explains consequence or valid format |
| Error text | States the problem and recovery |
| Code/ID | Monospace, copyable, never used as decorative emphasis |

Typography rules:

- never reduce body text below the approved minimum;
- use weight and hierarchy before excessive size;
- avoid all-caps for long text;
- wrap long identifiers instead of truncating where identity is essential;
- preserve enough width for labels and validation text;
- support browser zoom and text scaling.

## Spacing Standards

Use a 4-pixel base unit.

| Token | Value | Typical use |
| --- | --- | --- |
| `space-0` | 0 px | no spacing |
| `space-1` | 4 px | compact icon and text spacing |
| `space-2` | 8 px | element padding and small gaps |
| `space-3` | 12 px | compact component spacing |
| `space-4` | 16 px | standard component padding |
| `space-6` | 24 px | section separation |
| `space-8` | 32 px | major layout separation |
| `space-12` | 48 px | page-level sections |

Additional rules:

- use consistent internal padding within a component family;
- group related fields more tightly than unrelated sections;
- do not add empty space to compensate for weak hierarchy;
- dense operational screens may use 8-pixel and 12-pixel spacing;
- mobile and narrow layouts use the same token scale without independent
  magic values.

## Layout Grid System

Use a responsive 12-column content grid with a 24-pixel gutter where space
allows.

Recommended breakpoints:

| Size | Width | Layout |
| --- | --- | --- |
| Small | below 640 px | 1 column, prioritized content |
| Medium | 640-1024 px | 6-12 columns, collapsible navigation |
| Large | 1025-1440 px | 12 columns, persistent navigation |
| Wide | above 1440 px | 12 columns, bounded content width |

Layout rules:

- prioritize content readability over filling the viewport;
- do not stretch tables and forms unnecessarily;
- sidebars remain focused on navigation or contextual information;
- inspectors and panels must be resizable only if state and focus remain
  stable;
- narrow layouts preserve primary action, object identity, and status.

## Icon Usage

Icons support recognition and must not replace essential labels.

### Approved icon behavior

- use familiar symbols with consistent meaning;
- use one icon library across Otto and BellForge surfaces;
- pair icons with text for controls, except in an approved icon-only
  toolbar;
- provide accessible names for every icon-only control;
- use tooltips only as supplemental descriptions;
- avoid redrawing familiar symbols for brand differentiation.

### Icon-only controls

Use icon-only controls only when:

- the icon is universally familiar;
- location and surrounding context are stable;
- keyboard and screen-reader names are complete;
- an visible text label is available in overflow or settings where needed.

Do not use icon-only controls for destructive, approval, publish, execute,
or privilege-changing actions.

## Motion and Animation

Motion should assist understanding.

Approved motion purposes:

- indicate hierarchy or view transitions;
- confirm selection or placement;
- guide attention to a changed status;
- explain expansion, collapse, or panel movement;
- reduce the perceived abruptness of loading state changes.

Motion requirements:

- use subtle 100-300 ms transitions;
- follow WCAG and OS reduced-motion preferences;
- never move content continuously while an action is pending;
- never animate merely to attract attention;
- never delay a task to display an animation;
- avoid parallax, bounce, decorative looping, and novelty effects;
- preserve exact final layout while an element animates.

## Component Standards

### Buttons

**Purpose:** Start or confirm one clearly named action.

**When to use:** The user has a direct action associated with the current
view or selected object.

**When not to use:** Navigation should use links or approved navigation
components. Repeated filters should use controls with immediate effect.

**Expected behavior:**

- one primary button per screen or coherent panel;
- secondary actions remain visually subordinate;
- labels begin with a verb;
- disabled states explain why when the reason is not obvious;
- loading states preserve button size and prevent duplicate activation;
- keyboard activation and focus behavior match pointer activation;
- dangerous actions use destructive styling and appropriate confirmation.

### Cards

**Purpose:** Group one identifiable object or one decision with its state.

**When to use:** Objects require a summary and one or more common actions.

**When not to use:** Avoid cards for simple rows, dense tables, or nested
content that needs rapid comparison.

**Expected behavior:**

- title identifies the object;
- status is written, not color-only;
- action target is explicit;
- cards do not contain nested interactive cards;
- selection and navigation have distinct behavior;
- layout remains usable with long names and localized text.

### Tables

**Purpose:** Compare structured records and act on selected items.

**When to use:** Users need scanning, sorting, filtering, or bulk operations.

**When not to use:** Avoid tables for a small sequence or configuration
story better served by a form or card.

**Expected behavior:**

- columns have meaningful labels;
- identity and status are visible;
- sorting and filter state remain visible;
- bulk selection reports count and scope;
- pagination or virtual loading preserves position;
- row actions expose a clear target;
- empty, loading, filtered-empty, and error states are distinct;
- on narrow screens, preserve identity and primary action.

### Forms

**Purpose:** Capture or edit a structured set of values.

**When to use:** Input requires explicit labels, validation, or review.

**When not to use:** Avoid modal forms for rapid display-only updates.

**Expected behavior:**

- labels remain visible while a field is populated;
- required and optional states are explicit;
- validation follows input and preserves values;
- field-level help explains format or consequence;
- unrelated fields are grouped under descriptive headings;
- submit labels describe the action;
- unsaved state is visible;
- errors identify field and recovery.

### Modals

**Purpose:** Focus attention on a short, cohesive decision or task.

**When to use:** Confirmation, focused creation, or a recoverable task
cannot be completed reliably in the current context.

**When not to use:** Avoid nested modals, routine navigation, long editing,
and complex multi-step workflows.

**Expected behavior:**

- title identifies the task;
- focus enters predictably;
- focus remains contained until dismissal;
- `Escape` closes only when no destructive or data-loss risk exists;
- dismissing returns focus to the trigger;
- confirm and cancel remain clearly separated;
- large content remains scrollable with stable action placement.

### Sidebars

**Purpose:** Provide persistent navigation or contextual controls.

**When to use:** Users repeatedly switch between stable areas or inspect
context while editing.

**When not to use:** Avoid sidebars for transient, unrelated, or rarely used
actions.

**Expected behavior:**

- current location is explicit;
- collapsed and expanded state is recoverable;
- keyboard and screen-reader order match visual order;
- navigation can be dismissed on narrow screens;
- contextual state does not disappear when the sidebar closes.

### Tooltips

**Purpose:** Provide brief supplemental context.

**When to use:** The name or meaning of a familiar icon needs clarification.

**When not to use:** Never place essential labels, status, error recovery,
or control instructions only in a tooltip.

**Expected behavior:**

- text is short and specific;
- hover and keyboard focus expose equivalent information;
- dismissal is predictable;
- tooltip content is not interactive;
- touch interfaces provide an accessible alternate route.

### Notifications

**Purpose:** Communicate completed events, new state, or required attention.

**When to use:** Information is contextual to the current user or task.

**When not to use:** Avoid notifications for information the user can inspect
in-place, or for routine successful low-risk actions.

**Expected behavior:**

- title describes the event;
- body describes scope or next action;
- severity is semantically consistent;
- consequential notices persist until acknowledged or resolved;
- notification content links to the affected object;
- repeated notifications are grouped or suppressed.

### Status Indicators

**Purpose:** Communicate lifecycle, health, availability, or permission state.

**When to use:** Status affects interpretation or the next allowed action.

**When not to use:** Do not display decorative status for every field.

**Expected behavior:**

- text accompanies icon or color;
- states use a canonical vocabulary;
- stale, unknown, loading, and unavailable are not conflated;
- tooltips supplement but do not replace status text;
- transitions announce important changes to assistive technology.

### Data Visualizations

**Purpose:** Reveal patterns, trends, variance, or system relationships.

**When to use:** The visual question is more useful than a table.

**When not to use:** Avoid charts for exact values, tiny datasets, or one-time
status summaries.

**Expected behavior:**

- title states the question answered;
- axes and units are labeled;
- exact values have a table or accessible description;
- color is redundant with shape or text;
- interaction does not remove context;
- data provenance and freshness are visible;
- animation does not obscure or delay reading.

## State Vocabulary

Use consistent names across Otto and BellForge:

| State | Meaning |
| --- | --- |
| Loading | A result or state is being requested |
| Empty | A valid operation has no data |
| Success | The requested operation completed |
| Warning | Attention is needed, but work may continue |
| Error | An operation failed or data is invalid |
| Denied | An identity or policy prevented the action |
| Unknown | The system has insufficient information |
| Degraded | Partial operation continues |
| Unavailable | A required service or capability cannot be used |
| Offline | The deployment or device is intentionally disconnected |
| Stale | Displayed data is older than its validity window |
| Unsaved | Local editing differs from persisted state |

## Design Tokens

Implement semantic tokens rather than product-specific hard-coded values.

Required token families:

- surface: canvas, panel, raised, overlay;
- text: primary, secondary, muted, inverse;
- border: default, strong, interactive, danger;
- brand: blue, orange, and approved alternatives;
- status: success, warning, danger, info, unknown;
- state: loading, disabled, selected, focus, hover, active;
- spacing: 0-12 scale;
- sizing: control, icon, avatar, panel, modal;
- typography: title, section, body, label, helper, code;
- radius: none, small, medium, large;
- elevation: none, low, medium, high;
- motion: none, fast, standard;
- focus: ring color, ring width, offset.

Components consume semantic tokens, not raw brand values.

## Branding and Themes

A theme may customize:

- approved brand colors;
- logo and product name;
- typography family within accessibility limits;
- approved illustration style;
- selected elevation and surface treatment;
- low-risk decorative elements.

A theme may not change:

- primary workflow;
- state meaning;
- action placement;
- confirmation behavior;
- semantic status;
- minimum contrast;
- keyboard behavior;
- screen-reader relationships;
- security and approval messaging.

## Responsive and Accessibility Requirements

- target size meets the approved WCAG 2.2 level;
- keyboard focus is always visible;
- reflow works at 200 percent browser zoom;
- no content is lost in narrow layouts;
- motion can be disabled;
- landmarks, labels, names, and relationships are explicit;
- data tables expose headers and relationships;
- charts provide text alternatives;
- status changes are announced only when useful;
- automated and assistive-technology tests run in CI.
