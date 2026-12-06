# Distribution and Signing Plan

Date: 2026-12-06  
Implementation status: planning only (no execution in this phase)

## Trust Objective

All publicly distributed Maestro installers and update payloads must be authenticated, integrity-checked, and policy-verified before execution.

## Windows Requirements

### Required controls

- Authenticode code signing for installer binaries (`.exe`, `.msi`)
- timestamping using trusted timestamp authority
- SmartScreen reputation strategy (consistent publisher identity + release cadence)
- checksum publication and validation

### Recommended release gates

- fail release if signer cert is missing/expired
- fail release if signature verification fails
- fail release if checksum manifest is missing

## macOS Requirements

### Required controls

- Developer ID Application signing for executable content
- Developer ID Installer signing for `.pkg`
- notarization via `notarytool`
- stapled notarization ticket validation
- Gatekeeper compatibility verification

### Recommended release gates

- fail release when signing credentials are absent for production channel
- fail release when notarization fails
- fail release when stapling validation fails

## Linux Requirements

### Required controls

- GPG signing for `.deb` and `.rpm` packages
- signed repository metadata (APT/YUM-compatible)
- checksum and provenance manifest publication
- package trust verification in Otto install path

### Distribution strategy

- provide package repositories for managed updates
- also provide signed portable installer for disconnected environments

## Cross-Platform Supply-Chain Controls

- signed manifest files for all release channels
- immutable release provenance metadata
- reproducible build attestation where feasible
- dependency artifact hashing and verification before apply

## Channel Policy

- **Stable channel:** full signing/notarization required
- **Preview channel:** signed artifacts required, optional reduced policy only for non-production audiences
- **Dev/internal channel:** explicit warning + non-production policy, never default

## Immediate Planning Deliverables

1. Signing key/certificate inventory and rotation policy.
2. CI policy-as-code release gates for signature verification.
3. Otto runtime verification policy integration for package trust enforcement.
