<!-- markdownlint-disable MD013 -->

# Next Program Milestone

Date: 2026-12-07

## Selected Milestone (Only One)

## Distribution Trust-Gate and Attestation Enforcement V1

## Why This Is the Highest-Value Next Milestone

### User value

- Users receive installable artifacts that are not only build-valid, but policy-verified and promotion-safe.
- Release confidence increases because trust and rollback evidence are attached to each candidate.

### Business value

- Reduces risk of shipping untrusted or non-compliant artifacts.
- Enables controlled external beta progression and shortens time-to-public RC by removing the primary governance bottleneck.

### Risk reduction

- Closes highest-severity risks already identified in readiness documents (distribution enforcement and attestation depth).
- Makes release channels fail-closed instead of relying on manual interpretation.

### Release readiness impact

- Directly unlocks transition from internal-candidate confidence to external-beta/public-RC eligibility.
- Converts current platform readiness into release readiness.

## Milestone Scope

1. Enforce `otto.release.trust.decide` and `otto.distribution.trust.decide` as hard promotion gates.
2. Add cross-platform attestation checks:
   - Windows signature verification,
   - macOS notarization/staple verification,
   - Linux package/repository signing verification.
3. Emit immutable release evidence bundle for each channel promotion.
4. Require rollback-drill evidence for promote-to-stable eligibility.

## Milestone Exit Criteria

- No artifact is promoted unless trust decisions return allow.
- All channel promotions include passed attestation checks and evidence bundle.
- Stable-channel promotion is blocked without rollback-drill evidence.
- Internal RC1 to external beta transition can be approved without manual gate exceptions.
