<!-- markdownlint-disable MD013 -->

# MAESTRO_FOUNDATION.md

> Source: MAESTRO_PRODUCT_FOUNDATION 1.0.docx
> Status: Ratification Candidate v1.0
> Issued: 2026-12-02

## Document Conversion Notes

This Markdown file is the repository-converted authoritative source for Maestro Foundation v1.0. Section and decision conflicts must be resolved through ADR and Foundation amendment processes.

Otto Ecosystem • Maestro Platform

MAESTRO_FOUNDATION.md

Conceptual foundation for all Maestro governance documentation

Version 1.0 (Ratification Candidate) • Issued: 2026-12-02 • Prepared for: Ronald Arroyo-Watson • Prepared by: Foundation Review Board • Status: For ratification before PRD, ARCHITECTURE, DESIGN_SYSTEM, SECURITY and AI_AGENT documents are written

### Contents

1.0 Executive Summary 2

2.0 Product Vision 3

3.0 Product Mission 3

4.0 Problem Statement 4

5.0 Ecosystem Strategy 5

6.0 Otto First Principle 6

7.0 Command Service Philosophy 7

8.0 Governance Philosophy 9

9.0 Security Philosophy 10

10.0 User Experience Philosophy 11

11.0 Agent Philosophy 12

12.0 Workflow Philosophy 14

13.0 Product Maturity Model 15

14.0 Core Architectural Principles 18

15.0 Core Product Principles 19

16.0 Core Security Principles 19

17.0 Core Development Principles 20

18.0 Pragmatic Programmer Alignment 21

19.0 Strategic Risks 22

20.0 Strategic Opportunities 24

21.0 Questions That Must Be Answered Before Finalizing Product Requirements 25

22.0 Recommendations For Product Requirements 26

23.0 Recommendations For Architecture 27

24.0 Recommendations For Design System 27

25.0 Recommendations For Security Documentation 28

26.0 Recommendations For AI Agent Governance 29

## 1.0 Executive Summary

Maestro is both an AI Development Environment and an AI Governance Platform for the Otto ecosystem. It is the place where builders discover, assemble, experiment with, test and refine agents, and the place where organizations govern, secure, orchestrate and operate the systems that result. It is not a chat client, an agent runner or a workflow canvas; each of those is a surface or capability within a larger platform. Otto is the infrastructure platform and Maestro is the AI capability platform: Otto owns infrastructure, Maestro owns intelligence. Existing Otto planning positions Otto as the reusable platform substrate (installation, registry, discovery, state, events and runtime services) and Maestro as the product layer for authoring, operations and policy control, with infrastructure logic in Otto services, AI domain logic in Maestro modules and the UI limited to presentation.

This review board reached nine headline conclusions:

Maestro is a development environment first and a governance platform second in the order users experience it, and both at once in design. Builders must be free to explore, experiment and refine before governance becomes relevant; governance and security then apply progressively as work is shared, promoted and deployed. The balance is explicit: freedom inside a sandbox, rigor at every boundary.

The Agent Profile, not the workflow, is the primary object. A profile is a versioned, signed, testable and promotable bundle of provider, model, prompts, context, knowledge, tools, permissions, policy and evidence. Workflows become compositions of proven profiles.

Governance is the product; execution is a privilege granted by governance. Every resource moves through a trust lifecycle (discovered, registered, classified, evaluated, approved, deployed, monitored, retired) and nothing runs outside it.

Otto First must be enforceable, not aspirational. A capability-existence check becomes a blocking gate in design review, in the registry, and in agent tooling.

The Command Service is the only door. Commands are declared once as typed, policy-annotated contracts; CLI, API, UI and agent tool surfaces are generated from them. Direct endpoints and Maestro-private copies are defects. This matches the existing Otto rule that all commands, operations and backend logic flow through the command-service layer.

The 15-stage maturity model should be restructured into five tracks and gated phases, because it mixes capability discovery, authoring, assurance and deployment in one line, and it omits identity, policy, observability, versioning and rollback.

The Agent Development Workbench is the primary MVP experience and the tracer bullet. It lets a builder discover resources, configure, chat, test, benchmark, compare and save profiles, exercising every layer end to end at low blast radius and producing the evidence model that future workflows depend on.

Three further foundation principles complete the picture. Humans and agents collaborate, with agents proposing and humans authorizing; Maestro is local-first, cloud-capable and not cloud-required; and Maestro is registry-first, so that anything not registered does not exist for execution or governance. Together with a supporting operating-system metaphor for AI capabilities, these principles are ratified in Sections 13 through 15 and 22.

Otto owns infrastructure; Maestro owns intelligence. Every capability has one primary owning layer, decided by classifying it as infrastructure or AI capability before anything is built. This boundary keeps AI semantics out of Otto and infrastructure concerns out of Maestro, and is ratified in Sections 16 through 18. Maestro declares its infrastructure needs as contracts, Otto fulfills them, and Maestro consumes the result.

Sections 13 through 15 establish the collaboration, local-first and registry-first principles; Sections 16 through 18 define the platform responsibility, boundary and ownership rules between Otto and Maestro; Sections 19 through 23 describe the pillars, builder journey, product metaphors and workbench; Sections 24 and 32 through 38 contain the concrete decisions, open questions, downstream-document guidance and ratification summary. Items marked Decision Needed require owner ratification before any PRD is drafted. Nothing in the added emphasis on building and experimentation weakens the governance or security requirements elsewhere in this document.

## 2.0 Product Vision

A user, or an organization, can answer five questions about any AI capability in the Otto ecosystem at any moment: what exists, whether it can be trusted, whether it works, what it is allowed to do, and what it is doing now. Maestro makes AI capabilities as discoverable, inspectable and governable as packages, services and infrastructure are in mature engineering organizations.

The long-term vision is a governed capability marketplace inside Otto in which models, agents, tools, MCP servers, knowledge sources, prompts and workflows are first-class registered assets with provenance, evaluation evidence, permissions and lifecycle state. Execution, from a single test chat to a deployed multi-agent system, is simply the act of exercising governed assets.

## Two identities, one platform

The first draft of this vision over-weighted governance and operational control. Governance only becomes relevant once something worth governing exists, and that something is created by people who must first build, explore, experiment with and refine agents. Maestro therefore has two inseparable identities.

Maestro as an AI Development Environment. A workspace in which a builder discovers providers, models, agents, tools, MCP servers and contexts, assembles them into an agent, converses with it, tests it, benchmarks it, compares variants and iterates quickly. The experience should feel exploratory, fast and forgiving, with safe defaults that never get in the way of curiosity.

Maestro as an AI Governance Platform. A control plane in which organizations register, evaluate, approve, secure, orchestrate, deploy and operate what builders produce, with evidence, auditability, containment and recovery.

How the two relate. The development environment generates the artifacts and evidence; the governance platform decides what those artifacts are trusted to do. Governance is not a gate at the entrance of the workbench. It is a set of boundaries that appear as work moves from private experiment to shared profile to production system. Security is the exception: sandboxing, default-deny permissions and secret protection apply from the very first experiment, because they are what make free exploration safe.

## Vision tests

Could a new team member find, evaluate and safely use an existing agent in under ten minutes, without creating a duplicate?

Could an auditor reconstruct exactly which configuration, tools, data and approvals produced a given output six months ago?

Could an operator halt, contain and roll back a compromised agent from one screen?

Could a builder go from an empty workspace to a configured, tested and saved agent profile in a single sitting, without ever leaving the platform or touching a security setting they did not understand?

## 3.0 Product Mission

Mission: Make it safe, fast and evidence-based to discover, configure, test, trust, compose and operate AI systems across Otto, by governing what exists rather than building what already exists.

Maestro delivers on this mission through four responsibilities:

Know: maintain an authoritative, continuously updated view of every AI resource and its health, trust and lineage.

Shape: provide governed configuration of agents, contexts, prompts, tools, permissions and policy.

Prove: test, evaluate and benchmark configurations and retain the evidence.

Control: orchestrate, approve, contain, observe and recover running systems.

Non-goals. Maestro does not train foundation models, does not host its own copies of Otto capabilities, does not own business logic for downstream products, and does not guarantee correctness of model output. It guarantees process, visibility and containment.

## 4.0 Problem Statement

AI capability today is fragmented across providers, models, agents, tools, MCP servers, knowledge sources, prompts, workflows and integrations. Users must discover each manually, then individually judge safety, effectiveness, compatibility and production readiness. Most platforms skip this governance step and move directly to execution.

## Problem decomposition

| Problem class | Manifestation | Consequence | Maestro response |
| --- | --- | --- | --- |
| Discovery | Resources scattered across repos, vendors, local installs | Duplication, shadow AI | Continuous discovery into a single registry |
| Trust | No provenance or vetting of tools, MCP servers, prompts | Supply-chain and injection exposure | Trust tiers, signing, review and quarantine |
| Effectiveness | Anecdotal judgment of quality | Unmeasured regressions, wasted spend | Evaluation and benchmark evidence tied to versions |
| Compatibility | Unknown interactions between model, prompt, tools, context | Fragile systems | Declared capability and contract matching |
| Operations | No audit, approval, rollback or cost control | Operational and compliance risk | Lifecycle states, approvals, audit trail, kill switch |
| Change | Silent model or provider drift | Behavior changes nobody noticed | Pinning, drift detection, re-evaluation triggers |

A seventh problem is internal to the ecosystem: without a governing layer, Otto repositories will independently create overlapping commands, agents and integrations, and documentation will diverge. Maestro must govern the ecosystem that builds it, which is why this foundation exists before the PRD.

## 5.0 Ecosystem Strategy

Maestro is a tenant of the Otto ecosystem, not its owner. Existing Otto plans divide responsibility: Otto provides platform services such as installation, registry, discovery, state and checkpointing, runtime, health, performance and event-bus services; Maestro provides the product layer of builders, monitors, explorers, an API gateway and a policy and orchestration domain. This foundation adopts that boundary and sharpens it with the Platform Responsibility Principle (Section 16.0): infrastructure belongs to Otto and AI semantics belong to Maestro. Where an existing Otto service already carries AI-specific concepts (for example graph, workflow, context or capability-classification services), it is treated as generic infrastructure only to the extent it stays free of AI semantics. Decision Needed: review those services and either keep them generic or migrate their AI-specific parts to Maestro.

Maestro owns intelligence, not infrastructure. If a capability is infrastructure (installation, storage, registration, logging, sandbox enforcement, discovery plumbing, schemas hosting), it belongs to Otto and Maestro consumes it. If a capability requires understanding what a provider, model, agent, prompt, context, workflow or trust record is, it belongs to Maestro.

Maestro owns the governance record. Trust state, approvals, evaluation evidence, profile lineage and audit linkage are Maestro domain concepts, stored through Otto state services.

Maestro owns the human experience of governance. It is the control surface where capabilities are seen, judged, approved and operated.

## Ownership boundary

| Concern | Owner | Maestro role |
| --- | --- | --- |
| Discovery infrastructure: scanning, scheduling, resource detection | Otto | Consume, trigger and display; supply AI-specific detectors and classification of discovered AI resources |
| Registry infrastructure: storage, registration mechanism, versioning, health plumbing | Otto | Define and register AI entity types and their schemas; never reimplement storage or registration |
| Sandboxing and path isolation | Otto sandbox engine | Require, configure and visualize; never reimplement |
| Event, telemetry and diagnostics schemas | Otto event-schema repository | Emit and consume only registered schemas |
| AI entities (providers, models, agents, tools, MCP servers, contexts, prompts), Agent Profile, trust lifecycle, approvals, evaluation evidence | Maestro | Own, version and publish contracts |
| Command, API and service registration | Otto command service | Register Maestro commands and services; never publish endpoints directly |

The existing Otto sandbox engine and event-schema repository are already described as the isolation and single-source-of-truth contract layers for agents, tools and observability. Maestro should depend on them as first-class infrastructure. Decision Needed: confirm that Maestro owns the definition of the profile, trust and evaluation schemas, and that they are hosted and versioned through Otto's shared schema infrastructure rather than copied into Maestro.

## Otto First means reuse, classification and contribution

Otto First is not merely a reuse rule, and it does not mean that every missing capability belongs in Otto. A platform that only reuses will stall the moment a needed capability is missing, and it will be tempted to build that capability privately in the wrong place. The full rule has two branches.

Reuse when possible. If the capability exists in Otto, use it, extend it if necessary, and expose it through Maestro.

When the capability is missing, classify it and build it in its owning layer. Determine whether it is infrastructure or an AI capability. Infrastructure is created or extended in Otto; AI capability is created or extended in Maestro. Then register it, document it, expose it through the command service and integrate it, following the classification procedure in Section 6.0.

The second branch is as binding as the first. A missing capability is never a license to create a private copy, an unregistered shortcut, or an implementation in the wrong layer.

## Maestro strengthens the ecosystem

