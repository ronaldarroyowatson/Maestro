<!-- markdownlint-disable MD013 MD024 -->

# AI Development Playbook (Historical Context)

## Historical Context

This document is retained for repository history from an earlier product framing.
It is not active Maestro product authority.

**Authority:** [AI-IMPLEMENTATION-RULES.md](AI-IMPLEMENTATION-RULES.md)

## 1. AI Operating Sequence

For every implementation task, the AI must:

1. read the project vision and governance documents;
2. identify the governing roadmap phase;
3. inspect existing implementation and tests;
4. run the Capability Existence Check;
5. identify reusable components and patterns;
6. explain applicable standards and conflicts;
7. implement a thin vertical slice;
8. validate behavior, accessibility, architecture, and failure modes;
9. update related documentation and changelog;
10. report PASS, FAIL, or BLOCKED.

Major implementation work is prohibited while the project vision authority is
missing or inconsistent.

## 2. Phase 1: Foundation

### Recommended order

1. validate architecture and ownership;
2. implement identity and command baseline;
3. implement registry and state contracts;
4. implement design tokens and global shell;
5. add security and audit foundations;
6. establish test and CI gates.

### Architectural considerations

- UI dispatches registered commands;
- Otto owns infrastructure;
- BellForge owns content and display semantics;
- direct endpoints are prohibited.

### UX considerations

- one global shell;
- persistent location context;
- stable status vocabulary;
- accessible navigation.

### Reusable components

- application shell;
- table;
- form controls;
- status badge;
- notification;
- command confirmation;
- audit timeline.

### Validation

- command contract tests;
- ownership boundary tests;
- keyboard shell tests;
- accessibility baseline;
- denied and degraded state tests.

## 3. Phase 2: Core Platform

### Recommended order

1. organization and location context;
2. user and role model;
3. effective permissions;
4. overview;
5. search;
6. notification center;
7. audit.

### Architectural considerations

Use centralized identity and permission resolution. Do not calculate effective
authority independently inside pages.

### UX considerations

Show scope and role state before dangerous or administrative actions.

### Reusable components

- user and role table;
- permission summary;
- search and filter;
- overview card;
- notification center.

### Validation

- role matrix tests;
- scope inheritance tests;
- permission denial tests;
- audit tests.

## 4. Phase 3: Content System

### Recommended order

1. content entity and lifecycle;
2. asset library;
3. template and editor shell;
4. preview;
5. version history;
6. approval queue.

### Architectural considerations

Keep layout and publication semantics separate. Store content versions
immutably. Use registered commands for all state transitions.

### UX considerations

Preserve draft state, preview exact targets, and distinguish saved, approved,
and published states.

### Reusable components

- content library table;
- editor shell;
- asset picker;
- preview frame;
- status lifecycle;
- version comparison;
- review panel.

### Validation

- lifecycle transition tests;
- preview equivalence tests;
- version and stale-edit tests;
- asset and metadata edge cases;
- approval tests.

## 5. Phase 4: Display System

### Recommended order

1. display entity and registration;
2. inventory and discovery;
3. display groups;
4. health state;
5. display detail;
6. safe control actions.

### Architectural considerations

Discovery infrastructure remains Otto-owned. Device semantics and BellForge
operations belong to BellForge and registered contracts.

### UX considerations

Never present stale health as live. Keep location, owner, health, and current
schedule visible.

### Reusable components

- registry table;
- status indicator;
- location and group selector;
- health card;
- confirmation dialog;
- event timeline.

### Validation

- duplicate registration tests;
- stale health tests;
- offline tests;
- group scope tests;
- denied control tests.

## 6. Phase 5: Scheduling

### Recommended order

1. schedule entity;
2. target selector;
3. time and timezone model;
4. recurrence;
5. conflict detection;
6. calendar;
7. publication confirmation and history.

### Architectural considerations

Model UTC persistence and display timezone presentation separately. Validate
all schedule rules outside UI.

### UX considerations

Show exact targets, timezone, duration, and conflict resolution.

### Reusable components

- calendar;
- target selector;
- timezone control;
- schedule preview;
- conflict panel;
- confirmation flow.

### Validation

- DST boundaries;
- recurrence edge cases;
- overlap resolution;
- partial publication;
- cancellation and rollback.

## 7. Phase 6: Analytics

### Recommended order

1. event contracts;
2. summary metrics;
3. content reports;
4. display reports;
5. drill-down;
6. export.

### Architectural considerations

Telemetry remains infrastructure when generic. BellForge defines metric
meaning, provenance, and interpretation.

### UX considerations

Every metric has units, source, freshness, and drill-down.

### Reusable components

- KPI card;
- data visualization;
- report table;
- scope and date filters;
- evidence link.

### Validation

- missing events;
- stale data;
- partial events;
- timezone correctness;
- privacy and retention.

## 8. Phase 7: Administration

### Recommended order

1. organization settings;
2. roles and permissions;
3. integrations;
4. policy;
5. audit;
6. retention and removal.

### Architectural considerations

Use effective-permission resolution. Do not let settings bypass commands or
approval.

### UX considerations

Show inherited and effective values and the exact scope of changes.

### Reusable components

- scoped settings form;
- role matrix;
- integration detail;
- audit filter and timeline.

### Validation

- permission matrix;
- inherited setting;
- integration failure;
- audit and export;
- role removal and deprovisioning.

## 9. Phase 8: Optimization

### Recommended order

1. collect measured baseline;
2. identify highest-impact bottleneck;
3. preserve contracts;
4. optimize narrow implementation;
5. rerun accessibility and failure tests;
6. document remaining debt.

### Prohibited work

- speculative caching;
- framework replacement for visual preference;
- broad abstraction before concrete need;
- optimization that changes observable semantics;
- new feature modules before foundational tests pass.

## 10. Component and Pattern Guidance

AI agents must search for and reuse existing implementations in this order:

1. Otto/BellForge governance component;
2. existing project component;
3. existing project pattern;
4. minimal extension;
5. new component only after a written justification.

New components require:

- purpose;
- state contract;
- accessibility behavior;
- loading and error states;
- keyboard behavior;
- responsive behavior;
- test coverage;
- owner.

## 11. Validation Gates

Every implementation phase must produce:

- implementation summary;
- tests executed;
- PASS, FAIL, or BLOCKED result;
- failure modes tested;
- edge cases tested;
- accessibility evidence;
- security and permission evidence;
- known limitations;
- recommended improvements;
- documentation updates.
