<!-- markdownlint-disable MD013 MD024 -->

# Maestro GUI/CLI Parity Audit

**Status:** Read-only audit

**Scope:** Application Shell, Registry Browser, Prompt Library, Context
Library, Workbench, command gateway, service layer, and repository layer.

**Audited release:** 0.7.5 working state

**Authoritative requirement:** All user-facing business actions must invoke
a registered Otto command contract. The GUI must not own a separate command,
service, or persistence path.

## Executive Summary

Maestro has two different command models in the current implementation:

1. Existing operational features call the external Otto command service
   through `OTTO_COMMAND_BASE`.
2. Registry, Prompt, Context, and Workbench features call a Maestro-private
   `/v1/commands/*` route implemented in
   `ui/maestro-shell/server.mjs`. That route directly dispatches to Maestro
   services and SQLite repositories.

The new domain features therefore have good declared-contract alignment, but
they do not yet have real GUI/CLI parity through the Otto command-service
layer.

## Parity Score

### True GUI/CLI Parity

### Score: 34%

Calculation:

- 47 active GUI business capabilities were audited.
- 16 route through the existing Otto command service.
- 31 route through the Maestro-private local command gateway or directly
  perform browser-only logic.
- `16 / 47 = 34.0%`

This is the governance-relevant score.

### Named Contract Coverage

### Score: 98%

Calculation:

- 47 active GUI business capabilities were audited.
- 46 use either an actual Otto command or a matching name declared in
  `otto/maestro-commands.json`.
- Prompt-only preview is the notable exception: it implements rendering in
  the browser despite a `maestro.prompt.render` command existing.
- `46 / 47 = 97.9%`

This score is not equivalent to CLI parity because 31 capabilities terminate
in the local Maestro server rather than the actual Otto command service.

### Manifest-to-UI Coverage

### Score: 80%

Of 35 commands declared in `otto/maestro-commands.json`, 28 have a GUI entry
point. Seven are not exposed in the current GUI.

## Audit Boundaries

The audit distinguishes:

- **GUI action:** an actual button, submit action, selection, or page refresh.
- **Named command:** a command string found in
  `otto/maestro-commands.json`.
- **Otto command:** a registered command in the sibling
  `otto-command-service/src/schemas` command-service source.
- **Local command gateway:** the private `/v1/commands/*` implementation in
  the Maestro UI server.
- **Presentation logic:** filtering, formatting, confirmation, and layout
  behavior.
- **Business logic:** lifecycle, validation, persistence, relationship
  derivation, composition, and policy behavior.

## Application Shell Capability Matrix

| GUI capability | UI event | Command path | Service/repository path | Assessment |
| --- | --- | --- | --- | --- |
| Navigate to page | Navigation button/hash | None | Browser state and renderer | Presentation only; no business command required |
| Save panel layout | Collapse/drag/resize/save | `otto.layout.save` | External Otto handler | True command service |
| Load saved layout | Page init/Restore | `otto.layout.get` | External Otto handler | True command service |
| Restore default layout | Reset layout | `otto.layout.reset` | External Otto handler | True command service |
| Show toast | Domain action feedback | `otto.notification.emit` after local toast | External Otto handler | True command for persistent audit/notification |
| List notifications/logs | Logs page | `otto.notification.list` | External Otto handler | True command service |
| Discover local AI | Rescan | `ai.discovery.scan` | External command -> local discovery services | True command service |
| Read discovery inventory | AI Center load | `ai.discovery.inventory` | External command -> discovery store | True command service |
| Verify/repair installation | Function exists, no current button binding | `maestro.repair` | External Maestro handler | Command missing GUI exposure |
| Static contract navigation | Page init | Static file reads | Browser reads JSON | Presentation/configuration only |

## Registry Browser Capability Matrix

