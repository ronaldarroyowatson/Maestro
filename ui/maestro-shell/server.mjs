import http from 'node:http';
import fs from 'node:fs/promises';
import { mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { AiSecurityEngine } from '../../features/security/services/security-engine/index.ts';
import { HistoryEngine } from '../../features/security/services/history-engine/index.ts';
import { SandboxEngine } from '../../features/security/services/sandbox-engine/index.ts';
import { executeCommand } from '@otto/command-service';
import { createBrowserRuntimeAdapter, createTauriRuntimeAdapter } from '../../src/runtime/index.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..', '..');
const runtimeRoot = path.join(repoRoot, 'runtime');
const runtimeArtifactsRoot = path.join(runtimeRoot, 'runtime-adapter');
const preferredPort = Number(process.env.PORT || 3000);
const runtimeTarget = String(process.env.MAESTRO_RUNTIME_ADAPTER || 'browser').toLowerCase() === 'tauri'
  ? 'tauri'
  : 'browser';

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8'
};

function createInMemoryStorage() {
  const state = new Map();
  return {
    getItem(key) {
      return state.has(key) ? state.get(key) : null;
    },
    setItem(key, value) {
      state.set(key, value);
    }
  };
}

function createServerBrowserRuntime() {
  return createBrowserRuntimeAdapter({
    navigator: { userAgent: 'maestro-browser-runtime-shell', platform: os.platform() },
    location: { href: 'http://localhost' },
    document: { title: 'Maestro' },
    localStorage: createInMemoryStorage(),
    open: () => undefined
  });
}

function createServerTauriBridge() {
  let bounds = { width: 1280, height: 800, x: 0, y: 0 };
  const notificationsPath = path.join(runtimeArtifactsRoot, 'notifications.log');
  const runtimeBridge = globalThis.__MAESTRO_TAURI_BRIDGE || {};

  return {
    window: {
      async setTitle(title) {
        await fs.mkdir(runtimeArtifactsRoot, { recursive: true });
        await fs.writeFile(path.join(runtimeArtifactsRoot, 'window-title.txt'), title, 'utf8');
      },
      async show() {
        return;
      },
      async hide() {
        return;
      },
      async setSize(nextBounds) {
        bounds = { ...bounds, ...nextBounds };
      },
      async getSize() {
        return bounds;
      },
      ...runtimeBridge.window
    },
    fs: {
      async readTextFile(filePath) {
        return await fs.readFile(filePath, 'utf8');
      },
      async writeTextFile(filePath, content) {
        await fs.mkdir(path.dirname(filePath), { recursive: true });
        await fs.writeFile(filePath, content, 'utf8');
      },
      async exists(filePath) {
        try {
          await fs.access(filePath);
          return true;
        } catch {
          return false;
        }
      },
      ...runtimeBridge.fs
    },
    notification: {
      async send(payload) {
        await fs.mkdir(runtimeArtifactsRoot, { recursive: true });
        const line = `${new Date().toISOString()} ${payload.title} ${payload.body}\n`;
        await fs.appendFile(notificationsPath, line, 'utf8');
      },
      ...runtimeBridge.notification
    },
    updater: {
      async check(channel = 'stable') {
        return { available: false, channel, notes: 'No desktop updater bridge is attached.' };
      },
      async install(version) {
        return { ok: false, appliedVersion: version, restartRequired: false, message: 'No updater bridge attached.' };
      },
      ...runtimeBridge.updater
    },
    shell: {
      async open() {
        return;
      },
      async command() {
        return { ok: false, error: 'Desktop command bridge not attached.' };
      },
      ...runtimeBridge.shell
    },
    platform: {
      async platform() {
        return os.platform();
      },
      async arch() {
        return os.arch();
      },
      async version() {
        return process.env.MAESTRO_RUNTIME_VERSION || 'tauri-stub';
      },
      ...runtimeBridge.platform
    },
    diagnostics: {
      async snapshot() {
        return {
          runtime: 'tauri',
          target: runtimeTarget,
          platform: os.platform(),
          architecture: os.arch(),
          capturedAt: new Date().toISOString()
        };
      },
      async exportLogs(format) {
        const raw = await safeReadText(notificationsPath);
        const entries = raw
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean);
        if (format === 'json') {
          return JSON.stringify(entries, null, 2);
        }
        return ['entry', ...entries.map((entry) => `"${entry.replaceAll('"', '""')}"`)].join('\n');
      },
      ...runtimeBridge.diagnostics
    }
  };
}

