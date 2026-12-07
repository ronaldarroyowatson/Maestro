<!-- markdownlint-disable MD013 -->

# Linux Platform Readiness

Date: 2026-12-07

## Objective

Define a Linux validation stream equivalent in rigor to the macOS validation stream, with explicit package and runtime evidence.

## Validation Scope

The Linux stream validates:

1. runtime baseline;
2. package build outputs;
3. package integrity and metadata;
4. install and uninstall lifecycle;
5. artifact publication and evidence retention;
6. Otto compatibility and governance parity.

## Runtime Validation

Linux runtime validation includes:

- TypeScript and runtime adapter checks;
- runtime parity tests;
- architecture and governance checks;
- generated parity evidence.

## Installer and Package Testing

Package formats covered:

- AppImage
- DEB
- RPM

Validation checks:

- package generation success;
- checksums and file signatures/state output;
- DEB install/uninstall verification;
- AppImage launch metadata verification;
- RPM metadata and signature-state verification.

## Artifact Verification

Validation evidence artifacts include:

- checksums;
- package file-type and metadata reports;
- AppImage version output;
- DEB install status and installed-file list;
- RPM verification output;
- parity baseline JSON.

## Compatibility Testing

Linux stream includes Otto compatibility checks using pinned baseline commits:

- Otto command-service `631e1045197a71115cd8d4b6f71c4258ddf4237f`
- Otto Update `1fbe46b477b51c8f1b2ccfcd8023c1d472aff4a8`

Core compatibility suites run before Linux package build and validation.

## Workflow

Linux automation is implemented in:

- `.github/workflows/linux-packaging-validation.yml`

This workflow is artifact-only and does not publish public releases.

Latest execution evidence:

- Workflow run: <https://github.com/ronaldarroyowatson/Maestro/actions/runs/47742554408>
- Conclusion: success
- Outputs: AppImage, DEB, RPM plus Linux validation evidence artifacts
