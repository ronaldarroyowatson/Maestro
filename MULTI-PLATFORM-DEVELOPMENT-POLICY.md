# Multi-Platform Development Policy

Date: 2026-12-06

## Purpose

Enable parallel development across Windows and macOS workstations while preserving one authoritative source of truth for Maestro and Otto ecosystem decisions.

## Section 1 — Source of Truth

The following documents are authoritative and cross-platform:

- Governance: [AI_AGENT.md](D:/OneDrive/Documents/GitHub/Maestro/AI_AGENT.md), [docs/governance/AI-IMPLEMENTATION-RULES.md](D:/OneDrive/Documents/GitHub/Maestro/docs/governance/AI-IMPLEMENTATION-RULES.md), [ARCHITECTURE-LAWS.md](D:/OneDrive/Documents/GitHub/Maestro/ARCHITECTURE-LAWS.md)
- Architecture: [ARCHITECTURE.md](D:/OneDrive/Documents/GitHub/Maestro/ARCHITECTURE.md)
- Roadmap: [ROADMAP.md](D:/OneDrive/Documents/GitHub/Maestro/ROADMAP.md), [DEPLOYMENT-PROGRAM-ROADMAP.md](D:/OneDrive/Documents/GitHub/Maestro/DEPLOYMENT-PROGRAM-ROADMAP.md)
- Capability maps / gap plans: [MAESTRO-CAPABILITY-MAP.md](D:/OneDrive/Documents/GitHub/Maestro/MAESTRO-CAPABILITY-MAP.md), [OTTO-CAPABILITY-GAP-ANALYSIS.md](D:/OneDrive/Documents/GitHub/Maestro/OTTO-CAPABILITY-GAP-ANALYSIS.md)
- Domain models: [MAESTRO-DOMAIN-MODEL.md](D:/OneDrive/Documents/GitHub/Maestro/MAESTRO-DOMAIN-MODEL.md)
- Responsibility matrix: [OTTO-MAESTRO-RESPONSIBILITY-MATRIX.md](D:/OneDrive/Documents/GitHub/Maestro/OTTO-MAESTRO-RESPONSIBILITY-MATRIX.md)
- Runtime decisions: [PLATFORM-RUNTIME-DECISION.md](D:/OneDrive/Documents/GitHub/Maestro/PLATFORM-RUNTIME-DECISION.md), [RUNTIME-ABSTRACTION-ARCHITECTURE.md](D:/OneDrive/Documents/GitHub/Maestro/RUNTIME-ABSTRACTION-ARCHITECTURE.md)

Changes to these artifacts require reconciliation before adoption in any platform stream.

## Section 2 — Platform Notes

Platform notes are implementation records, not architecture authorities.

- Windows notes: [docs/platform-notes/WINDOWS-NOTES.md](D:/OneDrive/Documents/GitHub/Maestro/docs/platform-notes/WINDOWS-NOTES.md)
- macOS notes: [docs/platform-notes/MACOS-NOTES.md](D:/OneDrive/Documents/GitHub/Maestro/docs/platform-notes/MACOS-NOTES.md)
- Linux notes: [docs/platform-notes/LINUX-NOTES.md](D:/OneDrive/Documents/GitHub/Maestro/docs/platform-notes/LINUX-NOTES.md)

Rules:

1. Platform notes capture observations, caveats, commands, and defects.
2. Platform notes may not redefine architecture, governance, or ownership.
3. If a platform note implies architecture change, open reconciliation first.

## Section 3 — Agent Responsibilities

### Windows Stream

Owns:

- Architecture
- Governance
- Roadmap
- Core implementation
- Otto ecosystem integration and contracts

### macOS Stream

Owns:

- Installer validation
- Notarization research
- Packaging validation
- Runtime validation
- Platform-specific defects and remediations

## Section 4 — Reconciliation Process

Before merge to shared integration branches:

1. Detect changes in:
   - architecture documents
   - roadmap documents
   - governance documents
   - runtime decision documents
2. Produce: [RECONCILIATION-REPORT.md](D:/OneDrive/Documents/GitHub/Maestro/RECONCILIATION-REPORT.md)
3. Report must include:
   - changed authoritative files
   - intent of each change
   - cross-platform impact
   - approval decision (adopt/defer/reject)
   - required follow-up actions
4. Merge is blocked until reconciliation status is explicit.

## Section 5 — Conflict Resolution

If platform implementation conflicts with architecture:

1. Stop propagation of the platform-specific change.
2. Open architecture review against authoritative architecture/governance docs.
3. Decide one outcome:
   - update architecture and then implement,
   - or adapt platform work to existing architecture.
4. Platform-specific branches must not silently redefine architecture.

## Section 6 — AI Agent Instructions

All AI agents must:

1. Treat architecture/governance/runtime decision documents as authoritative.
2. Treat platform notes as implementation guidance only.
3. Never duplicate architecture documents per platform.
4. Never create multiple sources of truth for the same concern.
5. Escalate to reconciliation when platform findings imply architecture drift.

