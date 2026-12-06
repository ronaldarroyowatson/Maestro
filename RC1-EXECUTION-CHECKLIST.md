# RC1 Execution Checklist

Date: 2026-12-06

Use this checklist for manual RC1 execution and signoff.

## Metadata

- Tester:
- Persona:
- Platform:
- Build ID / Version:
- Date:

## Install / Launch

- [ ] Installer executes without blocking error.
- [ ] Application launches successfully.
- [ ] Runtime status loads and displays platform/runtime metadata.
- [ ] Otto command-service connectivity validated.

## Update / Rollback / Recovery

- [ ] Updater check executes and reports policy/trust result.
- [ ] Transactional update path executes as expected (success or policy-safe denial).
- [ ] Failed update path triggers abort/rollback workflow.
- [ ] Diagnostics and repair commands execute successfully.
- [ ] Application remains launchable after recovery path.

## Core Workflow Validation

- [ ] Registry workflow passes.
- [ ] Prompt Library workflow passes.
- [ ] Context Library workflow passes.
- [ ] Workbench workflow passes.
- [ ] Agent Profile workflow passes.
- [ ] Desktop runtime workflow (notify/export/bridge action) passes.

## Security / Policy Validation

- [ ] Release/distribution trust gate responses are visible and actionable.
- [ ] Shell policy restrictions behave as expected (least privilege).
- [ ] Runtime error messages are explicit (no silent failures).
- [ ] No direct runtime-vendor coupling regressions observed.

## Signoff

- Overall result: ☐ PASS ☐ PASS WITH NOTES ☐ FAIL
- Severity summary:
  - Sev-1:
  - Sev-2:
  - Sev-3:
- Recommended disposition: ☐ Proceed ☐ Block RC1 ☐ Re-test Required
- Tester signoff:
- Reviewer signoff:

