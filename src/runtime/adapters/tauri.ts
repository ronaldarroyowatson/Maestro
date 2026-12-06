import {
  RuntimeCommandResult,
  RuntimeInterface,
  RuntimeNotificationLevel,
  RuntimeUpdateApplyResult,
  RuntimeUpdateCheckResult,
  RuntimeWindowBounds
} from "../contracts.js";

function fallbackPlatform(): string {
  const platform = (globalThis as { process?: { platform?: string } }).process?.platform;
  return platform ?? "unknown";
}

function fallbackArchitecture(): string {
  const arch = (globalThis as { process?: { arch?: string } }).process?.arch;
  return arch ?? "unknown";
}

export type TauriBridge = {
  window?: {
    setTitle?: (title: string) => Promise<void>;
    show?: () => Promise<void>;
    hide?: () => Promise<void>;
    setSize?: (bounds: RuntimeWindowBounds) => Promise<void>;
    getSize?: () => Promise<RuntimeWindowBounds>;
  };
  fs?: {
    readTextFile?: (path: string) => Promise<string>;
    writeTextFile?: (path: string, content: string) => Promise<void>;
    exists?: (path: string) => Promise<boolean>;
  };
  notification?: {
    send?: (payload: { title: string; body: string }) => Promise<void>;
  };
  updater?: {
    check?: (channel?: string) => Promise<RuntimeUpdateCheckResult>;
    install?: (version?: string) => Promise<RuntimeUpdateApplyResult>;
  };
  shell?: {
    open?: (url: string) => Promise<void>;
    command?: (command: string, args?: string[]) => Promise<RuntimeCommandResult>;
  };
  platform?: {
    platform?: () => Promise<string>;
    arch?: () => Promise<string>;
    version?: () => Promise<string>;
  };
  diagnostics?: {
    snapshot?: () => Promise<Record<string, unknown>>;
    exportLogs?: (format: "json" | "csv") => Promise<string>;
  };
};

function missingBridge(name: string): never {
  throw new Error(`Tauri bridge function missing: ${name}`);
}

export function createTauriRuntimeAdapter(bridge: TauriBridge): RuntimeInterface {
  return {
    id: "tauri",
    window: {
      async setTitle(title: string): Promise<void> {
        if (!bridge.window?.setTitle) missingBridge("window.setTitle");
        return bridge.window.setTitle(title);
      },
      async show(): Promise<void> {
        if (!bridge.window?.show) missingBridge("window.show");
        return bridge.window.show();
      },
      async hide(): Promise<void> {
        if (!bridge.window?.hide) missingBridge("window.hide");
        return bridge.window.hide();
      },
      async setBounds(bounds: RuntimeWindowBounds): Promise<void> {
        if (!bridge.window?.setSize) missingBridge("window.setSize");
        return bridge.window.setSize(bounds);
      },
      async getBounds(): Promise<RuntimeWindowBounds> {
        if (!bridge.window?.getSize) missingBridge("window.getSize");
        return bridge.window.getSize();
      }
    },
    file: {
      async readText(path: string): Promise<string> {
        if (!bridge.fs?.readTextFile) missingBridge("fs.readTextFile");
        return bridge.fs.readTextFile(path);
      },
      async writeText(path: string, content: string): Promise<void> {
        if (!bridge.fs?.writeTextFile) missingBridge("fs.writeTextFile");
        return bridge.fs.writeTextFile(path, content);
      },
      async exists(path: string): Promise<boolean> {
        if (!bridge.fs?.exists) missingBridge("fs.exists");
        return bridge.fs.exists(path);
      }
    },
    notifications: {
      async notify(level: RuntimeNotificationLevel, title: string, message: string): Promise<void> {
        if (!bridge.notification?.send) missingBridge("notification.send");
        return bridge.notification.send({
          title: `[${level.toUpperCase()}] ${title}`,
          body: message
        });
      }
    },
    updater: {
      async checkForUpdates(channel = "stable"): Promise<RuntimeUpdateCheckResult> {
        if (!bridge.updater?.check) missingBridge("updater.check");
        return bridge.updater.check(channel);
      },
      async applyUpdate(version?: string): Promise<RuntimeUpdateApplyResult> {
        if (!bridge.updater?.install) missingBridge("updater.install");
        return bridge.updater.install(version);
      }
    },
    shell: {
      async openExternal(url: string): Promise<void> {
        if (!bridge.shell?.open) missingBridge("shell.open");
        return bridge.shell.open(url);
      },
      async runCommand(command: string, args: string[] = []): Promise<RuntimeCommandResult> {
        if (!bridge.shell?.command) missingBridge("shell.command");
        return bridge.shell.command(command, args);
      }
    },
    platform: {
      getRuntimeId() {
        return "tauri";
      },
      async getPlatform(): Promise<string> {
        return bridge.platform?.platform ? bridge.platform.platform() : fallbackPlatform();
      },
      async getArchitecture(): Promise<string> {
        return bridge.platform?.arch ? bridge.platform.arch() : fallbackArchitecture();
      },
      async getVersion(): Promise<string> {
        return bridge.platform?.version ? bridge.platform.version() : "tauri";
      }
    },
    diagnostics: {
      async captureSnapshot(): Promise<Record<string, unknown>> {
        if (!bridge.diagnostics?.snapshot) {
          return {
            runtime: "tauri",
            capturedAt: new Date().toISOString()
          };
        }
        return bridge.diagnostics.snapshot();
      },
      async exportLogs(format: "json" | "csv"): Promise<string> {
        if (!bridge.diagnostics?.exportLogs) missingBridge("diagnostics.exportLogs");
        return bridge.diagnostics.exportLogs(format);
      }
    }
  };
}

