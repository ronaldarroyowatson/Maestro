# Otto Deployment Threat Model

Date: 2026-12-06

## Scope

Deployment hardening threat model for:

- malformed manifests
- tampered artifacts
- unsigned/bad-signature packages
- incompatible versions
- interrupted installs/updates
- rollback failures
- stale channels

## Threat Matrix

| Threat | Detection command(s) | Containment/response | Residual risk |
| --- | --- | --- | --- |
| Malformed manifests | `otto.install.verify.manifest`, `otto.manifest.verify.provenance` | deny trust decision; block release/update path | Medium (schema evolution policy depth pending) |
| Tampered artifacts | `otto.artifact.verify.signature` | deny release/distribution trust decision | Medium (certificate-chain depth pending) |
| Unsigned or bad-signature packages | `otto.package.verify.provenance`, `otto.artifact.verify.signature`, `otto.release.trust.decide` | block promotion/distribution | Medium |
| Incompatible versions | `otto.compat.validate.handshake` | abort transaction before apply | Medium-Low |
| Interrupted updates/installs | `otto.install.transaction.abort`, `otto.rollback.execute.state` | rollback to pre-operation snapshot | Medium-Low |
| Rollback failure | `otto.rollback.validate.state` + rollback execution result | escalate with deterministic failure reason | Medium |
| Stale channels | `otto.channel.policy.evaluate` | deny channel transition/promotion | Medium-Low |

## Threat Control Strategy

1. Validate trust inputs before release/distribution decisions.
2. Enforce transaction boundaries for update/install operations.
3. Fail closed on trust, compatibility, and channel-policy violations.
4. Preserve rollback path and audit records for recovery.

## Security Posture Outcome

Trust and transactional controls now reduce high-likelihood deployment corruption/tampering/drift risks to managed residual risk, with additional depth planned for certificate-chain and enterprise attestation workflows.
