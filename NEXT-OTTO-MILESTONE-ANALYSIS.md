# Next Otto Milestone Analysis

Date: 2026-12-06

## Candidates

- Otto Service Parity V1
- Otto Autonomous Remediation V1

## Comparison

| Criterion | Service Parity V1 | Autonomous Remediation V1 |
| --- | --- | --- |
| Direct deployment blocker impact | High | Medium |
| Dependency for installation/update production safety | High | Medium |
| Cross-platform readiness leverage | High | Low-Medium |
| Prerequisite for policy-driven automation | High | High (depends on parity primitives) |
| Implementation readiness | High | Medium |

## Selection

**Selected milestone: Otto Service Parity V1**

## Justification

Autonomous remediation depends on consistent service lifecycle operations across OS targets. Without parity primitives, remediation policy cannot execute reliably on Linux/macOS/Windows. Service Parity V1 therefore remains the highest-value blocker-clearing milestone before remediation policy deepening.

## Status

Service Parity V1 has now been implemented in Otto command-service (`service.install/start/stop/status/uninstall` with cross-platform routing and dry-run simulation support), and generated surfaces were refreshed.

## Next milestone recommendation

After Service Parity completion, the next highest-value milestone is:

**Otto Autonomous Remediation V1** (policy engine for retry thresholds, escalation, and broader lifecycle automation).
