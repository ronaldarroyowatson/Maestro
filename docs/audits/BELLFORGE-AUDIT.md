<!-- markdownlint-disable MD013 -->

# BellForge Terminology Audit

## Scope

Repository-wide audit across Markdown, governance docs, roadmap/planning docs, handoffs, developer guides, comments, and applicable source/configuration files.

Search terms:

- `BellForge`
- `Bell Forge`
- `Bellforge`
- `BF`
- `Otto/BellForge`
- `Otto + BellForge`

`BF` returned no standalone matches.

## Findings and classification

| File | Location | Context | Classification | Recommended action | Status |
| --- | --- | --- | --- | --- | --- |
| [docs/governance/AI-DEVELOPMENT-PLAYBOOK.md](docs/governance/AI-DEVELOPMENT-PLAYBOOK.md) | title + body references | Legacy product framing uses BellForge semantics | A, D | Retain only as historical artifact; add explicit Historical Context section | Remediated |
| [docs/governance/CORE-PLATFORM-HANDOFF.md](docs/governance/CORE-PLATFORM-HANDOFF.md) | title + body | Legacy handoff language | A, D | Mark as historical-only handoff | Remediated |
| [docs/governance/CORE-PLATFORM-IMPLEMENTATION-PLAN.md](docs/governance/CORE-PLATFORM-IMPLEMENTATION-PLAN.md) | title + body | Legacy BellForge planning assumptions | A, D | Mark as historical-only plan | Remediated |
| [docs/governance/FEATURE-INVENTORY.md](docs/governance/FEATURE-INVENTORY.md) | title | Legacy inventory naming | A, D | Mark as historical-only inventory | Remediated |
| [docs/governance/FOUNDATION-COMPLIANCE-HANDOFF.md](docs/governance/FOUNDATION-COMPLIANCE-HANDOFF.md) | title + body | Legacy sprint framing | A, D | Mark as historical-only handoff | Remediated |
| [docs/governance/FOUNDATION-IMPLEMENTATION-PLAN.md](docs/governance/FOUNDATION-IMPLEMENTATION-PLAN.md) | title + body | Legacy foundation framing | A, D | Mark as historical-only plan | Remediated |
| [docs/governance/IMPLEMENTATION-ROADMAP.md](docs/governance/IMPLEMENTATION-ROADMAP.md) | title + body | Legacy roadmap assumptions | A, D | Mark as historical-only roadmap | Remediated |
| [docs/governance/INFORMATION-ARCHITECTURE.md](docs/governance/INFORMATION-ARCHITECTURE.md) | title + body | Legacy IA terminology | A, D | Mark as historical-only IA | Remediated |
| [docs/governance/OTTO-DESIGN-SYSTEM.md](docs/governance/OTTO-DESIGN-SYSTEM.md) | title + body | Legacy multi-product language | A, B | Keep as Otto-level historical reference only | Remediated |
| [docs/governance/OTTO-UI-REVIEW-CHECKLIST.md](docs/governance/OTTO-UI-REVIEW-CHECKLIST.md) | title | Legacy checklist naming | A, D | Mark as historical-only checklist | Remediated |
| [docs/governance/OTTO-UX-CONSTITUTION.md](docs/governance/OTTO-UX-CONSTITUTION.md) | title + body | Legacy dual-product wording | A, B | Keep as historical Otto governance context only | Remediated |
| [docs/governance/OTTO-WORKFLOW-PATTERNS.md](docs/governance/OTTO-WORKFLOW-PATTERNS.md) | title + body | Legacy dual-product wording | A, B | Keep as historical Otto governance context only | Remediated |
| [docs/governance/PRODUCT-STRATEGY.md](docs/governance/PRODUCT-STRATEGY.md) | title + body | Legacy product strategy assumptions | A, D | Mark as historical-only strategy | Remediated |
| [docs/governance/SCREEN-INVENTORY.md](docs/governance/SCREEN-INVENTORY.md) | title | Legacy screen inventory naming | A, D | Mark as historical-only inventory | Remediated |
| [docs/governance/USER-FLOWS.md](docs/governance/USER-FLOWS.md) | title | Legacy user-flow naming | A, D | Mark as historical-only flows | Remediated |
| [docs/governance/WIREFRAME-BLUEPRINTS.md](docs/governance/WIREFRAME-BLUEPRINTS.md) | title | Legacy wireframe naming | A, D | Mark as historical-only blueprints | Remediated |
| [docs/governance/AI-IMPLEMENTATION-RULES.md](docs/governance/AI-IMPLEMENTATION-RULES.md) | intro wording | Active AI governance text used Otto/BellForge naming | C | Normalize to Otto/Maestro active terminology | Remediated |
| [docs/README.md](../historical/README.md) | governance section | Mixed active/historical interpretation risk | C | Replace with explicit Historical Context section | Remediated |
| [MAESTRO-DOMAIN-MODEL.md](MAESTRO-DOMAIN-MODEL.md) | legacy assumption audit section | BellForge terms used in assumption-removal context | A | Keep only under explicit Historical Context section | Remediated |
| [ROADMAP.md](ROADMAP.md) | current maturity paragraph | Historical reference wording | C | Remove BellForge naming from active roadmap text | Remediated |
| [readme.md](readme.md) | documentation hierarchy + governance section | Mixed active/historical interpretation risk | C | Normalize active naming and historical labeling | Remediated |
| [PROJECT-VISION-DRAFT.md](../historical/PROJECT-VISION-DRAFT.md) | title + scope/body | Legacy product framing document | A, D | Mark as historical-only draft | Remediated |
| [DOMAIN-IMPLEMENTATION-ANALYSIS.md](../historical/DOMAIN-IMPLEMENTATION-ANALYSIS.md) | analysis bullets | Legacy naming in active analysis notes | C | Replace with legacy-assumption wording | Remediated |
| [POST-GOVERNANCE-READINESS-REVIEW.md](POST-GOVERNANCE-READINESS-REVIEW.md) | readiness bullet | Legacy naming in backlog-style text | C | Replace with legacy-assumption wording | Remediated |
| [PRIMARY-DOMAIN-SELECTION.md](../historical/PRIMARY-DOMAIN-SELECTION.md) | selection rationale | Legacy naming in recommendation text | C | Replace with legacy-assumption wording | Remediated |
| [PRIMARY-DOMAIN-IMPLEMENTATION-PLAN.md](../historical/PRIMARY-DOMAIN-IMPLEMENTATION-PLAN.md) | out-of-scope list | Legacy naming in implementation plan | C | Replace with legacy-assumption wording | Remediated |
| [VERTICAL-SLICE-RECOMMENDATION.md](../historical/VERTICAL-SLICE-RECOMMENDATION.md) | recommendation bullet | Legacy naming in recommendation text | C | Replace with legacy-assumption wording | Remediated |
| [VERTICAL-SLICE-IMPLEMENTATION-PLAN.md](../historical/VERTICAL-SLICE-IMPLEMENTATION-PLAN.md) | out-of-scope list | Legacy naming in implementation plan | C | Replace with legacy-assumption wording | Remediated |
| [VERTICAL-SLICE-HANDOFF.md](../historical/VERTICAL-SLICE-HANDOFF.md) | handoff limitation | Legacy naming in handoff text | C | Replace with legacy-assumption wording | Remediated |
| [CHANGELOG.md](CHANGELOG.md) | historical release bullets | Legacy names in changelog narrative | A | Keep history while replacing product-scope ambiguity with neutral “legacy/Otto-era” terms | Remediated |
| [tests/maestro-ui-runtime.test.ts](tests/maestro-ui-runtime.test.ts) | test title text | BellForge naming in test description | C | Rename test wording to legacy-assumption terminology | Remediated |
| [features/authorization/tests/authorization-engine.test.ts](features/authorization/tests/authorization-engine.test.ts) | test suite title | BellForge naming in test suite label | C | Rename to Maestro terminology | Remediated |
| [ui/maestro-shell/styles.css](ui/maestro-shell/styles.css) | comment | BellForge naming in style comment | C | Rename comment to Otto/Maestro | Remediated |

## Classification legend

- **A — Historical Reference:** retained for traceability with explicit historical labeling.
- **B — Shared Architecture Concept:** concept can remain when generalized and clearly non-authoritative.
- **C — Maestro Reference Error:** active wording normalized to Maestro scope.
- **D — Obsolete Content:** retained only as historical artifacts, not active planning authority.

## Post-remediation verification

Active governance, architecture, domain, capability, roadmap, and contributor docs now communicate Maestro as the sole active product scope. Remaining BellForge terms are isolated to explicitly labeled **Historical Context** content and legacy assumption-audit tables.
