# Installer Readiness Scorecard

Date: 2026-12-06

Scoring scale:

- **0** = Not Started
- **1** = Initial
- **2** = Partial
- **3** = Functional baseline
- **4** = Production-leaning
- **5** = Production-ready

## Readiness Scores

| Area | Score (0-5) | Rationale |
| --- | ---: | --- |
| Windows Installer | 3.8 | Strong script + Otto command baseline; still not packaged as polished consumer installer with mandatory trust gates |
| macOS Installer | 2.9 | Bootstrap path exists but notarized `.pkg` consumer flow is not fully realized in current delivery path |
| Linux Installer | 2.9 | Bootstrap path exists but signed package repository strategy/enforcement remains incomplete |
| One-Command Install | 3.1 | Command/service capabilities are strong; cross-platform clean-machine entrypoint parity remains partial |
| Self-Healing Install | 4.0 | Recovery, rollback, and autonomous remediation baselines are implemented and tested |
| Offline Install | 1.8 | Offline signed bundle model and dependency-closure validation remain largely incomplete |

## Aggregate Installer Readiness

- **Average score:** 3.08 / 5.0
- **Normalized readiness:** 62%
- **Decision:** Installer ecosystem is not yet production-ready for non-technical zero-touch rollout.

## Top Installer Blockers

1. distribution trust gate enforcement in release pipelines
2. production artifact packaging parity across OS targets
3. signed offline bundle and dependency closure support
