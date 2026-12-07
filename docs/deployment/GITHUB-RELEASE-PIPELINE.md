<!-- markdownlint-disable MD013 -->

# GitHub Release Pipeline

Date: 2026-12-06

## Pipeline Status

The implemented pipeline is an artifact-validation pipeline, not a public release pipeline.

## Build Matrix

| Matrix job | Runner | Package output |
| --- | --- | --- |
| Windows | `windows-latest` | NSIS |
| macOS | `macos-latest` | DMG |
| Linux | `ubuntu-latest` | AppImage, DEB, RPM |

## Validation Matrix

Every matrix job validates:

- Node and TypeScript dependencies;
- runtime adapters;
- full Maestro shell staging;
- architecture/governance/parity rules;
- Otto command-service compatibility;
- Otto Update generated CLI/API parity;
- platform Tauri packaging.

## Installer Matrix

| Platform | Installer status |
| --- | --- |
| Windows | NSIS build target |
| macOS | DMG build target; no production signing/notarization in artifact mode |
| Linux | AppImage, DEB, RPM build targets |

## Artifact Retention

- retention: 14 days;
- artifact names include platform and Git commit SHA;
- no public GitHub release is created;
- parity and validation evidence is workflow output.

## Promotion Rules

Artifacts remain internal until:

1. platform signing is configured;
2. checksum/provenance verification passes;
3. Otto trust gates allow the artifact;
4. rollback evidence is available;
5. human release approval is recorded.

## Rollback Rules

Rollback is not initiated by artifact upload.

When release promotion begins, rollback must be:

- transaction-bound;
- Otto rollback-contract aware;
- evidence-producing;
- channel-specific;
- human-approved for consequential rollback.
