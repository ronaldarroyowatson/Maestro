<!-- markdownlint-disable MD013 MD024 -->

# Foundation Implementation Plan (Historical Context)

## Historical Context

This plan is retained as legacy planning history and is not active Maestro scope guidance.

**Authority:** [IMPLEMENTATION-ROADMAP.md](IMPLEMENTATION-ROADMAP.md)

**Status:** Complete

**Purpose:** Build the shared platform foundation before any feature screen.

## Highest-Value Foundation

The highest-value first system is the Otto/BellForge application foundation:

1. design tokens;
2. component library;
3. application shell;
4. navigation framework;
5. accessibility infrastructure.

This foundation precedes identity, content, display, scheduling, analytics,
and administration screens because every later screen depends on consistent
layout, navigation, state, and component behavior.

## In Scope

- semantic design tokens;
- blue and orange brand foundations;
- light/dark-compatible token architecture;
- core reusable CSS components;
- global application shell;
- responsive navigation;
- contract-derived navigation framework;
- keyboard and screen-reader support;
- reduced-motion support;
- forced-colors support;
- foundation validation tests.

## Out of Scope

- content creation screens;
- display inventory screens;
- scheduling screens;
- analytics dashboards;
- user administration screens;
- application feature behavior;
- artificial-intelligence authoring.

## Sprint Deliverables

### 1. Design Tokens

Create semantic tokens for:

- canvas, panel, raised, overlay, and interactive surfaces;
- primary, secondary, muted, and inverse text;
- default, strong, interactive, and danger borders;
- success, warning, danger, info, and unknown status;
- spacing, radius, shadow, motion, and focus;
- blue and orange brand colors.

Legacy component values may remain only as aliases during migration.

Acceptance criteria:

- no component depends on unexplained raw brand colors;
- status colors have adjacent text or icon usage;
- focus and contrast tokens are independently named;
- reduced motion and forced colors are modeled.

### 2. Component Library

Establish reusable foundations for:

- primary, secondary, and danger buttons;
- cards;
- tables;
- forms;
- modals;
- sidebars;
- tooltips;
- notifications;
- status badges.

Acceptance criteria:

- purpose and behavior are documented;
- components expose loading or disabled states where applicable;
- components support keyboard and focus;
- component names are semantic rather than page-specific.

### 3. Application Shell

Provide:

- skip link;
- header;
- primary sidebar;
- main landmark;
- page title;
- top-level action area;
- toast host;
- page announcement region.

Acceptance criteria:

- one main landmark;
- one page title;
- no feature-specific business logic;
- responsive layout;
- visible focus;
- stable content order.

### 4. Navigation Framework

Provide:

- contract-derived primary navigation;
- product and settings groups;
- active-page semantics;
- hash navigation;
- mobile menu behavior;
- keyboard dismissal;
- focus restoration.

Acceptance criteria:

- navigation has an accessible name;
- active item uses `aria-current="page"`;
- route state remains visible in the URL;
- mobile navigation does not trap or hide focus;
- separate AI discovery UI does not reappear.

### 5. Accessibility Infrastructure

Provide:

- visible focus;
- skip navigation;
- live page announcements;
- reduced-motion behavior;
- forced-colors behavior;
- semantic status;
- responsive text and layout.

Acceptance criteria:

- all foundation controls operate by keyboard;
- reduced-motion preference is honored;
- forced-colors remains usable;
- status is not communicated by color alone;
- foundation markup passes static and behavior checks.

## Implementation Sequence

1. Extend semantic root tokens and preserve existing aliases.
2. Replace legacy cyan/purple shell branding with blue/orange tokens.
3. Add reusable component classes.
4. Add shell landmarks and page announcement regions.
5. Add responsive navigation controls and escape behavior.
6. Add contract-derived navigation rendering.
7. Add foundation tests.
8. Run test suite and governance review.
9. Produce handoff report.

## Risk Register

| Risk | Mitigation |
| --- | --- |
| Foundation becomes a visual-only rewrite | Preserve existing runtime behavior and test it |
| CSS tokens are not adopted consistently | Add semantic classes and migration aliases |
| Navigation framework diverges from contracts | Render labels and routes from existing navigation data |
| Mobile menu traps keyboard focus | Provide escape, close, and focus restoration |
| Status is reduced to color | Require text and icon or status class |
| Motion effects persist unexpectedly | Honor reduced motion at the global CSS level |
| Foundation scope expands into feature screens | Explicitly prohibit feature implementation in this sprint |

## Validation Plan

Run:

- focused UI runtime tests;
- full `npm test`;
- `npm run typecheck`;
- markdown lint for governance documents;
- manual keyboard smoke test;
- manual 200 percent zoom smoke test;
- manual mobile shell smoke test;
- reduced-motion smoke test;
- forced-colors smoke test.

## Definition of Done

The foundation is complete when:

- design tokens cover semantic UI roles;
- core component classes exist;
- application shell is accessible and responsive;
- navigation is contract-derived and keyboard-operable;
- accessibility infrastructure is implemented;
- existing runtime behavior remains covered;
- no feature screen was introduced;
- governance compliance review is documented;
- next-sprint work is evidence-based.