Maestro is an active contributor to the ecosystem, not a passive tenant. Every gap that Maestro surfaces becomes an opportunity to improve the shared platform, and success is measured partly by what the ecosystem gains, not only by what Maestro ships.

Gap discovery. Builders and the Capability Existence Check expose missing capabilities; each recorded Create outcome is classified as infrastructure or AI capability and routed to its owning layer.

Contribution path. Infrastructure gaps become Otto contributions; AI capability gaps are built in Maestro. Either way the new capability is registered, documented and covered by contract tests before anything depends on it.

Registry enrichment. Discovery, trust, evaluation and benchmark results flow back into the registry so every Otto product benefits from what Maestro learns.

Reusable output. Saved agent profiles, prompts, evaluation suites and test datasets become registered ecosystem assets, discoverable by other products.

Standards leadership. Maestro proposes and exercises shared contracts (profiles, evidence, trust records) so that other Otto products adopt one vocabulary instead of inventing their own.

## 6.0 Otto First Principle

Statement. No new repository, package, module, service, API, command, tool, workflow, provider integration or agent capability may be created until the Otto ecosystem has been searched and the result recorded.

Challenge. As written, the principle is a good intention with no enforcement point, and it has two weaknesses. First, it relies on someone knowing what exists, which requires the registry to be authoritative; an incomplete registry turns the rule into a rubber stamp. Second, it does not define what counts as the same capability, so teams can claim novelty through naming. The strongest form is a gate with a defined test.

## Capability Existence Check (CEC)

Declare. The proposer states the capability in contract terms: inputs, outputs, side effects, required permissions.

Classify. The proposer classifies the capability as Infrastructure or AI Capability using the procedure below.

Search. The registry is queried by capability classification and by contract similarity, not by name.

Decide. Outcome is one of Reuse, Extend, Compose, or Create. Each outcome is recorded.

Place. The capability is placed in its owning layer: infrastructure in the most appropriate Otto location, AI capability in Maestro. Within Otto, placement is chosen by consumer breadth: if a second Otto product could plausibly use it, it is not placed in Maestro.

Register, document, expose. Registration through the command service and registry is part of definition of done.

## Resolved contradictions and refinements

Create versus never duplicate. Reuse is the default, but Extend must not create a god-module. The test is orthogonality: extending is valid only when the change is cohesive with the capability's existing purpose; otherwise Compose a new capability.

External capabilities. The principle also applies to third-party tools and MCP servers. An external capability is Registered and wrapped, never copied.

Exceptions. Allowed only through a time-boxed, recorded waiver with an owner and an expiry, treated as technical debt.

Enforcement. The CEC record is required by pull-request checks, by the registry on registration, and by agent instructions, so coding agents cannot skip it.

## Capability classification procedure

Where the Capability Existence Check concludes that a capability is missing, the following steps decide where it belongs. They are explicit guidance for architects and AI coding agents.

Step 1: Classify. Decide whether the missing capability is Infrastructure or an AI Capability. Apply the litmus test in Section 17.0: would it make sense in a product that contains no AI? If yes, it is infrastructure. If it needs to know what an agent, model, prompt, context, workflow or trust record is, it is an AI capability. If it is both, split it.

Step 2: Infrastructure. Create or extend it within Otto.

Step 3: AI Capability. Create or extend it within Maestro.

Step 4: Register and document. Register and document it according to ecosystem governance requirements, record the classification and rationale, and expose it through the command service.

Nothing in this procedure permits a capability to be created in the wrong layer for convenience. A disputed classification is resolved by an ADR (Section 18.0).

## 7.0 Command Service Philosophy

Principle. Capabilities are expressed once, as registered command contracts. Every interface, whether CLI, REST, UI action or agent tool, is a generated projection of that registry. Existing Otto rules already forbid creating CLI commands, REST endpoints or API routes directly, and forbid backend logic in UI repositories. This foundation determines the strongest architectural expression of that rule.

## Strongest expression: the Command Contract Registry

A command is a declarative, versioned contract, not a function exposed on a route. Each contract carries:

Identity: namespace, name, semantic version, owning module, lifecycle state.

Typed input and output schemas, error taxonomy, and idempotency semantics.

Required permissions, risk class, approval requirement and side-effect declaration (read, write, external, destructive).

Audit and telemetry behavior, plus rate limits, cost and timeout policy.

Dry-run and simulation support, and rollback or compensation behavior.

The service layer then provides, once and uniformly: validation, authentication and authorization, policy evaluation, approval interception, sandbox selection, dispatch, audit emission, and generated surfaces.

## Consequences

Agent tools are commands. An agent's tool grant is a grant of command contracts. This unifies human and agent permission models and makes least privilege measurable.

MCP servers are adapters. External MCP tools are registered as commands behind adapter contracts, so they inherit the same policy, approval and audit path.

One policy enforcement point. Governance cannot be bypassed by a repository that forgot to apply it.

Deprecation and compatibility become a registry concern with automated consumer impact analysis.

## Gaps identified

The command service becomes a critical single point of failure and of privilege. It needs its own threat model, a minimal trusted core, and a documented degraded mode.

Streaming, long-running and interactive operations must be modeled (job handles, event streams), not only request and response.

Generated surfaces must still permit curated UX; generation is for consistency, not for product design.

## Ownership of the command layer

The command service is infrastructure and belongs to Otto: command and API registration, validation, dispatch, authorization hooks, approval interception, audit emission and surface generation. Maestro owns the AI-specific commands registered through it, including their schemas and the AI meaning of their risk, such as exposure to prompt injection or the effect on an agent’s authority. The command service must not learn what an agent or a prompt is; it enforces contracts that Maestro defines.

## 8.0 Governance Philosophy

Governance in Maestro is an active system with state, evidence and automation, not a set of documents. Its purpose is to make the safe path the easiest path.

## Resource trust lifecycle

| State | Meaning | Allowed activity |
| --- | --- | --- |
| Discovered | Found, unverified | Metadata viewing only |
| Registered | Identified with owner and contract | Inspection |
| Sandboxed | Classified, isolated trial | Workbench tests with synthetic data |
| Evaluated | Evidence attached | Workbench use with approved data |
| Approved | Reviewed for a stated scope | Use in workflows within that scope |
| Production | Monitored and owned | Deployment under change control |
| Suspended / Retired | Contained or end-of-life | None, with preserved audit trail |

## Governance rules

Policy as code. Policies are versioned, testable and enforced by the command service, not by convention.

Evidence over opinion. Promotion between states requires attached evaluation, security and review artifacts.

Scoped approval. Approval is per scope (data class, environment, tool set), never global trust.

Separation of duties. The author of a profile cannot be the sole approver of its promotion to production.

Governance without friction. Low-risk work in a sandbox should need no approval; friction scales with risk and blast radius.

Single source of truth per fact. Each rule lives in exactly one governance document; others link to it.

The principal governance risk is bureaucracy that users route around. Therefore every control must be paired with a fast path and a measure of the friction it adds.

## Ownership of governance mechanisms

Governance is split along the same boundary. Otto owns the enforcement infrastructure: permission frameworks, sandbox enforcement, secure storage, audit logging and telemetry. Maestro owns the AI governance semantics: trust states, evidence requirements, approvals for AI changes, policies about AI behavior and the evaluation of agents. Maestro defines what must be enforced; Otto enforces it.

## 9.0 Security Philosophy

The design baseline is an assume-breach posture: agents may be compromised or manipulated through prompt injection, tools may be malicious, workflows may be unsafe, providers may fail or change behavior, and users will make mistakes. Security is therefore a property of the architecture, not a feature layer.

## How the six security concepts shape the foundation

| Concept | Foundational implication |
| --- | --- |
| Least privilege | Default deny. A profile starts with zero tools, zero data and zero network. Permissions are granted per command contract, scoped by path, data class, host and duration, and expire. |
| Explicit approval | Risk-classed commands (write, external, destructive) require human approval showing exact arguments and effect. Approvals are specific, time-bound and not inheritable by sub-agents. |
| Visibility | Every prompt, context item, tool call, result and policy decision is observable in real time, with no hidden system behavior. |
| Auditability | Append-only, tamper-evident records link output to exact profile version, model version, context hashes, approvals and identity. |
| Containment | Execution happens inside Otto sandbox boundaries with path isolation; network egress, cost and token budgets are enforced externally to the agent; a kill switch exists at run, profile and resource level. |
| Recovery | Profiles and workflows are versioned and immutable once promoted; rollback, run checkpoints and compensating actions are designed in from the first command contract. |

## Threat classes the foundation must name

Prompt injection through retrieved context, files and tool output (all external content is untrusted data, never instruction).

Malicious or compromised tools and MCP servers, including supply-chain substitution and tool description poisoning.

Privilege escalation through tool chaining and sub-agent delegation (confused deputy).

Data exfiltration through permitted channels, and secret exposure in prompts, logs and profiles.

Provider-side change or outage, model drift, and cost runaway.

Insider error and over-broad approvals.

The sandbox engine already defines scope validation, approval enforcement, path isolation, recoverability and audit metadata for agents, tools and MCP usage. Maestro should compose with it rather than build parallel isolation.

## 10.0 User Experience Philosophy

The interface is a control room, not a chat window. Its first job is orientation: users should never have to infer state. The eight stated qualities are expanded below into testable design commitments.

## Seven questions every screen must answer

| Question | Design commitment |
| --- | --- |
| What exists? | Unified, searchable registry with consistent cards, filters by type, trust state and owner. |
| What changed? | Version diffs for profiles, prompts and policies; drift and change feed; visible "modified since last evaluation" markers. |
| What is connected? | Dependency and relationship views from profile to tools, contexts, providers and downstream workflows. |
| What is trusted? | One trust badge vocabulary, used identically everywhere, linking to evidence. |
| What can execute? | An effective-permissions view that resolves all grants into plain language before a run. |
| What requires approval? | Pre-flight summary listing every approval a configuration will trigger, with an inbox for pending requests. |
| What is running? | Live run list with status, cost, budget remaining and a persistent stop control. |

## Principles and tensions

Progressive disclosure resolves power versus low-clutter. Defaults are simple; depth is one click away; risk information is never hidden for the sake of simplicity.

Safety is never a dark pattern. Warnings are specific and rare so they stay meaningful; approval prompts show concrete consequences rather than generic confirmation.

Consistency through a design system with shared components for trust, risk, diff, approval and status. UI contains no business logic and calls only generated command surfaces.

Honest states. Loading, degraded, unavailable and unknown are distinct and visible; the UI never implies safety it has not verified.

Accessibility and keyboard operation are requirements for an operational tool.

Roles. At least builder, reviewer, approver, operator and auditor views must be considered, as one person's workbench is another's review queue.

## 11.0 Agent Philosophy

The proposal that the primary object is an Agent Profile rather than a workflow is strong, and this review adopts it with expansions and corrections.

## Why it is right

It is the smallest unit that can be meaningfully tested, benchmarked, approved and reused.

It separates concerns: the profile defines who the agent is and what it may do; the workflow defines how profiles collaborate.

It gives governance a stable noun to attach evidence, trust state and ownership to.

It makes the workbench the proving ground and the workflow builder a composition layer.

## Flaws in the proposed model and corrections

| Issue | Correction |
| --- | --- |
| Provider and Model are listed as peers of the profile, implying a profile is bound to one model. | Separate the Profile Definition (intent, prompts, tools, policy) from Model Binding (provider, model, parameters). A profile should be evaluable across several bindings, and a binding change must invalidate evidence. |
| Evaluations and benchmarks listed as profile contents. | They are evidence records about a specific profile version and binding, stored by reference, never edited in place. |
| Mutable profile. | Profiles are versioned; a promoted version is immutable and content-addressed. Editing creates a draft. |
| Permissions and policy embedded as free text. | Permissions are references to command contracts and policy modules, resolved at run time against current policy; profile grants can only narrow organizational policy, never widen it. |
| Agent is conflated with its configuration. | Distinguish Agent Type (runtime and capability class, such as a coding agent or retrieval agent), Profile (configured, governed), and Instance (a running execution with state). |
| No identity or ownership. | Every profile has an owner, a service identity used for audit and authorization, and a lifecycle state. |

## Agent Profile logical model

| Component | Content | Governance |
| --- | --- | --- |
| Identity and metadata | Id, name, owner, purpose, intended and prohibited use, data classification ceiling | Required; reviewed on promotion |
| Agent type reference | Registered runtime and capability class | Registry reference |
| Model binding | Provider, model, version pin, parameters, fallback policy | Change invalidates evidence |
| Prompts | Versioned references to prompt assets | Diffed, tested, trust-tiered |
| Contexts and knowledge | References with source, freshness and classification | Data-class policy applies |
| Tool grants | Command contract references with scoped permissions and approval modes | Least privilege, expiry |
| Security policy | Sandbox profile, egress, budgets, approval rules, containment settings | Can only narrow org policy |
| Evidence | Test suites, evaluation and benchmark results, review records | Immutable, version-linked |
| Lifecycle | Draft, evaluated, approved, production, suspended, retired; lineage to parent profile | Gated transitions |

