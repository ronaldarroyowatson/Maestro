# Workspace Compatibility Matrix

Date: 2026-12-06

## Baseline Decision

The cross-platform validation baseline is the Otto Deployment Core V1 integration set:

| Repository | Required ref | Required commit | Branch |
| --- | --- | --- | --- |
| Maestro | `main` | `7776b00421efbf901a3188a11f76d9b97713ea54` | `main` |
| otto-command-service | `origin/otto-deployment-core-v1` | `631e1045197a71115cd8d4b6f71c4258ddf4237f` | detached commit or matching local branch |
| otto-update | `origin/otto-deployment-core-v1` | `1fbe46b477b51c8f1b2ccfcd8023c1d472aff4a8` | detached commit or matching local branch |

Note: commit `631e104` is the first verified commit containing all 103 tracked Maestro/Otto schemas. It replaces the invalid earlier `00c182f` reference.

## Compatibility Results

| Check | Result |
| --- | --- |
| Maestro parity against Otto command-service baseline | PASS |
| GUI action count | 54 |
| Raw GUI/CLI parity | 100% |
| Effective GUI/CLI parity | 100% |
| Otto command schemas | 103 |
| Otto command manifest entries | 40 |
| Generated CLI surface mentions | current |
| Generated API surface | current |

## Rejected State

The following state is not a compatible validation baseline:

- Maestro synchronized to `main` while Otto sibling repositories remain on older upstream `main`;
- a checkout containing fewer than the baseline Otto schema inventory;
- ungenerated or stale generated CLI/API surfaces;
- dirty sibling repositories without reconciling intended changes.

In a reproduced 11-schema state, the parity validator can only back 11 of the available GUI dependencies and parity falls to 0% on its effective command inventory. This is a repository mismatch, not a platform-independent parity algorithm defect.
