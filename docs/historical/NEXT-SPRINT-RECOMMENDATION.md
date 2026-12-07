<!-- markdownlint-disable MD013 -->

# Next Sprint Recommendation

**Recommended capability:** Agent Profile Draft Management (Phase 2 partial)  
**Decision basis:** [NEXT-CAPABILITY-ANALYSIS.md](../architecture/NEXT-CAPABILITY-ANALYSIS.md)

## Why this is highest value

1. **Roadmap impact:** advances Phase 2 Configuration, the prerequisite for Phases 3-7.
2. **Dependency reduction:** removes a major blocker between Prompt/Context/Workbench foundations and future Evaluation/Trust/Workflow.
3. **User value:** gives builders a canonical profile object instead of isolated prompt/context artifacts.
4. **Future leverage:** profile identity becomes the anchor for evidence, trust transitions, workflow nodes, and governed execution.
5. **Implementation readiness:** can be delivered now without violating blocked-runtime boundaries.

## Scope recommendation

Implement only draft-management capabilities:

- create/update/list/get Agent Profiles;
- exact prompt/context version references;
- draft-to-sandboxed-testing transition;
- command-service-first contracts and GUI parity;
- tests, parity, and governance validation.

Do not implement:

- runtime execution;
- delegation/orchestration;
- approvals/promotion;
- evidence and trust lifecycle logic;
- external knowledge ingestion.
