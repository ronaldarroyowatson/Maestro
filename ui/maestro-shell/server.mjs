import http from 'node:http';
import fs from 'node:fs/promises';
import { mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AiSecurityEngine } from '../../features/security/services/security-engine/index.ts';
import { HistoryEngine } from '../../features/security/services/history-engine/index.ts';
import { SandboxEngine } from '../../features/security/services/sandbox-engine/index.ts';
import { executeCommand } from '@otto/command-service';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..', '..');
const runtimeRoot = path.join(repoRoot, 'runtime');
const port = Number(process.env.PORT || 3000);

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

const server = http.createServer(async (req, res) => {
  const requestUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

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

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  server.listen(port, '0.0.0.0', () => {
    console.log(`Maestro UI shell running at http://localhost:${port}`);
  });
}

export { server };
