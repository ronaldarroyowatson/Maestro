<!-- markdownlint-disable MD013 -->

# Document Information Architecture

Date: 2026-12-06

## Design Goals

The documentation hierarchy must remain understandable after repository growth:

- canonical entry documents stay easy to find;
- active guidance is separated from evidence and historical plans;
- cross-platform observations do not redefine architecture;
- superseded documents remain discoverable but are never treated as current;
- automated tools can inventory and validate the hierarchy.

## Repository Hierarchy

```text
/
├── README.md
├── MAESTRO_FOUNDATION.md
├── PRODUCT_REQUIREMENTS.md
├── ARCHITECTURE.md
├── DESIGN_SYSTEM.md
├── SECURITY.md
├── AI_AGENT.md
├── ROADMAP.md
├── MAESTRO-DOMAIN-MODEL.md
├── CONTRIBUTING.md
└── CHANGELOG.md

docs/
├── README.md
├── governance/
├── architecture/
├── runtime/
├── deployment/
├── audits/
├── platform-notes/
├── historical/
└── adr/
```

## Folder Responsibilities

| Folder | Responsibility |
| --- | --- |
| `docs/governance/` | Foundation-derived policy, process, ownership, and lifecycle rules |
| `docs/architecture/` | Current system, domain, and architecture descriptions |
| `docs/runtime/` | Runtime adapters, desktop shell, and runtime parity evidence |
| `docs/deployment/` | Installer, packaging, release, update, and recovery guidance |
| `docs/audits/` | Validation reports, readiness reviews, gap analyses, and evidence |
| `docs/platform-notes/` | Windows, macOS, and Linux implementation observations |
| `docs/historical/` | Superseded plans, handoffs, proposals, and dated progress artifacts |
| `docs/adr/` | Permanent architectural decision records |

## Placement Rules

1. Put a document in the narrowest folder that owns its concern.
2. Governance documents do not contain platform implementation status.
3. Architecture documents do not contain dated sprint outcomes.
4. Deployment documents describe release and lifecycle implementation.
5. Audit documents contain evidence and findings, not replacement policy.
6. Historical documents may be retained but must not be linked as current authority.

## Discovery

The hierarchy is indexed by:

- [DOCUMENT-INVENTORY.md](DOCUMENT-INVENTORY.md)
- [DOCUMENT-LIFECYCLE-POLICY.md](DOCUMENT-LIFECYCLE-POLICY.md)
- [docs/README.md](../README.md)
