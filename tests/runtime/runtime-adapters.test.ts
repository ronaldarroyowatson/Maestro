import { describe, expect, it } from "vitest";
import { createBrowserRuntimeAdapter } from "../../src/runtime/adapters/browser.js";
import { createTauriRuntimeAdapter } from "../../src/runtime/adapters/tauri.js";

describe("runtime adapters", () => {
  it("browser adapter stores bounds and notifications without domain coupling", async () => {
    const storage = new Map<string, string>();
    const runtime = createBrowserRuntimeAdapter({
      document: { title: "Maestro" },
      localStorage: {
        getItem(key) {
          return storage.has(key) ? storage.get(key)! : null;
        },
        setItem(key, value) {
          storage.set(key, value);
        }
      },
      navigator: { userAgent: "browser-test", platform: "browser-platform" },
      location: { href: "https://example.test" },
      open: () => undefined
    });

    await runtime.window.setTitle("Maestro Runtime");
    await runtime.window.setBounds({ width: 900, height: 700, x: 10, y: 20 });
    const bounds = await runtime.window.getBounds();
    expect(bounds.width).toBe(900);

    await runtime.notifications.notify("info", "Runtime", "Browser adapter initialized");
    const logs = await runtime.diagnostics.exportLogs("json");
    expect(logs).toContain("Browser adapter initialized");
    expect(await runtime.platform.getPlatform()).toBe("browser-platform");
  });

  it("tauri adapter delegates through provided bridge only", async () => {
    const called: string[] = [];
    const runtime = createTauriRuntimeAdapter({
      window: {
        async setTitle(title) {
          called.push(`title:${title}`);
        },
        async show() {
          called.push("show");
        },
        async hide() {
          called.push("hide");
        },
        async setSize(bounds) {
          called.push(`size:${bounds.width}x${bounds.height}`);
        },
        async getSize() {
          return { width: 1024, height: 768, x: 0, y: 0 };
        }
      },
      fs: {
        async readTextFile() {
          called.push("readText");
          return "content";
        },
        async writeTextFile() {
          called.push("writeText");
        },
        async exists() {
          called.push("exists");
          return true;
        }
      },
      notification: {
        async send() {
          called.push("notify");
        }
      },
      updater: {
        async check(channel) {
          called.push(`check:${channel}`);
          return { available: true, version: "1.2.3", channel };
        },
        async install(version) {
          called.push(`install:${version}`);
          return { ok: true, appliedVersion: version, restartRequired: true };
        }
      },
      shell: {
        async open(url) {
          called.push(`open:${url}`);
        },
        async command(command, args) {
          called.push(`command:${command}:${(args ?? []).join("|")}`);
          return { ok: true, output: "done" };
        }
      },
      platform: {
        async platform() {
          return "darwin";
        },
        async arch() {
          return "arm64";
        },
        async version() {
          return "tauri-2";
        }
      },
      diagnostics: {
        async snapshot() {
          return { runtime: "tauri", ok: true };
        },
        async exportLogs() {
          return "[]";
        }
      }
    });

    await runtime.window.setTitle("Maestro");
    await runtime.window.setBounds({ width: 640, height: 480 });
    expect(await runtime.window.getBounds()).toMatchObject({ width: 1024, height: 768 });
    await runtime.file.readText("/tmp/file");
    await runtime.file.writeText("/tmp/file", "value");
    expect(await runtime.file.exists("/tmp/file")).toBe(true);
    await runtime.notifications.notify("success", "Done", "ok");
    expect((await runtime.updater.checkForUpdates("stable")).available).toBe(true);
    expect((await runtime.updater.applyUpdate("1.2.3")).ok).toBe(true);
    await runtime.shell.openExternal("https://example.test");
    expect((await runtime.shell.runCommand("echo", ["hello"])).ok).toBe(true);
    expect(await runtime.platform.getPlatform()).toBe("darwin");
    expect(await runtime.platform.getArchitecture()).toBe("arm64");
    expect(await runtime.platform.getVersion()).toBe("tauri-2");
    expect((await runtime.diagnostics.captureSnapshot()).runtime).toBe("tauri");
    expect(await runtime.diagnostics.exportLogs("json")).toBe("[]");
    expect(called.length).toBeGreaterThan(0);
  });
});

