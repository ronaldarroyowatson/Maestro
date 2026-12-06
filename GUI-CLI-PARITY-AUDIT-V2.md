<!-- markdownlint-disable MD013 MD024 -->

# Maestro GUI/CLI Parity Audit V2

**Status:** Remediation verification

**Previous audit:** [GUI-CLI-PARITY-AUDIT.md](GUI-CLI-PARITY-AUDIT.md)

## Executive Summary

The Maestro domain path is now:

`GUI -> Otto Command Service -> Maestro Domain Service -> Repository`

The UI-local `/v1/commands/*` switch and direct domain store ownership were
removed.

## Score Comparison

| Measure | V1 | V2 |
| --- | ---: | ---: |
| True GUI/CLI parity for audited business actions | 34% | 100% |
| Named domain contract coverage | 98% | 100% |
| Manifest-to-UI coverage | 80% | 83% |
| Domain commands registered in Otto command service | 0/31 | 31/31 |

### True GUI/CLI Parity: 100%

Verification:

- 48 GUI business or consequential user actions were re-audited;
- all 48 route through an Otto command;
- log CSV and JSONL export are executed through `otto.logs.export`;
- `48 / 48 = 100%`.

## Architecture Remediation Completed

1. All 31 Maestro domain commands now have Otto command-service schemas.
2. All 31 schemas route to real handler exports.
3. Generated CLI and API command surfaces include all 31 domain commands.
4. The GUI domain helpers use `OTTO_COMMAND_BASE`.
5. `ui/maestro-shell/server.mjs` no longer imports domain services or stores.
6. `ui/maestro-shell/server.mjs` no longer exposes a `/v1/commands/*` switch.
7. Prompt Library preview now uses `maestro.prompt.render`.
8. Context composition belongs to `ContextLibraryService.previewWithPrompt`.
9. Model registrations are checked by
   `CanonicalRegistryService.register`.
10. Lifecycle action availability is returned by services and consumed by UI.
11. Workbench compose uses exact Prompt/Context versions and a registered
    command.

## Domain Command Coverage

### Registry

- register
- discover
- list
- get
- health
- activate
- deprecate
- retire

### Prompt

- create
- update
- list
- get
- render
- share
- deprecate
- archive

### Context

- create
- update
- list
- get
- serialize
- preview-with-prompt
- share
- deprecate
- archive

### Workbench

- create
- update
- list
- get
- compose
- archive

All 31 have:

- Otto schema;
- Otto HTTP route;
- Otto CLI exposure;
- handler export;
- Maestro domain service path;
- parameter contract;
- permission metadata.

## GUI-to-Command Trace

### Registry

GUI -> `OTTO_COMMAND_BASE/maestro.registry.*` -> `maestroDomains.mjs` ->
`CanonicalRegistryService` -> `CanonicalRegistryStore`.

### Prompt

GUI -> `OTTO_COMMAND_BASE/maestro.prompt.*` -> `maestroDomains.mjs` ->
`PromptLibraryService` -> `PromptLibraryStore`.

Prompt-only preview now follows the same route through
`maestro.prompt.render`.

### Context

GUI -> `OTTO_COMMAND_BASE/maestro.context.*` -> `maestroDomains.mjs` ->
`ContextLibraryService` -> `ContextLibraryStore`.

Prompt + Context preview is owned by the domain service and invokes the
Prompt Library service through an explicit renderer interface.

### Workbench

GUI -> `OTTO_COMMAND_BASE/maestro.workbench.*` -> `maestroDomains.mjs` ->
`WorkbenchService` -> `WorkbenchPreviewService` -> Prompt/Context stores ->
`WorkbenchStore`.

## Governance Tests Added

Tests now verify:

- every domain command in the Maestro manifest has an Otto schema;
- every Otto schema resolves a handler export;
- every command is exposed as CLI and API;
- all 31 commands execute through `executeCommand`;
- GUI helpers use `OTTO_COMMAND_BASE`;
- UI server has no `/v1/commands/*` switch;
- UI server has no Registry, Prompt, Context, or Workbench service imports;
- Prompt preview does not use browser rendering replacement;
- generated CLI/API surfaces include all domain command names.

## Remaining Violations

### Low severity

1. Client-side log filtering and sorting remain presentation logic.
2. Browser form parsing remains an input adaptation layer.
3. Generic upstream command families remain CLI-only unless intentionally
   exposed in GUI.

### Deferred

1. Manifest-to-UI coverage remains 80% because lifecycle and install
   commands, registry discover/get, and some upstream platform commands are
   not intended for every current GUI surface.
2. `registry.get` and `registry.discover` remain valid commands without a
   dedicated UI route.
3. The generated surfaces live in `otto-update`; release coordination is
   required across Maestro, command-service, and update repositories.

## Remaining Missing UI

- `maestro.registry.discover`
- `maestro.registry.get`
- lifecycle-only `maestro.install`
- lifecycle-only `maestro.update`
- lifecycle-only `maestro.uninstall`
- operator-only `maestro.repair`
- platform configuration, data, service, and standards command families.

These are command availability gaps by product policy, not command-infrastructure
violations.

## Validation Evidence

### Otto Command Service

- Typecheck: PASS
- Tests: 26 PASS
- 31/31 Maestro domain commands executed through command-service test.

### Generated CLI/API

- CLI/API generation: PASS
- Otto Update typecheck: PASS
- Otto Update tests: 11 PASS

### Maestro

- Typecheck: PASS
- Tests: 98 files / 372 tests PASS after remediation
- Command architecture parity tests: PASS
- UI server no longer owns domain command routing.

## Final Verdict

The command-service-first target is achieved for the active Maestro domain
capabilities.

True GUI/CLI parity is:

### Score: 100%

The registered `otto.logs.export` command closes the final parity gap. The
browser only downloads the command-produced artifact.

No private domain command gateway or duplicate GUI execution path remains for
Registry, Prompt, Context, or Workbench.
