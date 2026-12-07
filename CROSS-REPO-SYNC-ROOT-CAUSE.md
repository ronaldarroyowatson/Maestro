# Cross-Repository Sync Root Cause

Date: 2026-12-06

## Reported Symptoms

- Windows validates successfully.
- macOS reports only 11 Otto schemas.
- GUI/CLI parity is reported as 0%.
- macOS is synchronized to Maestro `main` but validation remains blocked.

## Root Cause

The root cause is cross-repository divergence, not macOS runtime behavior.

Maestro validation reads sibling Otto repositories through relative paths:

- `../otto-command-service`
- `../otto-update`

If the macOS workspace contains an older Otto command-service checkout, its schema inventory is incomplete even while Maestro `main` is current. With only 11 schemas available, `GUI-CLI-PARITY.json` generation cannot resolve the complete GUI/command inventory and reports parity collapse.

## Why Windows Succeeded

The Windows authority stream used a complete Otto integration baseline:

| Repository | Commit |
| --- | --- |
| Maestro | `7776b00` |
| otto-command-service | `631e104` |
| otto-update | `1fbe46b` |

This baseline currently contains 103 Otto command-service schema files and regenerated CLI/API surfaces.

## Why macOS Failed

The macOS stream synchronized Maestro but did not synchronize sibling Otto repositories to the matching Otto Deployment Core V1 refs. A `main` checkout alone is insufficient because the integration branch is named `otto-deployment-core-v1`.

The relevant local evidence in the Windows authority audit:

- `otto-command-service/main` reported `ahead 7, behind 25`, with local integration work and dirty/uncommitted files.
- `otto-update/main` reported `ahead 7, behind 6`, with local integration work and dirty/uncommitted files.
- both sibling repositories expose `origin/otto-deployment-core-v1`.
- the corrected integration baseline is `631e104` for Otto command-service and `1fbe46b` for Otto Update.

## Exact Mismatch

The mismatch is:

```text
Maestro main synchronized
+ Otto sibling repos missing otto-deployment-core-v1 integration commits
+ generated OttoUpdate surfaces missing or stale
= 11-schema macOS inventory
= parity collapse to 0%
```

This is not an architecture disagreement or Tauri/runtime issue. The validator is correctly observing an incomplete command contract workspace.

## Remediation

1. Synchronize all three repositories to the compatibility matrix.
2. Checkout/fetch `origin/otto-deployment-core-v1` in both Otto repositories.
3. Pin or document the exact sibling commit for validation.
4. Regenerate Otto command surfaces.
5. Run Maestro parity/governance commands.
6. Commit/sync only reconciled baseline changes.

## Deterministic Result

The expected post-reconciliation state is:

- 103 Otto schemas;
- 54 GUI actions;
- 54 command-backed GUI actions;
- 100% raw parity;
- 100% effective parity;
- zero governance failures.
