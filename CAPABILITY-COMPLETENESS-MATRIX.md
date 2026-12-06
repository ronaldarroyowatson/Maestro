<!-- markdownlint-disable MD013 -->

# Capability Completeness Matrix

**Assessment date:** 2026-12-05  
**Scoring model:** 0-100 estimates derived from implemented code paths, command contracts, UI exposure, and existing tests.

## Domain matrix

| Domain | Architectural Completion | UI Completion | Workflow Completion | User Readiness | Notes |
| --- | ---: | ---: | ---: | ---: | --- |
| Application Shell | 95% | 95% | 90% | 95% | Stable shell/navigation/accessibility foundations are in place and tested. |
| Registry Browser / Canonical Registry | 85% | 85% | 75% | 85% | Core registration/lifecycle/query paths are command-backed and UI-exposed. |
| Prompt Library | 90% | 90% | 85% | 90% | Full draft/lifecycle/preview path available with tests. |
| Context Library | 90% | 90% | 85% | 90% | Context lifecycle and prompt-context preview paths implemented. |
| Workbench Composition | 88% | 88% | 85% | 88% | Session composition/save/resume/preview flows are available with direct profile-draft handoff workflow. |
| Agent Profile | 75% | 78% | 72% | 76% | Draft lifecycle now includes Workbench intake workflow; trust/promotion transitions remain incomplete. |
| Evaluation & Evidence | 35% | 20% | 25% | 20% | Limited foundational pieces; no complete evidence lifecycle flow for profile governance. |
| Trust & Governance Transitions | 40% | 20% | 25% | 25% | Governance enforcement framework exists, but profile trust transitions are not command-complete. |
| Workflow Composition | 45% | 20% | 35% | 20% | Workflow primitives exist, but promoted-profile composition contract is incomplete. |
| Workflow Execution | 40% | 15% | 30% | 15% | Runtime primitives exist; governed execution and lifecycle controls remain pending. |
| Operations | 20% | 10% | 10% | 10% | Mostly planned; production operations surfaces remain future work. |

## Interpretation

1. The repository is strong in discovery, authored assets, shell UX, and command governance.
2. The largest value gap is the bridge from profile drafts to governed trust/promotion transitions.
3. Workflow and operations milestones remain downstream of trust/evidence maturity.

## Immediate implication for milestone selection

The next milestone should continue inside Agent Profile + Trust/Evidence boundary work, not jump to workflow execution or operations.
