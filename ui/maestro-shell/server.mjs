import http from 'node:http';
import fs from 'node:fs/promises';
import { mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AiSecurityEngine } from '../../features/security/services/security-engine/index.ts';
import { HistoryEngine } from '../../features/security/services/history-engine/index.ts';
import { SandboxEngine } from '../../features/security/services/sandbox-engine/index.ts';
import { executeCommand } from '@otto/command-service';
import {
  CanonicalRegistryService,
  CanonicalRegistryStore
} from '../../features/canonical-registry/index.ts';
import {
  PromptLibraryService,
  PromptLibraryStore
} from '../../features/prompt-engine/index.ts';
import {
  ContextLibraryService,
  ContextLibraryStore
} from '../../features/context-engine/index.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..', '..');
const runtimeRoot = path.join(repoRoot, 'runtime');
const preferredPort = Number(process.env.PORT || 3000);
const canonicalRegistryStore = new CanonicalRegistryStore(
  path.join(runtimeRoot, 'canonical-registry.db')
);
const canonicalRegistryService = new CanonicalRegistryService(canonicalRegistryStore);
const promptLibraryStore = new PromptLibraryStore(
  path.join(runtimeRoot, 'prompt-library.db')
);
const promptLibraryService = new PromptLibraryService(promptLibraryStore);
const contextLibraryStore = new ContextLibraryStore(
  path.join(runtimeRoot, 'context-library.db')
);
const contextLibraryService = new ContextLibraryService(contextLibraryStore);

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

async function safeRead(filePath) {
  try {
    return await fs.readFile(filePath);
  } catch {
    return null;
  }
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  if (chunks.length === 0) {
    return {};
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch (error) {
    throw new Error(`Malformed JSON command payload: ${error instanceof Error ? error.message : 'unknown error'}`);
  }
}

async function handleContextLibraryCommand(req, res, commandName) {
  try {
    const payload = await readJsonBody(req);
    const actorId = String(payload.actorId || 'maestro-ui');
    let result;

    if (commandName === 'maestro.context.create') {
      result = contextLibraryService.createDraft(payload.context, actorId);
    } else if (commandName === 'maestro.context.update') {
      result = contextLibraryService.updateDraft(payload.context, actorId);
    } else if (commandName === 'maestro.context.list') {
      result = contextLibraryService.list(payload.filter || {});
    } else if (commandName === 'maestro.context.get') {
      result = contextLibraryService.get(payload.contextId, payload.version);
    } else if (commandName === 'maestro.context.serialize') {
      result = contextLibraryService.serialize(payload.contextId, payload.version);
    } else if (commandName === 'maestro.context.preview-with-prompt') {
      const serialized = contextLibraryService.serialize(payload.contextId, payload.version);
      const prompt = promptLibraryService.render(
        payload.promptId,
        payload.promptVersion,
        payload.values || {}
      );
      result = {
        prompt,
        context: serialized.context,
        metadata: serialized.metadata,
        promptId: payload.promptId,
        promptVersion: payload.promptVersion,
        contextId: payload.contextId,
        contextVersion: payload.version
      };
    } else if (commandName === 'maestro.context.share') {
      result = contextLibraryService.share(
        payload.contextId,
        actorId,
        payload.reason || 'Shared by Maestro'
      );
    } else if (commandName === 'maestro.context.deprecate') {
      result = contextLibraryService.deprecate(
        payload.contextId,
        actorId,
        payload.reason || 'Deprecated by Maestro'
      );
    } else if (commandName === 'maestro.context.archive') {
      result = contextLibraryService.archive(
        payload.contextId,
        actorId,
        payload.reason || 'Archived by Maestro'
      );
    } else {
      res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: false, error: `Unknown context command: ${commandName}` }));
      return;
    }

    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: true, result }));
  } catch (error) {
    res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({
      ok: false,
      error: error instanceof Error ? error.message : 'Context command failed'
    }));
  }
}