## Agent principles

Agents are untrusted principals operating under delegated, revocable, auditable authority.

An agent never holds credentials; the command service injects scoped, short-lived access at execution.

Delegation to sub-agents can only narrow, never widen, authority.

Agent output is data and must be validated before being used as input to a privileged action.

Profiles must declare their uncertainty: intended use, known limitations and failure modes.

## Ownership of agent concepts

Agent Types, Agent Profiles, Instances, prompts, contexts and evaluations are Maestro concepts. Otto does not understand them. Otto stores, versions and registers them as typed entries and runs them inside its sandboxes, using schemas and contracts that Maestro defines.

## 12.0 Workflow Philosophy

Workflows are second-order: compositions of proven Agent Profiles, deterministic steps and human gates. Workflow semantics (nodes that reference profiles, trust requirements, contracts at edges and AI-aware evaluation) belong to Maestro. Existing planning describes a graph-based orchestration platform with a workflow runtime, state and checkpoint service and an event bus. Those mechanisms are consumed from Otto as generic execution, state and event infrastructure, and must not carry AI concepts. This foundation constrains how they are used.

Promotion, not drawing. Only profiles at or above a required trust state may become workflow nodes. A node references a profile version and does not copy it.

Contracts at edges. Node inputs and outputs have typed schemas; free-text handoffs are untrusted and validated.

Evidence composes imperfectly. Two individually evaluated profiles are not an evaluated system; workflows need their own tests and benchmarks, including failure injection.

Authority is the intersection. A workflow's effective permissions never exceed those of the least-privileged element required for each step; there is no ambient authority between nodes.

Determinism where possible. Prefer deterministic nodes and explicit routing to agent-decided routing; bound loops, depth, cost and time.

Human gates are first-class nodes, with timeouts and defined fallback behavior.

Checkpoint, resume, replay and rollback are required capabilities, and every run is reproducible from recorded versions and inputs.

Deployment is a governed change, with environments, staged rollout, monitoring, SLOs, and a kill switch.

## 13.0 Human-AI Collaboration Philosophy

Maestro assumes that humans and AI agents build systems together. Agents are capable collaborators that discover, analyze, draft and test at a speed no person can match. Humans remain the accountable authority. The platform is designed so that the partnership is productive by default and safe by construction.

## Foundational statements

Humans remain accountable for outcomes. Every profile, workflow, policy and deployment has a named human owner. Accountability cannot be delegated to an agent, and it cannot be diluted by saying an agent decided.

Agents assist; they do not authorize. Agents can propose changes. Agents cannot self-authorize changes, approve their own proposals, or approve another agent's proposals in a way that counts as authorization.

Human approval remains authoritative. An approval is a recorded act by an identified human (or by a policy that a human previously approved, within its stated scope and expiry).

Collaboration is preferred over unchecked autonomy. Autonomy is a bounded privilege earned through evidence and granted by people, never a default.

## Where agents help

| Activity | What agents contribute | What humans retain | Control in the platform |
| --- | --- | --- | --- |
| Discovery | Scan the registry and ecosystem, summarize candidates, flag duplicates and gaps | Choosing what to adopt | Read-only access; results labeled as suggestions |
| Architecture | Draft designs, compare options, identify coupling and Otto reuse opportunities | Deciding the architecture and recording the ADR | Proposals carry rationale and Capability Existence Check results |
| Tool evaluation | Probe tools and MCP servers in a sandbox, summarize behavior, risks and side effects | Granting trust and tier | Evaluation runs in quarantine; findings become evidence, not approvals |
| Workflow generation | Propose workflow graphs from intent, using only registered, sufficiently trusted profiles | Reviewing, editing and accepting the workflow | Generated workflows are drafts; node trust requirements still apply |
| Testing | Generate test cases, adversarial prompts and regression suites; summarize failures | Judging whether the evidence is sufficient | Generated tests are reviewed before counting as evidence |
| Ecosystem growth | Identify missing capabilities, classify them, draft contributions to the owning layer, keep documentation aligned | Approving new capabilities and their placement | Contributions pass the same CEC, registration and review gates as human work |
| Change proposals | Propose edits to prompts, configurations, permissions and policies with diffs and evidence | Approving, modifying or rejecting | Proposal object required; no direct write path |

## Proposal, not authorization

Every agent-originated change takes the form of a change proposal: a diff against a specific version, the rationale, supporting evidence, the risk class, any permissions the change would require, and an expiry. Proposals are inert until a human accepts them. Accepting creates a new draft version that attributes both the proposing agent and the approving human. Specific rules follow from this.

An agent may never propose, and then itself approve, a widening of its own permissions. Proposals that expand an agent's authority are flagged and require elevated review.

Review by another agent is advisory. It can inform a human decision but does not satisfy an approval requirement.

Pre-authorized autonomy is permitted only as a human-approved policy with a defined scope, budget and expiry. It is human authority exercised in advance, and it is revocable.

The origin of every change (human, agent, or mixed) is recorded and visible.

## Influence on the platform

| Area | Influence of the collaboration philosophy |
| --- | --- |
| UX | Agents appear as visible collaborators, not hidden automation. Suggestions are clearly distinguished from decisions. Review surfaces show proposals as diffs with evidence and one-step accept, edit or reject. Provenance (human, agent, mixed) is shown on every artifact. |
| Governance | Ownership by a named human is mandatory. Proposals enter the same lifecycle and approval paths as human changes. Separation of duties applies to agents as principals: the proposer cannot be the approver. |
| Security | Agents are untrusted principals even when helpful. Proposal channels are the only write path, so a compromised or manipulated agent can propose but cannot act. Approval prompts must resist automation bias by showing concrete consequences. |
| Workflows | Agents may draft workflows and propose optimizations; humans own the graph. Human gates are first-class nodes, and agent-generated workflows are drafts until reviewed and evaluated as systems. |
| Agent development | Agents assist builders in the workbench: suggesting prompts, generating tests, comparing configurations. Every suggestion is a proposal that the builder can accept, edit or discard. Evidence that an agent produced is labeled as such. |
| Ecosystem growth | Agents help find gaps and draft contributions to the owning layer, which accelerates growth, but new capabilities still require the Capability Existence Check, classification, registration and human approval. |

## Risks and counter-measures

Rubber-stamping and automation bias. Humans may approve agent proposals without scrutiny. Counter-measures: risk-scaled review depth, diffs rather than summaries, sampling and audit of approvals, and tracking approval time and rejection rates.

Approval fatigue. Too many prompts erode judgment. Counter-measures: batch related proposals, pre-authorize low-risk scopes through policy, and reserve interruptions for consequential actions.

Responsibility laundering. "The agent did it" must never be an acceptable explanation. The owner field and approval record settle accountability.

Over-restriction. If collaboration is too constrained, builders will work around it. Counter-measure: make the proposal path faster than any workaround.

## 14.0 Local-First Philosophy

This section evaluates where Maestro should run and holds the answer as a foundational principle: Maestro is Local-First, Cloud-Capable and Not Cloud-Required.

## Definitions

Local-first means that the control plane, registry, profiles, evidence, policy engine and sandboxed execution function on the user's own machine or network without depending on a hosted service. Cloud-capable means that hosted components (shared registries, remote model providers, team synchronization, remote execution) can be added, governed and used. Not cloud-required means that no core capability stops working because a hosted Maestro service is unavailable or unwanted.

One clarification prevents a common misreading: local-first does not mean local-only models. A builder may choose a cloud model provider. In that case the call to the provider is an explicit, visible and policy-governed egress from a local control plane, not an invisible dependency.

## Comparison of execution models

| Model | Benefits | Risks and limits |
| --- | --- | --- |
| Local-first execution | Strongest privacy; data stays under the user's control; works offline; fast iteration; no vendor lock-in; simple to reason about trust boundaries; natural fit with the Otto install and runtime model | Local machines are less uniformly managed; sandboxes must be robust on diverse systems; harder to share and synchronize; central audit needs an explicit path; local compute limits |
| Cloud-enabled execution (optional) | Shared registries and evidence across teams; scalable benchmarks and long-running runs; centralized policy and audit; access to hosted models and tools | Data egress and residency concerns; added attack surface and credentials; availability and cost dependencies; behavior can diverge from local runs |
| Cloud-only execution | Simplest central control and fleet management; uniform environment; easy collaboration | Privacy and sovereignty objections; unusable offline; vendor and network dependency; weak fit for sensitive or air-gapped environments; experimentation slowed by latency and approvals; conflicts with Otto's local installation model |

## Verdict

Local-first, cloud-capable is the right model. It fits the builder-first experience (Section 2.0), matches the security posture of default deny and explicit egress (Section 9.0), keeps the sandbox as the center of experimentation, and lowers the barrier to enterprise adoption by allowing sensitive work to remain on premises. Cloud-only is rejected because it makes privacy, offline use and experimentation dependent on infrastructure that Maestro does not own. Pure local-only is rejected because it would block team governance, shared registries and scalable evaluation.

## Implications

| Area | Implication |
| --- | --- |
| Privacy | Data, prompts, files, profiles and evidence stay local by default. Anything that leaves the machine is an explicit egress with a visible destination, data class and policy decision. Redaction applies before storage and before transmission. |
| Security | The local sandbox is the primary containment boundary and must be strong on every supported platform. Credentials live in local secure storage and are injected by the platform. The smaller shared attack surface is a benefit; the less controlled endpoint is a risk that requires hardening, signed updates and integrity checks. |
| Offline operation | Discovery of local resources, configuration, local-model chat, testing, benchmarking and evidence work offline. Remote discovery, remote providers and synchronization degrade gracefully and visibly, never silently. |
| Development workflows | Builders can experiment, iterate and save profiles without accounts, tickets or network access. Sharing is an opt-in step in the journey, not a precondition for starting. |
| Testing | Local runs must be reproducible and comparable with cloud runs, so test and benchmark definitions are environment-independent, and evidence records the environment, model version and provider. The platform must be tested in local, hybrid and remote modes. |
| Governance | Governance must work at two scales: local policy for individuals and federated or synchronized policy for organizations. Evidence and audit records produced locally must be tamper-evident and exportable so central governance can verify them. Promotion beyond a local scope requires the registry to sync with a shared authority. |
| Enterprise adoption | Organizations can adopt incrementally, starting local, then adding shared registries, central policy and audit. Sensitive and regulated workloads can stay on premises. Enterprises that require central control need managed configuration, policy distribution and attestation, which are cloud-capable features and not core dependencies. |

## Limitations and trade-offs to document

Synchronization and conflict. Local-first systems must resolve divergent local and shared state. Immutable, content-addressed promoted versions reduce this problem, but draft synchronization needs explicit rules.

Central audit assurance. A local audit log is only as trustworthy as its integrity protection. Tamper evidence and periodic attestation to a shared store are required for enterprise assurance.

Capability gaps offline. Features that need remote registries or hosted models are unavailable offline and must say so.

Dual-mode cost. Supporting local, hybrid and remote modes multiplies the test matrix. The mitigation is one command contract and one registry model for all modes, with adapters absorbing the differences.

Heterogeneous endpoints. Sandbox guarantees differ across operating systems. Maestro must declare, per platform, which containment guarantees hold. Decision Needed: define the federation and synchronization model for shared registries and the minimum local sandbox guarantees.

## Local-First principles

Core capabilities function without any hosted Maestro service.

Cloud features are additive, optional and governed by the same policy engine.

No data leaves the local environment without an explicit, visible, policy-checked egress.

Local and remote execution share the same contracts, registry model and evidence format.

Degradation is visible; nothing silently falls back to a remote service.

## 15.0 Registry-First Architecture

Maestro adopts an explicit foundational principle: if it is not registered, it does not exist. The registry is not a catalog that describes the system; it is the system's authoritative record of what is allowed to be found, configured, executed and governed.

## Evaluation of the principle

The principle is strong and is adopted, with three clarifications that keep it honest. First, "does not exist" means does not exist for execution, composition and governance. Unregistered things may be physically present, and the platform may detect them. Detected but unregistered items are recorded in the registry in the Discovered state (Section 8.0): visible as metadata, never executable. Second, registration is not trust. Registering an item makes it identifiable and governable; trust is a separate lifecycle state backed by evidence. Third, the registry becomes a critical trust root, so it requires integrity protection, signed entries, access control and its own recovery plan.

## What must be registered

