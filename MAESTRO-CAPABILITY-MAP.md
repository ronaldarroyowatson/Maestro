<!-- markdownlint-disable MD013 MD024 -->

# Maestro Capability Map

**Status:** Capability inventory

**Authority:** [MAESTRO-DOMAIN-MODEL.md](MAESTRO-DOMAIN-MODEL.md)

## 1. Current Capabilities

| Capability | Required dependencies | Supporting domains | Business value | User value |
| --- | --- | --- | --- | --- |
| Application Shell | design tokens, navigation, accessibility | Presentation | stable product surface | orientation and navigation |
| Canonical Registry Foundation | identity, lifecycle, SQLite/event infrastructure | Registry | authoritative resource discovery and state | find and govern resources |
| Provider/Model Registry Browser | canonical registry, provider/model relationship | Registry | provider and model inventory | register and inspect providers/models |
| Prompt Library | prompt entity, repository, versioning, lifecycle | Prompt | reusable prompt assets | create, preview, share, and retire prompts |
| Context Engine Primitives | document, vocabulary, layout, historical context | Context | prompt grounding foundations | assemble structured context |
| Security Sandbox | Otto sandbox, policy, history | Security/Execution | bounded execution | safe experimentation |
| Approval and Audit Primitives | policy, approval, history | Governance | trace and containment | reconstruct decisions |
| Node Graph Foundation | graph validation and persistence | Workflow | reusable workflow structure | author and inspect graphs |
| Workflow Runtime Primitives | state, checkpoint, event bus | Workflow/Execution | recoverable runtime foundations | monitor run state |
| Local AI Discovery | scanners, registry, inventory graph | Discovery/Registry | find local AI resources | discover local capabilities |

## 2. Planned Capabilities

| Capability | Required dependencies | Supporting domains | Business value | User value |
| --- | --- | --- | --- | --- |
| Context Library | context entity, repository, lifecycle, events | Context/Registry | reusable governed context assets | create and attach context |
| Knowledge Source Library | context library, sources, provenance | Context/Knowledge | managed grounding data | reuse verified sources |
| Agent Profile Draft | registry, prompt, context, tool, model binding | Agent Configuration | canonical governed configuration | create and save a profile |
| Profile Versioning | Agent Profile, repository, immutable artifacts | Agent Configuration/Registry | safe reuse and rollback | compare versions |
| Workbench | Agent Profile, prompt, context, tools, run trace | Workbench/Evidence | primary builder experience | configure and test agents |
| Evaluation Suite | profile/binding/context/prompt versions | Evidence | objective quality and drift evidence | compare configurations |
| Trust Lifecycle | evidence, approval, policy | Trust/Governance | controlled promotion | understand and approve trust |
| Workflow Composition | trusted profiles, typed contracts | Workflow | governed multi-agent systems | compose tested assets |

## 3. Blocked Capabilities

| Capability | Required dependencies | Supporting domains | Business value | User value |
| --- | --- | --- | --- | --- |
| Managed Agent Runtime | ratified Agent Architecture and Profile Standard | Agent Execution | governed task execution | run approved agents |
| Agent Delegation | runtime, authority model, sandbox | Agent Governance | bounded sub-agent work | delegate safely |
| Agent Orchestration | profiles, workflow, communication contracts | Workflow/Agent | coordinated multi-agent work | run governed sequences |
| Agent-to-Agent Execution | orchestration, authority, event contracts | Agent/Workflow | reusable collaboration | hand off between agents |
| Agent Production Promotion | evidence, trust, approval | Governance/Trust | protected deployment | promote with confidence |
| Autonomous Agent Approval | human separation of duties, policy | Governance | impossible without human authorization | not a valid user capability |

## 4. Future Capabilities

| Capability | Required dependencies | Supporting domains | Business value | User value |
| --- | --- | --- | --- | --- |
| Evaluation Marketplace | evidence registry, benchmark standards | Evidence/Registry | ecosystem reuse | compare vetted assets |
| Federated Registry | sync, identity, audit, trust | Registry/Operations | cross-organization discovery | share registered resources |
| Governed Deployment | approval, sandbox, rollback | Operations/Execution | reliable release | deploy and contain |
| Multi-Region Operations | federation, state, events | Operations/Infrastructure | resilience | operate across regions |
| Agent Workflow Marketplace | trusted profiles, workflows, evidence | Workflow/Registry | ecosystem leverage | reuse proven systems |