| GUI capability | UI event | Command path | Service/repository path | Assessment |
| --- | --- | --- | --- | --- |
| Load resources | Page render | `maestro.registry.list` | Local gateway -> `CanonicalRegistryService.list` -> `CanonicalRegistryStore.list` | Local gateway, not Otto command service |
| Show health | Page render | `maestro.registry.health` | Local gateway -> `CanonicalRegistryService.getHealth` -> store | Local gateway, not Otto command service |
| Register provider | Provider submit | `maestro.registry.register` | Gateway -> service -> validator/store/event | Local gateway, not Otto command service |
| Register model | Model submit | `maestro.registry.register` | Gateway -> service -> validator/store/event | GUI derives model/provider metadata locally |
| Activate resource | Action button | `maestro.registry.activate` | Gateway -> service lifecycle -> store/event | Local gateway, not Otto command service |
| Deprecate resource | Action button | `maestro.registry.deprecate` | Gateway -> service lifecycle -> store/event | Local gateway, not Otto command service |
| Retire resource | Action button | `maestro.registry.retire` | Gateway -> service lifecycle -> store/event | Local gateway, not Otto command service |
| Retry load | Retry button | Re-renders and reissues list/health | Same local commands | Presentation recovery |

Missing GUI exposure:

- `maestro.registry.discover`
- `maestro.registry.get`

Potential command-layer gap:

- no equivalent `maestro.registry.*` schemas exist in
  `otto-command-service/src/schemas`;
- names exist only in `otto/maestro-commands.json` and the UI-local
  `server.mjs` dispatcher.

## Prompt Library Capability Matrix

| GUI capability | UI event | Command path | Service/repository path | Assessment |
| --- | --- | --- | --- | --- |
| List prompts | Page render | `maestro.prompt.list` | Local gateway -> `PromptLibraryService.list` -> store | Local gateway |
| Open prompt | Row button | `maestro.prompt.get` | Local gateway -> service -> store | Local gateway |
| Create draft | Form submit | `maestro.prompt.create` | Gateway -> validator/service -> store/event | Local gateway |
| Update draft | Form submit | `maestro.prompt.update` | Gateway -> validator/service -> new version/store/event | Local gateway |
| Preview prompt | Preview button/input | None; browser performs string replacement | Browser-local rendering | **Governance violation/duplicate logic** |
| Share prompt | Action button | `maestro.prompt.share` | Gateway -> service transition -> store/event | Local gateway |
| Deprecate prompt | Action button | `maestro.prompt.deprecate` | Gateway -> service transition -> store/event | Local gateway |
| Archive prompt | Action button | `maestro.prompt.archive` | Gateway -> service transition -> store/event | Local gateway |
| Parse variables | Form submit | No command; browser splits comma text | Service also validates variable declarations | Presentation/input adaptation with validation overlap |
| Retry load | Retry button | Re-renders and reloads list | Local list command | Presentation recovery |

Missing GUI exposure:

- no direct use of `maestro.prompt.render`, although it is declared;
- no version-history UI despite versioned repository behavior.

Duplicate business logic:

- Prompt preview in `app.js` replaces `{{variable}}` locally;
- `PromptLibraryService.render` contains the service path;
- `ContextInjector` also provides the existing rendering mechanism.

## Context Library Capability Matrix

| GUI capability | UI event | Command path | Service/repository path | Assessment |
| --- | --- | --- | --- | --- |
| List contexts | Page render | `maestro.context.list` | Local gateway -> service -> store | Local gateway |
| Load prompts for composition | Page render | `maestro.prompt.list` | Local gateway -> prompt service/store | Reused local command |
| Open context | Row button | `maestro.context.get` | Local gateway -> context service/store | Local gateway |
| Create context | Form submit | `maestro.context.create` | Gateway -> validator/service -> store/event | Local gateway |
| Update context | Form submit | `maestro.context.update` | Gateway -> validator/service -> new version/store/event | Local gateway |
| Serialize context | Preview context | `maestro.context.serialize` | Gateway -> service -> ContextSerializer | Local gateway |
| Preview with prompt | Compose preview button | `maestro.context.preview-with-prompt` | Gateway -> context serializer + prompt service | Local gateway with orchestration in gateway |
| Share context | Action button | `maestro.context.share` | Gateway -> service transition -> store/event | Local gateway |
| Deprecate context | Action button | `maestro.context.deprecate` | Gateway -> service transition -> store/event | Local gateway |
| Archive context | Action button | `maestro.context.archive` | Gateway -> service transition -> store/event | Local gateway |
| Parse vocabulary/layout/history | Form submit | No command; browser parses textarea formats | Context validator/service validates final object | Input adaptation with some domain-shape overlap |

