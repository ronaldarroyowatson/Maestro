<!-- markdownlint-disable MD013 -->

# Maestro Roadmap

**Foundation authority:** [MAESTRO_FOUNDATION.md](MAESTRO_FOUNDATION.md)
**Requirements:** [PRODUCT_REQUIREMENTS.md](PRODUCT_REQUIREMENTS.md)
**Architecture:** [ARCHITECTURE.md](ARCHITECTURE.md)

## Current maturity

Maestro has an implemented runtime foundation, feature-first modules, discovery, graph/workflow primitives, security support, Otto integration contracts, and validation evidence. It is currently maturing from discovery and runtime stabilization toward the Agent Development Workbench and governed profile lifecycle.

Program readiness update (2026-12-07):

- Windows, macOS, and Linux packaging validation baselines are complete for internal artifact generation.
- Cross-platform CI packaging automation is operational.
- The primary remaining gap is release governance depth (trust-gated promotion + attestation enforcement), not platform packaging capability.

Foundation progress: design tokens, reusable foundation component classes,
the accessible application shell, contract-derived navigation, responsive
navigation, reduced-motion support, and forced-colors support are complete.
Canonical provider/model registry, Prompt Library, and Context Library
vertical slices are complete. They provide reusable identity, version,
lifecycle, repository, event, validation, preview, and application-shell
foundations without managed-agent execution.
Workbench composition sessions and Agent Profile draft management are complete
as non-executing domains, including exact Prompt/Context references and
command-service-backed profile draft lifecycle. Agent Profile draft branching,
version lineage metadata, and promotion-readiness inspection are also
implemented in the non-executing profile domain.
The canonical [MAESTRO-DOMAIN-MODEL.md](MAESTRO-DOMAIN-MODEL.md) also
separates Maestro's Agent Profile and registry architecture from historical
Otto-era content and display-management assumptions.

The roadmap is phased by the Foundation maturity model. A level is complete only after implementation, tests, failure-mode checks, edge-case checks, documentation, and known limitations are recorded.

Agent architecture prerequisite: managed-agent runtime and production
promotion remain blocked until the Agent Architecture, Agent Profile Standard,
Agent Creation Process, reference profiles, and ratification recommendation
are approved.

## Phase 1 — Discovery

Outcome: the ecosystem registry is the visible source of available AI resources.

- complete continuous discovery and duplicate detection;
- register providers, models, agent types, tools, MCP servers, contexts, prompts, and profiles;
- expose owner, health, provenance, lifecycle, and trust state;
- route discovery behavior through Otto command contracts;
- identify unregistered findings and drift.

Exit gate: resources are visible with owner, health, and trust state; unregistered resources cannot execute.

## Phase 2 — Configuration

Outcome: builders assemble versioned Agent Profile drafts safely.

- deliver the workbench resource and profile editor;
- add prompt, context, knowledge, tool, permission, sandbox, and budget configuration;
- show effective permissions before run;
- default to default-deny permissions;
- save drafts with owner and intended-use metadata.

Exit gate: a profile is saved as a versioned draft and effective permissions resolve correctly.

## Phase 3 — Experimentation

Outcome: builders can run fast, visible, sandboxed trials.

- add governed chat and file handling;
- show prompt, context, tool-call, cost, and approval trace;
- enforce stop, budget, network, path, and credential boundaries;
- preserve run state and evidence;
- support reset and configuration branching.

Exit gate: one profile, tool, and governed run complete end to end through registered commands.

## Phase 4 — Evaluation

Outcome: profile behavior is repeatable and evidence-linked.

- add test suites and golden datasets;
- add benchmark, cost, latency, and repeat-run variance views;
- add prompt-injection and tool-misuse suites;
- invalidate evidence on binding, prompt, tool, context, or policy changes;
- compare profiles and bindings.

Exit gate: reproducible evidence links to exact profile and binding versions.

## Phase 5 — Agent Profiles

Outcome: tested profiles become shared, governed assets.

- implement trust lifecycle transitions;
- add sharing and scoped approval;
- enforce owner and separation of duties;
- add drift detection and re-evaluation triggers;
- add suspension and retirement.

Exit gate: another team can reuse a promoted profile without duplicating it.

## Phase 6 — Workflow Composition

Outcome: proven profiles compose into governed workflows.

- add workflow nodes that reference profile versions;
- validate typed edge contracts;
- add human gates, checkpoints, resume, replay, and rollback;
- evaluate workflows as systems;
- enforce workflow-level authority and budgets.

Exit gate: an evaluated workflow is contained and recoverable.

## Phase 7 — Governed Execution

Outcome: approved workflows deploy through staged change control.

- add environment-scoped approval;
- add staged rollout and rollback;
- enforce service identities and credential injection;
- add deployment evidence and audit linkage;
- add workflow kill and containment controls.

Exit gate: production execution is approved, auditable, reversible, and bounded.

## Phase 8 — Operations

Outcome: production systems are observable and recoverable.

- add live health, cost, incident, and SLO views;
- add provider and model drift detection;
- add incident containment and recovery runbooks;
- add cost control and budget enforcement;
- add retirement and dependency impact analysis.

Exit gate: an operator proves stop, contain, recover, and retire operations.

## Cross-cutting tracks

Every phase advances:

- security and policy;
- evidence and quality;
- observability and audit;
- accessibility and UX;
- Otto registry and command contracts;
- documentation and ADRs.

## Sequencing constraints

- Do not schedule workflow composition before profile evidence exists.
- Do not defer security foundations until operations.
- Do not implement direct APIs or Maestro-private infrastructure.
- Build thin vertical slices; deepen only after the slice passes end-to-end and failure-mode validation.
- Record waivers, owners, expiry, and ADR decisions for every deviation.

## Immediate next milestone

The next program milestone is:

- [Distribution Trust-Gate and Attestation Enforcement V1](docs/governance/NEXT-PROGRAM-MILESTONE.md)

This milestone is prioritized because it yields the highest release-readiness gain by converting validated cross-platform packaging into governed promotable releases.
