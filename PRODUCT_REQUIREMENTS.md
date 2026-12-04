# Maestro Product Requirements

**Foundation:** [MAESTRO_FOUNDATION.md](MAESTRO_FOUNDATION.md) v1.0 Ratification Candidate
**Status:** Product Requirements Candidate
**Scope:** L0 through L3 launch scope; L4 through L6 directional

## 1. Vision

Maestro is an AI Development Environment and an AI Governance Platform for the Otto ecosystem. It lets builders discover, configure, experiment with, evaluate, benchmark, and save Agent Profiles, then lets organizations share, review, promote, compose, deploy, monitor, contain, and retire what they produce.

The Agent Profile is the primary governed object. A workflow is a composition of proven profiles, never a replacement for them.

## 2. Mission

Maestro will make it safe, fast, and evidence-based to discover, configure, test, trust, compose, and operate AI systems across Otto.

## 3. Personas

| Persona | Primary job | Product obligations |
| --- | --- | --- |
| Builder | Turn an idea into a tested profile | Discovery, configuration, sandboxed experimentation, tests, benchmarks, profile saving |
| Reviewer | Determine whether a profile or workflow is evidence-complete | Evidence views, diffs, trust state, review tasks, separation-of-duty controls |
| Approver | Authorize a scoped promotion or deployment | Clear consequence, exact permissions, scope and expiry, audit record |
| Operator | Run and recover production systems | Live status, budgets, incident controls, rollback, kill switch |
| Auditor | Reconstruct and verify decisions | Tamper-evident timeline, immutable versions, approvals, evidence lineage |

Role scope is progressive. The launch experience must remain usable by an individual builder while supporting organizational review.

## 4. User Journeys

### Builder Journey

1. Discover registered providers, models, existing profiles, tools, MCP servers, contexts, and prompts.
2. Configure a profile with a Model Binding, prompts, contexts, tool grants, and security policy.
3. Run in a sandbox with synthetic or explicitly approved data.
4. Inspect prompts, context, tool calls, costs, approvals, and output.
5. Run tests and benchmarks across configurations.
6. Save a private, versioned draft with owner, intended use, prohibited use, and limitations.
7. Share only when required evidence exists.
8. Promote for a stated scope only after reviewer and approver gates.

### Reuse Journey

A team member searches before creating, evaluates existing profiles, compares evidence, creates a scoped draft from an existing version, and retains lineage to the source. Duplicate-capability detection occurs at discovery and profile creation boundaries.

### Governance Journey

The governance system presents current trust state, evidence, ownership, diff, effective permissions, required approvals, policy exceptions, and blocking gaps before each promotion or deployment.

### Workbench-to-Workflow Journey

Only evaluated profiles may become workflow nodes. Building a workflow creates references to immutable profile versions. Workflow-level evidence is created for system interactions and is not inferred from component evidence alone.

## 5. Functional Requirements

### L0 — Foundations

- **F0.1** All capabilities must pass the Capability Existence Check before implementation.
- **F0.2** Each capability must have a declared owner, owner layer, contract, lifecycle, and registry entry.
- **F0.3** Every executable action must originate in a registered command contract.
- **F0.4** Identity, audit, policy skeleton, schemas, and one end-to-end governed command are required.
- **F0.5** Unknown policy or unavailable approval service must fail closed.

### L1 — Discovery and Registry

- **F1.1** Provide unified discovery and search for providers, models, Agent Profiles, agents, tools, MCP servers, contexts, prompts, and knowledge sources.
- **F1.2** Display owner, health, provenance, lifecycle, trust state, and known limitations consistently.
- **F1.3** Discovered resources remain metadata-only until registered.
- **F1.4** Continuous discovery must surface unregistered findings, duplicates, stale entries, drift, and orphaned entries.
- **F1.5** Registration must support private/local drafts and wider shared or promoted scopes.

### L2 — Agent Workbench

- **F2.1** Provide provider and model selection with version pinning and fallback policy.
- **F2.2** Support prompt, context, knowledge, tool, permission, sandbox, budget, and egress configuration.
- **F2.3** Default every new profile to no tools, no data, no network, and no secret access.
- **F2.4** Show effective permissions in plain language before execution.
- **F2.5** Run agents only inside an Otto sandbox with visible status and stop control.
- **F2.6** Preserve prompt, context, tool, approval, output, cost, and policy decisions as a run trace.
- **F2.7** Save draft profiles with owner, intended use, prohibited use, data ceiling, and known limitations.
- **F2.8** Compare configurations with version diffs and side-by-side test results.

### L3 — Evaluation and Evidence

- **F3.1** Create, run, and retain test suites and benchmark runs.
- **F3.2** Record repeat-run variance, cost, latency, model/provider version, environment, and dataset identity.
- **F3.3** Link evidence immutably to exact profile, binding, prompt, context, and tool versions.
- **F3.4** Detect and report provider, model, prompt, tool, context, or policy drift.
- **F3.5** Expose evidence sufficiency and invalidation status before promotion.
- **F3.6** Include adversarial prompt-injection, tool-misuse, permission-boundary, and provider-failure tests.

