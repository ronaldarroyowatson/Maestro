# Roadmap

## Current Phase

Repository foundation, security boundary validation, productization, and live runtime verification are all active and confirmed. The core runtime contract, security layer, and feature wiring are operating inside Maestro; the current milestone is to keep validation evidence current while finalizing the live UI shell and product validation loop.

## Progress Update

- Verified feature wiring across the Maestro runtime using the repository test suite and deterministic validation flow.
- Confirmed the security boundary, approval replay logic, persisted recovery path, and sandbox escape protections are functioning under automated tests.
- Fixed the sandbox path normalization bug that rejected valid in-scope absolute paths while still blocking traversal and escape attempts.
- Kept documentation aligned with implementation progress and repository standards.
- Verified the full Otto validation set: Maestro, otto-node-engine, otto-sandbox-engine, otto-history-engine, and otto-ai-security-engine all pass both `npm test` and `npm run build`.
- Began final productization work: created a build path for a Windows portable package and MSI, and corrected the staging logic so the build no longer recursively copies the staging directory back into itself.
- Documented the install flow and default permission mode selection for the first-run onboarding experience.
- Verified the Windows productization pipeline produces both a portable ZIP and MSI package successfully: `Maestro-Windows-Portable.zip` and `Maestro-Windows-Installer.msi` were generated in the product output directory after resolving staging recursion and WiX EULA acceptance issues.
- Started and verified the live local UI shell at <http://localhost:3000>; health and sandbox validation endpoints return success and the UI shell is reachable over HTTP.
- Wired the AI Discovery tab to the live `LocalAiDiscoveryService` through `POST /api/discovery/scan`.
- Removed the generic "Run validation" control from every tab and moved install status, diagnostics, logs, and telemetry into a Settings navigation group.
- Verified a live discovery scan on Windows detected 3 resources, 4 registry entries, 4 graph nodes, and 3 graph edges.
- Added persistent AI discovery inventory storage at `runtime/discovery-inventory.json`.
- Added an AI Tools browser with resource cards and drill-down details for location, status, disk usage, memory availability, and discovery metadata.
- Completed the 0.7.2 bugfix UI pass: AI Center, persistent Otto notifications, Settings layout persistence, collapsible panels, drag/resize controls, Runtime Status layout recovery, and Diagnostics layout overflow hardening.

## Near-Term Priorities

1. Continue feature health checks across the runtime as new integration points are added.
2. Harden persistence, recovery, and approval lifecycle tracking for long-lived sessions.
3. Validate command registrations, service boundaries, and event contracts end to end.
4. Expand failure-mode and edge-case coverage for approval replay, scope escape, and state recovery.
5. Maintain Otto ecosystem alignment and documentation surfaces as the implementation evolves.

## Medium-Term Priorities

- expand feature coverage and plugin integration
- add security, audit, and recovery validation
- improve observability, durability, and compatibility

## Long-Term Priorities

- support future extraction into shared Otto libraries
- strengthen multi-repo integration and governance
- maintain compatibility with evolving Otto standards
