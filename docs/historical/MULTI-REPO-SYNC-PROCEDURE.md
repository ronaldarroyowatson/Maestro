<!-- markdownlint-disable MD013 -->

# Multi-Repository Sync Procedure

Date: 2026-12-06

## Required Repositories

All repositories must be siblings of a common parent directory:

```text
<workspace>/
├── Maestro/
├── otto-command-service/
└── otto-update/
```

Optional/required for CI parity:

- `otto-protocol/`

## Required Checkout State

Use the compatibility refs in [WORKSPACE-COMPATIBILITY-MATRIX.md](../audits/WORKSPACE-COMPATIBILITY-MATRIX.md).

### Maestro

```powershell
cd <workspace>\Maestro
git fetch origin
git switch main
git merge --ff-only 7776b00421efbf901a3188a11f76d9b97713ea54
git status
```

### Command-service outputs

```powershell
cd <workspace>\otto-command-service
git fetch origin
git switch --detach 631e1045197a71115cd8d4b6f71c4258ddf4237f
git status
```

### Update outputs

```powershell
cd <workspace>\otto-update
git fetch origin
git switch --detach 1fbe46b477b51c8f1b2ccfcd8023c1d472aff4a8
git status
```

Before checkout, preserve or reconcile any existing local work. Platform users should use stash or a dedicated integration branch rather than discarding unrelated changes.

## Installation and Generation

Run in the Otto command-service:

```bash
npm ci
npm run generate:surfaces
npm run typecheck
npm test
```

Run in Otto update:

```bash
npm ci
git diff --exit-code -- src/generated_api/index.ts src/generated_cli/index.ts
npm run typecheck
npm test
```

Run in Maestro:

```bash
npm ci
npm run generate:parity
npm run validate:architecture
npm run validate:governance
npm run typecheck
```

## Expected Outputs

### Otto command-service

- schema files: 103
- tests: pass
- no missing handler export failures

### Otto update

- generated CLI/API surfaces present
- no uncommitted generated-surface drift
- tests: pass

### Maestro outputs

- `GUI-CLI-PARITY.json` reports:
  - 54 GUI actions
  - 54 command-backed GUI actions
  - 100% raw parity
  - 100% effective parity
  - zero failures

## Preflight Assertions

Before validation, assert:

1. `../otto-command-service/src/schemas` exists and contains 103 JSON files.
2. `../otto-update/src/generated_cli/index.ts` exists.
3. `../otto-update/src/generated_api/index.ts` exists.
4. sibling checkout commits match the compatibility matrix.
5. no generated surface differs from the Otto command-service schemas.
