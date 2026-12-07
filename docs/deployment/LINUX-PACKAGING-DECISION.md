<!-- markdownlint-disable MD013 -->

# Linux Packaging Decision

Date: 2026-12-06

## Decision

Linux packaging for Maestro adopts:

- **Primary:** DEB
- **Secondary:** AppImage
- **Future:** RPM + signed repository channels

## Rationale

### Primary: DEB

DEB is the primary Linux package because it:

- aligns with Ubuntu/Debian CI runners used for continuous validation;
- supports deterministic install/uninstall validation with `apt` and `dpkg`;
- fits RC internal-distribution workflows where managed updates are expected.

### Secondary: AppImage

AppImage is the secondary package because it:

- provides portable runtime delivery for broad Linux desktop compatibility;
- enables disconnected validation where package manager integration is unavailable;
- gives a low-friction smoke path for runtime and launch verification.

### Future: RPM

RPM is deferred to future maturity because:

- enterprise RPM repository signing and metadata promotion rules are not yet fully automated;
- trust-gated promotion and provenance publication are still being hardened across channels.

## Comparative Evaluation

| Format | Strength | Weakness | Role |
| --- | --- | --- | --- |
| AppImage | Portable, broad compatibility | Weaker managed-update integration | Secondary |
| DEB | Strong package-manager integration | Debian-family focus | Primary |
| RPM | Strong enterprise distro support | Requires additional signing/repo automation | Future |

## Policy

1. Artifact builds always produce AppImage, DEB, and RPM when practical.
2. Readiness is evaluated by package integrity, installability, launch behavior, and uninstall behavior.
3. Promotion beyond internal rings requires signing and trust gate enforcement.
