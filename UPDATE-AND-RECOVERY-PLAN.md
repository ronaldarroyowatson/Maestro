# Update and Recovery Plan

Date: 2026-12-06

## 1) Self-Update Architecture (Otto Core)

OttoUpdate remains the platform update engine and should orchestrate:

- channel/version checks,
- manifest retrieval and validation,
- staged update apply,
- post-update health verification,
- rollback on failed validation.

## 2) Maestro Package Update Architecture

Maestro update path should be Otto-driven:

1. Validate payload and dependencies.
2. Execute Maestro pre-update hook.
3. Apply artifact/config updates.
4. Execute Maestro post-update hook.
5. Run Maestro + command-service health checks.
6. Commit or rollback.

## 3) Plugin/Extension Update Architecture

- Otto manages extension source resolution and compatibility checks.
- Extension updates are version-pinned and policy-gated.
- Failed extension updates should roll back extension state independently when possible.

## 4) Command Contract Update Architecture

- Command schemas are source-of-truth in `otto-command-service`.
- Maestro command manifests consume generated command surfaces.
- Update gates must block deployment when schema/handler parity validation fails.

## 5) Rollback Architecture

Rollback trigger examples:

- post-update health checks fail,
- command-service contract load fails,
- critical runtime paths missing or invalid after update.

Rollback scope:

- Otto runtime binaries/services
- Maestro payload content
- critical config snapshots

## 6) Backup Architecture

Pre-update snapshot set:

- runtime manifests,
- Maestro config roots,
- command-service state relevant to deployment integrity,
- prior version metadata.

Retention policy:

- keep N latest successful snapshots per channel
- keep latest pre-update snapshot until next successful update

## 7) Recovery Architecture

Recovery modes:

1. **Auto-repair mode** (non-destructive remediations)
2. **Rollback mode** (revert to last known good)
3. **Restore mode** (recover from backup snapshot)
4. **Manual mode** (operator-guided when automation fails)

## 8) Observability for Update/Recovery

Every update/recovery run should emit:

- run id
- source/target versions
- applied artifacts
- checks and outcomes
- remediation attempts
- final status

## 9) Required Otto Capability Additions

- explicit `rollback` command family
- explicit `backup/restore` command family
- update transaction API with staged commit semantics
- policy-driven remediation thresholds and escalation
