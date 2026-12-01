export interface RuntimeServiceStatus {
  ok: boolean;
  product: string;
  mode: string;
  services: {
    security: string;
    history: string;
    sandbox: string;
  };
  timestamp: string;
  contract: string;
}

export function getHealthStatus(): RuntimeServiceStatus;
export function runSandboxBoundaryProbe(): Record<string, any>;
export function runUiValidation(): Record<string, any>;
export function runAiDiscoveryScan(): Promise<Record<string, any>>;
export function getAiDiscoveryInventory(): Promise<Record<string, any>>;
export function startUiServer(
  serverInstance?: import('node:http').Server,
  preferredPort?: number
): Promise<{
  server: import('node:http').Server | null;
  port: number;
  reused: boolean;
  url: string;
}>;
