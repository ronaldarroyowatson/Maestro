<!-- markdownlint-disable MD013 -->

# Maestro

Maestro is the AI development environment and AI governance platform for the Otto ecosystem.

Builders discover and configure resources, work in the Agent Development Workbench, test and benchmark Agent Profiles, and save reusable evidence. Organizations share, review, approve, compose, deploy, monitor, contain, and retire what builders produce.

The Agent Profile is the primary governed object. Otto is the infrastructure platform and Maestro is the AI capability platform.

## Documentation architecture

Repository documentation is organized under [docs/](docs/):

- [Documentation entry point](docs/README.md)
- [Document inventory](docs/governance/DOCUMENT-INVENTORY.md)
- [Document information architecture](docs/governance/DOCUMENT-INFORMATION-ARCHITECTURE.md)
- [Document lifecycle policy](docs/governance/DOCUMENT-LIFECYCLE-POLICY.md)

## Foundation and documentation hierarchy

Start with:

1. [MAESTRO_FOUNDATION.md](MAESTRO_FOUNDATION.md) - authoritative governing foundation.
2. [PRODUCT_REQUIREMENTS.md](PRODUCT_REQUIREMENTS.md) - product scope and requirements.
3. [ARCHITECTURE.md](ARCHITECTURE.md) - system and service architecture.
4. [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) - workbench and control-surface design.
5. [SECURITY.md](SECURITY.md) - trust, threat, permission, approval, audit, and recovery.
6. [AI_AGENT.md](AI_AGENT.md) - authoritative coding and managed-agent guidance.
7. [ROADMAP.md](ROADMAP.md) - maturity and delivery sequence.
8. [MAESTRO-DOMAIN-MODEL.md](MAESTRO-DOMAIN-MODEL.md) - canonical Maestro
   business domains and legacy assumption audit.

Historical governance context is maintained in:

- [OTTO-UX-CONSTITUTION.md](docs/governance/OTTO-UX-CONSTITUTION.md) - permanent experience
  principles and override rules.
- [OTTO-DESIGN-SYSTEM.md](docs/governance/OTTO-DESIGN-SYSTEM.md) - visual language,
  components, tokens, and accessibility standards.
- [OTTO-WORKFLOW-PATTERNS.md](docs/governance/OTTO-WORKFLOW-PATTERNS.md) - approved user
  interaction and workflow patterns.
- [OTTO-UI-REVIEW-CHECKLIST.md](docs/governance/OTTO-UI-REVIEW-CHECKLIST.md) - feature,
  human-review, and AI-agent approval checks.
- [AI-IMPLEMENTATION-RULES.md](docs/governance/AI-IMPLEMENTATION-RULES.md) -
  mandatory operating rules for human and AI-assisted implementation.
- [PRODUCT-STRATEGY.md](docs/governance/PRODUCT-STRATEGY.md) - long-term
  product definition and roadmap authority.
- [INFORMATION-ARCHITECTURE.md](docs/governance/INFORMATION-ARCHITECTURE.md) -
  platform structure and navigation.
- [FEATURE-INVENTORY.md](docs/governance/FEATURE-INVENTORY.md) - MVP through
  future feature priorities.
- [SCREEN-INVENTORY.md](docs/governance/SCREEN-INVENTORY.md) - canonical
  screen and module inventory.
- [USER-FLOWS.md](docs/governance/USER-FLOWS.md) - approved end-to-end workflows.
- [WIREFRAME-BLUEPRINTS.md](docs/governance/WIREFRAME-BLUEPRINTS.md) -
  responsive text layout blueprints.
- [IMPLEMENTATION-ROADMAP.md](docs/governance/IMPLEMENTATION-ROADMAP.md) -
  executable product and platform sequence.
- [AI-DEVELOPMENT-PLAYBOOK.md](docs/governance/AI-DEVELOPMENT-PLAYBOOK.md) -
  phase-by-phase implementation guidance for AI contributors.
- [FOUNDATION-IMPLEMENTATION-PLAN.md](docs/governance/FOUNDATION-IMPLEMENTATION-PLAN.md) -
  foundation sprint scope and acceptance criteria.
