# Zero-Touch Installation Specification

Date: 2026-12-06

## Goal

A user, power user, or AI agent installs Maestro with one artifact or one command while Otto performs full lifecycle orchestration.

## Supported Entry Modes

1. **Normal user mode (single artifact):**
   - Windows: installer `.exe`
   - macOS: installer `.pkg`
   - Linux: installer `.deb` / `.rpm` / `.sh`
2. **Power-user mode (single command):**
   - `otto maestro install --payload <channel-manifest>`
3. **AI-assisted mode:**
   - command-service invocation of Otto install orchestration contracts

## Zero-Touch Requirements

- Install Otto runtime dependencies.
- Install Maestro payload dependencies.
- Validate environment compatibility before mutation.
- Validate artifact trust before install.
- Initialize required config defaults.
- Run startup and command-service health checks.
- Emit structured install report and diagnostics bundle.

## Target Install Workflow

1. **Preflight validation**
   - OS compatibility
   - architecture compatibility
   - disk space and writable paths
   - runtime dependencies (Node, Python, package tools as required)
2. **Trust verification**
   - manifest signature/checksum verification
   - installer/package authenticity checks
3. **Acquire + stage**
   - acquire Otto + Maestro artifacts
   - stage in temporary transaction workspace
4. **Install**
   - install Otto core/services
   - install Maestro payload and dependencies
5. **Initialize**
   - apply default config and contract files
   - initialize logs/telemetry/diagnostics directories
6. **Validate**
   - run command-service health checks
   - run Maestro install-status diagnostics
   - verify UI contract and module registration assets
7. **Finalize**
   - commit install transaction
   - persist install report and baseline telemetry snapshot

## Failure Handling (Zero-Touch)

- Failures before commit trigger cleanup + rollback of staged artifacts.
- Failures after commit trigger automated repair workflow.
- Unrecoverable failures produce:
  - failure classification,
  - diagnostics bundle path,
  - recommended operator action.

## Output Contract (Required)

Each install run should return:

- install id
- platform and architecture
- resolved versions (Otto, Maestro, payloads)
- checks performed and outcomes
- remediation attempts
- final status (`success`, `repaired`, `failed`)
- diagnostics bundle reference

## Non-Goals

- Defining UI-level wizard behavior.
- Implementing platform business logic in Maestro.
- Bypassing Otto command-service contracts.
