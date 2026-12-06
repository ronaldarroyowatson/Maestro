# Otto Transactional Safety Design

Date: 2026-12-06

## Objective

Define Otto-owned transactional enforcement for install/update/rollback/recovery/package-acquisition flows with all-or-nothing, recoverable, auditable behavior.

## Transactional Commands

- `otto.install.transaction.begin`
- `otto.install.transaction.commit`
- `otto.install.transaction.abort`
- `otto.update.transaction.apply`
- `otto.compat.validate.handshake`
- `otto.channel.policy.evaluate`

## Transaction Lifecycle

1. **Begin**
   - create transaction ID
   - capture pre-operation backup snapshot
   - persist transaction state
2. **Validate**
   - compatibility handshake
   - channel policy evaluation
3. **Apply**
   - perform package acquisition steps
   - track per-step outcome
4. **Commit**
   - finalize transaction state and summary
5. **Abort**
   - mark aborted with reason
   - execute rollback from transaction snapshot when configured

## All-or-Nothing Enforcement

- Update/install workflows run under explicit transaction state.
- Any validation or acquisition failure aborts transaction and triggers rollback path.
- Successful flow requires explicit commit.

## Recoverability

- Transaction begin captures backup snapshot.
- Abort path invokes rollback command family (`otto.rollback.execute.state`).
- Recovery outputs are machine-readable for replay and diagnostics.

## Auditability

- Transaction records are persisted in Otto runtime state.
- Commit/abort statuses are explicit and queryable.
- Failure reasons and stage identifiers are emitted in command outputs.

## Package Acquisition Safety

`otto.update.transaction.apply` treats package acquisition as a transactional stage:

- acquisition failure causes abort,
- abort can trigger rollback,
- operation reports failing repository/stage for deterministic remediation.

## Current Limits and Follow-up

- Baseline transaction orchestration is implemented.
- Next depth should include:
  - multi-transaction concurrency guardrails,
  - stronger persistence durability guarantees,
  - signed transaction evidence bundles for compliance workflows.