- [FOUNDATION-COMPLIANCE-HANDOFF.md](docs/governance/FOUNDATION-COMPLIANCE-HANDOFF.md) -
  completed foundation validation and next-sprint recommendation.
- [CORE-PLATFORM-IMPLEMENTATION-PLAN.md](docs/governance/CORE-PLATFORM-IMPLEMENTATION-PLAN.md) -
  authorization foundation plan and scope.
- [CORE-PLATFORM-HANDOFF.md](docs/governance/CORE-PLATFORM-HANDOFF.md) -
  authorization implementation, debt review, and next-sprint recommendation.
- [VERTICAL-SLICE-IMPLEMENTATION-PLAN.md](docs/historical/VERTICAL-SLICE-IMPLEMENTATION-PLAN.md) -
  implementation plan for the provider/model registry vertical slice.
- [VERTICAL-SLICE-HANDOFF.md](docs/historical/VERTICAL-SLICE-HANDOFF.md) -
  completed vertical slice, UX review, architecture review, and next sprint.

Post-governance domain foundation:

- [POST-GOVERNANCE-READINESS-REVIEW.md](docs/audits/POST-GOVERNANCE-READINESS-REVIEW.md)
- [VERTICAL-SLICE-RECOMMENDATION.md](docs/historical/VERTICAL-SLICE-RECOMMENDATION.md)
- [DOMAIN-FOUNDATION-HANDOFF.md](docs/historical/DOMAIN-FOUNDATION-HANDOFF.md)

Primary Prompt Library domain:

- [DOMAIN-READINESS-REVIEW.md](docs/audits/DOMAIN-READINESS-REVIEW.md)
- [PRIMARY-DOMAIN-SELECTION.md](docs/historical/PRIMARY-DOMAIN-SELECTION.md)
- [PRIMARY-DOMAIN-IMPLEMENTATION-PLAN.md](docs/historical/PRIMARY-DOMAIN-IMPLEMENTATION-PLAN.md)
- [PRIMARY-DOMAIN-HANDOFF.md](docs/historical/PRIMARY-DOMAIN-HANDOFF.md)

Next Maestro domain planning:

- [DOMAIN-DEPENDENCY-ANALYSIS.md](docs/historical/DOMAIN-DEPENDENCY-ANALYSIS.md)
- [MAESTRO-CAPABILITY-MAP.md](docs/architecture/MAESTRO-CAPABILITY-MAP.md)
- [NEXT-DOMAIN-RECOMMENDATION.md](docs/historical/NEXT-DOMAIN-RECOMMENDATION.md)
- [NEXT-DOMAIN-IMPLEMENTATION-PLAN.md](docs/historical/NEXT-DOMAIN-IMPLEMENTATION-PLAN.md)

Context Library domain:

- [CONTEXT-LIBRARY-HANDOFF.md](docs/historical/CONTEXT-LIBRARY-HANDOFF.md)

Post-Context domain planning:

- [POST-CONTEXT-CAPABILITY-REVIEW.md](docs/architecture/POST-CONTEXT-CAPABILITY-REVIEW.md)
- [NEXT-DOMAIN-JUSTIFICATION.md](docs/historical/NEXT-DOMAIN-JUSTIFICATION.md)

Workbench domain:

- [WORKBENCH-HANDOFF.md](docs/runtime/WORKBENCH-HANDOFF.md)
- [GUI-CLI-PARITY-AUDIT.md](docs/runtime/GUI-CLI-PARITY-AUDIT.md)
- [COMMAND-ARCHITECTURE-REMEDIATION-PLAN.md](docs/architecture/COMMAND-ARCHITECTURE-REMEDIATION-PLAN.md)
- [GUI-CLI-PARITY-AUDIT-V2.md](docs/runtime/GUI-CLI-PARITY-AUDIT-V2.md)
- [ARCHITECTURE-LAWS.md](docs/architecture/ARCHITECTURE-LAWS.md)
- [ARCHITECTURE-COMPLIANCE-BASELINE.md](docs/architecture/ARCHITECTURE-COMPLIANCE-BASELINE.md)
- [APPROVED-ARCHITECTURE-EXEMPTIONS.md](docs/architecture/APPROVED-ARCHITECTURE-EXEMPTIONS.md)
- [GUI-CLI-PARITY.json](GUI-CLI-PARITY.json)

