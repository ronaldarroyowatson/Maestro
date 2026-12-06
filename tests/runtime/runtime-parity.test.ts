import { describe, expect, it } from "vitest";
import { createBrowserRuntimeAdapter } from "../../src/runtime/adapters/browser.js";
import { createTauriRuntimeAdapter } from "../../src/runtime/adapters/tauri.js";

describe("runtime parity", () => {
  it("keeps browser and tauri runtime contract behavior equivalent for shared operations", async () => {
    const storage = new Map<string, string>();
    const browser = createBrowserRuntimeAdapter({
      document: { title: "Maestro" },
      localStorage: {
        getItem(key) {
          return storage.has(key) ? storage.get(key)! : null;
        },
        setItem(key, value) {
          storage.set(key, value);
        }
      },
      navigator: { userAgent: "browser", platform: "browser-platform" },
      location: { href: "https://example.test" },
      open: () => undefined
    });

    const tauriLogs: string[] = [];
    const tauri = createTauriRuntimeAdapter({
      window: {
        async setTitle() {
          return;
        },
        async show() {
          return;
        },
        async hide() {
          return;
        },
        async setSize() {
          return;
        },
        async getSize() {
          return { width: 800, height: 600, x: 0, y: 0 };
        }
      },
      fs: {
        async readTextFile() {
          return "{}";
        },
        async writeTextFile() {
          return;
        },
        async exists() {
          return true;
        }
      },
      notification: {
        async send(payload) {
          tauriLogs.push(`${payload.title}:${payload.body}`);
        }
      },
      updater: {
        async check(channel) {
          return { available: false, channel, notes: "prototype" };
        },
        async install(version) {
          return { ok: false, appliedVersion: version, restartRequired: false };
        }
      },
      shell: {
        async open() {
          return;
        },
        async command() {
          return { ok: false, error: "unsupported" };
        }
      },
      platform: {
        async platform() {
          return "windows";
        },
        async arch() {
          return "x64";
        },
        async version() {
          return "0.7.9";
        }
      },
      diagnostics: {
        async snapshot() {
          return { runtime: "tauri", ok: true };
        },
        async exportLogs() {
          return JSON.stringify(tauriLogs);
        }
      }
    });

    await browser.notifications.notify("info", "Runtime", "ready");
    await tauri.notifications.notify("info", "Runtime", "ready");

    const browserUpdate = await browser.updater.checkForUpdates("stable");
    const tauriUpdate = await tauri.updater.checkForUpdates("stable");
    expect(typeof browserUpdate.available).toBe("boolean");
    expect(typeof tauriUpdate.available).toBe("boolean");
    expect(browserUpdate.channel).toBe("stable");
    expect(tauriUpdate.channel).toBe("stable");

    const browserSnapshot = await browser.diagnostics.captureSnapshot();
    const tauriSnapshot = await tauri.diagnostics.captureSnapshot();
    expect(typeof browserSnapshot.runtime).toBe("string");
    expect(typeof tauriSnapshot.runtime).toBe("string");

    expect(typeof (await browser.platform.getPlatform())).toBe("string");
    expect(typeof (await tauri.platform.getPlatform())).toBe("string");
    expect(browser.platform.getRuntimeId()).toBe("browser");
    expect(tauri.platform.getRuntimeId()).toBe("tauri");
  });
});

