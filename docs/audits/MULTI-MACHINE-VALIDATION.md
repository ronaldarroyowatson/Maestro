# Multi-Machine Validation

Date: 2026-12-06

## Objective

Verify whether a freshly cloned environment can execute:

1. `npm install`
2. `npm run generate:parity`
3. `npm run validate:architecture`
4. `npm run validate:governance`

without hidden local dependencies.

## Executed Commands and Results

Environment: repository working copy with adjacent Otto repositories available.

| Command | Result | Notes |
| --- | --- | --- |
| `npm install` | PASS | Dependencies installed; no missing package errors. |
| `npm run generate:parity` | PASS | `Architecture governance PASS: 100% raw parity, 100% effective parity.` |
| `npm run validate:architecture` | PASS | parity check + `tests/command-architecture-parity.test.ts` passed. |
| `npm run validate:governance` | PASS | architecture check + command-service contract validation passed. |

## Hidden Dependency Findings

The workflow is not fully standalone for a Maestro-only clone.

Evidence:

1. [package.json](./package.json) uses local file dependencies:
   - `@otto/command-service`: `file:../otto-command-service`
2. [scripts/validate-architecture-governance.ts](./scripts/validate-architecture-governance.ts) reads from:
   - `../otto-command-service/src/schemas`
   - `../otto-update/src/generated_cli/index.ts`
   - `../otto-update/src/generated_api/index.ts`
3. CI explicitly checks out sibling repositories before validation:
   - [.github/workflows/architecture-governance.yml](./.github/workflows/architecture-governance.yml)

Conclusion: commands pass on machines with the expected multi-repo workspace layout. They are not guaranteed to pass on an isolated Maestro clone.

## Current Fresh-Clone Readiness Assessment

- **Maestro-only clone:** Not sufficient for full parity/governance validation.
- **Multi-repo clone (Maestro + Otto siblings):** Sufficient and validated.

## Required Workspace Topology

Expected sibling layout under one parent directory:

- `Maestro/`
- `otto-command-service/`
- `otto-update/`
- `otto-protocol/` (required by CI program even if not directly read by parity generator)

## Recommendations

1. Document required sibling repositories in onboarding docs.
2. Add a preflight script to assert workspace topology before validation.
3. Optionally add a bootstrap script that clones required siblings and runs install/generation in order.
