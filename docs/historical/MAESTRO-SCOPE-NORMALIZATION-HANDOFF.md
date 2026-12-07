<!-- markdownlint-disable MD013 -->

# Maestro Scope Normalization Handoff

## Summary

Completed repository-wide BellForge terminology audit and normalization so that Maestro is the sole active product scope.

## Files updated

- [BELLFORGE-AUDIT.md](../audits/BELLFORGE-AUDIT.md)
- [docs/README.md](README.md)
- [readme.md](readme.md)
- [ROADMAP.md](ROADMAP.md)
- [MAESTRO-DOMAIN-MODEL.md](MAESTRO-DOMAIN-MODEL.md)
- [docs/governance/AI-IMPLEMENTATION-RULES.md](docs/governance/AI-IMPLEMENTATION-RULES.md)
- [docs/governance/AI-DEVELOPMENT-PLAYBOOK.md](docs/governance/AI-DEVELOPMENT-PLAYBOOK.md)
- [docs/governance/CORE-PLATFORM-HANDOFF.md](docs/governance/CORE-PLATFORM-HANDOFF.md)
- [docs/governance/CORE-PLATFORM-IMPLEMENTATION-PLAN.md](docs/governance/CORE-PLATFORM-IMPLEMENTATION-PLAN.md)
- [docs/governance/FEATURE-INVENTORY.md](docs/governance/FEATURE-INVENTORY.md)
- [docs/governance/FOUNDATION-COMPLIANCE-HANDOFF.md](docs/governance/FOUNDATION-COMPLIANCE-HANDOFF.md)
- [docs/governance/FOUNDATION-IMPLEMENTATION-PLAN.md](docs/governance/FOUNDATION-IMPLEMENTATION-PLAN.md)
- [docs/governance/IMPLEMENTATION-ROADMAP.md](docs/governance/IMPLEMENTATION-ROADMAP.md)
- [docs/governance/INFORMATION-ARCHITECTURE.md](docs/governance/INFORMATION-ARCHITECTURE.md)
- [docs/governance/OTTO-DESIGN-SYSTEM.md](docs/governance/OTTO-DESIGN-SYSTEM.md)
- [docs/governance/OTTO-UI-REVIEW-CHECKLIST.md](docs/governance/OTTO-UI-REVIEW-CHECKLIST.md)
- [docs/governance/OTTO-UX-CONSTITUTION.md](docs/governance/OTTO-UX-CONSTITUTION.md)
- [docs/governance/OTTO-WORKFLOW-PATTERNS.md](docs/governance/OTTO-WORKFLOW-PATTERNS.md)
- [docs/governance/PRODUCT-STRATEGY.md](docs/governance/PRODUCT-STRATEGY.md)
- [docs/governance/SCREEN-INVENTORY.md](docs/governance/SCREEN-INVENTORY.md)
- [docs/governance/USER-FLOWS.md](docs/governance/USER-FLOWS.md)
- [docs/governance/WIREFRAME-BLUEPRINTS.md](docs/governance/WIREFRAME-BLUEPRINTS.md)
- [PROJECT-VISION-DRAFT.md](PROJECT-VISION-DRAFT.md)
- [DOMAIN-IMPLEMENTATION-ANALYSIS.md](DOMAIN-IMPLEMENTATION-ANALYSIS.md)
- [POST-GOVERNANCE-READINESS-REVIEW.md](../audits/POST-GOVERNANCE-READINESS-REVIEW.md)
- [PRIMARY-DOMAIN-SELECTION.md](PRIMARY-DOMAIN-SELECTION.md)
- [PRIMARY-DOMAIN-IMPLEMENTATION-PLAN.md](PRIMARY-DOMAIN-IMPLEMENTATION-PLAN.md)
- [VERTICAL-SLICE-RECOMMENDATION.md](VERTICAL-SLICE-RECOMMENDATION.md)
- [VERTICAL-SLICE-IMPLEMENTATION-PLAN.md](VERTICAL-SLICE-IMPLEMENTATION-PLAN.md)
- [VERTICAL-SLICE-HANDOFF.md](VERTICAL-SLICE-HANDOFF.md)
- [CHANGELOG.md](CHANGELOG.md)
- [tests/maestro-ui-runtime.test.ts](tests/maestro-ui-runtime.test.ts)
- [features/authorization/tests/authorization-engine.test.ts](features/authorization/tests/authorization-engine.test.ts)
- [ui/maestro-shell/styles.css](ui/maestro-shell/styles.css)

## Terminology corrections

- Normalized active-governance wording from `Otto/BellForge` to Maestro-scoped language.
- Reframed BellForge mentions in active docs to “legacy display-management assumptions”.
- Updated test and comment labels to remove BellForge naming.

## Remaining historical references

Remaining BellForge terms are intentionally retained only in:

- explicitly labeled **Historical Context** governance/legacy planning artifacts;
- legacy assumption-audit tables in [MAESTRO-DOMAIN-MODEL.md](MAESTRO-DOMAIN-MODEL.md);
- historical change records in [CHANGELOG.md](CHANGELOG.md) where applicable and clarified.

## Roadmap consistency review findings

Reviewed:

- [docs/governance/PRODUCT-STRATEGY.md](docs/governance/PRODUCT-STRATEGY.md)
- [docs/governance/IMPLEMENTATION-ROADMAP.md](docs/governance/IMPLEMENTATION-ROADMAP.md)
- [MAESTRO-DOMAIN-MODEL.md](MAESTRO-DOMAIN-MODEL.md)
- [MAESTRO-CAPABILITY-MAP.md](../architecture/MAESTRO-CAPABILITY-MAP.md)

Findings:

- Product Strategy and Implementation Roadmap under [docs/governance/](docs/governance/) are now explicitly historical and non-authoritative.
- Active roadmap/capability direction remains in [ROADMAP.md](ROADMAP.md), [MAESTRO-DOMAIN-MODEL.md](MAESTRO-DOMAIN-MODEL.md), and [MAESTRO-CAPABILITY-MAP.md](../architecture/MAESTRO-CAPABILITY-MAP.md), not in legacy BellForge artifacts.
- No active roadmap decision path now depends on BellForge assumptions.

## Domain-model changes

- Added explicit **Historical Context** framing for legacy assumption audit in [MAESTRO-DOMAIN-MODEL.md](MAESTRO-DOMAIN-MODEL.md).
- Preserved historical traceability while clarifying that active domain authority is Maestro-only.

## Recommendations

1. Keep all future planning in Maestro-first docs only:
   - [MAESTRO_FOUNDATION.md](MAESTRO_FOUNDATION.md)
   - [PRODUCT_REQUIREMENTS.md](PRODUCT_REQUIREMENTS.md)
   - [ARCHITECTURE.md](ARCHITECTURE.md)
   - [ROADMAP.md](ROADMAP.md)
   - [MAESTRO-DOMAIN-MODEL.md](MAESTRO-DOMAIN-MODEL.md)
2. Maintain a strict rule that any newly added legacy reference must sit under a `Historical Context` section.
3. Add a CI content check that flags new unscoped `BellForge` mentions outside approved historical documents.