function createRuntimeAdapter() {
  if (runtimeTarget === 'tauri') {
    return createTauriRuntimeAdapter(createServerTauriBridge());
  }
  return createServerBrowserRuntime();
}

const runtimeAdapter = createRuntimeAdapter();

async function safeReadText(filePath) {
  try {
    return await fs.readFile(filePath, 'utf8');
  } catch {
    return '';
  }
}

async function resolveRuntimePlatformInfo() {
  return {
    ok: true,
    runtimeId: runtimeAdapter.platform.getRuntimeId(),
    target: runtimeTarget,
    platform: await runtimeAdapter.platform.getPlatform(),
    architecture: await runtimeAdapter.platform.getArchitecture(),
    runtimeVersion: await runtimeAdapter.platform.getVersion()
  };
}

function createRuntimeState(resetState = false) {
  const sandboxRoot = path.join(runtimeRoot, 'sandbox');
  const securityStatePath = path.join(runtimeRoot, 'security-state.json');
  const historyStatePath = path.join(runtimeRoot, 'history-state.json');

  if (resetState) {
    rmSync(securityStatePath, { force: true });
    rmSync(historyStatePath, { force: true });
  }

  mkdirSync(sandboxRoot, { recursive: true });
  const sandboxEngine = new SandboxEngine(sandboxRoot);
  const historyEngine = new HistoryEngine({ storagePath: historyStatePath });
  const securityEngine = new AiSecurityEngine(sandboxEngine, historyEngine, {
    statePath: securityStatePath
  });

  const policy = {
    agentId: 'maestro-ui-agent',
    role: 'agent',
    allowedPaths: [sandboxRoot],
    allowedTools: ['tool:runtime-validation'],
    allowedNodes: ['node:install-status'],
    allowedMcpServers: ['mcp:maestro-local'],
    permissions: {
      read: true,
      write: true,
      execute: true,
      approve: true,
      managePermissions: false
    }
  };

  securityEngine.registerPolicy(policy);
  return { sandboxEngine, historyEngine, securityEngine, policy };
}

export function runUiValidation() {
  const { securityEngine, historyEngine } = createRuntimeState(true);
  const action = {
    agentId: 'maestro-ui-agent',
    actorId: 'maestro-ui',
    actionType: 'execute',
    target: path.join(runtimeRoot, 'sandbox', 'validation', 'install-status.json'),
    toolId: 'tool:runtime-validation',
    nodeId: 'node:install-status',
    mcpServerId: 'mcp:maestro-local',
    scope: [path.join(runtimeRoot, 'sandbox')],
    metadata: { source: 'ui-shell', mode: 'Manual' }
  };

  const approval = securityEngine.createApproval(action, 'user@example.com');
  const decision = securityEngine.canExecute(action, approval);
  if (!decision.allowed) {
    throw new Error(`Runtime validation blocked: ${decision.reason}`);
  }

  const result = securityEngine.executeAction(action, approval, {
    validated: true,
    source: 'ui-shell',
    mode: 'Manual',
    timestamp: new Date().toISOString()
  });

  const snapshot = historyEngine.snapshot('maestro-ui-validation', {
    validation: 'passed',
    action: action.actionType,
    result: result.result,
    timestamp: new Date().toISOString()
  });

  return {
    ok: true,
    validation: 'passed',
    decision,
    snapshotId: snapshot.id,
    auditLength: historyEngine.getAuditLog().length,
    mode: 'Manual'
  };
}

