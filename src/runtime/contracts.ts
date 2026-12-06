export type RuntimeId = "browser" | "tauri" | "electron" | "native" | "unknown";

export type RuntimeNotificationLevel = "info" | "success" | "warning" | "error";

export type RuntimeWindowBounds = {
  width: number;
  height: number;
  x?: number;
  y?: number;
};

export type RuntimeUpdateCheckResult = {
  available: boolean;
  version?: string;
  channel?: string;
  notes?: string;
};

export type RuntimeUpdateApplyResult = {
  ok: boolean;
  appliedVersion?: string;
  restartRequired?: boolean;
  message?: string;
};

export type RuntimeCommandResult = {
  ok: boolean;
  output?: unknown;
  error?: string;
};

export interface WindowManagementInterface {
  setTitle(title: string): Promise<void>;
  show(): Promise<void>;
  hide(): Promise<void>;
  setBounds(bounds: RuntimeWindowBounds): Promise<void>;
  getBounds(): Promise<RuntimeWindowBounds>;
}

export interface FileAccessInterface {
  readText(path: string): Promise<string>;
  writeText(path: string, content: string): Promise<void>;
  exists(path: string): Promise<boolean>;
}

export interface NotificationInterface {
  notify(level: RuntimeNotificationLevel, title: string, message: string): Promise<void>;
}

export interface UpdaterInterface {
  checkForUpdates(channel?: string): Promise<RuntimeUpdateCheckResult>;
  applyUpdate(version?: string): Promise<RuntimeUpdateApplyResult>;
}

export interface ShellInterface {
  openExternal(url: string): Promise<void>;
  runCommand(command: string, args?: string[]): Promise<RuntimeCommandResult>;
}

export interface PlatformInformationInterface {
  getRuntimeId(): RuntimeId;
  getPlatform(): Promise<string>;
  getArchitecture(): Promise<string>;
  getVersion(): Promise<string>;
}

export interface DiagnosticsInterface {
  captureSnapshot(): Promise<Record<string, unknown>>;
  exportLogs(format: "json" | "csv"): Promise<string>;
}

export interface RuntimeInterface {
  readonly id: RuntimeId;
  readonly window: WindowManagementInterface;
  readonly file: FileAccessInterface;
  readonly notifications: NotificationInterface;
  readonly updater: UpdaterInterface;
  readonly shell: ShellInterface;
  readonly platform: PlatformInformationInterface;
  readonly diagnostics: DiagnosticsInterface;
}

