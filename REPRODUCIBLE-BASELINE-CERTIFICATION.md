# Reproducible Baseline Certification

Date: 2026-12-06

## Certified Repository Commits

| Repository | Commit | Ref |
| --- | --- | --- |
| Maestro | `7776b007a4e5c6ae7c7e0505f6ce3ccfd0d0dc9f` | `main` |
| otto-command-service | `631e1045197a71115cd8d4b6f71c4258ddf4237f` | `otto-deployment-core-v1` |
| otto-update | `1fbe46b477b51c8f1b2ccfcd8023c1d472aff4a8` | `otto-deployment-core-v1` |

## Clean Worktree Validation

Validation was performed in detached clean worktrees for all three repositories.

| Measure | Certified result |
| --- | --- |
| Otto command-service schemas | 103 |
| Maestro manifest command count | 40 |
| GUI action count | 54 |
| Command-backed GUI actions | 54 |
| Raw GUI/CLI parity | 100% |
| Effective GUI/CLI parity | 100% |
| Governance status | PASS |
| Architecture status | PASS |

## Commands Executed

In Otto command-service:

```bash
npm ci
npm run generate:surfaces
npm run typecheck
```

In Otto Update:

```bash
npm ci
npm run typecheck
git diff --exit-code -- src/generated_api/index.ts src/generated_cli/index.ts
```

In Maestro:

```bash
npm ci
npm run generate:parity
npm run validate:architecture
npm run validate:governance
npm run typecheck
```

## Certification Result

**PASS**

The corrected baseline reproduces:

- 103 tracked Otto command schemas;
- 54 GUI actions backed by Otto command contracts;
- 100% parity;
- passing Maestro architecture and governance validation.

The previous `00c182f` compatibility reference is deprecated. It did not contain the published 103-schema inventory and must not be used for clean-clone validation.
