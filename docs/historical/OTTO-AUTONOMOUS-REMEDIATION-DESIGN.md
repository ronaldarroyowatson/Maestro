# Otto Autonomous Remediation V1 Design

Date: 2026-12-06

## Command Families

## `otto.recovery.repair.*`

### `otto.recovery.repair.execute`

- Purpose: execute self-healing repair flow for install manifests.
- Inputs: `manifestPath`, `installRoot?`, `mode?`, `dryRun?`, `maxAttempts?`, `autoRollback?`
- Outputs: verification result, acquisition attempts, contract validation result, rollback result, policy decision.
- Behavior:
  - verify manifest structure,
  - acquire/update repositories,
  - validate contracts,
  - rollback when configured and required,
  - emit policy decision.

## `otto.install.verify.*`

### `otto.install.verify.manifest`

- Purpose: verify install manifest structural integrity.
- Inputs: `manifestPath`
- Outputs: checks/failures/recovery guidance.
- Behavior: validates schemaVersion/repositories/contracts and required repo fields.

## `otto.package.acquire.*`

### `otto.package.acquire.repository`

- Purpose: clone/update repositories as reusable acquisition primitive.
- Inputs: `repository`, `installRoot`, `dryRun?`
- Outputs: acquisition action and outcome.
- Behavior: clone or fetch/checkout/reset, then required-file verification.

## `otto.contract.validate.*`

### `otto.contract.validate.manifest`

- Purpose: validate contract file presence for all manifest contract records.
- Inputs: `manifestPath`, `installRoot`
- Outputs: checks/failures/recovery guidance.

## `otto.recovery.policy.*`

### `otto.recovery.policy.evaluate`

- Purpose: decide retry/rollback/escalate action.
- Inputs: `attemptCount?`, `maxAttempts?`, `rollbackAvailable?`, `severity?`, `failureClass?`
- Outputs: `action`, `delaySeconds`, `escalate`, rationale.

## Retry Strategy

- Retry allowed while `attemptCount < maxAttempts` for non-security acquisition/operational failures.
- Delay grows linearly per attempt.
- Retry blocked for security/signature/provenance-class failures.

## Escalation Strategy

- Escalate immediately for security-sensitive failures.
- Escalate when retries are exhausted and rollback is unavailable.
- Escalate with policy rationale for operator action.

## Self-Healing Behavior

Autonomous repair flow:

1. Verify
2. Acquire/refresh packages
3. Validate contracts
4. Evaluate policy
5. Rollback if configured and required
6. Return deterministic policy/action result

## Rollback Triggers

- contract validation failure with `autoRollback=true`
- policy output of rollback action when rollback is available
- explicit operator-driven rollback request through Recovery Core commands
