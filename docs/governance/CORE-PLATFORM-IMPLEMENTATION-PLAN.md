<!-- markdownlint-disable MD013 MD024 -->

<!-- markdownlint-disable MD013 MD024 -->

# Core Platform Implementation Plan (Historical Context)

## Historical Context

This plan is retained as legacy planning history and is not active Maestro scope guidance.

**Authority:** [PROJECT-VISION-DRAFT.md](../historical/PROJECT-VISION-DRAFT.md)

**Roadmap authority:** [IMPLEMENTATION-ROADMAP.md](IMPLEMENTATION-ROADMAP.md)

**Status:** Authorization foundation complete

**Governance authorities:**

- [OTTO-UX-CONSTITUTION.md](OTTO-UX-CONSTITUTION.md)
- [OTTO-DESIGN-SYSTEM.md](OTTO-DESIGN-SYSTEM.md)
- [OTTO-WORKFLOW-PATTERNS.md](OTTO-WORKFLOW-PATTERNS.md)
- [OTTO-UI-REVIEW-CHECKLIST.md](OTTO-UI-REVIEW-CHECKLIST.md)
- [AI-IMPLEMENTATION-RULES.md](AI-IMPLEMENTATION-RULES.md)

## Vision and Assumption Status

`PROJECT-VISION.md` is missing. This plan therefore uses
`PROJECT-VISION-DRAFT.md` as implementation context, not ratified product
authority. The following assumptions affect this sprint:

- BellForge is a governed content and display operations platform;
- organizations and locations are the primary scope boundaries;
- identity is externally established while authorization is modeled locally;
- Otto infrastructure remains reusable;
- role and permission state precede feature workflows;
- default deny and explicit scope are required;
- no feature screen is being introduced.

These assumptions must be ratified before binding product scope is expanded.

## Why Authorization Is the Next Capability

The highest-value Core Platform capability is an authorization and effective-
permission foundation.

### Evidence

1. The Feature Inventory makes authentication and role-based control Core MVP
   requirements.
2. The Screen and User-Flow inventories require organization context,
   effective permissions, role changes, and consequential confirmation.
3. The Implementation Roadmap identifies organization, roles, effective
   permissions, settings, search, and overview as Core Platform deliverables.
4. The Security architecture requires default deny, scoped grants, approval,
   least privilege, replay prevention, and audit.
5. Existing code implements sandbox and approval behavior, but it has no
   canonical BellForge organization, role, assignment, scope, or effective-
   permission resolver.

### Alternatives Considered

| Option | Why not first |
| --- | --- |
| Authentication foundation | Requires a provider and account lifecycle; the identity boundary is not yet ratified |
| User management | Requires canonical role and permission semantics |
| Workspace model | Is not yet confirmed as the correct tenant abstraction |
| Content architecture | Future UI would require permissions and approval before implementation |
| Display architecture | Registration and control are unsafe before authorization |
| Scheduling architecture | Scheduling requires content, display, role, and approval foundations |
| Configuration system | Effective settings depend on inherited scope and permission resolution |
| Plugin framework | Premature until the core execution contract and ownership model exist |

Authentication may follow once an identity provider boundary is selected.
The authorization foundation deliberately accepts an external principal
identity and does not invent account login behavior.

## Objectives

- define canonical roles and permission semantics;
- support organization and location scope;
- support role assignments and direct permission grants;
- resolve effective permissions with default deny;
- give deny decisions precedence;
- support expiration and revocation;
- provide append-only decision audit;
- preserve state through restart;
- expose a reusable API for future Otto/BellForge services.

## Scope

### In Scope

- authorization principal types;
- authorization scopes;
- roles;
- role assignments;
- direct allow and deny grants;
- effective-permission resolution;
- deny precedence;
- expiration;
- revocation;
- audit entries;
- state persistence;
- focused unit and integration tests.

### Out of Scope

- login or authentication;
- password or token management;
- user registration UI;
- organization or location UI;
- role administration UI;
- dashboard or analytics;
- content or display models;
- scheduling;
- external identity providers;
- UI feature screens.

## Architecture

The capability belongs to the BellForge authorization domain, while Otto
provides generic persistence, commands, and audit infrastructure.

The implementation should:

- remain independent of HTTP and UI;
- use explicit typed principal, scope, role, assignment, and grant models;
- resolve permissions before an operation is executed;
- reject unknown and expired authority;
- keep direct deny grants above role allow grants;
- emit auditable decisions;
- fail closed on malformed or corrupted state;
- avoid duplicating the existing sandbox engine.

The existing security engine remains responsible for sandbox and approval
enforcement. The authorization engine supplies a reusable identity and effective-
permission layer that later commands and UI surfaces may query.

## UX Impacts

No screens are built in this sprint.

Future UX must use this foundation to show:

- effective permissions;
- denied actions;
- inherited scope;
- direct and role-derived grants;
- expiration;
- required approval;
- why an action is unavailable.

Error messages must identify missing permission and scope without exposing
secret or policy details that should remain restricted.

## Accessibility Impacts

This sprint has no visual surface, but any future permission explanation must:

- use plain text;
- not depend on color;
- announce changes where consequential;
- preserve keyboard and screen-reader access;
- distinguish denied, unavailable, and unknown states.

## Dependencies

- existing security and history engines;
- existing TypeScript feature-first structure;
- existing test conventions;
- future Otto command-contract and persistence infrastructure;
- explicit principal identifiers supplied by the identity boundary;
- organization/location scope identifiers.

## Architectural Risks

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Authorization and sandbox logic diverge | conflicting decisions | keep separate responsibilities and add integration tests |
| Scope inheritance becomes implicit | privilege leakage | require explicit typed scope matching |
| Role explosion | maintenance cost | support direct grants only for exceptions |
| Corrupt state is silently ignored | fail-open behavior | fail closed and surface corruption |
| Expired grants remain active | stale authority | check expiry on every resolution |
| Direct grants become opaque | audit and review risk | persist source, actor, reason, and timestamps |
| Generic role names are reused incorrectly | authorization confusion | use stable permission keys and owned roles |

## Acceptance Criteria

The implementation is complete only when:

- default deny is enforced;
- role assignment creates effective permissions;
- direct allow grants work in bounded scope;
- direct deny grants override allow decisions;
- organization, location, resource type, and resource ID scope match correctly;
- expired assignments and grants are inactive;
- revoked assignments and grants are inactive;
- effective permission queries are deterministic;
- every decision produces an audit entry;
- state reload preserves roles, assignments, grants, and audit;
- corrupt state causes a visible failure and fail-closed behavior;
- unknown roles and malformed inputs are rejected;
- no UI feature or dashboard is added;
- focused tests cover normal, denial, precedence, expiry, scope, revocation,
  persistence, audit, corruption, and concurrency behavior;
- full typecheck and test suite pass.
