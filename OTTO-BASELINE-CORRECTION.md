# Otto Baseline Correction

Date: 2026-12-06

## Finding

The previously published compatibility reference for `otto-command-service` (`00c182f`) is not reproducible as a 103-schema baseline.

Direct Git verification showed:

- `00c182f` tracks 44 JSON files in `src/schemas`;
- `00c182f` tracks 19 handler JS/MJS files;
- `origin/main` at `737dd578591af7926856d8474522ffc25ae531f6` tracks 92 JSON schema files;
- no earlier public commit in the inspected history tracks 103 schema files.

The 103 count observed during Windows validation came from local untracked schema/handler files that were never committed. It was therefore not reproducible from Git clone state.

## Corrected Baseline

The verified and published baseline is:

| Repository | Commit |
| --- | --- |
| `otto-command-service` | `631e1045197a71115cd8d4b6f71c4258ddf4237f` |
| `otto-update` | `1fbe46b477b51c8f1b2ccfcd8023c1d472aff4a8` |

`631e104` was created to publish the previously untracked Maestro/Otto schemas and handlers. Its tracked baseline contains:

- 103 JSON schema files;
- complete `maestro.*` command schemas;
- complete observability/layout/log/telemetry schemas;
- AI discovery, data, standards, and autonomous remediation schemas;
- matching handler implementations and tests.

## Generated Surface Commit

The authoritative generated CLI/API surfaces remain at Otto Update commit `1fbe46b`.

Verification:

1. generated surfaces were regenerated from `631e104`;
2. regeneration produced no generated CLI/API diff against `1fbe46b`;
3. this confirms `1fbe46b` already contains the generated surfaces matching the corrected baseline.

## Historical Commit Replacements

| Invalid reference | Verified finding | Correct reference |
| --- | --- | --- |
| `00c182f` | 44 tracked schemas | `631e104` |
| `737dd57` | 92 tracked schemas, not enough for current Maestro parity | `631e104` |
| `1fbe46b` Otto Update | generated CLI/API present and regeneration is stable | retain |
