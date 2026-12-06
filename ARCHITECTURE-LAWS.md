<!-- markdownlint-disable MD013 MD024 -->

# Maestro Architecture Laws

**Status:** Non-negotiable architecture law

## LAW 001: GUI May Not Contain Business Logic

GUI code may adapt form values and present command results. It may not decide
lifecycle transitions, validate domain invariants, compose persistent objects,
render governed Prompt/Context output, or enforce policy.

Compliant:

- the GUI requests `maestro.prompt.render`;
- the GUI displays service-returned validation and available actions.

Violation:

- the browser replaces Prompt placeholders directly;
- the browser decides whether an asset may be archived.

## LAW 002: GUI May Not Access Repositories

The GUI and UI server may not import, instantiate, or query Maestro
repositories, stores, or SQLite persistence.

Compliant:

- browser requests `maestro.workbench.list`.

Violation:

- UI server creates `PromptLibraryStore` or runs SQL.

## LAW 003: GUI Actions Execute Through Command Contracts

Every consequential GUI action invokes a registered command with typed
arguments and a handler.

Compliant:

- save prompt calls `maestro.prompt.create`;
- export logs calls `otto.logs.export`.

Violation:

- a button mutates a domain object in local browser state;
- a form calls a UI-private `/v1/commands/*` route.

## LAW 004: Commands Are the Authoritative Entry Point

Command-service schemas are the authoritative public interface. UI, CLI, API,
agents, and workflows use the same command registration and handler path.

Compliant:

- Otto schema has a registered handler export;
- generated CLI and API include the same command.

Violation:

- a manifest command exists without a command-service schema;
- Maestro implements a parallel dispatcher.

## LAW 005: Services Own Business Rules

Validation, lifecycle, versioning, relationship, authorization, and
composition behavior belong in domain services.

Compliant:

- `PromptLibraryService` validates Prompt lifecycle;
- `ContextLibraryService` owns Prompt + Context composition.

Violation:

- the UI controls which lifecycle transitions are legal;
- the command handler reconstructs domain behavior.

## LAW 006: Repositories Own Persistence

Repositories own storage representation, query, transaction, and durable
event behavior. Services consume repositories through explicit methods.

Compliant:

- `PromptLibraryStore` owns prompt version persistence.

Violation:

- a service executes feature SQL ad hoc;
- UI writes runtime JSON or SQLite state.

## LAW 007: Domain Behavior Has One Authoritative Location

The same business operation may not be implemented in multiple layers or
surfaces.

Compliant:

- CLI and GUI call the same `maestro.prompt.render` handler.

Violation:

- GUI, server, and service each implement independent Prompt rendering;
- two command handlers perform the same domain transition.

## LAW 008: GUI and CLI Have Command Parity

Every business capability exposed in the GUI must be executable through CLI
unless a documented approved exemption exists.

Compliant:

- Registry, Prompt, Context, Workbench, and log export commands exist in the
  generated CLI.

Violation:

- a GUI-only workflow has no command, schema, or handler;
- a command is unavailable from generated surfaces.

## LAW 009: Generated Surfaces Derive From Schemas

CLI and API surfaces are generated from command-service schemas. Handwritten
surface duplication is prohibited.

Compliant:

- `otto-update` generated command union includes Maestro commands.

Violation:

- a UI route is invented without a command schema;
- a handwritten CLI command differs from the schema.

## LAW 010: Exemptions Are Explicit and Time-Bounded

Every exemption must identify:

- capability;
- reason command execution is unnecessary;
- owner;
- approval;
- review date;
- compensating control.

Unexplained parity gaps are prohibited.

## LAW 011: Architecture Drift Fails Builds

Parity, command registration, handler existence, UI import, private gateway,
duplicate logic, and stale artifact checks are build blockers.

Compliant:

- `npm run validate:governance` fails on drift.

Violation:

- architecture checks produce warnings only for a failing invariant.

## LAW 012: Runtime Independence Is Mandatory

Maestro runtime behavior must depend on runtime abstraction contracts, not on
runtime vendor APIs.

Compliant:

- UI code consumes `RuntimeInterface` contracts;
- Tauri/Electron/Browser/Native implementations are adapter modules.

Violation:

- feature or domain code imports Tauri APIs directly;
- runtime adapter modules contain domain logic or Otto lifecycle logic.

## Fitness Functions

1. Can a GUI component import repository code? Expected: NO.
2. Can the UI server instantiate domain stores? Expected: NO.
3. Does every GUI business action map to a command? Expected: YES.
4. Does every command have a schema? Expected: YES.
5. Does every schema resolve a handler? Expected: YES.
6. Does every GUI/CLI command appear in generated surfaces? Expected: YES.
7. Can Prompt preview execute locally in the GUI? Expected: NO.
8. Can a private UI command switch exist? Expected: NO.
9. Can raw GUI/CLI parity fall below 90%? Expected: NO.
10. Can a new exception omit approval metadata? Expected: NO.
11. Can feature/domain code call runtime vendor APIs directly? Expected: NO.
