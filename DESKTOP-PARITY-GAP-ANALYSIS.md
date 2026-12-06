# Desktop Parity Gap Analysis

Date: 2026-12-06

## Classification Model

- **Tauri-compatible:** works in packaged Tauri shell with current runtime bridge and Otto command path.
- **Requires runtime-layer migration:** still depends on runtime assumptions not yet routed through runtime contracts.
- **Requires host-bridge enhancement:** runtime contract path exists, but bridge behavior is still prototype-grade.
- **Blocked:** cannot execute reliably in desktop shell without missing dependency.

## Surface-by-Surface Assessment

| Surface | Status | Notes |
| --- | --- | --- |
| Runtime Status | Tauri-compatible | Runtime metadata flows via runtime bridge and shell render path. |
| Registry Browser | Tauri-compatible | Uses Otto command-service workflow path through resolved Otto base. |
| Prompt Library | Tauri-compatible | Uses Otto command-service calls; no direct Tauri coupling. |
| Context Library | Tauri-compatible | Uses Otto command-service calls; no direct Tauri coupling. |
| Workbench | Tauri-compatible | Command-service flow preserved through Otto base resolution. |
| Agent Profiles | Tauri-compatible | Command-service flow preserved; no vendor coupling in domain logic. |
| Diagnostics | Tauri-compatible | Diagnostic runtime export and Otto diagnostic package operations are available. |
| Logs | Tauri-compatible | Export persistence routes through runtime file abstraction in desktop runtime. |
| Telemetry | Tauri-compatible | Otto telemetry flow unchanged (command-service based). |
| Settings | Tauri-compatible | Otto settings command path unchanged; runtime-independent. |
| AI Center / Runtime Monitor / Workflow Builder / Node Graph / Execution Timeline | Tauri-compatible | UI shell parity achieved through full-shell packaging strategy. |

## Host-Bridge Enhancements Still Needed

1. Updater hooks are currently prototype-level host hooks in [main.rs](D:/OneDrive/Documents/GitHub/Maestro/src-tauri/src/main.rs).
2. Shell command execution is available but not yet restricted by production policy controls.
3. Desktop notification UX is runtime-logged and bridge-driven; production-native notification UX remains future enhancement.

## Blockers

No hard blockers for functional desktop parity in Sprint scope.

## Conclusion

Full-shell parity for active Maestro surfaces is achieved for Sprint execution criteria, with remaining work focused on production-hardening rather than missing functional coverage.

