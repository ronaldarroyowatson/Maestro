<!-- markdownlint-disable MD013 -->

# Release Preparation Review

Date: 2026-12-07

## Scope

This review evaluates blockers for:

- Internal RC1
- External Beta
- Public RC1
- Version 1.0

using current repository state and readiness evidence.

## Internal RC1

### Status: **Conditionally ready (near-unblocked)**

Still required before RC1 execution signoff:

1. Make trust decisions mandatory promotion gates for internal ring.
2. Verify updater transactional rollback evidence in RC pipeline outputs.
3. Enforce shell least-privilege policy checks in release validation.

Non-blocking now:

- Windows/macOS/Linux packaging validation baseline;
- cross-platform CI package automation;
- architecture/governance baseline validation path.

## External Beta

### Status: **Blocked (External Beta)**

Blockers:

1. Full attestation enforcement automation:
   - Windows signature verification gates;
   - macOS notarization + staple verification gates;
   - Linux package/repository signing verification gates.
2. Promotion policy-as-code for preview/stable channels with fail-closed behavior.
3. End-to-end packaged runtime smoke path from installed artifact across target OSes.

## Public RC1

### Status: **Blocked (Public RC1)**

Blockers:

1. Distribution trust-gate automation across all public channels.
2. Complete signed evidence bundle attached per release candidate.
3. Verified rollback drills integrated as blocking checks.
4. Finalized separation-of-duties evidence for approve/promote workflows.

## Version 1.0

### Status: **Blocked (strategic)**

Blockers beyond Public RC1:

1. Sustained operational readiness:
   - incident response runbooks validated;
   - channel reliability/SLO evidence across multiple release cycles.
2. Advanced governance maturity:
   - full policy-pack operationalization;
   - enterprise-grade compliance reporting paths.
3. Broader product maturity:
   - deeper evaluation/trust lifecycle coverage;
   - workflow composition and governed execution maturity at scale.

## Review Conclusion

The platform and packaging milestone is complete.  
The release-critical gap is now **promotion governance hardening**, not build capability.
