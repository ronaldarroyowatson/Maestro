import { createTauriRuntimeAdapter } from "../../../src/runtime/adapters/tauri.js";
import { createTauriWebBridge, resolveTauriOttoCommandBase } from "../../../src/runtime/adapters/tauri-bridge-web.js";

const runtime = createTauriRuntimeAdapter(createTauriWebBridge());

const runtimeInfo = document.getElementById("runtime-info")!;
const result = document.getElementById("result")!;

function showResult(payload: unknown) {
  result.textContent = JSON.stringify(payload, null, 2);
}

async function loadRuntimeInfo() {
  const info = {
    runtimeId: runtime.platform.getRuntimeId(),
    platform: await runtime.platform.getPlatform(),
    architecture: await runtime.platform.getArchitecture(),
    runtimeVersion: await runtime.platform.getVersion()
  };
  runtimeInfo.textContent = JSON.stringify(info, null, 2);
}

document.getElementById("notify")?.addEventListener("click", async () => {
  await runtime.notifications.notify("info", "Maestro", "Runtime notification bridge is active.");
  showResult({ ok: true, action: "notify" });
});

document.getElementById("diagnostics")?.addEventListener("click", async () => {
  const snapshot = await runtime.diagnostics.captureSnapshot();
  const fileName = `diagnostics/runtime-${new Date().toISOString().replaceAll(":", "-")}.json`;
  await runtime.file.writeText(fileName, JSON.stringify(snapshot, null, 2));
  showResult({ ok: true, action: "diagnostics-export", fileName, snapshot });
});

document.getElementById("otto-health")?.addEventListener("click", async () => {
  const base = await resolveTauriOttoCommandBase();
  const response = await fetch(`${base}/otto/layout/get`);
  const payload = await response.json();
  showResult({ base, payload });
});

void loadRuntimeInfo();