| Entity | What registration establishes | Without registration |
| --- | --- | --- |
| Agents | Identity, type, owner, profile versions, lifecycle and trust state | Cannot be configured, run, shared or composed |
| Providers | Identity, capabilities, endpoints, data-class rules, health | Cannot be selected or called |
| Models | Provider link, version, capabilities, limits, cost | Cannot be bound to a profile |
| Tools | Command contract, side effects, risk class, owner | Cannot be granted to an agent |
| MCP servers | Adapter contract, exposed tools mapped to registered commands, trust tier | Cannot be connected; quarantined if discovered |
| Contexts | Source, classification, freshness, access policy | Cannot be attached |
| Workflows | Graph version, node profile references, edge contracts, evaluation evidence | Cannot be deployed or executed |
| Commands | Versioned contract, schemas, permissions, risk class, audit behavior | Cannot be exposed on any CLI, API, UI or agent surface |
| Services | Owner, contracts, health, dependencies, registered commands | Cannot be depended on or invoked |
| Policies | Version, scope, owner, test results | Cannot be enforced or referenced |
| Permissions | Named scopes, grantable subjects, expiry rules | Cannot be granted or evaluated |

Ownership of registry content. Registry infrastructure belongs to Otto. The definition of AI entity types (agents, providers, models, tools, MCP servers, contexts, workflows, AI policies) and their schemas belongs to Maestro. Commands, services and permission frameworks are infrastructure entities owned by Otto, and Maestro registers its own instances of them. Every registry entry records its owning layer.

## Architectural advantages

| Benefit | How Registry-First supports it |
| --- | --- |
| Discoverability | One place answers what exists, who owns it, what state it is in and what it depends on. Search and recommendation are reliable because completeness is an invariant. |
| Governance | Trust state, ownership, approvals and evidence attach to stable registered identities. Policy is enforced by identity, not by convention. |
| Security | Default deny follows naturally: unregistered means unusable. Supply-chain controls (signing, pinning, quarantine) operate at the registration boundary. |
| Testing | Contracts are machine-readable, so tests can be generated and run for every registered item. Registry completeness itself is testable. |
| Automation | Commands, documentation, UI surfaces, dependency analysis and drift detection can be generated from registry data instead of maintained by hand. |
| Ecosystem consistency | Shared schemas and a single vocabulary prevent each Otto product from inventing its own notion of an agent, tool or policy. |

## Relationship to the Otto First Principle

Registry-First is what makes Otto First enforceable. The Capability Existence Check (Section 6.0) searches the registry, so it is only as good as the registry is complete. The two principles reinforce each other: Otto First requires that every capability be searched for before it is created, and Registry-First guarantees there is an authoritative place to search and a mandatory place to record the result. When capability is missing and is created in its owning layer, registration is the step that makes it real, and the registry entry is what consumers integrate against. Neither principle works alone: reuse without a registry is guesswork, and a registry without a reuse rule is a graveyard.

## Rules and safeguards

Registration is part of definition of done for every capability, command, service and policy.

Scoped registration keeps experimentation fast. A builder can register a local, private, draft entry in seconds; wider scopes (shared, promoted, production) add review. Registration friction must never push people toward unregistered shortcuts.

Execution is gated on registry state. The command service refuses to dispatch anything whose identity, version and state it cannot resolve in the registry; unknown means deny.

Entries are versioned and integrity-protected. Promoted entries are immutable; changes create new versions.

Completeness is measured. Discovery continuously compares reality with the registry and reports unregistered findings, orphaned entries and drift.

The registry is local-first. It works locally and synchronizes with shared registries when available (Section 14.0).

Bootstrap rule. The minimal set of entries needed to start the registry and command service is itself registered and signed as part of the platform.

## 16.0 Platform Responsibility Principle

The foundational rule for placing capabilities in the Otto ecosystem is: Otto owns infrastructure. Maestro owns intelligence. This principle is adopted as a foundational architectural rule and is binding on architects, contributors and AI coding agents.

## Meaning of the principle

Otto and Maestro serve different but complementary purposes. Otto provides the underlying platform infrastructure that enables ecosystem capabilities: it installs, updates, hosts, registers, stores, logs, secures, sandboxes and runs. Maestro provides the AI-specific capabilities built on that infrastructure: it discovers, configures, experiments with, evaluates, governs, orchestrates and operates AI resources. Here, intelligence means AI semantics and AI lifecycle management. It does not mean that Maestro is smarter than Otto, or that Otto has no logic.

## Evaluation of platform responsibility

The principle is sound and is adopted, with two clarifications. First, it is a test of meaning, not of size: a capability belongs to Maestro when it must understand what an agent, model, prompt, context, workflow or trust record is, and to Otto when it would make sense in a product that contains no AI. Second, Otto does not become useless to Maestro through ignorance of AI: Otto supplies generic hooks (typed registry entries, sandbox profiles, permission scopes, schema hosting, event streams) that Maestro fills with AI meaning. Where infrastructure genuinely needs AI awareness to function, that awareness is recorded as an explicit exception (Section 17.0).

## Why separation of concerns matters

| Concern | Effect of the separation |
| --- | --- |
| Complexity | Each layer has a smaller conceptual surface. Otto contributors need no knowledge of agents or prompts; Maestro contributors need no knowledge of installers, storage engines or sandbox internals. |
| Code drift | A single owner per capability means one implementation evolves, not several diverging copies. Contracts at the boundary make drift visible as a failed compatibility test. |
| Duplication | Maestro cannot quietly rebuild logging, storage, registration or sandboxing, and Otto cannot quietly grow its own agent or workflow concepts. Both are detected by the classification step. |
| Maintenance cost | Infrastructure improvements (security fixes, storage upgrades, new platforms) reach every Otto product at once. AI changes (new model families, evaluation methods, protocols) are confined to Maestro, which can change faster without destabilizing the substrate. |
| Security | Enforcement lives in infrastructure that is small, reviewable and AI-agnostic, so a mistake in AI logic cannot weaken a containment boundary. |
| Reuse | Other Otto products gain the infrastructure without inheriting AI concepts they do not need, and Maestro gains from every infrastructure improvement. |
| Contributor and agent clarity | A single decision test removes the guesswork about where code belongs, which is the most common source of accidental layering violations by contributors and AI coding agents. |

## Infrastructure Contract Principle

The preferred relationship between the layers is contract-driven. Maestro declares AI-driven needs; Otto fulfills infrastructure responsibilities; Maestro consumes the resulting platform capabilities. Maestro should generally avoid implementing infrastructure capabilities that Otto owns. Instead it expresses what it needs as contracts, service requests, schemas, registrations or capability definitions, and Otto fulfills them through platform-owned services. This does not move ownership. It makes the boundary operational.

Maestro declares. It defines infrastructure requirements as contracts, service requests, schemas, registrations or capability definitions, written in terms of what the AI capability needs rather than how infrastructure should work.

Otto fulfills. It fulfills each request through platform-owned services and remains responsible for lifecycle management, registration, storage, versioning, security enforcement, operational concerns and infrastructure governance.

Maestro consumes. It uses the resulting infrastructure artifact or capability (a hosted schema, a registered identity, provisioned storage, a registered command) and never a private copy.

Maestro keeps its own responsibilities. AI semantics, agent lifecycle management, AI governance, workflow logic, user-facing functionality and AI orchestration stay in Maestro throughout.

## Contract interaction examples

| Example | Maestro declares | Otto fulfills | Maestro consumes |
| --- | --- | --- | --- |
| Schema creation | Declares the profile, trust and evaluation schemas and their AI meaning | Hosts, versions and publishes the schemas | Validates and persists AI entities against the hosted schemas |
| Registration workflows | Declares AI entity types and the registration they require | Executes registration, integrity protection and versioning | Uses registered identities for governance and execution |
| Storage provisioning | Declares what must be persisted (profiles, evidence, traces) and its retention needs | Provisions and operates durable, versioned storage | Reads and writes through the provisioned storage |
| Configuration provisioning | Declares the settings AI modules require | Provisions, resolves and secures configuration | Consumes resolved configuration |
| Service registration | Declares the AI services it offers and their dependencies | Registers, supervises and health-checks them | Discovers and calls services through the registry |
| Command registration | Declares typed AI command contracts with AI risk meaning | Registers, dispatches, enforces and audits them | Exposes the generated surfaces to users and agents |

Otto is not a passive dependency, and Maestro is not an infrastructure platform. Otto is an active fulfiller with its own responsibilities, review and roadmap. Maestro is a declarer and consumer of platform capabilities. A request that Otto cannot yet fulfill is an infrastructure gap, handled through the Otto First contribution path (Section 5.0) and the classification procedure (Section 6.0), not a reason for Maestro to build a private substitute.

This model reinforces separation of concerns, reuse, governance, consistency and ecosystem growth, and it prevents duplicated infrastructure: every fulfilled request is a registered, reusable platform capability that other Otto products can consume. Contracts are versioned and compatibility-tested, so the interaction itself is observable and governable.

## Foundational rules

Infrastructure capabilities are owned by Otto; AI capabilities are owned by Maestro.

Otto is AI-agnostic by default. It does not model agents, profiles, prompts, contexts, workflows or model orchestration.

Maestro consumes Otto infrastructure and does not reimplement it.

Every missing capability is classified before it is placed (Section 6.0).

The boundary is expressed through contracts and registered commands, not through shared internals.

An exception to the boundary requires a recorded ADR, an owner and an expiry, and is treated as technical debt.

Maestro expresses infrastructure needs as contracts and requests that Otto fulfills, and consumes the resulting platform capability rather than implementing it (Infrastructure Contract Principle).

## Risks of the principle

Layer leakage. AI semantics seep into Otto through convenient fields or special cases. Counter-measure: schema reviews and the AI-agnostic litmus test in Section 17.0.

Anemic Maestro. Maestro reimplements infrastructure because Otto is slow to provide it. Counter-measure: the Otto First contribution path; infrastructure gaps are filed and built in Otto.

Over-abstraction. Generic Otto hooks become so generic that they are hard to use. Counter-measure: hooks are designed from at least one real consumer and tested through Maestro.

## 17.0 Infrastructure and Intelligence Boundaries

This section defines which responsibilities belong to each layer. Maestro consumes the infrastructure Otto provides and owns AI semantics and AI lifecycle management. Otto should generally not understand AI-specific concepts.

## Otto responsibilities

| Responsibility | Scope in Otto | How Maestro uses it |
| --- | --- | --- |
| Installation | Installing and bootstrapping modules and products | Maestro is installed and bootstrapped as an Otto module |
| Updates | Update retrieval, verification and repair | Maestro and its adapters are updated through Otto |
| Package management | Packaging, dependency and version handling | Maestro packages, profiles and adapters are distributed as packages |
| Module lifecycle management | Loading, enabling, disabling and health of modules | Maestro modules are managed like any other module |
| Service registration | Registering and discovering services | Maestro registers its services |
| Command registration | Registering commands and generating surfaces | Maestro registers AI commands; it creates no direct endpoints |
| API registration | Registering and exposing APIs | Maestro APIs are registered, not published independently |
| Configuration infrastructure | Storing and resolving configuration | Maestro stores profiles and settings through it |
| File system management | Safe file and path handling | Uploaded files and artifacts are handled through it |
| Storage infrastructure | Durable, versioned, content-addressed storage | Profiles, evidence and traces are persisted through it |
| Logging | Structured logging and retention | Maestro emits logs; log mechanics are not rebuilt |
| Telemetry | Event and metric collection and transport | Maestro emits registered events; it owns their AI meaning |
| Security enforcement | Authentication, authorization and enforcement points | Maestro supplies AI policy; Otto enforces it |
| Permission frameworks | Scopes, grants, expiry and evaluation mechanics | Maestro defines AI permission scopes and grants them to agents |
| Sandboxing infrastructure | Isolation, path scoping and containment | Agent runs execute inside sandboxes that Maestro configures |
| Discovery infrastructure | Scanning, scheduling and resource detection | Maestro adds AI-specific detectors and classifiers |
| Runtime infrastructure | Generic execution, state, checkpointing and event delivery | Maestro workflows run on it without AI concepts leaking in |

Otto should not be responsible for agent design, Agent Profiles, contexts, prompts, workflows or model orchestration, unless necessary to provide infrastructure support. Necessary support means a generic mechanism (a typed registry entry, a sandbox profile, a permission scope, a schema host) that works identically for non-AI consumers and receives its AI meaning from Maestro.

How the layers interact. Maestro declares infrastructure needs through contracts, schemas, registrations and capability definitions; Otto fulfills them with platform-owned services; Maestro consumes the result (see the Infrastructure Contract Principle in Section 16.0). Each row of the Otto responsibilities table above is fulfilled this way, so Maestro never implements it directly.

## Maestro responsibilities

