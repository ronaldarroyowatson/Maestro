# Otto Trust Chain Architecture

Date: 2026-12-06

## Objective

Define authoritative Otto-owned trust architecture for deployment artifacts, packages, manifests, and release/distribution trust decisions.

## Trust Chain Layers

1. **Artifact integrity and signer validation**
   - Command: `otto.artifact.verify.signature`
   - Verifies digest match and signer allow-list policy.
2. **Package provenance validation**
   - Command: `otto.package.verify.provenance`
   - Verifies package metadata includes source repository, commit lineage, signer identity.
3. **Manifest provenance validation**
   - Command: `otto.manifest.verify.provenance`
   - Verifies manifest provenance block completeness.
4. **Release trust decision**
   - Command: `otto.release.trust.decide`
   - Aggregates trust evidence into allow/deny decision.
5. **Distribution trust decision**
   - Command: `otto.distribution.trust.decide`
   - Applies platform-aware trust requirements (for example macOS notarization, Linux repo trust).

## Trust Decision Model

- **Allow** when required checks pass and policy constraints are satisfied.
- **Deny** when critical trust checks fail.
- Failures return deterministic check records and recovery guidance.

## Command-Service Ownership

- Trust verification and trust decisions are Otto-owned platform capabilities.
- Maestro consumes the command contracts and does not implement parallel trust engines.

## Evidence and Audit Model

Each trust command returns:

- check list,
- failure list,
- trust decision,
- deterministic failure-recovery hints.

This output is intended to feed release gates, diagnostics, and operator audit traces.

## Current Limits and Follow-up

- Baseline signer/digest provenance policy is implemented.
- Next hardening depth should include:
  - certificate-chain validation and revocation policy,
  - notarization attestation capture,
  - immutable trust attestation bundles for incident export.
