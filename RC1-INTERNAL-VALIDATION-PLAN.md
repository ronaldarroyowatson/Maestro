# RC1 Internal Validation Plan

Date: 2026-12-06

## Objective

Validate Maestro Desktop RC1 in real internal usage before public release by exercising installation, update, recovery, and core workflows across representative personas.

## Scope

- Desktop shell: Tauri packaged runtime
- Runtime integration: Runtime Layer bridge + Otto command-service
- Operational paths: install, update, repair, rollback, recovery
- Product workflows: Registry, Prompt Library, Context Library, Workbench, Agent Profiles, Diagnostics, Runtime Status

## Persona Matrix

### 1) Technical User

- **Installation workflow:** installs signed package, verifies launch and command connectivity.
- **Update workflow:** applies preview/stable update path and verifies transactional behavior.
- **Recovery workflow:** validates diagnostics and repair actions after induced runtime misconfiguration.
- **Common tasks:** inspect runtime status, run diagnostics, export logs, verify policy errors are actionable.

### 2) Teacher User

- **Installation workflow:** installs desktop app with minimal setup instructions.
- **Update workflow:** accepts available update and confirms no data-loss in active work.
- **Recovery workflow:** follows guided recovery messages when a workflow call fails.
- **Common tasks:** create prompts/contexts, preview outputs, save workbench sessions.

### 3) Administrator User

- **Installation workflow:** validates policy-safe installation path and trust-gate behavior.
- **Update workflow:** verifies channel governance and release-policy messaging.
- **Recovery workflow:** executes rollback/recovery path and confirms auditability of actions.
- **Common tasks:** review diagnostics, verify policy restrictions, review release channel behavior.

### 4) Power User

- **Installation workflow:** validates launch speed and expected environment initialization.
- **Update workflow:** repeatedly tests update/rollback path under repeated sessions.
- **Recovery workflow:** intentionally triggers edge failures and evaluates recovery latency.
- **Common tasks:** rapid navigation across Registry, Prompt, Context, Workbench, Agent Profiles.

### 5) AI-Assisted User

- **Installation workflow:** verifies AI-assisted setup instructions are accurate and sufficient.
- **Update workflow:** verifies assistant-driven guidance for update/restart/recovery steps.
- **Recovery workflow:** follows AI guidance for diagnostics and confirms outcomes are correct.
- **Common tasks:** end-to-end prompt/context/workbench/profile creation with assistant help.

## Validation Cadence

1. **Day 1:** Clean install + launch + connectivity baseline.
2. **Day 2:** Core workflow execution per persona.
3. **Day 3:** Update, rollback, repair, and recovery scenarios.
4. **Day 4:** Consolidate findings and re-run high-severity failures.
5. **Day 5:** RC1 go/no-go internal recommendation.

## Exit Criteria

- All critical scenarios pass for at least one tester in each persona class.
- No unresolved Sev-1/Sev-2 defects in install/update/recovery paths.
- Runtime bridge and Otto command-service connectivity remain stable across repeated sessions.
- Feedback package completed for all personas.