| Responsibility | What Maestro owns |
| --- | --- |
| Providers | Provider definitions, adapters, health meaning, data-class rules |
| Models | Model definitions, versions, capabilities, pinning and drift |
| Agent Profiles | Profile definition, versioning, lifecycle and promotion |
| Agents | Agent types, instances, identity and behavior contracts |
| Tools | AI-facing tool contracts, side-effect and risk semantics |
| MCP servers | MCP adapters, mapping to commands, trust tiers and quarantine |
| Contexts | Meaning, classification, freshness and attachment of contexts |
| Prompts | Prompt assets, versions, diffs and trust tiers |
| Knowledge sources | Knowledge definitions, provenance and access policy |
| Evaluations and benchmarks | Test suites, scoring, benchmark methods and results |
| Trust Records | Trust state, evidence links, approvals and expiry |
| Workflow nodes and workflows | Graph semantics, node trust requirements, contracts at edges, workflow evaluation |
| AI governance | Trust lifecycle, policies about AI behavior, separation of duties for AI changes |
| AI experimentation and workbench | The Agent Development Workbench and its test and comparison engines |
| AI orchestration | Composition, routing and operational control of AI systems |

## Gray areas and how they split

| Capability | Otto owns (infrastructure) | Maestro owns (intelligence) |
| --- | --- | --- |
| Sandboxing | Isolation mechanics, path scoping, enforcement | Which sandbox profile an agent gets, and why |
| Permissions | The permission framework and its evaluation | AI permission scopes, tool grants and effective-permission views for agents |
| Logging and telemetry | Transport, storage, retention | Run traces, AI event definitions and their interpretation |
| Discovery | Scanning, scheduling, raw resource records | Recognizing providers, models, agents, tools and MCP servers |
| Registry | Storage, versioning, registration mechanism | AI entity types and schemas, trust fields |
| Storage and files | Persistence, content addressing, file handling | What a profile, context or evidence record contains |
| Workflow runtime | Generic job graph execution, checkpoints, events | Workflow semantics, node trust rules, AI-aware evaluation |
| Command service | Registration, dispatch, enforcement hooks | AI command contracts and their AI risk meaning |
| Secrets | Secure storage and injection | Which agents may receive which credentials |

## Litmus test

Would this capability make sense, unchanged, in an Otto product that contains no AI? If yes, it is infrastructure and belongs to Otto.

Does it need to know what an agent, model, prompt, context, workflow, evaluation or trust record is? If yes, it is an AI capability and belongs to Maestro.

Is it both? Split it: the generic mechanism goes to Otto and the AI meaning goes to Maestro.

## Exceptions

Otto may carry AI-aware infrastructure only where the capability cannot be implemented generically. Such an exception must be a generic hook with AI meaning supplied by Maestro, recorded in an ADR with an owner and an expiry, and reviewed for removal. Decision Needed: audit existing Otto services against this boundary and record each AI-aware element as an approved exception, a candidate for genericization, or a candidate for migration to Maestro.

## 18.0 Layer Ownership Principle

Every capability must have exactly one primary owner. Infrastructure capabilities belong to Otto. AI capabilities belong to Maestro. Cross-layer duplication is a defect, not a convenience.

## Rules

One primary owner. Each capability, command, service, schema, policy and registry entry names its owning layer and owning module.

Core implementation stays with the owner. When functionality overlaps, the core implementation remains in the owning layer and is not copied.

Extensions stay with the consumer. A consuming layer adds what it needs through extension points, adapters and registered contracts in its own layer, never by modifying the owner's core.

Dependencies point one way. Maestro depends on Otto contracts. Otto does not depend on Maestro. Otto exposes extension points that Maestro uses.

Ownership is recorded. The registry carries an owner-layer field so ownership is queryable and testable.

## Examples

| Example | Primary owner and core | Consumer extension |
| --- | --- | --- |
| Sandbox for an agent run | Otto: isolation and enforcement | Maestro: AI sandbox profiles selected per Agent Profile |
| Agent permissions | Otto: permission framework | Maestro: AI scopes, tool grants and approval rules |
| Run logging | Otto: structured logging and storage | Maestro: run trace schema and AI event meaning |
| Discovery of an MCP server | Otto: scan and resource detection | Maestro: MCP recognition, adapter registration and trust tier |
| Profile storage | Otto: versioned content-addressed storage | Maestro: Agent Profile structure and lifecycle |
| Workflow execution | Otto: generic execution, state and checkpoints | Maestro: workflow graph semantics, node trust and evaluation |
| A new command | Otto: command registration and dispatch | Maestro: the AI command contract and its schema |
| Update of a provider adapter | Otto: package update and verification | Maestro: adapter behavior and provider semantics |

## Governance implications

Ownership disputes are resolved by an ADR that names the owner and the rationale; the registry entry is updated in the same change.

Changes to a capability require review by its owning layer; consuming-layer extensions require review by the consuming layer.

Promotion, deprecation and retirement of a capability are decisions of its owner, with impact analysis on consumers.

Reviews and agent gates check layer placement as a mandatory item alongside the Capability Existence Check.

## Architectural implications

Boundaries are expressed as versioned contracts and extension points, tested for compatibility.

Dependency direction is enforced by automated checks: Otto must not import Maestro, and Maestro must not reach into Otto internals.

Shared schemas are owned by the layer whose semantics they express and hosted through shared infrastructure.

Duplicate-capability detection compares new work against registered capabilities in both layers.

## How ownership reduces duplication and drift

With a single owner, there is one place to fix, secure and improve a capability. Consumers extend rather than fork, so improvements propagate. Drift becomes detectable because a divergent copy has no registered owner and fails the Registry-First rule. Contributors and AI coding agents are protected from the most common failure, which is building a convenient local version of something that already has a home.

## 19.0 Foundational Product Pillars

Maestro rests on seven pillars. They describe what the product does for people, independent of how the system matures technically. The first four serve the builder; the last three serve the organization; Security and the Otto First rule cut across all seven.

## The seven pillars

| Pillar | Question it answers | What it provides | Primary persona |
| --- | --- | --- | --- |
| Discovery | What exists, and what can I use? | Continuous discovery and registry of providers, models, agents, tools, MCP servers, contexts, prompts and knowledge, with health and provenance | Builder, reviewer |
| Configuration | How do I assemble and shape it? | Selecting resources; configuring prompts, contexts, tools, permissions and security policy; saving agent profiles | Builder |
| Experimentation | What happens if I try this? | Chat, file upload, test runs, variant comparison and fast iteration inside a sandbox | Builder |
| Evaluation | Is it good, and how do I know? | Test suites, scoring, benchmarks, repeat-run variance and retained evidence tied to a profile version | Builder, reviewer |
| Governance | Should this be trusted, shared or promoted? | Trust lifecycle, approvals, ownership, policy, audit and separation of duties | Reviewer, approver, auditor |
| Orchestration | How do proven agents work together? | Promotion of profiles to workflow nodes, workflow building, contracts at edges and execution with checkpoints | Builder, operator |
| Operations | Is it running safely, and can I stop or recover it? | Deployment, monitoring, cost control, incident response, kill switch, rollback and retirement | Operator, auditor |

## How the pillars relate

A forward flow. Discovery feeds Configuration; Configuration feeds Experimentation; Experimentation produces results that Evaluation turns into evidence; evidence is what Governance consumes; governed profiles are what Orchestration composes; orchestrated systems are what Operations runs.

Feedback loops are the norm. Operations reveals drift and incidents that send builders back to Experimentation; Evaluation findings send them back to Configuration; Governance rejections create new work in Evaluation. The pillars are a cycle, not a waterfall.

Builder pillars come first in experience. Discovery through Evaluation must be usable with minimal governance friction. Governance, Orchestration and Operations attach at the boundaries of sharing, promotion and deployment.

Governance is both a pillar and a property. As a pillar it owns trust state, approval and policy. As a property it supplies the sandbox, default-deny permissions and audit that make every other pillar safe to use.

Evidence is the connective tissue. Experimentation and Evaluation generate evidence; Governance, Orchestration and Operations are only as strong as the evidence they can cite.

Dependencies. No pillar may be implemented as a private copy of another. Each exposes its capability through registered commands so the others consume it rather than reimplement it.

Evaluation of the set: seven pillars are sufficient. Security, Observability and Documentation were considered as separate pillars and rejected, because each is a cross-cutting discipline that must live inside every pillar rather than beside them.

## 20.0 Builder Journey

This section describes the ideal lifecycle from a builder's point of view rather than the system's maturity. It is the human story that the product must make effortless. The journey is not linear: builders loop between Configure, Experiment and Evaluate many times before a profile is worth saving.

## The twelve moments

| Moment | What the builder is trying to do | What Maestro provides | Governance posture |
| --- | --- | --- | --- |
| Discover | Find providers, models, agents, tools, MCP servers and contexts, and learn which are worth trying | Unified registry, search, health, provenance and trust badges; existing profiles surfaced before new ones are created | Read-only; untrusted resources clearly labeled |
| Configure | Assemble an agent: pick provider and model, prompts, contexts, tools, permissions and security settings | Guided but non-linear configuration, effective-permissions preview, safe defaults | Default deny; sandbox only |
| Experiment | Chat with the agent, upload files, run quick trials and see what it does | Live run view with prompt and tool-call trace, budgets, easy undo and reset | Sandbox with synthetic or approved data; approvals for risky tools |
| Evaluate | Judge whether the agent does the job | Test suites, scoring, side-by-side comparison, regression checks | Evidence recorded automatically |
| Benchmark | Measure quality, cost, latency and variance across models and configurations | Repeatable benchmark runs and comparison of configurations | Evidence tied to exact versions |
| Save Profile | Capture a working configuration as a reusable profile | Versioned profile with owner, intended use and known limitations | Draft state; private to the builder |
| Share Profile | Let teammates use and build on the profile | Sharing, discovery by others, version history and diffs | Evidence required; review task created |
| Promote Profile | Make the profile trusted for broader use | Promotion workflow with required evidence, review and scoped approval | Approval, separation of duties, security review |
| Build Workflow | Compose proven profiles into a multi-step system | Workflow builder where promoted profiles become nodes | Only sufficiently trusted profiles allowed as nodes |
| Deploy | Release the workflow to a real environment | Staged, change-controlled deployment | Change control, workflow-level evaluation |
| Operate | Keep it running well and safely | Monitoring, cost control, drift detection, incident response, kill switch | Full audit, containment and rollback ready |
| Retire | Safely end the life of a profile or workflow | Deprecation notices, dependency impact analysis, archival of evidence | Suspended or retired state; audit trail preserved |

## Design principles for the journey

Friction ramps with consequence. The first four moments should feel nearly frictionless; each later moment adds only the controls its blast radius justifies.

Never lose the builder's work. Every experiment is recoverable, comparable and promotable without re-entry.

Reuse is surfaced at the start. Discover precedes Configure so builders find existing profiles before duplicating them.

One person can walk the first seven moments alone. The remaining moments introduce other roles (reviewer, approver, operator) without changing the builder's experience of their own work.

The journey is observable. The state of any profile (where it sits in the journey, what evidence it has, what blocks promotion) is always visible.

## 21.0 Mental Model: Maestro and VS Code

The statement under evaluation is: "Maestro is to AI systems what VS Code is to software development."

## Where the metaphor holds

A single workbench for the whole craft. VS Code unifies editing, running, debugging and testing in one place. Maestro unifies discovering, configuring, chatting, testing and benchmarking.

Extensibility through contracts. VS Code grows through extensions and standard protocols. Maestro grows through registered command contracts, MCP adapters and provider adapters, which is the same idea.

A command palette as a first-class idea. The command service principle maps naturally: every action is a registered command reachable from any surface.

Workspaces and profiles. A saved Agent Profile is analogous to a saved workspace or settings profile: a reusable, shareable configuration of the environment.

Integrated feedback loops. Test and debug tooling sits beside the work, which is exactly the role of evaluation and benchmarking in the workbench.

Discoverable ecosystem. An extension marketplace corresponds to the registry of agents, tools and profiles.

## Where the metaphor breaks

| Dimension | VS Code | Maestro |
| --- | --- | --- |
| Artifact nature | Deterministic source code; same input gives same output | Probabilistic agents; behavior must be sampled, measured and tracked for variance and drift |
| Trust model | Extensions largely run with the user's authority; trust is a lightweight prompt | Agents and tools are untrusted principals: default deny, approval, sandbox, audit |
| Unit of work | A file or project | An Agent Profile with evidence, owner and lifecycle state |
| Scope of concern | Authoring; deployment and operations live in other tools | Authoring through operation, including deployment, monitoring and containment |
| Individual vs organization | Individual first; organizational policy is secondary | Individual first in the workbench, organizational control plane at the boundaries |
| Cost | Effectively free to run | Every run can cost money, consume data and trigger side effects; budgets are required |
| Evidence | Tests are optional and user-written | Evaluation evidence is the basis of trust and promotion |

## Verdict on the operating-system metaphor

The metaphor is useful but incomplete. It is a strong guide for the builder-facing half of Maestro: a calm, powerful, extensible workbench where everything is a command, everything is discoverable, and iteration is fast. It should be used to resolve design questions about layout, extensibility, keyboard-first operation, consistency and the feel of the workbench.

