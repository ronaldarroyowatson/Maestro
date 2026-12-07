<!-- markdownlint-disable MD013 -->

# Next Capability Analysis

**Authority:** [ROADMAP-PROGRESS-ASSESSMENT.md](../audits/ROADMAP-PROGRESS-ASSESSMENT.md), [MAESTRO-CAPABILITY-MAP.md](MAESTRO-CAPABILITY-MAP.md), [MAESTRO-DOMAIN-MODEL.md](MAESTRO-DOMAIN-MODEL.md), [PHASE_2_BACKLOG.md](../historical/PHASE_2_BACKLOG.md)

## Remaining planned domains

1. Knowledge Source Library
2. Agent Profile Versioning and Promotion
3. Evaluation and Evidence
4. Trust and Governance Transitions
5. Workflow Composition
6. Governed Execution / Operations

## Dependency and leverage summary

| Domain | Dependency load | Business value | Platform leverage | Reuse potential | Readiness |
| --- | --- | --- | --- | --- | --- |
| Knowledge Source Library | Medium (ingestion/provenance/freshness) | High | High for context quality | Medium-high | Medium |
| Agent Profile Versioning & Promotion | Medium-high (immutability + governance) | Very high | Very high | Very high | Medium |
| Evaluation & Evidence | High (datasets, runners, linkage) | Very high | Very high | High | Low-medium |
| Trust & Governance Transitions | High (approval/policy/evidence) | Very high | High | Medium | Low |
| Workflow Composition | Very high (trusted profiles, edges, gates) | Very high | Very high | High | Low |
| Governed Execution/Operations | Very high (runtime + policy + incident) | Very high | Very high | Medium | Low |

## Dependency conclusions

- The largest immediate leverage comes from deepening Agent Profile capability because it unlocks Evidence, Trust, Workflow, and Execution.
- Knowledge Source Library is valuable but does not reduce as many downstream blockers as Agent Profile progression.
- Workflow and operations remain premature until profile/evidence/trust maturity advances.
