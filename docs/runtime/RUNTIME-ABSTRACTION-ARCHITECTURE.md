# Runtime Abstraction Architecture

Date: 2026-12-06

## Objective

Allow Maestro to support Tauri while remaining runtime-replaceable (Electron, Browser, Native, future adapters).

## Runtime Abstraction Layer

Canonical runtime contracts implemented in:

- [contracts.ts](D:/OneDrive/Documents/GitHub/Maestro/src/runtime/contracts.ts)
- [index.ts](D:/OneDrive/Documents/GitHub/Maestro/src/runtime/index.ts)

Adapters implemented in:

- [browser.ts](D:/OneDrive/Documents/GitHub/Maestro/src/runtime/adapters/browser.ts)
- [tauri.ts](D:/OneDrive/Documents/GitHub/Maestro/src/runtime/adapters/tauri.ts)

## Interfaces

1. Runtime Interface (`RuntimeInterface`)
2. Window Management Interface (`WindowManagementInterface`)
3. File Access Interface (`FileAccessInterface`)
4. Notification Interface (`NotificationInterface`)
5. Updater Interface (`UpdaterInterface`)
6. Shell Interface (`ShellInterface`)
7. Platform Information Interface (`PlatformInformationInterface`)
8. Diagnostics Interface (`DiagnosticsInterface`)

## Adapter Rules

1. Adapters only translate runtime APIs.
2. Adapters may not implement business/domain logic.
3. Adapters may not implement Otto lifecycle/deployment logic.
4. Feature code consumes runtime interfaces, not runtime vendor APIs.

## Integration Pattern

1. Runtime host (Tauri/Electron/Browser/Native) provides bridge APIs.
2. Adapter binds bridge APIs to runtime contracts.
3. Maestro UI/services consume contracts.
4. Otto remains the authoritative engine for deployment/update/recovery/trust operations.

## Replaceability Outcome

Replacing Tauri only requires:

- new adapter implementation,
- runtime bootstrap wiring change,
- no domain/service rewrites.
