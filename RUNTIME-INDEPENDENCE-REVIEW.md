# Runtime Independence Review

Date: 2026-12-06

## Current Runtime Assumptions

1. UI runtime behavior is mostly implemented in [ui/maestro-shell/server.mjs](D:/OneDrive/Documents/GitHub/Maestro/ui/maestro-shell/server.mjs) and browser assets without a formal runtime boundary.
2. Packaging/deployment docs currently assume desktop runtime wrappers but did not yet define a portable runtime contract.
3. Windows installer reference path validates Otto workflows but not runtime adapter boundaries.

## Coupling Risks If Tauri Is Adopted Naively

1. Tauri APIs could leak into domain or service modules.
2. Runtime-specific file/window/notification/update APIs could be called directly from feature code.
3. Future Electron/Browser/Native ports could require broad code rewrites if no adapter seam exists.

## Areas Requiring Abstraction

1. window management
2. file access
3. notifications
4. updater integration
5. shell/external command bridging
6. platform identity and version information
7. diagnostics capture and log export

## Review Conclusion

Tauri remains the selected runtime, but runtime replaceability requires a dedicated Runtime Abstraction Layer with strict governance so UI/domain/Otto logic do not depend on Tauri implementation details.