Missing GUI exposure:

- none among the current Context command set.

Business-logic concern:

- `handleContextLibraryCommand` composes Context serialization and Prompt
  rendering itself for `preview-with-prompt`;
- this orchestration belongs in a domain composition service rather than the
  gateway.

## Workbench Capability Matrix

| GUI capability | UI event | Command path | Service/repository path | Assessment |
| --- | --- | --- | --- | --- |
| List sessions | Page render | `maestro.workbench.list` | Local gateway -> Workbench service -> store | Local gateway |
| List Prompt choices | Page render | `maestro.prompt.list` | Prompt service/store | Local gateway |
| List Context choices | Page render | `maestro.context.list` | Context service/store | Local gateway |
| Open session | Row button | `maestro.workbench.get` | Gateway -> Workbench service -> store; emits open event | Local gateway |
| Create session | Form submit | `maestro.workbench.create` | Gateway -> validator/service -> preview service/repo/event | Local gateway |
| Update session | Form submit | `maestro.workbench.update` | Gateway -> service -> preview/repo/event | Local gateway |
| Compose preview | Preview button | `maestro.workbench.compose` | Gateway -> service -> preview service -> Prompt/Context stores | Local gateway |
| Archive session | Archive button | `maestro.workbench.archive` | Gateway -> service -> store/event | Local gateway |
| Parse preview JSON | Form submit | No command; browser JSON parsing | Service validates preview values after parsing | Presentation serialization logic |

Missing GUI exposure:

- none among the six Workbench commands.

Important constraint:

- Preview requires saving a session first. An unsaved composition cannot be
  previewed through the command, even though the UI presents a preview action.

## Diagnostics, Logs, and Telemetry Matrix

| GUI capability | UI event | Actual Otto command | Assessment |
| --- | --- | --- | --- |
| Refresh logs | Page action | `otto.notification.list` | True Otto command |
| Load log settings | Page render | `otto.logs.settings.get` | True Otto command |
| Save log settings | Submit | `otto.logs.settings.save` | True Otto command |
| Filter logs | Inputs | No command | Presentation/filtering only |
| Export CSV / download JSONL | Buttons | No command | GUI-only file transformation; no CLI equivalent |
| List diagnostics | Page render | `otto.diagnostics.packages` | True Otto command |
| Run selected/all/package | Buttons | `otto.diagnostics.run` | True Otto command |
| Repair install status | Repair button | `otto.diagnostics.repair` | True Otto command |
| Install package | Button + prompt | `otto.diagnostics.install` | True Otto command |
| Update package(s) | Buttons | `otto.diagnostics.update` | True Otto command |
| Remove packages | Button | `otto.diagnostics.remove` | True Otto command |
| Load telemetry | Page render/refresh | `otto.telemetry.snapshot` | True Otto command |
| Persist notification | Domain actions | `otto.notification.emit` | True Otto command |

Potential missing command:

- log export and local download have no command-service workflow. If export is
  considered merely client-side presentation, no command is required; if it
  is a supported business capability, a registered export command is needed.

## Commands Lacking GUI Exposure

### Declared in `otto/maestro-commands.json`

| Command | Reason not exposed |
| --- | --- |
| `otto.maestro.install` | Lifecycle command only |
| `otto.maestro.update` | Lifecycle command only |
| `otto.maestro.repair` | Function exists in GUI code but is not wired to a current button |
| `otto.maestro.uninstall` | Lifecycle command only |
| `maestro.registry.discover` | No discovery-to-registration action in Registry Browser |
| `maestro.registry.get` | No explicit single-resource details command path |
| `maestro.prompt.render` | Contract exists, but Prompt Library renders locally |

### Existing Otto Command Service Schemas Without Maestro GUI

The following upstream command families are registered but not exposed:

- `config.set`, `config.show`
- `data.pack`, `data.unpack`, `data.records.export`, `data.records.import`
- `service.install`, `service.start`, `service.stop`, `service.status`,
  `service.uninstall`