export function runSandboxBoundaryProbe() {
  const { securityEngine } = createRuntimeState();
  const blockedAction = {
    agentId: 'maestro-ui-agent',
    actorId: 'maestro-ui',
    actionType: 'write',
    target: path.join(repoRoot, '..', 'outside', 'escape.txt'),
    toolId: 'tool:runtime-validation',
    nodeId: 'node:install-status',
    scope: [path.join(runtimeRoot, 'sandbox')],
    metadata: { source: 'sandbox-probe' }
  };

  const blockedDecision = securityEngine.canExecute(blockedAction);
  const allowedAction = {
    ...blockedAction,
    target: path.join(runtimeRoot, 'sandbox', 'approved-write.txt')
  };
  const approval = securityEngine.createApproval(allowedAction, 'user@example.com');
  const allowedDecision = securityEngine.canExecute(allowedAction, approval);

  return {
    ok: blockedDecision.allowed === false && allowedDecision.allowed === true,
    blockedDecision,
    allowedDecision
  };
}

export function getHealthStatus() {
  const { securityEngine, historyEngine } = createRuntimeState();
  return {
    ok: true,
    product: 'Maestro',
    mode: 'Manual',
    services: {
      security: securityEngine ? 'online' : 'offline',
      history: historyEngine ? 'online' : 'offline',
      sandbox: 'isolated'
    },
    timestamp: new Date().toISOString(),
    contract: 'maestro-ui-contract'
  };
}

export async function runAiDiscoveryScan() {
  process.env.OTTO_MAESTRO_ROOT = repoRoot;
  return await executeCommand('ai.discovery.scan', { rootPath: repoRoot });
}

export async function getAiDiscoveryInventory() {
  process.env.OTTO_MAESTRO_ROOT = repoRoot;
  return await executeCommand('ai.discovery.inventory', {});
}

export async function getRuntimePlatformInfo() {
  return await resolveRuntimePlatformInfo();
}

export async function notifyRuntime(level, title, message) {
  await runtimeAdapter.notifications.notify(level, title, message);
  return { ok: true };
}

export async function captureRuntimeDiagnostics() {
  const snapshot = await runtimeAdapter.diagnostics.captureSnapshot();
  return { ok: true, snapshot };
}

export async function exportRuntimeDiagnostics(format = 'json') {
  const content = await runtimeAdapter.diagnostics.exportLogs(format);
  return { ok: true, content, format };
}

export async function writeRuntimeFile(relativePath, content) {
  const normalized = String(relativePath || '').replaceAll('\\', '/').replace(/^\/+/, '');
  const candidate = path.resolve(runtimeRoot, normalized);
  const allowedRoot = path.resolve(runtimeRoot);
  if (!candidate.startsWith(allowedRoot)) {
    throw new Error('Runtime file path is outside the runtime directory.');
  }
  try {
    await runtimeAdapter.file.writeText(candidate, content);
  } catch (error) {
    if (!String(error?.message || '').includes('does not support file.writeText')) {
      throw error;
    }
    await fs.mkdir(path.dirname(candidate), { recursive: true });
    await fs.writeFile(candidate, content, 'utf8');
  }
  return { ok: true, path: candidate };
}

async function safeRead(filePath) {
  try {
    return await fs.readFile(filePath);
  } catch {
    return null;
  }
}

