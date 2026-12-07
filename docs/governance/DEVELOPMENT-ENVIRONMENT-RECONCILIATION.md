# Development Environment Reconciliation

Date: 2026-12-06

## Purpose

Provide authoritative, cross-platform guidance for setting up Maestro development so architecture/governance validation is reproducible on Windows, macOS, and Linux.

## Source of Truth

This guidance aligns with:

- [AI_AGENT.md](./AI_AGENT.md)
- [ARCHITECTURE-LAWS.md](../architecture/ARCHITECTURE-LAWS.md)
- [MULTI-PLATFORM-DEVELOPMENT-POLICY.md](MULTI-PLATFORM-DEVELOPMENT-POLICY.md)
- [MULTI-MACHINE-VALIDATION.md](../audits/MULTI-MACHINE-VALIDATION.md)
- [PARITY-BASELINE-INVESTIGATION.md](../runtime/PARITY-BASELINE-INVESTIGATION.md)

## Required Repositories

Maestro validation depends on sibling repositories. Clone all required repositories under a common parent folder:

- `Maestro`
- `otto-command-service`
- `otto-update`
- `otto-protocol`

## Post-Clone Command Sequence (All Platforms)

Run in this order:

1. Install dependencies:
   - `otto-command-service`: `npm ci`
   - `otto-update`: `npm ci`
   - `Maestro`: `npm ci` (or `npm install`)
2. Regenerate Otto command surfaces:
   - `otto-command-service`: `npm run generate:surfaces`
3. Validate generated Otto update surfaces are current:
   - `otto-update`: `git diff --exit-code -- src/generated_api/index.ts src/generated_cli/index.ts`
4. Generate Maestro parity baseline:
   - `Maestro`: `npm run generate:parity`
5. Validate Maestro architecture:
   - `Maestro`: `npm run validate:architecture`
6. Validate Maestro governance:
   - `Maestro`: `npm run validate:governance`

## Platform Guidance

### Windows Stream

- Use PowerShell 5.1+ or PowerShell 7.
- Keep repositories as direct siblings to preserve `file:../...` dependency resolution.
- If line ending settings differ, regenerate parity in local workspace before validation.

### macOS Stream

- Use standard shell (`zsh`/`bash`) and Node version matching CI (Node 22).
- Ensure sibling repository layout is preserved exactly.
- Run `npm run generate:parity` after any GUI/command-surface-affecting change before pushing.

### Linux Stream

- Use Node 22 to match CI behavior.
- Preserve sibling layout and run the same generation/validation sequence.
- Use CI-equivalent commands for release gate parity checks.

## Required Regeneration Rule

Regenerate [GUI-CLI-PARITY.json](./GUI-CLI-PARITY.json) whenever parity inputs change (GUI capability mappings, command schemas, command routing, or command surfaces). Stale parity is a merge blocker by design.

## Reconciliation Rule for Stream Differences

If one platform stream passes and another fails:

1. Compare generated parity artifact and validation output.
2. Confirm all required sibling repositories and generated surfaces are present.
3. Re-run generation sequence in the documented order.
4. Record divergence and resolution in [RECONCILIATION-REPORT.md](../audits/RECONCILIATION-REPORT.md).

## Recommended Automation Improvements

1. Add `npm run preflight:workspace` to verify sibling repos and required files exist.
2. Add `npm run bootstrap:workspace` to run installs and generation across repositories in required order.
3. Add a pre-commit or pre-push check that runs:
   - `npm run generate:parity`
   - `npm run validate:architecture`