- `standards.catalog.import`, `standards.catalog.validate`,
  `standards.crosswalk.query`, `standards.crosswalk.refresh`,
  `standards.search`, `standards.export.facts`,
  `standards.export.review`, `standards.review.writeback`

Some are platform/operator commands and do not require GUI exposure, but they
must be classified rather than silently omitted.

## GUI Capabilities Lacking True Command-Service Contracts

| Capability | Current path | Required fix |
| --- | --- | --- |
| All registry operations | Private same-origin `/v1/commands/maestro.registry.*` route | Register real Otto schemas and handlers |
| All prompt operations | Private same-origin `/v1/commands/maestro.prompt.*` route | Register real Otto schemas and handlers |
| All context operations | Private same-origin `/v1/commands/maestro.context.*` route | Register real Otto schemas and handlers |
| All Workbench operations | Private same-origin `/v1/commands/maestro.workbench.*` route | Register real Otto schemas and handlers |
| Prompt-only preview | Browser string replacement | Route through `maestro.prompt.render` or remove local preview |
| Log export/download | Browser Blob creation | Decide if presentation-only or add export command |
| Local filter/search | Browser arrays/DOM | Acceptable presentation logic if no policy/persistence effect |

## Duplicated Business Logic

### High-severity duplication

1. **Prompt rendering**
   - browser replacement in `Prompt Library`;
   - `PromptLibraryService.render`;
   - `ContextInjector` / `PromptEngine` render paths.
2. **Prompt/Context composition**
   - `WorkbenchPreviewService`;
   - `handleContextLibraryCommand` composes Prompt + Context directly;
   - browser displays and occasionally transforms the same structures.
3. **Lifecycle action selection**
   - UI decides which transition buttons are available;
   - service validators decide which transitions are legal.
   - UI presentation is acceptable only if it is generated from a
     server-returned transition set.
4. **Provider/model semantics**
   - Registry Browser constructs provider/model relationship metadata;
   - canonical registry service stores but does not enforce all
     provider/model invariants.
5. **Command dispatch**
   - one local dispatch tree in `server.mjs`;
   - a separate Otto command-service dispatcher already exists upstream.

### Lower-severity duplication

- client JSON parsing for Prompt/Context/Workbench form payloads;
- client filtering for logs and resource selection;
- client display-state derivation for health and lifecycle badges.

These are acceptable presentation behaviors if the authoritative result and
validation remain service-owned.

## Governance Violations

### Critical

1. **Private command gateway**

   `ui/maestro-shell/server.mjs` exposes `/v1/commands/*` and directly invokes
   Maestro services and repositories. This is a separate command layer owned
   by the UI server, violating the command-service-only exposure principle.

2. **Domain commands are not registered in Otto**

   `maestro.registry.*`, `maestro.prompt.*`, `maestro.context.*`, and
   `maestro.workbench.*` appear in `otto/maestro-commands.json`, but no
   matching schemas or handlers exist in
   `otto-command-service/src/schemas` or its handler registry.

3. **UI-owned composition**

   Prompt Library preview performs business rendering locally. The
   context/prompt composition command routes to a server handler that performs
   orchestration directly rather than a domain service.

### High

1. **Manifest schema mismatch**

   `otto/schemas/maestro-commands.schema.json` requires every command to have
   a `handler`, while `otto/maestro-commands.json` uses
   `commandServiceSchema` and contains no `handler`.

2. **Repository ownership**

   The Maestro UI server instantiates SQLite stores directly and therefore
   owns state and repository initialization outside Otto infrastructure.

3. **UI-server source of truth**

   The UI server knows command names and directly switches across domain
   prefixes, duplicating command routing that should be schema-generated.

### Medium

1. Actor identity is defaulted to `maestro-ui` in local gateway handlers;
   this is not sufficient for auditable user/agent identity.
2. UI lifecycle controls may offer stale transitions because transition
   availability is derived client-side.
3. Some notifications are optimistically shown before command/persistence
   success is confirmed.
4. The `maestro.repair` function is unreachable from the current GUI.

