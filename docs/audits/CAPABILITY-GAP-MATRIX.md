<!-- markdownlint-disable MD013 -->

# Capability Gap Matrix

Date: 2026-12-07

## Classification Legend

- **Implemented**: in repository and validated in current readiness artifacts.
- **Partially Implemented**: baseline exists; production/governance depth remains.
- **Planned**: defined in roadmap/capability map but not yet active.
- **Missing**: not yet implemented and not yet concretely staged beyond high-level planning.

## Matrix

| Capability | Status | Evidence / Notes |
| --- | --- | --- |
| Application Shell | Implemented | Product shell and navigation baseline in roadmap current maturity |
| Canonical Registry Foundation | Implemented | Registry baseline listed as current capability |
| Provider/Model Registry Browser | Implemented | Listed as current capability |
| Prompt Library | Implemented | Listed as current capability |
| Context Library | Implemented | Listed as current capability |
| Workbench Composition Sessions | Implemented | Listed as current capability |
| Workbench-to-Profile Draft Handoff | Implemented | Listed as current capability |
| Agent Profile Draft Management | Implemented | Listed as current capability |
| Agent Profile Version Lineage / Promotion Readiness Inspection | Implemented | Listed as current capability (non-executing governance baseline) |
| Local AI Discovery | Implemented | Listed as current capability |
| Node Graph Foundation | Implemented | Listed as current capability |
| Workflow Runtime Primitives | Implemented | Listed as current capability |
| Security Sandbox Baseline | Implemented | Current capability + runtime/security baseline validations |
| Approval and Audit Primitives | Implemented | Current capability + governance validation path |
| Cross-platform packaging CI (Windows/macOS/Linux) | Implemented | Program state + Linux packaging handoff successful run evidence |
| Distribution trust-gate enforcement in release promotion | Partially Implemented | Decisions and plans exist; fail-closed promotion enforcement still incomplete |
| Updater transactional + rollback hardening for release-grade channels | Partially Implemented | Baseline present; production-grade evidence gates remain |
| Shell least-privilege enforcement as release gate | Partially Implemented | Identified as remaining blocker in RC readiness docs |
| Linux package/repository signing enforcement | Partially Implemented | Build/verify baseline complete; signing gates pending |
| macOS notarization/staple enforcement automation | Partially Implemented | Platform stream validated; release attestation depth still pending |
| Windows signing enforcement automation | Partially Implemented | Packaging validated; release-gate enforcement depth pending |
| Knowledge Source Library | Planned | Planned capability in capability map |
| Evaluation Suite and benchmark expansion | Planned | Planned in capability map and roadmap phase 4 direction |
| Trust Lifecycle (full promoted-profile lifecycle) | Planned | Planned in capability map and roadmap phase 5 direction |
| Workflow Composition (governed multi-profile composition depth) | Planned | Planned in capability map and roadmap phase 6 direction |
| Managed Agent Runtime | Missing (blocked) | Explicitly blocked pending agent architecture ratification |
| Agent Delegation / Orchestration runtime | Missing (blocked) | Explicitly blocked pending architecture and authority model ratification |
| Autonomous agent approval | Missing by design | Not a valid capability under human-authorization governance model |

## Gap Summary

- **Implemented:** strong platform and foundational profile/workbench baseline.
- **Largest partial gap:** release governance enforcement (trust gate + attestation + updater/shell policy depth).
- **Highest blocked area:** managed-agent runtime/orchestration pending governance ratification artifacts.
