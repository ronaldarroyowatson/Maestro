# ENTITY_CATALOG

Canonical entity definitions for schema and contract design.

## 1) Entity Catalog

| Entity | Purpose | Ownership | Lifecycle (high-level) | Key relationships | Identity requirements |
|---|---|---|---|---|---|
| Provider | Represents a model/service provider endpoint class | Maestro AI Capability | Registered → Active → Deprecated/Retired | has many Models; used by Model Bindings | `providerId`, owner, version, capabilities |
| Model | Represents a model artifact/version exposed by Provider | Maestro AI Capability | Discovered → Registered → Active → Deprecated | belongs to Provider; used by Model Binding | `modelId`, `providerId`, version pin |
| Agent | Runtime actor abstraction executing tasks | Maestro AI Capability | Defined → Instantiated → Suspended/Retired | typed by Agent Type; configured by Agent Profile | `agentId`, `agentTypeId` |
| Agent Type | Capability class of an Agent runtime | Maestro AI Capability | Draft → Registered → Active → Deprecated | referenced by Agent Profiles | `agentTypeId`, contract version |
| Agent Profile | Primary governed configuration object | Maestro AI Capability | Draft → Evaluated → Approved → Production → Suspended/Retired | references Model Binding, Prompts, Contexts, Tools, Trust Record, Evidence | `profileId`, immutable `profileVersion`, owner |
| Tool | Executable capability exposed via command contract | Maestro AI Capability (semantic) + Otto infra (execution path) | Discovered → Registered → Tiered Trust → Active/Quarantined/Retired | mapped to Command contracts; granted to Profiles | `toolId`, command references, risk class |
| Context | External data/input context attachment | Maestro AI Capability | Draft/Discovered → Registered → Active/Archived | attached to Profiles/Runs/Workflows | `contextId`, source, classification, freshness |
| Prompt | Versioned instruction asset | Maestro AI Capability | Draft → Shared → Approved/Retired | referenced by Agent Profiles | `promptId`, `promptVersion`, owner |
| Knowledge Source | Managed knowledge corpus reference | Maestro AI Capability | Discovered → Registered → Active/Deprecated | linked to Context and Profiles | `knowledgeSourceId`, provenance |
| Evaluation | Result of a defined test suite against a profile/binding | Maestro AI Capability | Created → Verified → Expired/Superseded | links Profile Version + Model Binding + Evidence | `evaluationId`, target identity/version |
| Evidence | Immutable artifact supporting trust/promotion decisions | Maestro AI Capability | Recorded → Valid → Expired/Revoked | linked from Trust Record, Evaluation, Approval | `evidenceId`, hash/content address, provenance |
| Trust Record | Current trust state and decision lineage | Maestro AI Capability | Discovered → Registered → Sandboxed → Evaluated → Approved → Production → Suspended/Retired | references Evidence, Approvals, Entity version | `trustRecordId`, subject identity/version |
| Workflow | Composed graph of profile-backed nodes | Maestro AI Capability | Draft → Verified → Approved → Operational → Retired | has Workflow Nodes and Edge Contracts | `workflowId`, immutable versions |
| Workflow Node | Node binding inside a Workflow graph | Maestro AI Capability | Draft → Verified → Active/Disabled | references Profile Version and trust requirements | `workflowNodeId`, `workflowId`, profile ref |
| Command | Executable typed contract for all surfaces | Otto Infrastructure Capability | Draft → Registered → Active → Deprecated/Retired | invoked by UI, agents, workflows | namespace/name/version + schema hash |
| Registry | Authoritative index of entities and state | Otto Infrastructure Capability (storage) + Maestro semantics | Running service state | stores entities, ownership, lifecycle, trust links | canonical IDs + owner-layer metadata |

## 2) Required Relationship Invariants

1. Workflow Node must reference immutable Agent Profile version.
2. Trust Record must reference immutable Evidence IDs.
3. Evaluation must include Profile version and Model Binding version.
4. Tool grants must reference Command contracts, not direct endpoints.
5. Promoted entities must be immutable and content-addressable.
6. Ownership layer (`otto` or `maestro`) is mandatory metadata for all registry entries.
