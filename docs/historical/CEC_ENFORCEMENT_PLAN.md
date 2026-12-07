# CEC_ENFORCEMENT_PLAN

Operational plan to enforce Capability Existence Check (CEC).

## 1) Goals

Make CEC a mandatory engineering control that prevents:

- duplicate capability creation;
- wrong-layer placement;
- direct endpoint bypass;
- unregistered execution surfaces.

## 2) Discovery and Duplication Detection

### 2.1 Capability discovery inputs

1. Repository capability catalog: [CAPABILITY_CATALOG.md](../architecture/CAPABILITY_CATALOG.md)
2. Entity catalog and lifecycle definitions: [ENTITY_CATALOG.md](../architecture/ENTITY_CATALOG.md), [LIFECYCLE_CATALOG.md](../architecture/LIFECYCLE_CATALOG.md)
3. Existing code inventory by feature and service contracts.
4. Registry entries (once Phase 1 completes).
5. ADR decisions and historical supersession markers.

### 2.2 Capability fingerprint model

Each proposed capability must provide:

- name and namespace;
- owner layer candidate (`otto` or `maestro`);
- inputs/outputs schema;
- side effects;
- required permissions;
- risk class;
- consumers.

Fingerprint = normalized tuple of the above fields.  
Duplication detection compares proposed fingerprint to existing catalog/registry fingerprints.

## 3) Reuse Surfacing Mechanism

When a fingerprint match (or high similarity) is found, the proposer gets required outcome options:

1. **Reuse** existing capability
2. **Enhance** existing capability in owner layer
3. **Compose** using existing capabilities
4. **Create** only after rationale and ownership classification

Create requires justification for why Reuse/Enhance/Compose are insufficient.

## 4) Enforcement Controls

### 4.1 Repository tooling

Add scripts/checks:

- `cec:scan` — scan feature/service contracts and produce capability inventory snapshot.
- `cec:check` — compare proposed capabilities in PR to catalog/registry snapshots.
- `cec:owner-check` — verify owner-layer classification and dependency direction.
- `cec:route-check` — detect direct endpoint patterns violating command-contract rules.

### 4.2 CI/CD gates

PR cannot merge unless:

1. CEC record exists for each new capability.
2. Owner-layer classification passes rule checks.
3. Command-contract exposure path is defined.
4. Duplicate match is resolved by Reuse/Enhance/Compose/Create rationale.
5. Required ADR exists for major boundary changes.

### 4.3 Code review policy

Review template additions:

- CEC ID
- Owner layer decision
- Reuse decision
- Command contract references
- Security implications
- Validation plan

### 4.4 Registry enforcement (Phase 1+)

At registration time:

- require owner-layer metadata;
- require fingerprint metadata;
- reject unknown/duplicate identities unless explicitly versioned;
- block execution of unregistered capabilities.

## 5) CEC Record Format

Minimum required record fields:

- `cec_id`
- `capability_name`
- `owner_layer`
- `fingerprint`
- `search_sources`
- `matched_capabilities`
- `decision` (`reuse|enhance|compose|create`)
- `rationale`
- `command_contract_refs`
- `security_impact`
- `adr_ref` (if required)

## 6) Implementation Plan

1. Add CEC record markdown template to repo.
2. Add script to parse records and validate required fields.
3. Add CI check to enforce CEC records for capability-adding PRs.
4. Add duplicate-detection script using capability fingerprint.
5. Add route/owner-layer lint checks.
6. Add registry integration checks once Phase 1 schema is live.

## 7) Success Criteria

- 100% of capability-adding PRs include valid CEC records.
- Duplicate capability introductions trend to zero.
- Owner-layer misplacements are caught before merge.
- Direct endpoint bypass incidents trend to zero.
