# Maestro Observability UI Validation

## Feature

Diagnostics, Telemetry, and Logs now expose executable end-user workflows through Maestro UI and Otto command-service contracts.

- Diagnostics lists seven installed Otto packages, including **Install Status**, executes selected packages or the full suite, supports install/update/remove operations, and records install scan and repair attempts in the same Diagnostics window.
- Telemetry displays live network, CPU, memory, storage, GPU, and runtime values with five-second refresh.
- Logs provides severity, source, and text filtering; CSV and JSONL download; and persisted retention, rotation, and compression settings.
- Maestro UI and Otto server detect an occupied preferred port, reuse a healthy matching service, or select and register the next available port.

## Tests Executed

- `npm run typecheck` in Maestro
- `npm test` in Maestro
- `npm run typecheck`, `npm run build`, and `npm test` in `otto-command-service`
- `npm run typecheck` and `npm test` in `otto-server`
- Live Otto command requests for diagnostic inventory and execution
- Two sequential live telemetry snapshots
- Log settings save and reload
- Duplicate Maestro and Otto startup attempts against occupied ports
- `npm run capture:observability-evidence`

Automated evidence is stored in `validation-evidence/observability/validation.json`.

## Results

PASS

- Seven diagnostic packages were visible and all seven executed with `passed` status.
- Telemetry rendered six metric groups from live host values.
- Successive snapshots reported different collection timestamps and live network, CPU, memory, storage, GPU, and runtime values.
- Logs displayed filters, search, export, download, and five persisted policy controls.
- Both services exited successfully when their preferred port was already occupied by a matching healthy service.
- Browser capture completed with no page exceptions, panel horizontal overflow, or diagnostic card overflow.

Visual evidence:

- [Diagnostics screenshot](validation-evidence/observability/diagnostics.png)
- [Telemetry screenshot](validation-evidence/observability/telemetry.png)
- [Logs screenshot](validation-evidence/observability/logs.png)

## Failure Modes Tested

- Missing diagnostic package state
- Malformed diagnostic package state
- Duplicate package installation
- Unknown package installation
- Invalid log retention and rotation values
- Occupied Maestro UI port
- Occupied Otto server port
- Unavailable AI discovery inventory
- Missing network and GPU telemetry providers
- Runtime storage permission or write failure

## Edge Cases Tested

- Seven-package run and selected-package run
- Zero-duration diagnostics
- Zero initial network throughput sample
- Unavailable GPU fallback
- Systems with no active discovered agents or workflows
- Reinstall after removing a built-in package
- Log lists that return no search matches
- Port registration reuse and fallback search

## Known Limitations

- Network throughput is zero on the first sample because it requires a previous counter baseline.
- GPU VRAM usage is reported as zero when the host exposes a GPU name but does not expose usage through NVIDIA SMI.
- Running workflow count reports zero until the Otto runtime publishes an active-workflow registry.

## Recommended Improvements

- Publish workflow-runtime instances through the Otto command service.
- Add an Otto package catalog service for diagnostic package discovery and signed installation.
- Apply retention, rotation, and compression policy continuously in the Otto logging sink.
- Add latency history and telemetry charting rather than current-value cards alone.
