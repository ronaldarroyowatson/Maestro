<!-- markdownlint-disable MD013 -->

# Cross-Platform Build Architecture

Date: 2026-12-06

## Objective

Establish one GitHub Actions workflow that validates and packages Maestro for Windows, macOS, and Linux.

The workflow is artifact-only. It may prepare internal build evidence, but it must not create public GitHub releases or promote distribution channels.

## Build Flow

1. Checkout Maestro.
2. Checkout pinned Otto Protocol, Otto command-service, and Otto Update repositories.
3. Install platform toolchains.
4. Install Otto and Maestro dependencies.
5. Stage the Tauri full-shell frontend.
6. Build the platform-specific package.

## Validation Flow

Every platform job runs:

- Maestro typecheck;
- focused runtime, UI, parity, and architecture tests;
- Otto command-service typecheck and tests;
- Otto Update typecheck and tests;
- `generate:parity`;
- `validate:architecture`;
- `validate:governance`;
- generated Otto CLI/API drift verification.

Otto compatibility uses pinned command-service and update commits rather than mutable branch heads.

## Packaging Flow

| Platform | Package |
| --- | --- |
| Windows | NSIS `.exe` installer |
| macOS | `.dmg` |
| Linux | AppImage, DEB, and RPM |

Signing is not enabled by this artifact-only workflow. Public signing remains governed by the distribution plan.

## Artifact Flow

Each matrix job uploads:

- platform package(s);
- package bundle contents;
- workflow build logs;
- parity evidence;
- generated Otto compatibility evidence.

Artifacts use 14-day retention by default.

## Release Flow

The workflow does not publish releases.

Promotion rules:

- internal build artifacts may be downloaded for validation;
- public promotion requires signing, verification, trust gate, and rollback evidence;
- no workflow_dispatch input may publish externally.

## Platform Matrix

| OS runner | Package command | Artifact target |
| --- | --- | --- |
| `windows-latest` | Tauri NSIS bundle | NSIS installer |
| `macos-latest` | Tauri DMG bundle | DMG image |
| `ubuntu-latest` | Tauri AppImage/DEB/RPM bundles | Three Linux package formats |
