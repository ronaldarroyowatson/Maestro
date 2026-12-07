<!-- markdownlint-disable MD013 -->

# User Value Gap Analysis

**Assessment date:** 2026-12-06  
**Inputs:** [AGENT-PROFILE-CAPABILITY-AUDIT.md](AGENT-PROFILE-CAPABILITY-AUDIT.md), [CAPABILITY-COMPLETENESS-MATRIX.md](../architecture/CAPABILITY-COMPLETENESS-MATRIX.md), [MAESTRO-CAPABILITY-MAP.md](../architecture/MAESTRO-CAPABILITY-MAP.md), [NEXT-MILESTONE-ANALYSIS.md](../historical/NEXT-MILESTONE-ANALYSIS.md), [MILESTONE-HANDOFF.md](../historical/MILESTONE-HANDOFF.md)

## Domain-by-domain value gaps

| Implemented domain | What users can do today | What users cannot do yet | Major workflow gaps | Major capability gaps |
| --- | --- | --- | --- | --- |
| Application Shell | Navigate all current product surfaces with accessible shell patterns. | Use integrated end-to-end mission workflows across domains without context switching. | Switching between domains breaks builder flow continuity. | No cross-domain workflow orchestration in shell. |
| Registry Browser | Register/list/inspect/transition provider and model resources. | Promote resources through complete trust/evidence lifecycle from the same flow. | Discovery is separate from build/compose/profile workflows. | No direct workflow bridge from registry selection to profile composition. |
| Prompt Library | Create/version/share/deprecate/archive prompts and preview prompt rendering. | Evaluate prompt behavior against profile-level evidence runs. | Prompt authoring requires manual handoff into Workbench/Profile creation. | No direct “promote this prompt into profile workflow” action. |
| Context Library | Create/version/share/deprecate/archive contexts and preview Prompt+Context composition. | Manage knowledge-source-backed context assets. | Context authoring requires manual transfer into Workbench/Profile steps. | Knowledge Source library is still missing. |
| Workbench | Create/update/list/archive sessions and compose prompt+context previews. | Convert composition sessions into profile drafts in a single workflow path (previously missing). | Composition ended at preview without profile creation outcome. | Missing bridge from composition session to Agent Profile draft. |
| Agent Profiles | Create/update/list/get/sandbox profiles, branch drafts, inspect trust/readiness metadata. | Complete evaluate/approve/promote lifecycle and workflow-node promotion. | Profile authoring had no direct intake path from Workbench sessions. | No explicit promote/evaluate/approve command path. |
| Local AI Discovery | Scan and inspect local AI inventory through command surfaces. | Move discovered capabilities through full governed profile lifecycle. | Discovery outputs are not yet bound to profile workflow outcomes. | Missing workflow bridge from discovery candidates to profile assembly. |

## Agent Profile readiness review

### Data-complete

**Partially complete.**  
Current data model supports profile metadata, model binding, prompt/context refs, governance artifacts, trust-state projection, and drift invalidation metadata. Missing data elements include first-class trust records, lifecycle approvals, and immutable promoted profile artifacts.

### Workflow-complete

**Not complete.**  
Draft and sandbox flows exist, but evaluate/approve/promote transitions are absent. Profile-to-workflow-node promotion path is still missing.

### User-complete

**Not complete.**  
Users can author and inspect profile drafts, but cannot complete the full outcome journey from composition through promotable profile lifecycle without manual or missing steps.

### Missing capabilities blocking user completeness

1. seamless Workbench → Profile authoring bridge (implemented in this milestone execution);
2. explicit evaluate/approve/promote profile transitions;
3. profile-to-workflow composition handoff contract.

## Value-driven next milestone selection

Selected milestone: **Workbench-to-Agent Profile Draft Workflow Completion**.

Reason: it delivers immediate user-visible outcome expansion by enabling builders to turn a validated composition session into a reusable profile draft without manual re-entry.
