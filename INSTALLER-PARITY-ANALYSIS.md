# Installer Parity Analysis

Date: 2026-12-06

## Objective

Determine what is required for macOS and Linux to reach Windows Installer V1 functional parity.

## Parity Baseline

Windows reference now demonstrates:

- Otto-driven preflight
- Otto-driven trust checks
- Otto-driven transaction begin/commit/abort
- Otto-driven recovery + orchestration checks
- diagnostics report output

## macOS Parity Requirements

1. Provide installer bootstrap equivalent to Windows reference orchestration flow.
2. Package Otto runtime/command handlers in a signed/notarized `.pkg` path.
3. Enforce notarization trust checks as mandatory release/distribution gates.
4. Align launchd lifecycle assumptions with Otto service parity commands.
5. Emit macOS install report with equivalent schema/fields as Windows report.

## Linux Parity Requirements

1. Provide installer bootstrap equivalent to Windows reference orchestration flow.
2. Package Otto runtime/command handlers in signed `.deb/.rpm` and portable shell path.
3. Enforce repository metadata/package signature gates in install/update channels.
4. Align systemd lifecycle assumptions with Otto service parity commands.
5. Emit Linux install report with equivalent schema/fields as Windows report.

## Shared Parity Dependencies

1. Distribution trust gate hardening (mandatory enforcement)
2. Artifact signing and attestation automation in release pipeline
3. Consistent command-service packaging strategy for installer runtimes
4. Offline signed bundle model for disconnected hosts

## Parity Risk Assessment

- **Highest risk:** trust/distribution enforcement inconsistency across OS package ecosystems
- **Second risk:** runtime packaging differences causing drift in installer behavior
- **Mitigation:** keep one Otto command orchestration contract path and adapt only thin platform wrappers