It is a poor guide for governance, security and operations. A better complete formulation is: Maestro is the editor, test runner and package registry for AI agents, combined with the CI/CD, policy and operations console that ship and run them. In that formulation, VS Code is the metaphor for the workbench and the registry; the control plane is closer to a governed delivery pipeline.

Guidance. Adopt the metaphor as a product-feel principle ("a workbench, not a dashboard"), and explicitly reject it wherever it would justify weaker trust boundaries, implicit permissions or the assumption that behavior is reproducible without measurement.

## 22.0 AI Capability Operating System Perspective

The idea under evaluation is that Maestro is, conceptually, an operating system for AI capabilities. Section 21.0 evaluated the VS Code analogy, which describes the builder-facing surface. This section asks whether operating-system thinking describes the platform underneath that surface.

## Do the comparisons help?

| System | Useful guidance | Where it misleads |
| --- | --- | --- |
| Windows | A consistent shell over heterogeneous hardware through drivers (providers); a central permission and policy model (administrative policy); application compatibility as a product concern | A largely closed, monolithic platform; users are broadly trusted with their own machine; policy is often an afterthought for individual use |
| Linux | Everything reachable through uniform interfaces (every capability is a registered command); package management and repositories (the registry); clear separation of privileged and unprivileged space; distribution-style curation | Processes are deterministic programs; scheduling and resource limits do not capture behavioral risk; no concept of evaluating whether a program is good at its job |
| Docker Desktop | Isolated, reproducible execution environments; images pulled from registries; a local-first tool with optional cloud services; compose-style definitions as a precedent for workflows | Container images are deterministic and immutable in behavior; agent behavior is probabilistic and depends on external models, so isolation does not equal predictability |
| VS Code | A workbench with an extension model and command palette; the right feel for the builder surface (Section 21.0) | Narrow in scope; does not govern, deploy or operate what is built |

Assessment: each comparison is helpful for one layer and misleading for others. Windows and Linux inform the platform layer (resource management, permissions, packaging). Docker informs execution environments and distribution. VS Code informs the human interface. None captures the defining difference that AI capabilities are probabilistic and must be evaluated, not just run.

## What Maestro manages

| Resource | Operating-system analogue | Maestro responsibility |
| --- | --- | --- |
| Providers | Device drivers and hardware abstraction | Uniform access to heterogeneous model sources through adapters; health, cost and data-class rules |
| Models | Runtimes and compute resources | Selection, version pinning, drift detection, benchmarked suitability |
| Agents | Installed applications; a running instance is a process | Registration, profiles, lifecycle, instances, identity |
| Tools | System calls and utilities | Registered command contracts with declared side effects and risk class |
| Contexts | File systems and memory | Classified, versioned, access-controlled data attachment |
| Workflows | Process pipelines and job schedulers | Composition, scheduling, checkpointing, recovery |
| Permissions | Access control lists and capabilities | Scoped, expiring, default-deny grants with effective-permission views |
| Policies | Group policy and security modules | Versioned policy as code enforced at the command service |
| Execution environments | Containers, virtual machines and sandboxes | Sandboxed, budgeted, observable runs on local or remote targets |

## Verdict and guidance

The operating-system perspective is adopted as a supporting product metaphor for architects and contributors, alongside the VS Code metaphor for the builder experience. Together they describe a layered product: an operating-system-like platform for managing AI capabilities, with a workbench on top for people to use it. It is not a marketing claim and it is not a design to be copied.

Use it for structure. Ask which OS concern a design question belongs to (resource management, permissions, packaging, scheduling, isolation) and reuse the proven pattern.

Do not let it hide the differences. An operating system does not judge whether programs do their jobs well; Maestro must. Evaluation, evidence and drift detection have no operating-system analogue and are the platform's distinguishing responsibilities.

Do not duplicate Otto. Otto services (registry, discovery, state, events, runtime) play the role of system services. Maestro is the shell, package manager, security and policy layer for AI capabilities built on them. The metaphor must never justify rebuilding what Otto provides.

Keep the human in the loop. Unlike an operating system, Maestro governs components that can propose their own changes, which is why Section 13.0 applies.

## 23.0 Agent Development Workbench

The Agent Development Workbench is the primary MVP experience and a first-class product pillar, not a stepping stone to the workflow builder. It is where a single agent is discovered, assembled, tested and refined until it is worth saving, sharing and eventually composing. It is the proving ground for every future workflow: no agent should appear as a workflow node until it has been proven here.

## What a builder can do

| Capability | What the builder can do | Governance and security hook |
| --- | --- | --- |
| Discover providers | Browse available providers with status, capabilities and cost characteristics | Provider trust state and data-class routing rules |
| Discover models | Browse models by capability, context size, cost and version | Version pinning and drift information |
| Discover agents | Find existing agents and profiles before creating new ones | Ownership, trust state and evidence shown |
| Discover tools | Find registered tools and commands with their declared side effects | Risk class and required permissions visible |
| Discover MCP servers | Find MCP servers and see what tools they expose | Adapter registration, trust tier and quarantine for unreviewed servers |
| Discover contexts | Find contexts and knowledge sources with source and freshness | Data classification and access policy |
| Select resources | Choose a provider, model, agent, tools and contexts for the experiment | Compatibility checks against declared contracts |
| Configure prompts | Author and version system and task prompts | Prompt versioning and diffing; trust tier of shared prompts |
| Configure permissions | Grant tools, data and network access in scoped, expiring increments | Default deny; effective-permissions preview before any run |
| Configure security | Set sandbox profile, budgets, egress and approval rules | Can only narrow organizational policy |
| Upload files | Attach files as context or test inputs | Files treated as untrusted data; scanned and classified |
| Chat with agents | Converse interactively and watch prompts, context and tool calls | Full trace retained; approvals shown with exact arguments |
| Run tests | Run saved test cases and suites against the configuration | Results stored as evidence tied to the profile version |
| Benchmark results | Measure quality, cost, latency and variance across runs and models | Repeatable runs; held-out data where required |
| Compare configurations | Place two or more configurations side by side with diffs and results | Version diffs and change attribution |
| Save agent profiles | Capture the configuration as a versioned, reusable profile | Owner, intended use and limitations required before sharing |

## Role in the product

Proving ground for workflows. A workflow node is a promoted profile; the workbench is where its behavior, cost and failure modes are first understood.

Source of evidence. Every chat, test and benchmark in the workbench can contribute evidence that later justifies trust.

Entry point for new users. The workbench is the first screen most users will use, so its clarity and safety define the platform's first impression.

Guard against drift. The workbench must remain a client of registered commands and registry resources. It must never grow private logic, private storage formats or a private model of what an agent is.

## Workbench implications by area

The workbench is the right immediate goal. It is the smallest product that exercises discovery, configuration, security, testing, evidence and reuse, and it creates the Agent Profile and evidence model that workflows depend on. It must be built as the first tracer bullet of every layer, not as a prototype to be rewritten. Its main risk is becoming a standalone chat tool; the safeguard is that it contains no logic of its own and operates only through registered commands and registry resources.

| Area | Implication |
| --- | --- |
| UX | A guided but non-linear configuration surface: resource picker (registry-backed), effective-permissions panel, pre-flight approval summary, live run view with trace of prompts and tool calls, side-by-side result and version comparison, and a clear separation of draft, tested and approved states. |
| Architecture | Workbench is a client of the command service; execution happens in sandboxed runtime; provider adapters isolate vendors; runs emit registered events; profile storage uses versioned, content-addressed records. |
| Data models | Agent Type, Agent Profile (definition), Model Binding, Run, Run Trace, Tool Grant, Context Reference, Prompt Asset, Test Case, Test Suite, Evaluation Result, Benchmark, Approval, Trust Record, Policy. |
| Governance | Draft profiles are unshared and sandbox-only; evidence required before sharing; sharing and promotion create review tasks; ownership and intended-use statement required before save as reusable. |
| Security | Synthetic data by default, uploaded files treated as untrusted and scanned, egress denied by default, budgets enforced, approvals for write and external tools, secrets never visible to the model, full trace retained. |
| Registries | Providers, models, agent types, tools and MCP servers, prompts, contexts and knowledge sources, evaluators, and profiles are all registry entries with consistent metadata and trust state. |
| Testing | Golden-set regression, adversarial prompt-injection suites, tool-misuse tests, repeat-run variance measurement, cost and latency benchmarks, permission-boundary tests, and provider-failure simulation. The workbench itself needs contract, UI accessibility and end-to-end tests. |
| Future workflows | Profiles saved here become workflow nodes by reference; the profile schema, evidence model and permission model must therefore be designed for composition from day one. Workflow-level evaluation reuses the workbench test and benchmark engine. |

## Expanded implications

UX. The workbench is a control room for one agent. Three zones are recommended: a resource and configuration area (what the agent is), a conversation and run area (what it does), and an evidence area (how well it does it). A persistent effective-permissions summary, budget meter and stop control remain visible throughout. Comparison is a first-class view, not an export. Empty, degraded and unknown states are shown honestly, and the experience should reward exploration with fast reset and easy branching of configurations.

Architecture. The workbench is a thin client over the command service. Runs execute in the Otto sandbox, provider and tool access goes through adapters, and every action emits registered events. Configurations are drafts until saved; saved profiles are versioned, content-addressed records. Run traces, test results and benchmarks are stored as evidence records separate from the profile definition so they can be compared across versions and bindings.

Registry. The workbench is the heaviest consumer of the registry. Providers, models, agent types, tools, MCP servers, contexts, prompts, evaluators and profiles must all be registered with consistent metadata, ownership, health and trust state. The workbench also writes to the registry: saved profiles, prompts, test suites and benchmark results are registered assets. Registry gaps found while using the workbench are recorded as capability gaps and classified under the Otto First rule.

Security. Experimentation must be free but never unsafe. Every workbench session runs in a sandbox with default-deny permissions, enforced budgets, no secrets in model context, untrusted handling of uploaded files and tool output, and approvals for write or external effects. Security settings are configured in the workbench but enforced outside it, so a misconfigured or compromised agent cannot loosen its own limits.

Testing. Three layers apply. First, the agents under test need golden-set regression, adversarial prompt-injection and tool-misuse suites, repeat-run variance measurement and provider-failure simulation. Second, the workbench itself needs contract tests against command schemas, accessibility tests and end-to-end tests of the discover-configure-test-save path. Third, the workbench test engine must be reusable as the workflow test engine so evidence is comparable across both.

Future workflows. The workbench determines what a workflow can later assume. Promoting a profile to a node should require no re-configuration, only a reference to a proven version. Contracts at node edges derive from the profile's declared inputs and outputs. Because evidence for individual agents does not compose into evidence for a system, the workbench should already record the information (inputs, outputs, failure modes, cost) that workflow-level evaluation will need.

## 24.0 Product Maturity Model

The proposed 15-stage sequence is a sound feature order but a weak maturity model. Its problems: it is a single line mixing discovery, authoring, assurance and operations; it treats "agents, tools, providers" discovery as three stages when they are one capability applied to three resource types; it places permissions (Stage 7) after context and prompts although security must shape every earlier stage; it has no stages for identity, policy, audit, observability, versioning or rollback; and it ends at deployment without operating or retiring. A tracer-bullet approach also argues for thin end-to-end slices over completing each stage fully.

## Proposed model: five tracks across six maturity levels

Capability grows along parallel tracks, with a level gate requiring that all tracks reach a minimum level before the next product level is declared.

| Level | Name | Outcome | Exit gate |
| --- | --- | --- | --- |
| L0 | Foundations | Command contract registry, identity, audit log, policy engine skeleton, shared schemas, Otto-first check | One governed command callable end to end, audited |
| L1 | Know | Unified discovery and registry of providers, models, agents, tools, MCP servers, contexts, prompts (original Stages 1 to 3, merged) | Resources visible with owner, health and trust state |
| L2 | Shape | Single Agent Workbench: configure binding, context, prompts, tools, permissions and policy (Stages 4 to 7) | Profile saved as a versioned draft, effective-permissions view works |
| L3 | Prove | Governed chat and test, evaluation, benchmarking, evidence storage (Stages 8 to 10) | Reproducible evidence tied to profile version |
| L4 | Reuse | Profile lifecycle, approval, promotion, sharing, drift detection, retirement (Stage 11 extended) | Profiles reused by another team without duplication |
| L5 | Compose | Workflow nodes, builder, orchestrated execution with checkpoints (Stages 12 to 14) | Workflow evaluated as a system, contained and recoverable |
| L6 | Operate | Governed deployment, monitoring, SLOs, incident response, cost control (Stage 15 extended) | Production run with audit, rollback and kill switch proven |

## Cross-cutting tracks (advance at every level)

Security and policy: default-deny, approvals, sandboxing, secrets, threat modeling.

Evidence and quality: test harness, golden datasets, regression detection.

