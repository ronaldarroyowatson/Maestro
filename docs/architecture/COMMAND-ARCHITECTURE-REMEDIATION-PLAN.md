<!-- markdownlint-disable MD013 MD024 -->

# Command Architecture Remediation Plan

**Status:** Architecture remediation

**Authority:** [GUI-CLI-PARITY-AUDIT.md](../runtime/GUI-CLI-PARITY-AUDIT.md)

## Objective

Move every Maestro business action to:

`GUI -> Otto Command Service -> Maestro Domain Service -> Repository`

Eliminate:

`GUI -> Maestro UI-local command switch -> Service -> Repository`

## Verified Violations

1. Registry, Prompt, Context, and Workbench commands are declared in
   `otto/maestro-commands.json` but not registered in Otto command-service.
2. `ui/maestro-shell/server.mjs` exposes private `/v1/commands/*` routes.
3. The UI server imports and instantiates Maestro services and stores.
4. Prompt-only preview performs rendering in browser code.
5. Prompt + Context composition is orchestrated in the UI server handler.
6. UI action visibility duplicates lifecycle transition rules.
7. Provider/model payload semantics are partly assembled in browser code.
8. The Maestro command manifest does not conform to its own schema because
   entries use `commandServiceSchema` instead of required `handler`.
9. Domain command actor identity defaults to a shared UI identity.

## Required Migrations

### Otto Command Service

- add schema files for 31 Registry, Prompt, Context, and Workbench commands;
- add a Maestro domain handler adapter;
- load Maestro domain services from the registered Maestro root;
- retain Maestro repositories and stores inside the Maestro boundary;
- expose CLI and HTTP routing from each schema.

### Maestro GUI

- resolve `OTTO_COMMAND_BASE`;
- send every business request through that base;
- remove imports of domain services and stores from the UI server;
- remove private command routing and handlers;
- route Prompt preview through `maestro.prompt.render`;
- consume service-returned composition and validation results.

### Manifest

- generate or synchronize the Maestro manifest from Otto schemas;
- provide required `handler` metadata;
- keep human-readable CLI command names as projections;
- validate every manifest entry against upstream schemas.

### Lifecycle and Metadata

- move available-action and lifecycle transition rules behind services;
- preserve UI presentation-only visibility logic;
- derive provider/model relationship payloads in service contracts rather than
  assembling authoritative semantics in the browser.

## Risks

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Command service cannot import TypeScript Maestro modules | runtime failure | use established dynamic TS import under tsx and add contract smoke tests |
| Cross-repo version mismatch | handler/schema drift | add manifest/schema parity tests |
| Store lifecycle differs per process | data fragmentation | use a stable Maestro runtime database path and one command-service process |
| Actor identity absent | audit quality loss | propagate authenticated actor when available; reject missing actor for consequential commands where required |
| API route compatibility changes | UI breakage | migrate behind one command helper and retain rollback switch for one release |
| CLI surface expands | broader attack surface | command schemas define permissions, risk, and argument validation |

## Dependencies

- `otto-command-service` source of truth;
- Maestro domain feature modules;
- `@otto/command-service` runtime;
- environment variable `OTTO_MAESTRO_ROOT`;
- Maestro runtime persistence directory;
- generated CLI/API command surfaces;
- CI command-contract validation.

## Rollback Plan

1. Keep the private gateway code out of the final target but retain the
   pre-remediation commit for emergency rollback.
2. Add a release flag only if command-service runtime startup fails in the
   selected environment.
3. Rollback consists of reverting the command transport change, not the domain
   service or schema models.
4. No database schema rollback is required if command handlers use the same
   existing Maestro runtime stores.
5. Restore UI-local routing only under an explicit, time-boxed waiver.

## Completion Gates

- all 31 domain commands have Otto schemas;
- all schemas resolve a real handler export;
- GUI requests use `OTTO_COMMAND_BASE`;
- no private `/v1/commands/*` route remains in Maestro UI;
- no domain store/service import remains in Maestro UI server;
- Prompt preview uses `maestro.prompt.render`;
- Context composition is owned by a domain service;
- GUI/CLI equivalence tests pass;
- parity compliance tests pass.
