import { invoke } from "@tauri-apps/api/core";
import { RuntimeCommandResult } from "../contracts.js";
import { TauriBridge } from "./tauri.js";

type RuntimePlatformInfo = {
  runtime_version?: string;
  platform?: string;
  architecture?: string;
};

export function createTauriWebBridge(): TauriBridge {
  return {
    window: {
      async setTitle(title: string): Promise<void> {
        const doc = (globalThis as { document?: { title?: string } }).document;
        if (doc) doc.title = title;
      },
      async show(): Promise<void> {
        return;
      },
      async hide(): Promise<void> {
        return;
      },
      async setSize(bounds): Promise<void> {
        await invoke("runtime_file_write", {
          path: "window-bounds.json",
          content: JSON.stringify(bounds)
        });
      },
      async getSize() {
        const exists = await invoke<boolean>("runtime_file_exists", { path: "window-bounds.json" });
        if (!exists) return { width: 1280, height: 820, x: 0, y: 0 };
        const raw = await invoke<string>("runtime_file_read", { path: "window-bounds.json" });
        return JSON.parse(raw);
      }
    },
    fs: {
      async readTextFile(path: string): Promise<string> {
        return await invoke<string>("runtime_file_read", { path });
      },
      async writeTextFile(path: string, content: string): Promise<void> {
        await invoke("runtime_file_write", { path, content });
      },
      async exists(path: string): Promise<boolean> {
        return await invoke<boolean>("runtime_file_exists", { path });
      }
    },
    notification: {
      async send(payload): Promise<void> {
        await invoke("runtime_notify", {
          level: "info",
          title: payload.title,
          message: payload.body
        });
      }
    },
    updater: {
      async check(channel?: string) {
        return await invoke("runtime_updater_check", { channel });
      },
      async install(version?: string) {
        return await invoke("runtime_updater_apply", { version });
      }
    },
    shell: {
      async open(url: string): Promise<void> {
        await invoke("runtime_shell_open", { url });
      },
      async command(command: string, args: string[] = []): Promise<RuntimeCommandResult> {
        return await invoke<RuntimeCommandResult>("runtime_shell_command", { command, args });
      }
    },
    platform: {
      async platform(): Promise<string> {
        const info = await invoke<RuntimePlatformInfo>("runtime_platform_info");
        return info.platform ?? "unknown";
      },
      async arch(): Promise<string> {
        const info = await invoke<RuntimePlatformInfo>("runtime_platform_info");
        return info.architecture ?? "unknown";
      },
      async version(): Promise<string> {
        const info = await invoke<RuntimePlatformInfo>("runtime_platform_info");
        return info.runtime_version ?? "tauri";
      }
    },
    diagnostics: {
      async snapshot() {
        return await invoke<Record<string, unknown>>("runtime_diagnostics_snapshot");
      },
      async exportLogs(format) {
        return await invoke<string>("runtime_diagnostics_export", { format });
      }
    }
  };
}

export async function resolveTauriOttoCommandBase(): Promise<string> {
  return await invoke<string>("runtime_otto_command_base");
}

