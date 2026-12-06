(() => {
  const tauriInternals = globalThis.__TAURI_INTERNALS__;
  const invoke = tauriInternals && typeof tauriInternals.invoke === "function"
    ? tauriInternals.invoke.bind(tauriInternals)
    : null;
  if (!invoke) return;

  globalThis.__MAESTRO_TAURI_RUNTIME__ = true;
  globalThis.__MAESTRO_TAURI_BRIDGE__ = {
    async platformInfo() {
      return await invoke("runtime_platform_info");
    },
    async notify(level, title, message) {
      await invoke("runtime_notify", { level, title, message });
      return { ok: true };
    },
    async diagnosticsSnapshot() {
      const snapshot = await invoke("runtime_diagnostics_snapshot");
      return { ok: true, snapshot };
    },
    async diagnosticsExport(format) {
      const content = await invoke("runtime_diagnostics_export", { format });
      return { ok: true, content, format };
    },
    async distributionGateDecide(channel) {
      return await invoke("runtime_distribution_gate_decide", { channel });
    },
    async updaterCheck(channel) {
      return await invoke("runtime_updater_check", { channel });
    },
    async updaterApply(version, channel) {
      return await invoke("runtime_updater_apply", { version, channel });
    },
    async fileWrite(path, content) {
      const writtenPath = await invoke("runtime_file_write", { path, content });
      return { ok: true, path: writtenPath };
    },
    async ottoCommandBase() {
      return await invoke("runtime_otto_command_base");
    }
  };
})();

