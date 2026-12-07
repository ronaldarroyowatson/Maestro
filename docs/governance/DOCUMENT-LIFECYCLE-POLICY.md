<!-- markdownlint-disable MD013 -->

# Document Lifecycle Policy

Date: 2026-12-06

## Lifecycle States

| State | Meaning |
| --- | --- |
| Permanent | Canonical project entry or governance authority |
| Active | Current implementation, architecture, process, or operating guidance |
| Superseded | Replaced by a newer canonical document and kept only for transition context |
| Historical | Dated evidence, sprint, handoff, report, or completed plan |

## Active Documents

A document is active only if it:

- describes current behavior or policy;
- has no newer superseding authority;
- links to a canonical source when derived;
- has been validated against implementation when applicable.

Active documents must:

- state purpose and owner;
- avoid copying Foundation facts into derived documents;
- declare supersession or deprecation if authority changes.

## Superseded Documents

When a document is superseded:

1. add a prominent status and replacement link;
2. move it to `docs/historical/`;
3. do not silently edit it as current authority;
4. retain it unless repository policy requires deletion;
5. update all current entry points and indexes.

## Archival Rules

Move a document to `docs/historical/` when it is:

- a dated handoff or milestone report;
- an implementation plan whose work is complete;
- a sprint-specific audit or validation report;
- a prototype or superseded recommendation;
- historical platform, BellForge, or legacy context.

Archival does not erase Git history or invalidate evidence. It removes stale authority from active navigation.

## Root-Level Rules

Only these root documents should remain project-entry authorities:

- `readme.md`;
- `MAESTRO_FOUNDATION.md`;
- `PRODUCT_REQUIREMENTS.md`;
- `ARCHITECTURE.md`;
- `DESIGN_SYSTEM.md`;
- `SECURITY.md`;
- `AI_AGENT.md`;
- `ROADMAP.md`;
- `MAESTRO-DOMAIN-MODEL.md`;
- `CONTRIBUTING.md`;
- `CHANGELOG.md`.

All feature planning, audits, deployment procedures, runtime analysis, and historical records belong under `docs/`.

## Maintenance

Before merging documentation changes:

1. run the document inventory generator;
2. validate relative Markdown links;
3. run Markdown lint;
4. update [DOCUMENT-INVENTORY.md](DOCUMENT-INVENTORY.md);
5. reconcile superseded or moved references.
