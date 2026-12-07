# Real Deployment Demonstration

Date: 2026-12-06

## Scope

This demonstration is a repository-reality walkthrough for onboarding a completely clean machine using currently available artifacts/scripts/contracts.

## Windows Clean-Machine Walkthrough (Current Reality)

1. Install prerequisites manually (Git, Node.js, npm).
   - Status: **Partially Implemented**
   - Otto support: `otto.env.validate.runtime` can validate; bootstrap is still user/manual.
2. Obtain Maestro repository.
   - Status: **Partially Implemented**
   - Otto support: no first-class installer artifact; repo clone path is used.
3. Run [minimal-installer.ps1](D:/OneDrive/Documents/GitHub/Maestro/installer/windows/minimal-installer.ps1).
   - Status: **Implemented (baseline)**
   - Otto support: `otto.recovery.repair.execute`, `otto.install.verify.manifest`, `otto.package.acquire.repository`, `otto.contract.validate.manifest` via delegated flow.
4. Validate trust and transactional safety.
   - Status: **Partially Implemented**
   - Otto support: `otto.artifact.verify.signature`, `otto.package.verify.provenance`, `otto.manifest.verify.provenance`, `otto.install.transaction.*`.
   - Gap: not yet enforced as mandatory release/installer gates.
5. Post-install validation and recovery.
   - Status: **Implemented (baseline)**
   - Otto support: `otto.diagnostics.*`, `otto.backup.*`, `otto.restore.*`, `otto.rollback.*`.

Result: deployable for technical users; not yet a consumer-grade single-click installer.

## macOS Clean-Machine Walkthrough (Current Reality)

1. Install prerequisites manually and obtain repository or embedded payload bundle.
   - Status: **Partially Implemented**
   - Otto support: env/runtime validation commands exist; no production installer artifact path is finalized.
2. Execute [bootstrap.sh](D:/OneDrive/Documents/GitHub/Maestro/installer/macos/bootstrap.sh).
   - Status: **Partially Implemented**
   - Otto support: script expects embedded `otto/bin/otto` and payload files.
   - Gap: no signed/notarized `.pkg` flow is established in current repository workflow.
3. Run Otto payload application flow.
   - Status: **Partially Implemented**
   - Otto support: payload and command contracts exist.
4. Trust/transaction controls.
   - Status: **Partially Implemented**
   - Otto support: trust/transaction commands exist.
   - Gap: no enforced notarization + trust-gate release pipeline.

Result: architecture path exists; real clean-machine, non-technical deployment path is not yet fully realized.

## Linux Clean-Machine Walkthrough (Current Reality)

1. Install prerequisites manually and obtain repository or embedded payload bundle.
   - Status: **Partially Implemented**
   - Otto support: env/runtime validation commands exist; no finalized package-manager flow in repo.
2. Execute [bootstrap.sh](D:/OneDrive/Documents/GitHub/Maestro/installer/linux/bootstrap.sh).
   - Status: **Partially Implemented**
   - Otto support: script expects embedded `otto/bin/otto` + payload files.
3. Apply Otto payload install flow.
   - Status: **Partially Implemented**
4. Validate trust/transaction controls.
   - Status: **Partially Implemented**
   - Otto support: trust and transaction commands implemented.
   - Gap: repository signing and enforcement gates are not yet production-enforced.

Result: technical bootstrap path exists; production-ready package/repository install path is incomplete.

## Capability Mapping by Installation Step

| Step | Otto support | Status |
| --- | --- | --- |
| Host/runtime preflight | `otto.env.validate.host`, `otto.env.validate.runtime`, `otto.env.validate.paths` | Implemented |
| Install orchestration | `otto.install.orchestrate` | Implemented (baseline) |
| Manifest integrity | `otto.install.verify.manifest`, `otto.manifest.verify.provenance` | Implemented (baseline) |
| Artifact/package trust | `otto.artifact.verify.signature`, `otto.package.verify.provenance`, `otto.release.trust.decide`, `otto.distribution.trust.decide` | Implemented (baseline), not release-gated |
| Package acquisition | `otto.package.acquire.repository` | Implemented (baseline) |
| Contract validation | `otto.contract.validate.manifest` | Implemented |
| Transaction boundaries | `otto.install.transaction.begin/commit/abort`, `otto.update.transaction.apply` | Implemented (baseline) |
| Recovery/rollback | `otto.backup.*`, `otto.restore.*`, `otto.rollback.*`, `otto.recovery.*` | Implemented (baseline) |
| Consumer installer artifacts (`.exe/.pkg/.deb/.rpm`) | Targeted in architecture/spec docs | Missing/Partial |

## Demonstration Conclusion

Current capability set proves Otto platform direction and technical deployability for advanced users, but cross-platform consumer-grade installer reality is still partially complete due to artifact/release-gate/distribution enforcement gaps.