async function handlePromptLibraryCommand(req, res, commandName) {
  try {
    const payload = await readJsonBody(req);
    const actorId = String(payload.actorId || 'maestro-ui');
    let result;

    if (commandName === 'maestro.prompt.create') {
      result = promptLibraryService.createDraft(payload.prompt, actorId);
    } else if (commandName === 'maestro.prompt.update') {
      result = promptLibraryService.updateDraft(payload.prompt, actorId);
    } else if (commandName === 'maestro.prompt.list') {
      result = promptLibraryService.list(payload.filter || {});
    } else if (commandName === 'maestro.prompt.get') {
      result = promptLibraryService.get(payload.promptId, payload.version);
    } else if (commandName === 'maestro.prompt.render') {
      result = {
        prompt: promptLibraryService.render(payload.promptId, payload.version, payload.values || {})
      };
    } else if (commandName === 'maestro.prompt.share') {
      result = promptLibraryService.share(
        payload.promptId,
        actorId,
        payload.reason || 'Shared by Maestro'
      );
    } else if (commandName === 'maestro.prompt.deprecate') {
      result = promptLibraryService.deprecate(
        payload.promptId,
        actorId,
        payload.reason || 'Deprecated by Maestro'
      );
    } else if (commandName === 'maestro.prompt.archive') {
      result = promptLibraryService.archive(
        payload.promptId,
        actorId,
        payload.reason || 'Archived by Maestro'
      );
    } else {
      res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: false, error: `Unknown prompt command: ${commandName}` }));
      return;
    }

    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: true, result }));
  } catch (error) {
    res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({
      ok: false,
      error: error instanceof Error ? error.message : 'Prompt command failed'
    }));
  }
}

async function handleCanonicalRegistryCommand(req, res, commandName) {
  try {
    const payload = await readJsonBody(req);
    const actorId = String(payload.actorId || 'maestro-ui');
    let result;

    if (commandName === 'maestro.registry.register') {
      result = canonicalRegistryService.register(payload.resource, actorId);
    } else if (commandName === 'maestro.registry.discover') {
      result = canonicalRegistryService.discover(payload.resource, actorId);
    } else if (commandName === 'maestro.registry.list') {
      result = canonicalRegistryService.list(payload.filter || {});
    } else if (commandName === 'maestro.registry.get') {
      result = canonicalRegistryService.get(payload.resourceId, payload.version);
    } else if (commandName === 'maestro.registry.health') {
      result = canonicalRegistryService.getHealth();
    } else if (commandName === 'maestro.registry.activate') {
      result = canonicalRegistryService.activate(
        payload.resourceId,
        payload.version,
        actorId,
        payload.reason || 'Activated by Maestro'
      );
    } else if (commandName === 'maestro.registry.deprecate') {
      result = canonicalRegistryService.deprecate(
        payload.resourceId,
        payload.version,
        actorId,
        payload.reason || 'Deprecated by Maestro'
      );
    } else if (commandName === 'maestro.registry.retire') {
      result = canonicalRegistryService.retire(
        payload.resourceId,
        payload.version,
        actorId,
        payload.reason || 'Retired by Maestro'
      );
    } else {
      res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: false, error: `Unknown registry command: ${commandName}` }));
      return;
    }

    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: true, result }));
  } catch (error) {
    res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({
      ok: false,
      error: error instanceof Error ? error.message : 'Registry command failed'
    }));
  }
}

const server = http.createServer(async (req, res) => {
  const requestUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  const pathname = requestUrl.pathname === '/' ? '/index.html' : requestUrl.pathname;
  if (req.method === 'POST' && pathname.startsWith('/v1/commands/')) {
    const commandName = pathname.slice('/v1/commands/'.length);
    if (commandName.startsWith('maestro.context.')) {
      await handleContextLibraryCommand(req, res, commandName);
    } else if (commandName.startsWith('maestro.prompt.')) {
      await handlePromptLibraryCommand(req, res, commandName);
    } else {
      await handleCanonicalRegistryCommand(req, res, commandName);
    }
    return;
  }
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
