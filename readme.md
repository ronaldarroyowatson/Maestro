# Maestro

Maestro is the orchestration runtime for graph-based workflows, provider discovery, execution routing, and workflow observability inside the Otto ecosystem. It is designed to keep Otto as the reusable substrate while Maestro provides the orchestration logic, runtime state management, and operational intelligence that sit above it.

## Project status

This repository has completed the contract-first runtime foundation phase and moved into product validation and live runtime stabilization:

- Otto remains the external platform/service backbone.
- Maestro owns orchestration contracts, graph/runtime services, workflow routing logic, and security/governance enforcement.
- Commands, CLI/API exposure, and UI registration remain routed through Otto's command-service layer rather than being implemented ad hoc in Maestro.
- The security boundary for sandboxed execution, approval validation, and recoverability is now part of the runtime contract.
- A live local UI shell is now running at <http://localhost:3000> and exposes health, validation, and sandbox-probe endpoints backed by real runtime logic.
- The AI Discovery tab now runs a real read-only local scan through `POST /api/discovery/scan` and displays detected resources and registry/graph counts.
- AI discovery results persist in `runtime/discovery-inventory.json`; the AI Tools tab reads the saved inventory across navigation and exposes per-resource details.
- Install Status, Diagnostics, Logs, and Telemetry are grouped under Settings, and tab-specific commands replace the former generic validation button.
- The sandbox path validator was corrected to allow valid in-scope absolute paths while still blocking traversal and escape attempts; this was verified by the passing security and UI validation suite.
- Feature wiring is being continuously validated with automated tests across the runtime, discovery, provider, workflow, and security surfaces.

## Validation status

Current verification evidence is complete and working:

- `npm test` passes for Maestro and the Otto node/sandbox/history/security repos.
- `npm run build` passes for the same set of repositories.
- The security path, approval workflow, and recovery/snapshot logic are covered by automated tests and are ready to be kept in CI.
- The Windows product packaging path is confirmed working: a portable ZIP and MSI build path are generated from a staged install bundle, and the final build produced both `Maestro-Windows-Portable.zip` and `Maestro-Windows-Installer.msi` successfully after fixing staging recursion and WiX EULA handling.
- First-run defaults are defined as Manual mode with a persisted permission profile for filesystem, git, network, tool, MCP, and repository access.
- Maestro `0.7.2` includes the bugfix UI pass for AI Center, Otto notifications, persistent panel layout, Runtime Status startup stability, and Diagnostics layout overflow hardening.

## Why this repo exists

Maestro is not a standalone frontend app by itself. It is a runtime and service layer that provides:

- graph persistence and traversal contracts
- workflow runtime lifecycle management
- checkpoint and restore semantics
- provider registry and capability classification
- health/performance-aware resource selection
- Otto-compatible manifests and module registration metadata

## Repository layout

- `features/` - runtime feature modules (graph, workflow runtime, provider registry, etc.)
- `src/shared/` - shared platform contracts and validation utilities
- `otto/` - Otto integration manifests, payloads, and module metadata
- `docs/` - architecture, state, and integration documentation
- `installer/` - installer/bootstrap assets
- `tests/` - focused validation and integration coverage

## Quick start

```bash
npm install
npm run typecheck
npm test
```

Otto integration validation and bridge helpers:

```bash
npm run validate:otto-upstream-contract
npm run check:otto-upstreams
npm run sync:otto-upstreams
npm run verify:otto-upstreams-live
npm run verify:observability-bridge-diagnostics
```

## Otto integration boundaries

The architectural rule for this project is explicit:

- Otto owns reusable platform capabilities and command service registration.
- Maestro consumes those platforms via contracts and manifests.
- Maestro does not create a separate CLI/API surface outside the Otto command-service layer.

This means the source tree may contain manifests, service contracts, and runtime implementations, but the final command surface is still expected to be registered and exposed by Otto's upstream command-service layer.

## Security and sandbox controls

The runtime now includes a deterministic security boundary for AI execution:

- `features/security/` - sandbox, history, and permission enforcement
- `docs/maestro-security-architecture.md` - security architecture and policy model
- `docs/security-validation-report.md` - validation evidence and test results
- `docs/security-threat-model.md` - threat model and risk mitigations
- `docs/permission-architecture.md` - enforceable permission model
- `docs/sandbox-architecture.md` - execution boundary design

## Documentation

- `docs/maestro-master-architecture-plan.md` - architecture and execution roadmap
- `docs/maestro-current-state.md` - current status and implementation milestones
- `docs/maestro-otto-integration-plan.md` - integration execution tracker
- `docs/maestro-otto-payload.md` - payload and runtime contract details
- `docs/maestro-installation-via-otto.md` - install and bootstrap sequence
- `docs/MAESTRO-ARCHITECTURE.md` - architecture notes

## Contributing

Please read `CONTRIBUTING.md` before opening a pull request.

## Security

Please report vulnerabilities in accordance with `SECURITY.md`.

## License

This project is licensed under the MIT License. See `LICENSE` for details.
