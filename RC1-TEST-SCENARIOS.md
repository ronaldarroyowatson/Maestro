# RC1 Test Scenarios

Date: 2026-12-06

## 1) Clean Install

- **Preconditions:** no existing Maestro desktop install.
- **Steps:**
  1. Run installer package.
  2. Launch desktop app.
  3. Verify Runtime Status shows runtime/platform metadata.
- **Expected result:** install succeeds, app launches, runtime initializes, Otto connectivity check passes.
- **Evidence:** screenshots + startup logs + installer output.

## 2) Upgrade

- **Preconditions:** previous RC build installed.
- **Steps:**
  1. Apply RC1 upgrade package.
  2. Launch app and verify user state/workflow records remain available.
  3. Trigger updater check and review trust-gate response.
- **Expected result:** upgrade completes without corruption; updater/trust checks run; no unexpected data loss.
- **Evidence:** version screen, logs, updated package record.

## 3) Repair

- **Preconditions:** induce a recoverable runtime issue (for example broken runtime file path).
- **Steps:**
  1. Open Diagnostics.
  2. Run diagnostic packages.
  3. Execute repair action.
- **Expected result:** issue is detected; repair attempt recorded; status returns to healthy or actionable failure state.
- **Evidence:** diagnostics output + repair history records.

## 4) Rollback

- **Preconditions:** update path available or simulated update failure condition.
- **Steps:**
  1. Trigger update apply.
  2. Induce apply failure condition.
  3. Verify abort + rollback path.
- **Expected result:** transactional failure aborts update and requests rollback; app remains launchable.
- **Evidence:** transaction logs, rollback command results.

## 5) Prompt Workflow

- **Steps:**
  1. Create prompt.
  2. Preview render.
  3. Save/update/archive lifecycle action.
- **Expected result:** all actions execute via Otto command-service and render expected lifecycle state.
- **Evidence:** prompt records + command responses.

## 6) Context Workflow

- **Steps:**
  1. Create context with document payload.
  2. Preview with selected prompt.
  3. Save/update/archive lifecycle action.
- **Expected result:** context composition and preview succeed; state transitions remain valid.
- **Evidence:** context records + preview output.

## 7) Workbench Workflow

- **Steps:**
  1. Create workbench session.
  2. Compose prompt/context references.
  3. Preview and save.
- **Expected result:** session persists, preview executes, metadata remains consistent.
- **Evidence:** workbench session record + preview result.

## 8) Agent Profile Workflow

- **Steps:**
  1. Create profile draft.
  2. Run sandbox operation.
  3. Validate trust/readiness metadata projection.
- **Expected result:** profile workflow executes with expected lifecycle and readiness signals.
- **Evidence:** profile record, sandbox output, readiness state.

## 9) Desktop Runtime Workflow

- **Steps:**
  1. Launch packaged desktop app.
  2. Execute runtime notification/export operation.
  3. Execute Otto-backed workflow action (for example layout/diagnostic command path).
- **Expected result:** Runtime Layer bridge operations succeed; Otto command workflow reachable; failures are policy-safe and actionable.
- **Evidence:** runtime bridge logs + command responses + exported runtime artifact.

