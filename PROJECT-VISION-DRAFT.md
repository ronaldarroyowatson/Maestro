<!-- markdownlint-disable MD013 MD024 -->

# Project Vision Draft (Historical Context)

## Historical Context

This draft is retained as legacy planning history and is not active Maestro scope guidance.

**Status:** Draft; not ratified

**Scope notice:** This document is Otto/BellForge planning context only. It
is not a Maestro product authority. Maestro requirements and domain priority
are governed by
[MAESTRO-DOMAIN-MODEL.md](MAESTRO-DOMAIN-MODEL.md).

**Purpose:** Provide a provisional vision authority for implementation planning
until the repository owner ratifies a formal project vision.

## Draft Vision

Otto/BellForge is a governed content and display operations platform for
organizations that need to create, review, schedule, publish, and monitor
information across one or more endpoints.

Otto provides shared infrastructure: identity, registry, command contracts,
state, events, telemetry, sandboxing, security, and audit.

BellForge owns product semantics: content, assets, templates, approvals,
schedules, displays, locations, audiences, and operational status.

## Draft Mission

Make it easy for authorized people to publish accurate content to the right
audience at the right time while preserving review, approval, audit, recovery,
and accessibility.

## Draft Users

- content creators;
- reviewers and approvers;
- schedulers;
- display managers;
- administrators;
- operators;
- auditors;
- stakeholders.

## Draft Problems

- disconnected content workflows;
- inconsistent approval;
- accidental or duplicate publishing;
- unclear display health;
- scheduling conflicts;
- permission drift;
- weak operational recovery;
- inaccessible or inconsistent administration.

## Draft Product Pillars

1. Clarity
2. Governed publishing
3. Operational confidence
4. Familiar workflows
5. Accessibility
6. Reuse
7. Sustainable extensibility

## Draft Core Experience

The platform should support a progressive path:

**Discover -> Create -> Configure -> Preview -> Review -> Schedule ->
Publish -> Monitor -> Recover**

Private and review activity remains forgiving. Consequential publication
requires validation and explicit authorization.

## Draft Scope

Initial scope includes:

- organizations and locations;
- users and roles;
- effective permissions;
- content, assets, and templates;
- approvals and schedules;
- display inventory and health;
- analytics and audit;
- administration and settings.

Deferred scope includes:

- advertising marketplaces;
- autonomous publishing;
- AI-generated media;
- general-purpose workflow scripting;
- public ecosystem federation;
- autonomous optimization.

## Assumptions Requiring Ratification

1. BellForge is primarily a governed content and display operations platform.
2. Organization and location are the primary scoping boundaries.
3. Human identity and role assignments are necessary before feature workflows.
4. Otto owns infrastructure and BellForge owns content/display semantics.
5. All actionable UI operations must use registered command contracts.
6. Approval is separate from drafting and publication.
7. Display and schedule state must remain visible and recoverable.
8. Accessibility is a release requirement.
9. A desktop-first but responsive application shell is appropriate.
10. Small deployments and multi-location organizations share the same core
    domain model.

## Open Decisions

- authentication provider and account lifecycle;
- organization tenancy model;
- role hierarchy versus flat roles;
- location inheritance rules;
- approval separation-of-duty rules;
- display credential ownership;
- analytics retention;
- multi-region deployment.

## Ratification Checklist

Before this draft becomes binding:

- [ ] owner confirms the product statement;
- [ ] primary and secondary users are confirmed;
- [ ] MVP scope is confirmed;
- [ ] deferred scope is confirmed;
- [ ] organization/location assumptions are confirmed;
- [ ] Otto/BellForge ownership boundaries are confirmed;
- [ ] open decisions receive an owner and target date.