Post-compliance planning and execution package:

- [ROADMAP-PROGRESS-ASSESSMENT.md](docs/audits/ROADMAP-PROGRESS-ASSESSMENT.md)
- [NEXT-CAPABILITY-ANALYSIS.md](docs/architecture/NEXT-CAPABILITY-ANALYSIS.md)
- [NEXT-SPRINT-RECOMMENDATION.md](docs/historical/NEXT-SPRINT-RECOMMENDATION.md)
- [NEXT-SPRINT-IMPLEMENTATION-PLAN.md](docs/historical/NEXT-SPRINT-IMPLEMENTATION-PLAN.md)
- [NEXT-SPRINT-HANDOFF.md](docs/historical/NEXT-SPRINT-HANDOFF.md)

Maestro agent governance is maintained in:

- [AGENT-ARCHITECTURE.md](docs/governance/AGENT-ARCHITECTURE.md)
- [AGENT-PROFILE-STANDARD.md](docs/governance/AGENT-PROFILE-STANDARD.md)
- [AGENT-CREATION-PROCESS.md](docs/governance/AGENT-CREATION-PROCESS.md)
- [AGENT-REFERENCE-PROFILES.md](docs/governance/AGENT-REFERENCE-PROFILES.md)
- [AGENT-ARCHITECTURE-RECOMMENDATION.md](docs/governance/AGENT-ARCHITECTURE-RECOMMENDATION.md)

Implementation evidence and integration history live under [docs/](docs/). Superseded plans remain historical until marked with a redirect or ADR.

## Otto relationship

- Otto owns infrastructure: installation, registry storage, discovery infrastructure, state, events, runtime, permissions, sandbox, logging, telemetry, and command infrastructure.
- Maestro owns AI semantics: providers, models, profiles, agents, prompts, contexts, tools, MCP adapters, evaluations, trust records, workflows, and AI policy.
- Every capability is searched and classified before creation through the Otto First Capability Existence Check.
- Maestro consumes Otto contracts and never reimplements Otto infrastructure.
- CLI, API, UI, and agent surfaces are projections of registered Otto command contracts.

## Current maturity

Maestro has a feature-first runtime, discovery and registry foundations, graph/workflow primitives, security modules, Otto integration contracts, packaging, and validation evidence. Prompt Library, Context Library, Workbench composition sessions, and Agent Profile draft management are implemented with command-service-first parity enforcement.

The repository is not yet at full governed workflow or operations maturity. See [ROADMAP.md](ROADMAP.md) for L0-L6 progression.

## Repository layout

- `features/` - feature-owned runtime modules
- `src/shared/` - shared contracts and utilities
- `otto/` - Otto module, payload, manifest, and integration metadata
- `ui/` - workbench and UI contracts
- `docs/` - architecture, validation, integration, and feature documentation
- `installer/` - packaging and bootstrap assets
- `tests/` - cross-feature validation

## Quick start

```bash
npm install
npm run typecheck
npm test
```

For cross-repository parity validation, use:

- [Workspace Compatibility Matrix](docs/audits/WORKSPACE-COMPATIBILITY-MATRIX.md)
- [Multi-Repository Sync Procedure](docs/historical/MULTI-REPO-SYNC-PROCEDURE.md)
- [Otto Command Inventory](docs/governance/OTTO-COMMAND-INVENTORY.md)

## Development and contribution

Before changing code or documentation, read [AI_AGENT.md](AI_AGENT.md), [CONTRIBUTING.md](CONTRIBUTING.md), and [.github/copilot-instructions.md](.github/copilot-instructions.md).

Run the smallest relevant test first, then complete end-to-end validation when behavior crosses feature boundaries.

## Security

Report suspected vulnerabilities through the private process in [SECURITY.md](SECURITY.md). Do not open a public issue for an active security problem.

## License

MIT. See [LICENSE](LICENSE).
