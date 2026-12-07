<!-- markdownlint-disable MD013 -->

# Linux Packaging Strategy

Date: 2026-12-06

## Summary

Linux will use a tiered package strategy:

1. **Primary:** DEB for Debian/Ubuntu-based managed environments.
2. **Secondary:** AppImage for broad distribution and portable use.
3. **Future:** signed RPM/YUM or DNF repository distribution for enterprise and RHEL-family environments.

## Evaluation

| Format | Strength | Limitation | Recommended use |
| --- | --- | --- | --- |
| DEB | Native package metadata and managed updates | Debian/Ubuntu ecosystem only | Primary managed desktop distribution |
| AppImage | Portable and dependency-isolated | Repository update integration is weaker | Secondary portable/internal distribution |
| RPM | Native Red Hat-family package support | Additional build/repository operations | Future enterprise distribution |

## Primary — DEB

Build `.deb` packages on Ubuntu runners.

Requirements:

- package metadata;
- desktop entry and icon assets;
- checksum publication;
- future GPG repository signing;
- managed dependency closure.

## Secondary — AppImage

Build AppImage for broad Linux desktop compatibility and disconnected/internal testing.

Requirements:

- continuous AppImage launch smoke testing;
- runtime library compatibility evidence;
- checksum publication.

## Future — RPM

Add RPM plus signed YUM/DNF repository support after:

- release signing automation is complete;
- RPM package metadata is validated;
- Red Hat-family smoke environments are available;
- Otto package trust verification consumes repository provenance.
