# Platform Runtime Decision

Date: 2026-12-06  
Decision status: **Authoritative for packaging/installer/deployment work**

## Options Evaluated

1. Tauri + Otto Services
2. Electron + Otto Services
3. Web Application + Otto Services
4. Native Desktop + Otto Services

## Comparative Analysis

| Criterion | Tauri + Otto Services | Electron + Otto Services | Web App + Otto Services | Native Desktop + Otto Services |
| --- | --- | --- | --- | --- |
| Cross-platform support | Strong (Win/macOS/Linux) | Strong (Win/macOS/Linux) | Strong (browser-based) | Medium (per-platform code paths) |
| Installer complexity | Medium | Medium-High (larger runtime payload) | Low-Medium for web; high for local host dependencies | High |
| macOS notarization impact | Medium | Medium-High (larger app bundle + embedded runtime) | Lower for pure web; medium if local host app required | High |
| Windows signing impact | Medium | Medium-High (larger binaries, SmartScreen reputation ramp) | Lower for web; medium for local launcher | High |
| Linux packaging impact | Medium | Medium-High | Medium (service/agent packaging still needed) | High |
| Otto integration | Strong (thin shell calling Otto services) | Strong | Strong for remote UX, weaker for offline desktop UX | Strong but costly |
| Update complexity | Medium | Medium-High | Medium (web deploy easy, local service updates still needed) | High |
| Recovery integration | Strong via Otto command workflows | Strong via Otto command workflows | Strong server-side; local recovery UX weaker | Strong but implementation-heavy |
| Performance | High (lightweight runtime) | Medium | High for browser path | High |
| Memory usage | Low | High | Low client-side | Medium-High (depends on stack) |
| Long-term maintenance cost | Medium | Medium-High | Medium (split web + local-service concerns) | High |
| Ecosystem maturity | Medium-High | High | High | Medium (depends on chosen toolkit) |

## Decision

Adopt **Tauri + Otto Services** as the platform runtime architecture for Maestro.

## Rationale

1. Preserves Otto-first deployment model with a thin desktop orchestration shell.
2. Delivers better performance/memory profile than Electron for long-running local AI governance workflows.
3. Reduces packaging footprint while maintaining cross-platform desktop parity.
4. Supports current installer strategy where trust/transaction/recovery logic remains in Otto command workflows.
5. Provides a sustainable long-term maintenance profile versus full native multi-platform UI stacks.

## Architectural Rule Going Forward

- Maestro runtime shell should remain thin and UI-focused.
- Otto services remain the authoritative engine for:
  - installation
  - updates
  - trust verification
  - transaction control
  - rollback/recovery/diagnostics

## Implications for Current Program

1. Windows reference installer remains valid as Otto-driven baseline.
2. Next packaging milestone should align Tauri app packaging with distribution trust-gate enforcement.
3. macOS/Linux parity work should target Tauri package outputs (`.pkg`, `.deb`, `.rpm`, portable variants) while preserving Otto workflow contracts.
