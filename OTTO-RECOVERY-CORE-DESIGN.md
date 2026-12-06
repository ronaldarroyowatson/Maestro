# Otto Recovery Core V1 Design

Date: 2026-12-06

## Scope

Otto Recovery Core V1 introduces command-service-first recovery primitives:

- `otto.backup.create.snapshot`
- `otto.backup.list.snapshots`
- `otto.restore.execute.snapshot`
- `otto.rollback.validate.state`
- `otto.rollback.execute.state`

## Command Contracts

## 1) `otto.backup.create.snapshot`

Purpose: create a recovery snapshot for deployment lifecycle rollback.

Inputs:

- `category?: string`
- `reason?: string`
- `includePaths?: string[]`
- `dryRun?: boolean`

Outputs:

- `ok`
- `snapshotId`
- `category`
- `reason`
- `createdAt`
- `dryRun`
- `summary` (`pathCount`, `capturedPathCount`, `missingPathCount`)
- `state` (`preview` or `ready`)

Failure modes:

- malformed path inputs
- storage write failure
- read errors other than missing-file capture

Recovery behavior:

- fail closed with explicit error
- dry-run supports preview with no persistence

## 2) `otto.backup.list.snapshots`

Purpose: list available snapshots for restore/rollback.

Inputs:

- `limit?: integer`
- `includePreview?: boolean`

Outputs:

- `ok`
- `count`
- `snapshots[]`

Failure modes:

- malformed snapshot index state

Recovery behavior:

- fail with explicit state-malformed error; operator should repair index

## 3) `otto.restore.execute.snapshot`

Purpose: restore files from a specific snapshot.

Inputs:

- `snapshotId: string`
- `dryRun?: boolean`

Outputs:

- `ok`
- `snapshotId`
- `snapshotPath`
- `dryRun`
- `restoredAt`
- `restoredPathCount`
- `removedPathCount`
- `restoredPaths[]`
- `removedPaths[]`

Failure modes:

- snapshot not found
- unreadable snapshot file
- file-system write/remove failure

Recovery behavior:

- fail with explicit snapshot/path details
- dry-run supports restore preview without mutation

## 4) `otto.rollback.validate.state`

Purpose: validate rollback readiness before execution.

Inputs:

- `snapshotId?: string`

Outputs:

- `ok`
- `snapshotId`
- `checks[]`
- `failures[]`
- `recovery[]`

Failure modes:

- no snapshot available
- snapshot metadata exists but snapshot file missing

Recovery behavior:

- actionable `recovery[]` guidance for snapshot recreation

## 5) `otto.rollback.execute.state`

Purpose: execute rollback by restoring a snapshot.

Inputs:

- `snapshotId?: string`
- `trigger?: string`
- `reason?: string`
- `dryRun?: boolean`

Outputs:

- `ok`
- `rollbackId`
- `snapshotId`
- `trigger`
- `reason`
- `dryRun`
- `validation`
- `restore`

Failure modes:

- rollback validation failure
- restore execution failure

Recovery behavior:

- fail closed
- preserve validation diagnostics
- persist rollback history when not dry-run

## Lifecycle States

Snapshot lifecycle:

1. `preview` (dry-run only)
2. `ready` (persisted and eligible for restore/rollback)

Rollback lifecycle:

1. `requested`
2. `validated`
3. `completed` or `failed`

## Rollback Triggers

- install orchestration validation failure
- diagnostics repair validation failure
- explicit operator rollback request

## Recovery Triggers

- detected deployment integrity failure
- failed repair validation
- failed update or interrupted deployment flow

## Self-Healing Integration Design

Recovery Core integrates with:

- install orchestration (`otto.install.orchestrate`) for automatic preflight backup + rollback on failure,
- diagnostics repair (`otto.diagnostics.repair`) for detect -> backup -> repair -> validate -> rollback flow.

## Ownership

All commands and state handling belong to Otto command-service and remain platform-level capabilities, with no Maestro-specific recovery logic added.