Observability and audit: events, tracing, tamper-evident record.

Experience: design system, accessibility, role-based views.

Ecosystem integration: Otto reuse, registry, command contracts, documentation.

## Mapping from the original stages

Stages 1 to 3 become L1. Stages 4 to 7 become L2, with permissions pulled forward into the design of L1 and L2 rather than deferred. Stages 8 to 10 become L3. Stage 11 expands into L4. Stages 12 to 14 become L5. Stage 15 becomes L6. L0 is new and is the most important addition.

Sequencing rule. Build a thin vertical slice of every level early (a tracer bullet: discover one agent, configure it with one tool, run one governed test, save one profile), then deepen. Do not build workflows (L5) before L3 evidence exists, because a workflow of untested agents multiplies unknowns.

## 25.0 Core Architectural Principles

Otto First. Reuse, extend, compose, then create, in that order, with a recorded existence check and a classification of infrastructure versus AI capability that determines the owning layer.

Command contracts are the only interface. All capability exposure flows from the command registry; surfaces are generated.

Registry is the source of truth for what exists, who owns it, and what state it is in. Anything not in the registry does not exist for execution purposes.

Contracts before implementations. Schemas for profiles, evidence, events and commands are versioned and published centrally; compatibility is tested automatically.

Policy decisions are centralized, enforcement is at the boundary. One policy engine, applied at the command service, never re-implemented per module.

UI is a client. Presentation holds no business logic and no private APIs.

Everything observable. Each state transition emits a registered event; there are no silent mutations.

Immutable versions, mutable drafts. Promoted artifacts are content-addressed and append-only.

Provider and model agnostic, via adapters behind capability contracts; no provider-specific logic in the core.

Deterministic where possible, bounded everywhere. Budgets for time, tokens, cost, depth and iterations are enforced by the platform.

Fail closed. Unknown state, missing policy or unavailable approval service means deny.

Separate planes. Control plane (configuration, policy, registry), data plane (execution) and evidence plane (audit, evaluation) have distinct boundaries and failure modes.

Design for extension through registration, not modification of core: new provider, tool type or evaluator is a plugin with a contract.

Local-first, cloud-capable. The control plane, registry, profiles, evidence and sandboxed execution work locally; cloud services are optional, governed extensions (Section 14.0).

Registry-first. If it is not registered, it does not exist for execution or governance purposes (Section 15.0).

Otto owns infrastructure; Maestro owns intelligence. Every capability has one primary owning layer, and cross-layer duplication is a defect (Sections 16.0 to 18.0).

## 26.0 Core Product Principles

Governance is the product, and experimentation is its raw material. Every feature must make AI systems more understood, trusted, controlled or recoverable. Governance is applied progressively and must never obstruct sandboxed experimentation (see Section 2.0).

Agent Profile first, workflow second.

Discover Before Executing, Reuse Before Creating: the interface surfaces existing resources before offering to create new ones.

Evidence over assertion: trust badges, rankings and recommendations must link to the evidence that supports them.

Safe by default, powerful by choice: new profiles begin restricted; elevation is explicit and visible.

Reproducibility: any result can be re-run from recorded versions, inputs and configuration, and variance is reported honestly.

Progressive adoption: useful for one person with one agent on day one, scaling to organizational governance without migration.

Measure what matters: track time to find existing capability, duplication avoided, approvals latency, evaluation coverage and incident containment time.

No feature without a user job, evidence model and rollback path.

## 27.0 Core Security Principles

Zero implicit trust. Models, agents, tools, MCP servers, prompts, context and users are all untrusted until established otherwise, and trust is scoped and expiring.

Default deny and least privilege for tools, data, network, filesystem and spend.

Content is data, never authority. Retrieved, uploaded and tool-returned content cannot grant permissions or alter policy.

Human-in-the-loop for irreversible or external effects, with approval context showing exact arguments.

Secrets never enter model context or profile definitions; they are held by the platform and injected at execution time as scoped, short-lived credentials.

Isolation by construction: execution inside Otto sandbox boundaries; separate identities per agent and per run.

Tamper-evident audit of every decision, with retention and privacy rules, and redaction applied before storage rather than after.

Supply-chain integrity: provenance, signing, pinning and quarantine for every external resource, with re-review on change.

Defense in depth: validation of inputs and outputs, rate and budget limits, anomaly detection, and independent kill switches.

Secure recovery: revocation, rollback and forensic capture are tested, not assumed.

Security review is a gate in the lifecycle, and every profile and tool carries a threat statement.

## 28.0 Core Development Principles

Documentation hierarchy with a single owner per fact. This foundation is the root; PRD, ARCHITECTURE, DESIGN_SYSTEM, SECURITY and AI_AGENT derive from it and may refine but not contradict it. Conflicts are resolved upward, by amending the foundation.

Architecture Decision Records for every significant decision, linked from the documents they affect.

Tracer-bullet delivery: every increment is a working, tested, thin end-to-end slice.

Test pyramid and evidence tests: unit, contract, integration, security and end-to-end tests, plus evaluation suites for AI behavior; contract tests run against the schema repository.

Automation by default: linting, formatting, schema validation, duplicate-capability detection, dependency and license scanning, and documentation checks run in CI; manual steps are treated as defects.

Definition of done includes registration, documentation, telemetry, audit events, tests, security review and rollback path.

Coding agents follow the same rules as people. Agent instructions load this foundation and the ecosystem instructions before any generation, and agent-authored changes pass the same gates.

Technical debt is registered, owned and dated; waivers expire.

Small, reversible changes behind feature flags, with semantic versioning and a deprecation policy.

Observability of the development process: drift between documentation and implementation is detected automatically.

## 29.0 Pragmatic Programmer Alignment

The platform concept was reviewed against ten principles. Each becomes a governance rule rather than advice.

| Principle | Where it applies | Foundational governance rule |
| --- | --- | --- |
| DRY | Commands, schemas, prompts, policies, documentation, Otto capabilities | Every piece of knowledge has one authoritative home; duplicates are generated or linked. The Otto First check and command registry are DRY enforcement mechanisms. |
| ETC (Easier to Change) | Providers, models, evaluators, tool types, UI | Adapters and plugins behind contracts; no provider-specific core logic; reversibility is a design review question. |
| SOLID | Services, registries, adapters | Single-purpose services; extension by registration (open/closed); narrow interfaces; depend on contracts, not implementations. |
| Orthogonality | Profile vs binding vs workflow vs evidence; control, data and evidence planes | A change to one concern must not require a change to another; coupling is tracked and justified. |
| Tracer Bullets | Roadmap and delivery | Each level begins with a thin vertical slice through all layers before breadth is added. |
| Design for Change | Schemas, APIs, profiles | Versioned contracts with compatibility tests; deprecation windows; migration paths are part of the change. |
| Automation | Evaluation, security checks, documentation, promotion | Gates are automated and reproducible; manual approval is reserved for judgment, not checking. |
| Defensive Programming | Boundaries, agent output, provider responses | Validate every boundary; assume failure; fail closed; use design by contract and assertions on invariants. |
| Technical Debt Management | Waivers, prototypes, spikes | A debt register with owner and expiry; prototype code is labeled and cannot be promoted without review ("broken windows" are fixed or recorded). |
| Knowledge Management | Foundation, ADRs, registry, memory | Knowledge is versioned, discoverable, and loaded by agents before work; undocumented decisions are treated as nonexistent. |

Two additional Pragmatic Programmer ideas are adopted: good enough software (explicit quality bars per level rather than perfection) and programming by coincidence avoidance (no AI behavior is trusted because it worked once; evidence must be repeatable). The existing ecosystem instructions already require DRY and tracer-bullet execution, and this foundation extends them to AI assets.

## 30.0 Strategic Risks

| Risk | Why it matters | Mitigation |
| --- | --- | --- |
| Scope sprawl: Maestro becomes everything | Governance, orchestration, evaluation and UI are each large products | Strict level gates, non-goals, and Otto ownership boundaries |
| Otto First becomes ritual | Registry incomplete or checks rubber-stamped | Contract-similarity search, mandatory CEC records, registry completeness metric |
| Command service as single point of failure and privilege | Compromise or outage affects all surfaces | Minimal trusted core, own threat model, fail-closed degraded mode |
| Governance friction drives shadow AI | Users bypass slow controls | Risk-scaled friction, fast sandbox path, friction metrics |
| Meaningless evaluation | AI output is non-deterministic and benchmarks are easily gamed or stale | Repeat-run variance, held-out sets, evidence expiry, human review on critical cases |
| False sense of security | Trust badges imply guarantees Maestro cannot give | Scoped, expiring trust; plain-language limits; unknown shown as unknown |
| Prompt injection and tool poisoning | Content can steer privileged agents | Content-as-data rule, approval, isolation, output validation |
| Provider drift and lock-in | Silent model change invalidates evidence | Version pinning, drift detection, adapter contracts |
| Documentation and agent drift | Multiple authoritative documents and coding agents diverge | Single-owner facts, ADRs, automated drift checks, agent load-order rules |
| Prior-art divergence | Earlier Maestro architecture drafts and plans use different framing (for example a language-agnostic orchestration platform versus a governance control plane) | Reconcile explicitly; mark superseded sections and record decisions in ADRs |
| Cost and sensitive-data exposure | Benchmarks and tests consume spend and may touch real data | Budgets, data classification, synthetic defaults, redaction |
| Premature workflow building | Composing unproven agents compounds failures | Enforce L3 evidence before L5 |

## 31.0 Strategic Opportunities

Trust registry as differentiator. Evidence-backed trust state for every AI asset is rare and compounds in value as the registry grows.

Profile marketplace and reuse economy across Otto products, preventing duplicate agent work and spreading proven configurations.

Regression safety for AI: continuous re-evaluation on model, prompt or tool change, turning provider updates from a risk into a managed event.

Governed coding-agent platform: the same command and policy layer that governs product agents can govern the AI agents that build Otto, closing the drift loop.

Cost and model optimization through benchmark-driven routing to the cheapest adequate model.

Compliance readiness from audit and evidence as a by-product of normal use.

Open extension model for providers, evaluators and tool types via contracts.

Knowledge asset: profiles, prompts and evaluation datasets become reusable organizational intellectual property.

## 32.0 Questions That Must Be Answered Before Finalizing Product Requirements

Each question is a blocker for the document named in brackets. Owners should answer in writing and record each answer as an ADR.

## Scope and users

Who are the primary users at launch (individual builder, team, organization), and is multi-user governance in scope at L2 or deferred? [PRD]

Which roles must exist at launch: builder, reviewer, approver, operator, auditor? [PRD, SECURITY]

Delivery model is resolved as local-first, cloud-capable and not cloud-required (Section 14.0). What remains open: which cloud-capable modes ship first, and how enterprise-managed or federated deployments are administered. [ARCHITECTURE]

What is the relationship to the existing Maestro architecture documents and plans, and which are superseded? [All]

## Ecosystem and architecture

Where does the authoritative registry live today, how complete is it, and what is the contract for adding governance metadata? [ARCHITECTURE]

What is the exact definition of "same capability" for the Capability Existence Check? [PRD, ARCHITECTURE]

Does the command service already support risk classes, approval interception and generated agent-tool surfaces, or must it be extended? [ARCHITECTURE]

Where are Agent Profile, Trust Record and Evaluation schemas published? [ARCHITECTURE]

Which Otto sandbox guarantees can Maestro rely on, and what are the platform limits? [SECURITY]

Which agent runtimes and agent types are supported first, and who owns their adapters? [AI_AGENT]

## Governance and security

What are the data classification levels, and which may reach which providers? [SECURITY]

What triggers an approval, who can grant it, and what is the maximum scope and duration? [SECURITY, AI_AGENT]

What is the trust-tier model for external tools and MCP servers, and what review is required to enter each tier? [SECURITY]

What audit retention, privacy and tamper-evidence requirements apply? [SECURITY]

How are secrets and provider credentials stored and injected? [SECURITY]

## Evidence and product

What counts as sufficient evidence for each trust state, and how long does evidence remain valid? [PRD, AI_AGENT]

How are evaluation datasets sourced, protected and kept from overfitting? [AI_AGENT]

Who is allowed to save and share profiles, and are profiles organizational or personal assets? [PRD]

What is the success metric set for L1 to L3, and what is the tracer-bullet slice for each? [PRD]

What is the design-system posture (shared Otto design system or Maestro-specific), and what components are mandatory for trust, risk and approval? [DESIGN_SYSTEM]

What is the budget model: per run, per profile, per user, per organization? [PRD, ARCHITECTURE]

## 33.0 Recommendations For Product Requirements

Structure the PRD by maturity level (L0 to L6) and by the five cross-cutting tracks, with explicit exit gates. Scope the first PRD to L0 through L3 and treat L4 to L6 as directional.

