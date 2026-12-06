<!-- markdownlint-disable MD013 MD024 -->

# Core Platform Handoff (Historical Context)

## Historical Context

This handoff is retained as legacy planning history and is not active Maestro scope guidance.

**Status:** Authorization foundation complete

**Authority:** [CORE-PLATFORM-IMPLEMENTATION-PLAN.md](CORE-PLATFORM-IMPLEMENTATION-PLAN.md)

## Work Completed

Implemented a reusable BellForge authorization and effective-permission
foundation.

Delivered capabilities:

- typed authorization scopes;
- typed principal kinds;
- role registration;
- role assignment;
- direct allow and deny grants;
- organization, location, and resource scope matching;
- default-deny decisions;
- direct-deny precedence;
- role and grant expiration;
- role and grant revocation;
- effective-permission resolution;
- append-only authorization decision audit;
- JSON state persistence and reload;
- visible corruption failure with fail-closed behavior;
- focused authorization tests.

No authentication provider, login UI, account-management screen, dashboard,
content screen, display screen, scheduling screen, or analytics screen was
added.

## Modified Files

| File | Change |
| --- | --- |
| `features/authorization/models/types.ts` | canonical authorization domain types |
| `features/authorization/services/authorization-engine/index.ts` | effective-permission engine and persistence |
| `features/authorization/index.ts` | feature exports |
| `features/authorization/tests/authorization-engine.test.ts` | authorization behavior tests |
| `docs/governance/CORE-PLATFORM-IMPLEMENTATION-PLAN.md` | sprint plan marked complete |
| `PROJECT-VISION-DRAFT.md` | provisional vision authority for assumptions |

## Architecture Decisions

### Principal Identity

The engine accepts externally supplied principal identity and principal kind.
It does not claim to authenticate a user or agent.

### Scope Model

Scope is hierarchical only through explicit fields:

- organization;
- location;
- resource type;
- resource ID.

This avoids implicit wildcard behavior. A broader grant can cover narrower
requests only when the fields it defines match.

### Default Deny

No matching active allow produces a deny decision.

### Deny Precedence

A matching direct deny grant overrides role and direct allow grants.

### Expiration

Assignments and grants include optional absolute expiry and are checked on
every resolution.

### Persistence

The sprint uses a JSON state adapter for deterministic local behavior.
Otto-owned persistent storage should replace or wrap this mechanism in a later
sprint through a registered contract.

### Audit

Every authorization decision creates an audit entry containing:

- principal;
- principal kind;
- permission;
- scope;
- decision;
- reason;
- matched roles;
- matched allow grants;
- matched deny grants;
- audit identity;
- timestamp.

## Reuse and Integration

The implementation reuses the repository's:

- feature-first layout;
- strict TypeScript conventions;
- Node persistence patterns;
- Vitest test structure;
- security-domain vocabulary;
- default-deny architecture.

It does not replace or duplicate the existing sandbox engine. Sandbox scope,
path, tool, MCP, and approval enforcement remain the responsibility of the
existing security feature.

Future commands should combine:

1. authorization effective-permission resolution;
2. Otto command policy;
3. sandbox and approval enforcement;
4. audit and history capture.

## Governance Compliance Review

### UX Constitution

No UI was introduced. The result preserves future UX by making effective
permission, denial, scope, and reason available as structured data.

### Design System

No visual feature was added. The implementation does not introduce visual state
names that conflict with the design system.

### Workflow Patterns

No workflow was invented. The model provides prerequisites for future
settings, approval, and recovery workflows.

### AI Implementation Rules

Compliance:

- existing security capability was reused rather than replaced;
- no private HTTP or UI-owned policy was created;
- no speculative authentication or feature UI was implemented;
- focused tests cover normal and failure behavior;
- state corruption fails visibly.

### Product Strategy

The implementation supports organization, location, role, permission,
audit, and governed action requirements without prematurely building
feature screens.

## Validation Evidence

### Focused Authorization Tests

- Command:
  `npx vitest run features/authorization/tests/authorization-engine.test.ts`
- Result: PASS
- Tests: 10

### Typecheck

- Command: `npm run typecheck`
- Result: PASS

Coverage includes:

- default deny;
- role allow;
- scoped direct allow;
- direct deny precedence;
- organization and resource scope;
- expiry;
- revocation;
- audit;
- persistence;
- corrupted state;
- malformed input.

## Technical Debt Review

### Accepted in this sprint

1. JSON persistence is a local implementation rather than an Otto persistence
   adapter.
2. Role management is not exposed through command contracts.
3. Principal authentication and account lifecycle are absent.
4. Organization and location entities are not yet modeled.
5. Audit entries are in memory and JSON until an Otto audit contract owns
   persistence.
6. There is no concurrency lock beyond synchronous in-process mutation.

### Recommended debt follow-up

- add Otto persistence and audit adapters;
- register authorization commands in the command service;
- integrate role and grant changes with an approval workflow;
- add organization and location entities;
- add identity-provider integration;
- add tamper-evident audit transport;
- add multi-process and concurrency tests.

### Missing Abstractions

- Organization;
- Location;
- Principal account;
- Effective permission projection;
- Permission policy contract;
- Authorization command service;
- Audit persistence adapter.

These abstractions are prerequisites or follow-up work, not blockers for the
authorization engine handoff.

## Risks

| Risk | Impact | Mitigation |
| --- | --- | --- |
| JSON state diverges from Otto storage | architecture drift | add Otto adapter and contract |
| Direct grants proliferate | permission complexity | prefer roles and require reason metadata |
| Scope matching is misused | privilege leakage | require typed scope and add integration tests |
| Audit is not tamper-evident | compliance risk | use Otto audit infrastructure later |
| Authentication remains separate | user identity incomplete | explicitly integrate after provider decision |
| Role changes are unaudited outside engine | governance gap | require command-service mutation and audit |

## Next Sprint Recommendation

Implement the **Organization and Location context foundation** next.

Reason:

- Authorization decisions currently reference organization and location IDs
  without canonical entity lifecycles.
- The IA and Product Strategy define organizations and locations as primary
  scope boundaries.
- Organization and location entities are required before user membership,
  role assignment UI, and display grouping.
- This follows the roadmap's Core Platform sequence and avoids choosing
  authentication provider details before workspace scope is defined.

The next sprint should deliver:

- Organization entity and lifecycle;
- Location entity and lifecycle;
- organization/location relationships;
- inherited scope rules;
- organization/location registry or repository contract;
- effective organization/location resolution;
- audit for scope changes;
- no administration UI.

After that foundation is complete, implement authentication and user identity,
then role assignment and effective-permission presentation.
