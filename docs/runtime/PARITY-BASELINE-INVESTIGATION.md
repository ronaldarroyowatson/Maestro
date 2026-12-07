# Parity Baseline Investigation

Date: 2026-12-06

## Scope

Requested review inputs:

- `MACOS-STASH-INVENTORY.md`
- `MACOS-STASH-RECONCILIATION.md`
- `MACOS-STREAM-HANDOFF.md`

Result: these three files were not present in the repository at investigation time, so this analysis is based on the implemented parity pipeline and current repository state.

## Why `GUI-CLI-PARITY.json` Is Marked Stale

`GUI-CLI-PARITY.json` is treated as stale when the checked-in file does not exactly match the regenerated output from [scripts/validate-architecture-governance.ts](./scripts/validate-architecture-governance.ts).

Staleness condition is enforced by:

- `npm run validate:architecture` -> `node --import tsx ./scripts/validate-architecture-governance.ts --check`
- `--check` compares committed `GUI-CLI-PARITY.json` content byte-for-byte against newly rendered JSON
- mismatch causes hard failure with:
  - `GUI-CLI-PARITY.json is stale. Run npm run generate:parity.`

## Should the Artifact Be Committed?

Yes. The artifact should remain committed.

Reasons:

1. It is an explicit governance baseline consumed by `--check`.
2. CI uploads it as evidence ([.github/workflows/architecture-governance.yml](./.github/workflows/architecture-governance.yml)).
3. Repository policy already treats parity drift as a build blocker ([AI_AGENT.md](./AI_AGENT.md), [ARCHITECTURE-LAWS.md](../architecture/ARCHITECTURE-LAWS.md)).

## Should the Artifact Be Regenerated?

Yes, whenever parity inputs change. Regenerate with:

```bash
npm run generate:parity
```

Then validate:

```bash
npm run validate:architecture
```

Typical parity-impacting inputs:

- [ui/maestro-shell/app.js](./ui/maestro-shell/app.js)
- [ui/maestro-shell/server.mjs](./ui/maestro-shell/server.mjs)
- [ui/navigation/maestro-gui-capabilities.json](./ui/navigation/maestro-gui-capabilities.json)
- [otto/maestro-commands.json](./otto/maestro-commands.json)
- Otto command schemas/handlers in sibling repositories used by the validator

## Is Validation Logic Incorrect?

Current logic is consistent with governance intent and is functioning correctly:

- parity generation and staleness detection are deterministic in current state;
- fresh generation and validation pass;
- architecture/governance checks fail closed on drift.

Conclusion: the failure condition is a process drift issue (artifact not regenerated/committed with dependent changes), not a validator defect.

## Investigation Conclusion

Authoritative decision:

1. Keep `GUI-CLI-PARITY.json` committed.
2. Require regeneration after parity-affecting changes.
3. Treat stale parity as a blocker (current behavior is correct).
