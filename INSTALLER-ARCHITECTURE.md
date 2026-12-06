# Installer Architecture

Date: 2026-12-06

## Architecture Principle

Installers are thin orchestration layers. Otto command contracts remain the authoritative deployment engine.

## Shared Installer Flow

1. Preflight environment validation (`otto.env.validate.*`)
2. Trust/provenance validation (`otto.manifest.verify.provenance`, `otto.artifact.verify.signature`, `otto.package.verify.provenance`)
3. Begin installation transaction (`otto.install.transaction.begin`)
4. Execute install/repair acquisition and contract validation (`otto.recovery.repair.execute`)
5. Orchestrate installation checks (`otto.install.orchestrate`)
6. Run diagnostics (`otto.diagnostics.run`)
7. Commit or abort with rollback (`otto.install.transaction.commit` / `otto.install.transaction.abort`)

## Windows Installer Architecture (Reference V1)

- Runtime wrapper: PowerShell bootstrap or packaged `.exe`
- Engine binding: Otto command-service handlers
- Current reference implementation: [production-installer-v1.ps1](D:/OneDrive/Documents/GitHub/Maestro/installer/windows/production-installer-v1.ps1)
- Output: machine-readable install report JSON + diagnostic step results

## macOS Installer Architecture

- Runtime wrapper: notarized `.pkg` installer bootstrap
- Engine binding: Otto command workflows through packaged Otto runtime
- Required parity additions:
  - standardized handler/runtime bootstrap
  - signed manifest and trust gate enforcement
  - launchd integration hardening

## Linux Installer Architecture

- Runtime wrapper: signed `.deb/.rpm` and portable shell bootstrap
- Engine binding: Otto command workflows through packaged Otto runtime
- Required parity additions:
  - package-manager metadata trust enforcement
  - repository signing integration
  - systemd lifecycle integration hardening

## Design Guardrails

- No platform lifecycle logic duplicated in Maestro business code.
- Trust, transaction, rollback, and recovery remain Otto-owned command capabilities.
- Installer UX should translate Otto command outcomes into operator-friendly status and recovery actions.