Define the Agent Profile, Model Binding, Run and Evidence as the core domain objects, with a glossary that is the single vocabulary for all documents.

Write requirements as user jobs with acceptance evidence: for example, "find an existing agent that satisfies a capability and see its trust evidence".

Include non-goals and anti-requirements (no standalone chat product, no Maestro-private copies of Otto capabilities, no direct endpoints).

Make every requirement name its Otto First outcome (Reuse, Extend, Compose, Create) and its owning module.

Specify the tracer-bullet slice for each level and measurable success metrics: duplication avoided, time to discover, evaluation coverage, approval latency, containment time.

Include requirements for roles, approvals, budgets, audit, rollback and kill switch in the first release, not as later hardening.

Define the workbench acceptance criteria: reproducible test run, effective-permissions view, version diff, profile save with intended-use and limitations.

## 34.0 Recommendations For Architecture

Document three planes (control, data, evidence) and the Otto and Maestro ownership boundary with a component diagram; build on the existing service boundary between Otto platform services and the Maestro product layer.

Specify the Command Contract Registry schema, risk classes, approval interception, and surface generation, plus its threat model and degraded behavior.

Define a Policy Decision Point and Enforcement Points, with policy as code and a test framework for policies.

Publish Agent Profile, Model Binding, Trust Record, Evaluation Result, Approval and Run Trace schemas, owned by Maestro and hosted through the shared schema infrastructure, with compatibility rules.

Use provider and tool adapters behind capability contracts; treat MCP servers as adapters with registered command contracts.

Rely on the Otto sandbox engine for isolation and define the execution-runtime contract (inputs, budgets, events, checkpointing).

Design immutable content-addressed storage for promoted profiles and append-only audit and evidence stores.

Define the event taxonomy for registry, run, approval and trust transitions, and the observability and drift-detection pipeline.

Record ADRs for each major decision, and add automated duplicate-capability detection and documentation-drift checks to CI.

Document the infrastructure and intelligence boundary with a layer map, an owner-layer field on every registry entry, and an ADR for each exception to Otto being AI-agnostic.

Reconcile earlier Maestro architecture and master plans with this foundation; mark superseded content rather than letting two authorities coexist.

## 35.0 Recommendations For Design System

Establish a shared status vocabulary: trust states, risk classes, health, run state and approval state, each with consistent color, icon and text (never color alone).

Create mandatory governance components: trust badge with evidence link, risk chip, effective-permissions panel, approval request card, version diff viewer, run trace timeline, budget meter, kill-switch control, and registry resource card.

Define information architecture around the seven questions in Section 10.0, and a navigation model that covers registry, workbench, evidence, approvals, runs and audit.

Set density, spacing and typography for a professional, low-clutter tool; define progressive disclosure patterns and empty, loading, degraded and unknown states.

Require accessibility (keyboard operation, contrast, screen-reader semantics) and role-based layouts for builders, approvers, operators and auditors.

Specify safe interaction patterns: confirmation that shows consequences, undo where possible, and no hidden defaults on permissions.

Keep the design system consumable across Otto products and prohibit components that contain business logic.

## 36.0 Recommendations For Security Documentation

Begin with a threat model covering agents, tools, MCP servers, providers, context, users and the command service; map every threat to a control and a test.

Define data classification and provider-routing rules, and secret-handling and credential-injection architecture.

Specify permission model: scopes, expiry, inheritance, delegation narrowing, and effective-permission computation.

Define the approval framework: triggers, approvers, separation of duties, timeouts and emergency procedures.

Specify the trust-tier model and review checklist for external tools, MCP servers, prompts and knowledge sources, including provenance, signing, pinning and quarantine.

Define audit requirements: event content, tamper evidence, retention, redaction and access to audit data.

Document containment and recovery runbooks: kill switch, revocation, rollback, forensic capture, and provider outage handling.

Include prompt-injection and tool-misuse test suites as required release gates, and a security review checklist for each lifecycle promotion.

## 37.0 Recommendations For AI Agent Governance

AI_AGENT.md should govern two populations: agents that Maestro manages, and coding agents that build Maestro. Both follow the same principle of delegated, bounded, auditable authority.

Load order. Coding agents must load this foundation, ecosystem instructions and ecosystem memory before generating anything, and must record the Capability Existence Check result in each change. Existing ecosystem instructions already mandate loading instructions before code generation.

Layer placement rule. Before creating any capability, coding agents must classify it as infrastructure or AI capability and place it in the owning layer, recording the classification in the change. Agents must not place AI semantics in Otto or infrastructure concerns in Maestro.

Prohibitions for coding agents: creating direct endpoints or commands, duplicating existing capabilities, placing business logic in UI repositories, altering governance documents without an ADR, and weakening security controls to make a test pass.

Managed agents: define the Agent Type, Profile and Instance model, required profile metadata (owner, intended and prohibited use, limitations), and lifecycle transitions with required evidence.

Autonomy levels: define a ladder (suggest only, act with approval, act within scope with review, act autonomously within budget) with per-level evidence requirements; no profile starts above the lowest level.

Evaluation standards: required suites per risk class, repeat-run variance thresholds, held-out data, adversarial tests, and re-evaluation triggers on model, prompt, tool or context change.

Delegation: sub-agent authority is a strict subset of the delegator, with depth and fan-out limits and full trace.

Memory and context: define what agents may persist, retention, and poisoning defenses; memory is governed data, not hidden state.

Incident handling: definitions of agent incident, severity, containment authority, and post-incident learning that feeds back into evaluation suites.

Change control for the governance documents themselves: amendment by ADR, version history, and automated checks that derived documents do not contradict the foundation.

## Next steps

Owner reviews this draft and answers the 21 questions in Section 32.0, recording each answer as an ADR.

Ratify the six principal decisions: Agent Profile as primary object, the restructured maturity model, the Command Contract Registry, the Capability Existence Check with infrastructure-versus-AI classification, the assume-breach security baseline, and the Platform Responsibility Principle (Otto owns infrastructure; Maestro owns intelligence).

Release v1.0 of this foundation, then derive PRODUCT_REQUIREMENTS.md, ARCHITECTURE.md, SECURITY.md, DESIGN_SYSTEM.md and AI_AGENT.md, in that order.

## 38.0 Foundation Ratification Summary

This section summarizes the vision ratified by this foundation and defines how it governs every downstream document. Ratification requires the owner to resolve the items marked Decision Needed and answer the questions in Section 32.0; this summary states the vision those answers must remain consistent with.

## The ratified visions

| Vision | Summary |
| --- | --- |
| Core product vision | Maestro is both an AI Development Environment and an AI Governance Platform for the Otto ecosystem. Builders discover, configure, experiment with, evaluate, benchmark and save agent profiles in a safe workbench; organizations share, promote, orchestrate, deploy and operate what is proven. The Agent Profile is the primary object. Humans and agents collaborate, and humans remain accountable. The experience balances freedom to explore with rigor at every boundary. |
| Core architectural vision | Otto is the infrastructure platform and Maestro is the AI capability platform: Otto owns infrastructure and Maestro owns intelligence. The platform is registry-first, command-contract-based, local-first and cloud-capable, with provider and tool adapters behind contracts, separate control, data and evidence planes, immutable promoted versions and sandboxed execution. Every capability has one primary owning layer. An operating-system perspective guides structure; a workbench perspective guides experience. |
| Core security vision | Assume breach. Agents, tools, content and users are untrusted until evidence and scoped approval say otherwise. Default deny, least privilege, explicit approval, visibility, auditability, containment and recovery are designed in from the first command contract. Agents propose and never self-authorize. Data leaves the local environment only through explicit, visible, policy-checked egress. |
| Core governance vision | Governance is an active system of trust states, evidence, approvals, ownership and policy as code, applied progressively as work moves from private experiment to shared profile to production system. Friction scales with risk and is always paired with a fast path. One authoritative home exists for every fact, and conflicts resolve upward to this foundation. |
| Core ecosystem vision | Otto First is reuse, classification and contribution: reuse when possible; when a capability is missing, classify it as infrastructure or AI capability, create or extend it in the owning layer (Otto for infrastructure, Maestro for AI capability), register it, document it and expose it. The ecosystem grows without duplication or misplaced capability, and the registry is the shared source of truth that makes both visible. |

## Boundary ratification

This foundation ratifies the following architectural boundary, which every downstream document and every future contributor, architect and AI coding agent must preserve.

Otto is the infrastructure platform. It owns installation, updates, packaging, module lifecycle, registration, configuration, storage, logging, telemetry, security enforcement, permission frameworks, sandboxing, discovery infrastructure and runtime infrastructure, and it remains AI-agnostic by default.

Maestro is the AI capability platform. It owns providers, models, Agent Profiles, agents, tools, MCP servers, contexts, prompts, knowledge, evaluations, benchmarks, trust records, workflows, AI governance, experimentation, the workbench and AI orchestration, and it consumes Otto infrastructure rather than reimplementing it.

Future governing documents must preserve this separation. No derived document may assign AI semantics to Otto or infrastructure concerns to Maestro without an amendment to this foundation.

Missing capabilities are classified before they are placed. Future architectural decisions must classify a missing capability as infrastructure or AI capability, build it in the owning layer, and record the classification, following the procedure in Section 6.0 and the ownership rules in Section 18.0.

## Downstream documents and mandatory source material

| Document | Derived from (mandatory source sections) | Must add and must not do |
| --- | --- | --- |
| PRODUCT_REQUIREMENTS.md | Sections 1 to 4 (summary, vision, mission, problem); 13 (collaboration); 16 to 18 (responsibility, boundaries, ownership); 19 to 20 (pillars, builder journey); 23 (workbench); 24 (maturity model); 28 (development principles); 30 to 31 (risks, opportunities); 32 (open questions); 33 (recommendations) | Add user jobs, acceptance criteria, metrics and scope per level. Must not redefine the vision, drop non-goals, or invent concepts absent from the foundation. |
| ARCHITECTURE.md | Sections 5 to 7 (ecosystem, Otto First, command service); 14 to 15 (local-first, registry-first); 16 to 18 (responsibility, boundaries, ownership); 22 (operating-system perspective); 25 (architectural principles); 34 (recommendations) | Add component, data and deployment design, schemas and ADRs. Must not create direct endpoints, duplicate Otto capabilities or weaken registry-first and local-first. |
| DESIGN_SYSTEM.md | Sections 10 (user experience); 13 (collaboration); 20 (builder journey); 21 (mental model); 23 (workbench); 35 (recommendations) | Add components, patterns, tokens and accessibility rules. Must not put business logic in UI components or hide risk, provenance or approval state. |
| SECURITY.md | Sections 8 to 9 (governance, security); 13 (collaboration); 14 (local-first); 15 (registry-first); 17 (boundaries, security enforcement ownership); 27 (security principles); 36 (recommendations) | Add threat model, data classification, permission and approval frameworks, audit and recovery procedures. Must not permit agent self-authorization or implicit trust. |
| AI_AGENT.md | Sections 11 to 13 (agent, workflow, collaboration); 16 to 18 (responsibility, boundaries, ownership, including the layer placement rule for coding agents); 20 (builder journey); 27 (security principles); 28 (development principles); 37 (recommendations) | Add autonomy levels, evaluation standards, delegation, memory and incident rules for managed and coding agents. Must not grant agents authority beyond the proposal model. |
| ROADMAP.md | Sections 18 (ownership); 19 to 20 and 23 (pillars, journey, workbench); 24 (maturity model); 29 (Pragmatic Programmer alignment, tracer bullets); 30 (risks); 32 (open questions) | Add sequencing, milestones and ownership by level and tracer-bullet slice. Must not schedule workflows before evidence capability, or defer security and registry foundations. |

## Rules of derivation

Precedence. This foundation outranks every derived document. Derived documents may refine and extend it but may not contradict it.

Layer preservation. Derived documents state the owning layer of every capability they define and cite the classification that led to it.

Traceability. Each requirement, principle or decision in a derived document cites the foundation section it derives from.

Conflict resolution. A conflict is resolved by amending the foundation through an ADR, never by silently overriding it downstream.

Single owner per fact. A rule defined here is linked, not restated, in derived documents.

Mandatory source material. The sections listed for each document must be reviewed before that document is drafted and re-checked before it is approved.

Versioning. Derived documents record the foundation version they conform to. Changes to the foundation trigger a conformance review of every derived document.

## Ratification conditions

The owner approves the foundational decisions listed in Next steps, together with the Human-AI collaboration, local-first, registry-first, operating-system and infrastructure-versus-intelligence boundary perspectives.

The Decision Needed items (schema ownership and hosting, federation and synchronization model, minimum local sandbox guarantees, and the audit of existing Otto services against the infrastructure and intelligence boundary) are resolved and recorded as ADRs.

The relationship to earlier Maestro architecture documents is settled, with superseded content marked.

On approval, the version is set to 1.0 and this document becomes the root of the Maestro documentation hierarchy.
