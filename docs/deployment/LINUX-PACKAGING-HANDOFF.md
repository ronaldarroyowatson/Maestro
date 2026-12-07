<!-- markdownlint-disable MD013 -->

# Linux Packaging Handoff

Date: 2026-12-06

## Supported Formats

| Format | Support level | Validation path |
| --- | --- | --- |
| DEB | Primary | build, metadata, install/uninstall |
| AppImage | Secondary | build, checksum, launch metadata |
| RPM | Future-leaning | build, metadata/signature-state verification |

## Build Readiness

Linux build automation is implemented in:

- `.github/workflows/linux-packaging-validation.yml`

Readiness status:

- package build automation: implemented;
- artifact publishing: implemented;
- cross-repo compatibility checks: implemented;
- public release publishing: intentionally disabled.

## Validation Readiness

Implemented validation gates:

- runtime and governance validation;
- Otto compatibility validation;
- package integrity reporting;
- DEB installation and removal checks;
- AppImage launch metadata checks;
- RPM signature-state and metadata checks.

## Remaining Blockers

1. Linux package signing and repository metadata signing are not yet enforced in CI.
2. End-to-end desktop runtime smoke tests from installed package are not fully automated.
3. Trust-gated promotion from internal artifacts to release channels remains future work.
4. RPM installation lifecycle validation on RHEL-family runners is not yet included.

## Recommendations

1. Add GPG package signing and signed repository metadata generation.
2. Add Ubuntu install-launch-uninstall smoke test for packaged binary execution path.
3. Add RHEL-family validation runner for RPM installation lifecycle.
4. Integrate `otto.release.trust.decide` and `otto.distribution.trust.decide` in promotion workflows.
5. Keep Linux artifacts internal until signing and trust-gate automation are green.
