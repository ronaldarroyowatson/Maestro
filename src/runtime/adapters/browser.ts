import {
  RuntimeCommandResult,
  RuntimeInterface,
  RuntimeNotificationLevel,
  RuntimeUpdateApplyResult,
  RuntimeUpdateCheckResult,
  RuntimeWindowBounds
} from "../contracts.js";

type BrowserGlobals = {
  location?: { href: string };
  navigator?: { userAgent?: string; platform?: string };
  document?: { title?: string };
  localStorage?: {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
  };
  open?: (url?: string, target?: string, features?: string) => unknown;
};

function fallbackPlatform(): string {
  const platform = (globalThis as { process?: { platform?: string } }).process?.platform;
  return platform ?? "unknown";
}

function fallbackArchitecture(): string {
  const arch = (globalThis as { process?: { arch?: string } }).process?.arch;
  return arch ?? "unknown";
}

function unsupported(name: string): Error {
  return new Error(`Browser runtime adapter does not support ${name} without host bridge.`);
}

export function createBrowserRuntimeAdapter(globals: BrowserGlobals = globalThis as BrowserGlobals): RuntimeInterface {
  const boundsKey = "maestro.runtime.window.bounds";
  const notificationsKey = "maestro.runtime.notifications";

  const readBounds = (): RuntimeWindowBounds => {
    const raw = globals.localStorage?.getItem(boundsKey);
    if (!raw) return { width: 1280, height: 800, x: 0, y: 0 };
    try {
      return JSON.parse(raw) as RuntimeWindowBounds;
    } catch {
      return { width: 1280, height: 800, x: 0, y: 0 };
    }
  };

  const writeBounds = (bounds: RuntimeWindowBounds): void => {
    globals.localStorage?.setItem(boundsKey, JSON.stringify(bounds));
  };

  const pushNotification = (entry: Record<string, unknown>): void => {
    const raw = globals.localStorage?.getItem(notificationsKey);
    const list = raw ? (() => {
      try {
        return JSON.parse(raw) as Record<string, unknown>[];
      } catch {
        return [];
      }
    })() : [];
    list.unshift(entry);
    globals.localStorage?.setItem(notificationsKey, JSON.stringify(list.slice(0, 100)));
  };

  return {
    id: "browser",
    window: {
      async setTitle(title: string): Promise<void> {
        if (globals.document) {
          globals.document.title = title;
          return;
        }
        throw unsupported("window.setTitle");
      },
      async show(): Promise<void> {
        return;
      },
      async hide(): Promise<void> {
        return;
      },
      async setBounds(bounds: RuntimeWindowBounds): Promise<void> {
        writeBounds(bounds);
      },
      async getBounds(): Promise<RuntimeWindowBounds> {
        return readBounds();
      }
    },
    file: {
      async readText(): Promise<string> {
        throw unsupported("file.readText");
      },
      async writeText(): Promise<void> {
        throw unsupported("file.writeText");
      },
      async exists(): Promise<boolean> {
        return false;
      }
    },
    notifications: {
      async notify(level: RuntimeNotificationLevel, title: string, message: string): Promise<void> {
        pushNotification({
          level,
          title,
          message,
          createdAt: new Date().toISOString()
        });
      }
    },
    updater: {
      async checkForUpdates(channel = "stable"): Promise<RuntimeUpdateCheckResult> {
        return {
          available: false,
          channel,
          notes: "Browser runtime defers updates to host deployment channel."
        };
      },
      async applyUpdate(): Promise<RuntimeUpdateApplyResult> {
        return {
          ok: false,
          restartRequired: false,
          message: "Browser runtime does not self-apply updates."
        };
      }
    },
    shell: {
      async openExternal(url: string): Promise<void> {
        if (typeof globals.open === "function") {
          globals.open(url, "_blank");
          return;
        }
        throw unsupported("shell.openExternal");
      },
      async runCommand(command: string, args: string[] = []): Promise<RuntimeCommandResult> {
        return {
          ok: false,
          error: `Browser runtime cannot run '${command}' with args [${args.join(", ")}].`
        };
      }
    },
    platform: {
      getRuntimeId() {
        return "browser";
      },
      async getPlatform(): Promise<string> {
        return globals.navigator?.platform ?? fallbackPlatform();
      },
      async getArchitecture(): Promise<string> {
        return fallbackArchitecture();
      },
      async getVersion(): Promise<string> {
        return globals.navigator?.userAgent ?? "browser";
      }
    },
    diagnostics: {
      async captureSnapshot(): Promise<Record<string, unknown>> {
        return {
          runtime: "browser",
          href: globals.location?.href ?? null,
          capturedAt: new Date().toISOString()
        };
      },
      async exportLogs(format: "json" | "csv"): Promise<string> {
        const raw = globals.localStorage?.getItem(notificationsKey);
        const entries = raw ? JSON.parse(raw) as Record<string, unknown>[] : [];
        if (format === "json") {
          return JSON.stringify(entries, null, 2);
        }
        const rows = ["timestamp,level,title,message"];
        for (const entry of entries) {
          rows.push([
            String(entry.createdAt ?? ""),
            String(entry.level ?? ""),
            String(entry.title ?? "").replaceAll(",", " "),
            String(entry.message ?? "").replaceAll(",", " ")
          ].join(","));
        }
        return rows.join("\n");
      }
    }
  };
}

