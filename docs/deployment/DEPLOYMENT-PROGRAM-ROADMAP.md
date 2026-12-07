<!-- markdownlint-disable MD024 -->

# Deployment Program Roadmap

Date: 2026-12-06

## Current milestone selection update (2026-12-07)

With cross-platform packaging validation complete, the single next milestone is:

- [Distribution Trust-Gate and Attestation Enforcement V1](../governance/NEXT-PROGRAM-MILESTONE.md)

## Phase 1 — Packaging

### Objectives

- standardize cross-platform packaging outputs
- enforce manifest + artifact integrity metadata
- establish signing/notarization policy framework

### Dependencies

- Otto package verification contract baseline
- CI release workflows for all target OSes

### Risks

- inconsistent artifact structure across OS pipelines
- unsigned artifacts leaking into stable channel

### Acceptance criteria

- reproducible package outputs per OS
- checksums/provenance generated and validated
- stable channel blocks unsigned production artifacts

### Test strategy

- CI package build validation matrix
- artifact integrity verification tests
- installer smoke tests per OS

## Phase 2 — Installation

### Objectives

- implement Otto zero-touch install orchestration
- add environment validation + preflight checks
- provide one-command install mode

### Dependencies

- `otto.env.validate.*`
- `otto.install.orchestrate.*`

### Risks

- incomplete OS parity in service and dependency behavior
- brittle prereq checks causing false negatives

### Acceptance criteria

- user single-artifact install succeeds on each OS
- power-user single-command install succeeds
- machine-readable install report emitted

### Test strategy

- clean-host integration tests
- prereq failure-mode tests
- idempotent reinstall tests

## Phase 3 — Updates

### Objectives

- transactional update flows via OttoUpdate
- channel policy enforcement
- post-update health verification

### Dependencies

- update transaction contract
- command-service and payload compatibility checks

### Risks

- update applies without safe rollback point
- contract version mismatch breaks runtime

### Acceptance criteria

- stable update success path validated on all OSes
- failed updates auto-rollback safely

### Test strategy

- update-path integration tests (N-1 -> N)
- forced post-update failure rollback tests

## Phase 4 — Recovery

### Objectives

- autonomous repair and recovery workflows
- backup/restore + rollback contracts
- escalation policy and diagnostics bundle output

### Dependencies

- `otto.recovery.*`
- `otto.backup.*` and `otto.restore.*`
- `otto.update.rollback.*`

### Risks

- false-positive recovery loops
- irrecoverable state without usable restore point

### Acceptance criteria

- critical failure classes are auto-remediated or escalated deterministically
- recovery outcomes are auditable and reproducible

### Test strategy

- chaos-style failure injection scenarios
- backup/restore integrity tests
- remediation retry-threshold tests

## Phase 5 — Production Distribution

### Objectives

- harden release trust and signing across platforms
- define channel release policy and trust gates
- document operator runbooks

### Dependencies

- certificate/key management
- release gate automation

### Risks

- signer key rotation or expiry failures
- OS trust-chain changes impacting installs

### Acceptance criteria

- production artifacts pass trust checks on target OSes
- release gates fail closed on trust violations

### Test strategy

- signature validation tests in CI
- notarization/stapling verification tests
- package manager trust verification tests

## Phase 6 — Enterprise Readiness

### Objectives

- multi-user + managed fleet deployment support
- policy-driven rollout/rollback controls
- enterprise telemetry and compliance reporting

### Dependencies

- hardened lifecycle contracts from Phases 1-5
- tenant-aware policy and access controls

### Risks

- enterprise policy variation
- operational complexity growth

### Acceptance criteria

- documented enterprise deployment patterns validated
- managed rollout and recovery controls proven

### Test strategy

- fleet simulation tests
- policy compliance tests
- scale and operational resilience tests
