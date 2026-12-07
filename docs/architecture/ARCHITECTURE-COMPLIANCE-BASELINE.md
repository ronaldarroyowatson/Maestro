<!-- markdownlint-disable MD013 MD024 -->

# Architecture Compliance Baseline

**Status:** Official architecture enforcement baseline

**Baseline parity:** 100%

**Warning threshold:** 95%

**Failure threshold:** 90%

## Baseline State

- 53 audited GUI business actions;
- 53 command-backed GUI actions;
- 36/36 Maestro domain commands registered in Otto;
- 36/36 domain commands have Otto schemas;
- 36/36 domain commands resolve handler exports;
- 0 private UI command gateways;
- 0 UI imports of Registry, Prompt, Context, or Workbench services/stores;
- 0 Prompt rendering paths in GUI;
- generated CLI/API surfaces include all audited commands;
- no active GUI/CLI exemptions.

## Enforcement

The baseline is enforced by:

- `npm run generate:parity`;
- `npm run validate:architecture`;
- `npm run validate:governance`;
- `tests/command-architecture-parity.test.ts`;
- Otto command-service handler tests;
- generated CLI/API parity tests;
- `.github/workflows/architecture-governance.yml`.

## Generated Evidence

- [GUI-CLI-PARITY.json](GUI-CLI-PARITY.json)
- [GUI-CLI-PARITY-AUDIT-V2.md](../runtime/GUI-CLI-PARITY-AUDIT-V2.md)
- [ARCHITECTURE-LAWS.md](ARCHITECTURE-LAWS.md)
- [APPROVED-ARCHITECTURE-EXEMPTIONS.md](APPROVED-ARCHITECTURE-EXEMPTIONS.md)

## Baseline Comparison

Future audits must:

1. regenerate parity JSON;
2. compare raw and effective parity to thresholds;
3. identify new orphan commands and GUI features;
4. identify dead schemas and handlers;
5. identify new exemptions;
6. fail on unexplained drift.

Parity may increase or remain stable. It may not decrease below the baseline
without an explicit, approved architecture change.
