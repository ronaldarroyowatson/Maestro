# Packaging Readiness Review

Date: 2026-12-06

## Windows

- **Installer technology:** signed bootstrap `.exe` (MSIX/MSI optional enterprise variant)
- **Update technology:** OttoUpdate + `otto.update.transaction.apply`
- **Packaging strategy:** thin installer shell that invokes Otto trust/transaction/recovery commands
- **Signing requirements:** Authenticode + timestamp + SmartScreen reputation strategy
- **Readiness recommendation:** proceed with Windows reference path first (highest current maturity)

## macOS

- **Installer technology:** signed/notarized `.pkg`
- **Update technology:** OttoUpdate transactional flow
- **Packaging strategy:** installer package contains Otto bootstrap runtime + Maestro payload manifest; installer triggers Otto command workflows
- **Signing requirements:** Developer ID signing + notarization + stapling + Gatekeeper validation
- **Readiness recommendation:** parity work required after Windows reference stabilization

## Linux

- **Installer technology:** signed `.deb` and `.rpm` plus signed portable `.sh`
- **Update technology:** OttoUpdate transactional flow + repository metadata validation
- **Packaging strategy:** package-manager first for managed environments, portable bundle for disconnected workflows
- **Signing requirements:** GPG package signing + repository metadata signing + provenance manifest
- **Readiness recommendation:** parity work required after Windows reference stabilization

## Cross-Platform Packaging Recommendation

1. Keep Otto as authoritative install/update engine.
2. Keep installers thin and command-driven.
3. Enforce trust decisions as release gates before distribution claims.
4. Treat offline signed bundle support as a parallel hardening workstream.
