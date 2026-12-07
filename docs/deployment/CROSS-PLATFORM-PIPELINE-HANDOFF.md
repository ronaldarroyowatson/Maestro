<!-- markdownlint-disable MD013 -->

# Cross-Platform Pipeline Handoff

Date: 2026-12-06

## Supported Platforms

| Platform | Build target | Internal status |
| --- | --- | --- |
| Windows | NSIS | Supported; signing remains future hardening |
| macOS | DMG | Supported; notarization remains future hardening |
| Linux | AppImage, DEB, RPM | Supported; repository signing remains future hardening |

## Implemented Pipeline

The workflow is:

- `.github/workflows/cross-platform-build.yml`

It:

- builds on the Windows, macOS, and Linux runner matrices;
- validates Maestro runtime, parity, architecture, and governance;
- validates Otto command-service and Otto Update compatibility;
- stages the full Tauri shell;
- generates platform packages;
- uploads packages as workflow artifacts only.

## Build Status

- Windows build target: implemented.
- macOS build target: implemented.
- Linux build targets: AppImage, DEB, and RPM implemented.
- Public release publication: intentionally disabled.

## Installer Status

| Platform | Installer status |
| --- | --- |
| Windows | NSIS artifact generation |
| macOS | DMG artifact generation |
| Linux | AppImage/DEB/RPM artifact generation |

## Known Issues

1. macOS signing and notarization are not executed in this workflow.
2. Windows signing and timestamping are not executed.
3. Linux package and repository signing are not executed.
4. Artifact-only bundles require future smoke and recovery validation.
5. The workflow is intentionally not a public release mechanism.

## Recommended Next Milestone

Add signed internal candidate promotion:

1. platform credential configuration;
2. checksum and provenance generation;
3. Otto release/distribution trust gate verification;
4. installer launch and recovery smoke tests;
5. rollback rehearsal;
6. controlled RC artifact promotion.
