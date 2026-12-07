# Tauri Migration Audit

Date: 2026-12-06  
Foundation baseline: `MAESTRO_FOUNDATION.md` v1.0

## Scope Audited

- [app.js](D:/OneDrive/Documents/GitHub/Maestro/ui/maestro-shell/app.js)
- [server.mjs](D:/OneDrive/Documents/GitHub/Maestro/ui/maestro-shell/server.mjs)
- Runtime contracts and adapters:
  - [contracts.ts](D:/OneDrive/Documents/GitHub/Maestro/src/runtime/contracts.ts)
  - [browser.ts](D:/OneDrive/Documents/GitHub/Maestro/src/runtime/adapters/browser.ts)
  - [tauri.ts](D:/OneDrive/Documents/GitHub/Maestro/src/runtime/adapters/tauri.ts)

## Findings

### Direct browser assumptions

1. UI shell view logic necessarily uses browser DOM APIs (`document`, `window`, hash navigation, event listeners) in [app.js](D:/OneDrive/Documents/GitHub/Maestro/ui/maestro-shell/app.js).  
   **Status:** Acceptable (presentation-layer concern).

2. Log export previously assumed browser download APIs (`Blob`, `URL.createObjectURL`) as the only export path.  
   **Status:** Migration required.

### Direct environment assumptions

1. Runtime status surface did not include adapter/platform metadata from a runtime abstraction source.  
   **Status:** Migration required.

2. Notification UI was coupled to Otto command persistence but not runtime notification abstraction.  
   **Status:** Migration required.

### Direct runtime dependencies

1. There were no direct Tauri vendor imports in UI/domain modules.  
   **Status:** Compliant.

2. Runtime abstraction adapters existed but were not wired as startup runtime bootstrap for the UI shell.  
   **Status:** Migration required.

3. Diagnostics and export workflows did not consistently route through runtime abstractions (notification/file/diagnostics contracts).  
   **Status:** Migration required.

## Sprint 1 Migration Targets

1. Add runtime bootstrap selection and metadata through runtime endpoints.
2. Route runtime notifications through `RuntimeInterface.notifications`.
3. Route runtime diagnostics snapshot/export through `RuntimeInterface.diagnostics`.
4. Route export persistence through `RuntimeInterface.file` with browser fallback.
5. Add governance checks to prevent runtime-vendor coupling outside adapters.

## Residual Risk

- Browser UI still uses DOM/browser APIs by design; this is acceptable because it is a runtime shell concern, not domain/service logic.
- Tauri bridge behavior in Sprint 1 uses adapter-level bridge wiring and stubs where host bridge APIs are unavailable; packaging/runtime-host parity remains Sprint 2 scope.
