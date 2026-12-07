<!-- markdownlint-disable MD013 MD024 -->

# Maestro Primary Domain Selection

**Selected domain:** Prompt Library

**Status:** Selection decision

**Authority:** [DOMAIN-READINESS-REVIEW.md](../audits/DOMAIN-READINESS-REVIEW.md)

## Decision

The first Maestro primary business domain is the Prompt Library.

It will provide canonical, versioned, reusable prompt assets for future
Agent Profiles and Maestro workflows.

## Why This Domain

The Prompt Library is higher value than a dashboard or a legacy display-management
feature because:

- prompts are first-class Maestro entities;
- Agent Profiles reference Prompt assets;
- prompts are already a partial engine capability;
- prompt rendering and version ordering already exist;
- prompt content is evidence-bearing and reviewable;
- prompt reuse reduces duplication and drift;
- prompt lifecycle precedes agent evaluation and promotion;
- prompt library UI is a coherent first Maestro business workflow.

## Alternatives Considered

| Domain | Decision |
| --- | --- |
| Agent Profile | Blocked by agent governance, lifecycle, and trust boundaries |
| Workflow | Blocked by agent orchestration and profile governance |
| Scheduling | Not established as a Maestro canonical domain |
| Notifications | Infrastructure/support domain, not primary product object |
| Reporting | Depends on evaluations, evidence, and operations |
| Communication Management | Overlaps agent and workflow behavior |
| Resource Library | Broad; prompt library provides a narrower reusable vertical |
| Context Library | Supported but context has repository and classification dependencies |
| Prompt Library | Selected; clear domain, existing primitives, independent of agent runtime |

## Scope

The MVP includes:

- create prompt draft;
- edit draft as a new version;
- preview prompt rendering;
- list and search prompts;
- open prompt detail;
- share prompt;
- deprecate prompt;
- archive prompt;
- immutable version history;
- lifecycle event audit.

Evaluated and Approved prompt transitions remain future governance work.

## Dependencies

- canonical registry foundation;
- existing prompt rendering primitives;
- existing prompt versioning primitive;
- existing application shell;
- SQLite repository pattern;
- command-style gateway;
- lifecycle catalog;
- UX and AI governance.

## Governance Boundaries

The Prompt Library must not:

- execute agents;
- approve agents;
- grant agent authority;
- implement workflows;
- call provider APIs directly;
- store secret values;
- treat generated output as approval or evidence;
- bypass command contracts.
