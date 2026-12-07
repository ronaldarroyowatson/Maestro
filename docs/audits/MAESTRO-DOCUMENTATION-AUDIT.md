# Maestro Documentation Audit

**Feature:** Foundation documentation sprint

**Foundation authority:** [MAESTRO_FOUNDATION.md](../MAESTRO_FOUNDATION.md), v1.0 Ratification Candidate

## Existing Documents

| Document | Maturity | Classification | Rationale |
| --- | --- | --- | --- |
| [README.md](../README.md) | Good implementation summary; product role outdated | Update | Needed as entry point for the Foundation, Otto relationship, maturity, and hierarchy. |
| [ARCHITECTURE.md](../ARCHITECTURE.md) | Thin and partly generic | Update | Must become the canonical system architecture derived from the Foundation. |
| [ROADMAP.md](../ROADMAP.md) | Implementation-focused | Update | Must map to L0-L6 and the Agent Development Workbench tracer bullet. |
| [SECURITY.md](../SECURITY.md) | Basic reporting policy | Update | Must expand to threat, trust, permissions, approvals, sandbox, audit, and recovery. |
| [CONTRIBUTING.md](../CONTRIBUTING.md) | Useful contributor boundary | Update | Must link to AI_AGENT.md and governance gates. |
| [.github/copilot-instructions.md](../.github/copilot-instructions.md) | Strong repository instructions | Deprecate/redirect | Preserve editor-loading behavior only; point coding agents to AI_AGENT.md and the Foundation. |
| [CHANGELOG.md](../CHANGELOG.md) | Maintained and detailed | Keep/Update | Retain implementation history; add Foundation governance entries under Unreleased. |
| [ARCHIVE.md](../historical/ARCHIVE.md) | Historical | Deprecate in place | Add a clear historical-only redirect rather than continuing it as an implementation authority. |
| [docs/MAESTRO-ARCHITECTURE.md](../architecture/MAESTRO-ARCHITECTURE.md) | Detailed but partially divergent | Update or redirect | Preserve implementation detail, but align terminology and ownership with root Architecture. |
| [docs/maestro-master-architecture-plan.md](../architecture/maestro-master-architecture-plan.md) | Historical long-range plan | Deprecate/redirect | It predates the Agent Profile, Registry-First, and Platform Responsibility foundations. |
| [docs/maestro-phase-j-future-vision.md](../historical/maestro-phase-j-future-vision.md) | Long-range vision | Keep with caveat | Distributed discovery remains directional and must be implemented only within the maturity model. |
| [docs/maestro-current-state.md](maestro-current-state.md) | Detailed but stale release/status content | Update | Add a Foundation conformance section and move historical implementation detail to dated validation reports. |
| [docs/ecosystem-architecture-audit.md](ecosystem-architecture-audit.md) | Strong independent audit | Keep/Update | Preserve remediation evidence and map violations to Foundation/ADR work. |
| [docs/maestro-security-architecture.md](../architecture/maestro-security-architecture.md) | Useful implementation detail | Keep/Update | Align with the canonical Security document and retain as feature detail. |
| [docs/permission-architecture.md](../architecture/permission-architecture.md) | Useful | Keep/Update | Retain as permission implementation detail. |
| [docs/sandbox-architecture.md](../architecture/sandbox-architecture.md) | Useful | Keep/Update | Retain as Otto/Maestro sandbox contract detail. |
| [docs/security-threat-model.md](../architecture/security-threat-model.md) | Useful | Keep/Update | Retain as threat-model evidence and link to canonical Security. |
| [docs/security-validation-report.md](security-validation-report.md) | Mature phase evidence | Keep | Retain validation evidence with the fixed report format. |
| Discovery, registry, graph, validation, and Otto integration docs | Extensive and implementation-specific | Keep/Consolidate | They are evidence and feature records, not governing product or architecture authorities. |

## Conflicts with the Foundation

The main conflicts are:

1. Older docs describe Maestro as the orchestration runtime or workflow platform first, instead of an AI development environment and governance platform with Agent Profiles as the primary object.
2. Some architecture plans distribute infrastructure and AI semantics between Otto and Maestro ambiguously.
3. Several API descriptions imply direct routes or Maestro-owned service surfaces outside Otto command contracts.
4. The UI is sometimes described as owning discovery, security, validation, or API behavior. The Foundation requires thin presentation and Otto command execution.
5. Roadmap language mixes discovery, authoring, evaluation, and deployment without maturity gates.
6. Security documents are fragmented and do not yet form one canonical trust and approval model.
7. Copilot instructions lack Foundation, Agent Profile, and Otto-vs-Maestro placement rules.

## Missing Documents

The following now exist or are required:

- [MAESTRO_FOUNDATION.md](../MAESTRO_FOUNDATION.md): created as root governance.
- `PRODUCT_REQUIREMENTS.md`: create.
- `DESIGN_SYSTEM.md`: create.
- `AI_AGENT.md`: create.
- `docs/DOCUMENTATION-HIERARCHY.md`: create recommended.
- ADR records for the principal foundational decisions: recommended.

## Required Corrections

- Make every derived document cite or link to the Foundation.
- Remove direct-service and direct-endpoint guidance that conflicts with command-contract generation.
- Mark implementation plans as dated evidence when they are superseded.
- Keep the Otto sandbox and event services as infrastructure, and keep profile and trust semantics in Maestro.
- Use one trust-state and risk vocabulary across PRD, architecture, UX, security, and agent guidance.
- Establish ADR review for open Decision Needed items before implementation claims are treated as ratified.

## Validation Report

- **Feature:** Documentation Audit
- **Tests Executed:** Documentation inventory, cross-document conflict scan, `npm run typecheck`, `npm test`
- **Results:** PASS - complete repository documentation inventory captured; typecheck passes; 92 test files / 303 tests pass
- **Failure Modes Tested:** stale status, conflicting ownership, direct-route guidance, duplicated governance, missing authority
- **Edge Cases Tested:** historical docs, implementation evidence, superseded plans, mixed Otto/Maestro terminology, and case-insensitive README resolution
- **Known Limitations:** External Otto repositories were not re-audited as source for this sprint; the Foundation remains a ratification candidate until owner decisions are recorded
- **Recommended Improvements:** maintain conformance checks in CI, resolve open Foundation Decision Needed items by ADR, and remove or redirect remaining historical plans when implementation evidence has been reconciled