async function parseJsonBody(req) {
  return await new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 1024 * 1024) {
        reject(new Error('Request body too large.'));
      }
    });
    req.on('end', () => {
      if (!body.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error('Invalid JSON body.'));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const requestUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const sendJson = (statusCode, payload) => {
    res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(payload));
  };

  if (requestUrl.pathname === '/runtime/platform-info' && req.method === 'GET') {
    try {
      sendJson(200, await getRuntimePlatformInfo());
    } catch (error) {
      sendJson(500, { ok: false, error: error.message });
    }
    return;
  }

  if (requestUrl.pathname === '/runtime/notify' && req.method === 'POST') {
    try {
      const body = await parseJsonBody(req);
      const level = ['info', 'success', 'warning', 'error'].includes(body.level) ? body.level : 'info';
      sendJson(200, await notifyRuntime(level, String(body.title || 'Maestro'), String(body.message || '')));
    } catch (error) {
      sendJson(400, { ok: false, error: error.message });
    }
    return;
  }

  if (requestUrl.pathname === '/runtime/diagnostics/snapshot' && req.method === 'GET') {
    try {
      sendJson(200, await captureRuntimeDiagnostics());
    } catch (error) {
      sendJson(500, { ok: false, error: error.message });
    }
    return;
  }

  if (requestUrl.pathname === '/runtime/diagnostics/export' && req.method === 'POST') {
    try {
      const body = await parseJsonBody(req);
      const format = body.format === 'csv' ? 'csv' : 'json';
      sendJson(200, await exportRuntimeDiagnostics(format));
    } catch (error) {
      sendJson(500, { ok: false, error: error.message });
    }
    return;
  }

  if (requestUrl.pathname === '/runtime/file/write' && req.method === 'POST') {
    try {
      const body = await parseJsonBody(req);
      sendJson(200, await writeRuntimeFile(String(body.path || ''), String(body.content || '')));
    } catch (error) {
      sendJson(400, { ok: false, error: error.message });
    }
    return;
  }

  const pathname = requestUrl.pathname === '/' ? '/index.html' : requestUrl.pathname;
  const normalized = pathname.replace(/^\/+/, '');
  const candidate = path.resolve(repoRoot, normalized);
  const allowedRoot = path.resolve(repoRoot);

  if (!candidate.startsWith(allowedRoot)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  let fileBuffer = await safeRead(candidate);
  if (!fileBuffer && pathname === '/index.html') {
    fileBuffer = await safeRead(path.join(__dirname, 'index.html'));
  }

  if (!fileBuffer) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }

  const ext = path.extname(candidate).toLowerCase();
  res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
  res.end(fileBuffer);
});

function canStartOnPort(serverInstance, port) {
  return new Promise((resolve) => {
    const onError = (error) => {
      serverInstance.off('listening', onListening);
      resolve({ ok: false, error });
    };
    const onListening = () => {
      serverInstance.off('error', onError);
      resolve({ ok: true });
    };
    serverInstance.once('error', onError);
    serverInstance.once('listening', onListening);
    serverInstance.listen(port, '0.0.0.0');
  });
}

async function probeExistingMaestro(port) {
  return await new Promise((resolve) => {
    const request = http.get({ host: '127.0.0.1', port, path: '/', timeout: 1000 }, (response) => {
      let content = '';
      response.setEncoding('utf8');
      response.on('data', (chunk) => {
        content += chunk;
      });
      response.on('end', () => {
        resolve(response.statusCode === 200 && /<title>Maestro<\/title>/i.test(content));
      });
    });
    request.on('timeout', () => request.destroy(new Error('Port probe timed out')));
    request.on('error', () => resolve(false));
  });
}

async function registerUiPort(port, reused) {
  await fs.mkdir(runtimeRoot, { recursive: true });
  await fs.writeFile(
    path.join(runtimeRoot, 'maestro-ui-port.json'),
    JSON.stringify({ port, reused, registeredAt: new Date().toISOString() }, null, 2),
    'utf8'
  );
}

export async function startUiServer(serverInstance = server, preferred = preferredPort) {
  if (!Number.isInteger(preferred) || preferred < 1 || preferred > 65535) {
    throw new Error(`Invalid preferred port: ${preferred}`);
  }

  for (let offset = 0; offset < 20; offset += 1) {
    const candidate = preferred + offset;
    if (candidate > 65535) break;
    const attempt = await canStartOnPort(serverInstance, candidate);
    if (attempt.ok) {
      await registerUiPort(candidate, false);
      return { server: serverInstance, port: candidate, reused: false, url: `http://localhost:${candidate}` };
    }
    if (attempt.error?.code !== 'EADDRINUSE') {
      throw attempt.error;
    }
    if (await probeExistingMaestro(candidate)) {
      await registerUiPort(candidate, true);
      return { server: null, port: candidate, reused: true, url: `http://localhost:${candidate}` };
    }
  }
  throw new Error(`No available Maestro UI port found from ${preferred} through ${preferred + 19}.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const started = await startUiServer();
  console.log(
    started.reused
      ? `Maestro UI shell already running at ${started.url}`
      : `Maestro UI shell running at ${started.url}`
  );
}

export { server };