### L4 — Reuse and Promotion

- **F4.1** Share and promote private profiles through scoped approval.
- **F4.2** Prevent the author from being the sole approver for production promotion.
- **F4.3** Suspend or retire profiles and identify dependent workflows.
- **F4.4** Preserve audit and evidence records after retirement.

### L5 — Workflow Composition

- **F5.1** Add only sufficiently trusted profile versions as workflow nodes.
- **F5.2** Validate typed contracts at workflow edges.
- **F5.3** Bound depth, iteration, cost, and duration.
- **F5.4** Support human gates, checkpoints, resume, replay, rollback, and compensation.

### L6 — Operations

- **F6.1** Stage, monitor, and roll back deployments.
- **F6.2** Display run health, cost, budget, incidents, and containment state.
- **F6.3** Provide run, profile, workflow, and resource kill switches.
- **F6.4** Support SLOs, drift detection, incident response, and retirement.

## 6. Non-functional Requirements

- Local core operation is available without a hosted Maestro service.
- Local, hybrid, and remote execution share command contracts, registry identity, and evidence format.
- Sensitive data leaves local execution only through explicit, visible, policy-checked egress.
- Promoted records are immutable and integrity protected.
- Audit records are tamper-evident and exportable.
- UI interactions are keyboard accessible and screen-reader compatible.
- Command registration and policy behavior are contract tested.
- Provider adapters are isolated from core Maestro logic.
- Long-running operations expose job status and event streams.
- Unknown, degraded, unavailable, and loading states are visually distinct.

## 7. Governance Requirements

- Trust lifecycle transitions require attached evidence.
- Approval is scoped to environment, data class, tool set, and duration.
- Author and approver separation applies to production promotion.
- Agent proposals never count as self-authorization.
- Sub-agent authority is a strict subset of delegator authority.
- Policies are versioned, testable, and enforced at the command-service boundary.
- Waivers are time-boxed and owned.
- One source of truth exists for each governed fact.

## 8. Ecosystem Requirements

- Otto owns infrastructure and fulfills Maestro contracts.
- Maestro owns AI semantics and consumes Otto infrastructure.
- Every capability has an owner layer and a CEC decision.
- No Maestro-private copy of an Otto capability may exist.
- Every command, service, AI entity, and policy is registered.
- Documentation, registry entries, and command contracts are drift-tested.
- MCP servers are adapters over registered command contracts.

## 9. Security Requirements

- Default-deny tool, data, network, filesystem, and spend permissions.
- Explicit approval for consequential command effects.
- Secret values never enter profile definitions or model context.
- Uploaded files and tool output are untrusted data.
- Delegated authority narrows, never widens.
- Execution, audit, and evidence plane boundaries are enforced separately.
- Prompt injection, tool poisoning, supply-chain, exfiltration, and replay scenarios are release gates.

## 10. Success Metrics

| Metric | Intended outcome |
| --- | --- |
| Time to find and evaluate an existing capability | Decrease |
| Duplicate capability and profile creation | Decrease |
| Workbench time from discovery to saved profile | Decrease |
| Evaluation coverage for promoted profiles | Increase |
| Evidence freshness | Increase |
| Approval latency | Decrease |
| Approval rejection or correction rate | Visible and reviewed |
| Incident containment time | Decrease |
| Rollback and recovery success | Increase |
| Offline workbench completion | Supported |
| Otto capability reuse | Increase |

## 11. Product Milestones

| Milestone | Required outcome |
| --- | --- |
| M0 | Governance foundation: command, identity, registry, audit, policy skeleton |
| M1 | Discover and inspect the ecosystem |
| M2 | Configure and execute one sandboxed profile |
| M2.1 | Save and compare profile drafts |
| M3 | Reproducible tests and benchmarks produce profile-linked evidence |
| M4 | Share, review, and promote profiles |
| M5 | Compose evaluated profiles into governed workflows |
| M6 | Deploy, monitor, contain, and roll back production systems |

M0 through M3 form the initial delivery scope. M4 through M6 remain directional until the launch roles and open architecture decisions are ratified.

## 12. Launch Scope and Non-goals

### In scope

- local-first workbench;
- discovery and registry views;
- Agent Profile drafts and evidence;
- sandbox execution;
- command-service integration;
- evaluation and benchmark evidence;
- first promotion lifecycle;
- audit and containment foundations.

### Non-goals

- foundation-model training;
- standalone chat product;
- shadow or private registry;
- direct Maestro APIs bypassing Otto;
- model-output correctness guarantee;
- replacing downstream business systems;
- infrastructure owned by Maestro.

## 13. Open Decisions

The following Foundation decisions require owner ratification before final launch commitments:

- primary launch persona and role set;
- launch-level cloud modes;
- exact registry location and synchronization model;
- minimum local sandbox guarantees;
- data classification model;
- approval triggers and approver rules;
- evidence validity and promotion thresholds;
- budget model;
- profile sharing and ownership scope;
- design-system ownership.