## Recommended Fixes

### P0

1. Register domain command schemas and handlers in the Otto command-service
   source of truth for:
   - Registry;
   - Prompt;
   - Context;
   - Workbench.
2. Move domain handlers into Otto command-service handlers that dispatch to
   Maestro service contracts.
3. Replace the UI server's `/v1/commands/*` private routes with generated
   requests to the external Otto command service.
4. Remove direct repository/store construction from the UI server.
5. Route Prompt-only preview through `maestro.prompt.render`.
6. Move Prompt + Context composition into a domain service and invoke that
   service from a registered command handler.

### P1

1. Generate `otto/maestro-commands.json` from the actual Otto schemas or make
   it conform to the schema/handler contract.
2. Add command parity tests that assert:
   - every GUI command name exists upstream;
   - every manifest command has a handler;
   - every GUI URL targets `OTTO_COMMAND_BASE`;
   - no domain service/store import exists in the UI server.
3. Generate available lifecycle actions from service/command results instead
   of encoding them independently in the UI.
4. Add explicit UI views for registry discovery and single-resource details.
5. Decide whether log export needs a registered export command.

### P2

1. Classify all upstream commands as GUI-exposed, CLI-only, or internal.
2. Add a contract-derived capability matrix to CI.
3. Expose optional Workbench/Prompt/Context version histories through commands.
4. Remove unreachable `verifyAndRepairInstall` or bind it to an explicit
   supported action.
5. Replace local default actor IDs with authenticated principal context.

## Path Traces

### Registry Registration

`Register provider/model`  
-> `postRegistryCommand('maestro.registry.register')`  
-> local `/v1/commands/maestro.registry.register`  
-> `handleCanonicalRegistryCommand`  
-> `CanonicalRegistryService.register`  
-> `CanonicalRegistryStore.save`  
-> SQLite + registry event store.

### Prompt Save

`Create draft` or `Save new draft version`  
-> `postPromptCommand('maestro.prompt.create|update')`  
-> local `/v1/commands/maestro.prompt.*`  
-> `handlePromptLibraryCommand`  
-> `PromptLibraryService.createDraft|updateDraft`  
-> validator  
-> `PromptLibraryStore.save`  
-> Prompt event.

### Prompt Preview

`Preview`  
-> browser `preparePreview`  
-> local `String.replaceAll` in `app.js`  
-> no command, service, or repository.

### Context Save

`Create/update context`  
-> browser parses form/vocabulary/layout/history  
-> `postContextCommand('maestro.context.create|update')`  
-> local `/v1/commands/maestro.context.*`  
-> `handleContextLibraryCommand`  
-> `ContextLibraryService.createDraft|updateDraft`  
-> validator/repository/event.

### Prompt + Context Preview

`Preview with prompt`  
-> `postContextCommand('maestro.context.preview-with-prompt')`  
-> local gateway  
-> `handleContextLibraryCommand`  
-> `ContextLibraryService.serialize` + `PromptLibraryService.render`  
-> result.

The final composition step is incorrectly owned by the gateway.

### Workbench Composition

`Save session`  
-> `postWorkbenchCommand('maestro.workbench.create|update')`  
-> local gateway  
-> `WorkbenchService.createSession|updateSession`  
-> `WorkbenchPreviewService.compose`  
-> Prompt/Context stores  
-> `WorkbenchStore.save`  
-> Workbench event.

`Preview session`  
-> `postWorkbenchCommand('maestro.workbench.compose')`  
-> local gateway  
-> `WorkbenchService.compose`  
-> `WorkbenchPreviewService`  
-> Prompt/Context stores.

## Final Verdict

Maestro's UI and service/repository separation are structurally promising,
but the command-service-only rule is not currently satisfied for the primary
domain features.

The correct final architecture is:

`GUI -> Otto command service -> Maestro domain adapter/service -> repository`

The current primary-domain architecture is:

`GUI -> Maestro UI-local /v1/commands switch -> Maestro service -> repository`

Therefore:

- **Declaring GUI/CLI parity:** 34%
- **Removing the UI server as a command source and registering all domain
  commands upstream is the highest-priority remediation.**
