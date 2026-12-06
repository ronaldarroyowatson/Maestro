import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  captureRuntimeDiagnostics,
  exportRuntimeDiagnostics,
  getAiDiscoveryInventory,
  getHealthStatus,
  getRuntimePlatformInfo,
  runAiDiscoveryScan,
  runSandboxBoundaryProbe,
  runUiValidation,
  startUiServer,
  writeRuntimeFile
} from '../ui/maestro-shell/server.mjs';

describe('Maestro UI runtime shell', () => {
  it('exposes a health status for the runtime services', () => {
    const health = getHealthStatus();
    expect(health.ok).toBe(true);
    expect(health.product).toBe('Maestro');
    expect(health.services.security).toBe('online');
    expect(health.services.sandbox).toBe('isolated');
  });

  it('initializes runtime bootstrap metadata through the runtime layer', async () => {
    const info = await getRuntimePlatformInfo();
    expect(info.ok).toBe(true);
    expect(info.runtimeId).toBeTruthy();
    expect(info.platform).toBeTruthy();
  });

  it('captures and exports runtime diagnostics via runtime adapter contracts', async () => {
    const snapshot = await captureRuntimeDiagnostics();
    expect(snapshot.ok).toBe(true);
    expect(snapshot.snapshot).toBeTruthy();

    const exported = await exportRuntimeDiagnostics('json');
    expect(exported.ok).toBe(true);
    expect(typeof exported.content).toBe('string');
  });

  it('writes runtime exports under the runtime root only', async () => {
    const written = await writeRuntimeFile('exports/test-runtime.txt', 'runtime export');
    expect(written.ok).toBe(true);
    expect(existsSync(written.path)).toBe(true);
  });

  it('executes the validation flow through the security engine', () => {
    const result = runUiValidation();
    expect(result.ok).toBe(true);
    expect(result.validation).toBe('passed');
    expect(result.mode).toBe('Manual');
    expect(result.auditLength).toBeGreaterThan(0);
  });

  it('blocks sandbox escape attempts while allowing in-scope writes', () => {
    const probe = runSandboxBoundaryProbe();
    expect(probe.ok).toBe(true);
    expect(probe.blockedDecision.allowed).toBe(false);
    expect(probe.allowedDecision.allowed).toBe(true);
  });

  it('executes AI discovery through the live discovery service', async () => {
    const result = await runAiDiscoveryScan();
    expect(result.ok).toBe(true);
    expect(result.resourceCount).toBeGreaterThanOrEqual(0);
    expect(result.registryCount).toBeGreaterThanOrEqual(1);
    expect(result.graphNodeCount).toBeGreaterThanOrEqual(1);

    const inventory = await getAiDiscoveryInventory();
    expect(inventory.scannedAt).toBeTruthy();
    expect(inventory.nodes.length).toBe(inventory.registryCount);
  }, 15_000);

  it('Maestro UI shell contains no independent executable API routes', () => {
    const testFile = fileURLToPath(import.meta.url);
    const repoRoot = path.resolve(path.dirname(testFile), '..');
    const source = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'server.mjs'), 'utf8');
    expect(source).not.toMatch(/\/api\//);
  });

  it('AI rescan sends a valid empty JSON body', () => {
    const testFile = fileURLToPath(import.meta.url);
    const repoRoot = path.resolve(path.dirname(testFile), '..');
    const source = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'app.js'), 'utf8');
    expect(source).toContain("body: '{}'");
  });

  it('AI Center replaces separate AI Discovery and AI Tools tabs', () => {
    const testFile = fileURLToPath(import.meta.url);
    const repoRoot = path.resolve(path.dirname(testFile), '..');
    const source = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'app.js'), 'utf8');
    expect(source).toContain("'AI Center'");
    expect(source).not.toContain("'AI Discovery'");
    expect(source).not.toContain("'AI Tools'");
  });

  it('Install Status exposes Verify and Repair actions', () => {
    const testFile = fileURLToPath(import.meta.url);
    const repoRoot = path.resolve(path.dirname(testFile), '..');
    const source = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'app.js'), 'utf8');
    expect(source).toContain('Verify & Repair');
  });

  it('UI includes a universal Otto toast host and notification calls', () => {
    const testFile = fileURLToPath(import.meta.url);
    const repoRoot = path.resolve(path.dirname(testFile), '..');
    const html = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'index.html'), 'utf8');
    const app = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'app.js'), 'utf8');
    expect(html).toContain('id="otto-toast-host"');
    expect(app).toContain('${OTTO_COMMAND_BASE}/otto/notification/emit');
    expect(html).toContain('/src/runtime/adapters/tauri-web-global.js');
    expect(app).toContain('globalThis.__MAESTRO_TAURI_BRIDGE__');
  });

  it('UI exposes collapsible, draggable, resizable, and persistent layout controls', () => {
    const testFile = fileURLToPath(import.meta.url);
    const repoRoot = path.resolve(path.dirname(testFile), '..');
    const app = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'app.js'), 'utf8');
    const css = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'styles.css'), 'utf8');
    expect(app).toContain('dragstart');
    expect(app).toContain('${OTTO_COMMAND_BASE}/otto/layout/save');
    expect(app).toContain('restoreDefaultLayout');
    expect(css).toContain('grid-template-columns');
  });

  it('Runtime Status does not start collapsed or use a persisted zero-size panel', () => {
    const testFile = fileURLToPath(import.meta.url);
    const repoRoot = path.resolve(path.dirname(testFile), '..');
    const app = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'app.js'), 'utf8');
    const css = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'styles.css'), 'utf8');
    expect(app).toContain('shouldCollapsePanelByDefault');
    expect(app).toContain('width >= 280');
    expect(css).toContain('min-height: 120px');
  });

  it('Diagnostics Layout Overflow Guard Test', () => {
    const css = readFileSync(path.join(process.cwd(), 'ui', 'maestro-shell', 'styles.css'), 'utf8');
    const capture = readFileSync(path.join(process.cwd(), 'scripts', 'capture-observability-ui.mjs'), 'utf8');
    expect(css).toContain('.panel.diagnostics-panel');
    expect(css).toContain('grid-column: 1 / -1;');
    expect(css).toContain('grid-template-columns: auto minmax(0, 1fr) auto;');
    expect(capture).toContain('panelOverflow');
    expect(capture).toContain('packageOverflowCount');
  });

  it('healthy repair result is not reported in repair mode', () => {
    const testFile = fileURLToPath(import.meta.url);
    const repoRoot = path.resolve(path.dirname(testFile), '..');
    const repairHandler = readFileSync(
      path.join(repoRoot, '..', 'otto-command-service', 'src', 'handlers', 'maestroRepair.mjs'),
      'utf8'
    );
    expect(repairHandler).toContain('mode: "verify"');
  });

  it('Diagnostics Package Interface Test', () => {
    const source = readFileSync(path.join(process.cwd(), 'ui', 'maestro-shell', 'app.js'), 'utf8');
    expect(source).not.toMatch(/const settingsItems = \[[\s\S]*?'Install Status',/);
    expect(source).toContain("panelSummary.style.gridColumn = '1 / -1';");
    expect(source).toContain('Installed Diagnostic Packages');
    expect(source).toContain('Install Status Scan and Repair Activity');
    expect(source).toContain('Run Selected');
    expect(source).toContain('Install Package');
    expect(source).toContain('Update Package');
    expect(source).toContain('Remove Package');
    expect(source).toContain('/otto/diagnostics/repair');
    expect(source).not.toMatch(/Diagnostics<\/h2>[\s\S]{0,180}awaiting a feature-specific implementation/);
  });

  it('Live Telemetry Interface Test', () => {
    const source = readFileSync(path.join(process.cwd(), 'ui', 'maestro-shell', 'app.js'), 'utf8');
    expect(source).toContain("setInterval(refreshTelemetry, 5000)");
    for (const metric of [
      'Connected State',
      'Download Speed',
      'Upload Speed',
      'Latency',
      'Core Count',
      'Total RAM',
      'Total Capacity',
      'GPU Name',
      'Running Agents',
      'Running Workflows',
      'Active Models'
    ]) {
      expect(source).toContain(metric);
    }
  });

  it('Log Management Interface Test', () => {
    const source = readFileSync(path.join(process.cwd(), 'ui', 'maestro-shell', 'app.js'), 'utf8');
    for (const control of [
      'log-severity-filter',
      'log-source-filter',
      'log-search',
      'logs-export-csv',
      'logs-download',
      'log-max-size',
      'log-max-entries',
      'log-retention-days',
      'log-rotation-policy',
      'log-compression-policy'
    ]) {
      expect(source).toContain(control);
    }
    expect(source).toContain("ottoRequest('/otto/logs/export'");
    expect(source).not.toContain("['timestamp,level,source,title,message'");
  });

  it('Foundation shell exposes accessible landmarks and navigation controls', () => {
    const testFile = fileURLToPath(import.meta.url);
    const repoRoot = path.resolve(path.dirname(testFile), '..');
    const html = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'index.html'), 'utf8');
    expect(html).toContain('class="otto-skip-link"');
    expect(html).toContain('href="#main-content"');
    expect(html).toContain('id="main-content"');
    expect(html).toContain('aria-label="Primary navigation"');
    expect(html).toContain('id="nav-toggle"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('aria-live="polite"');
  });

  it('Foundation uses semantic blue-orange tokens and reusable components', () => {
    const testFile = fileURLToPath(import.meta.url);
    const repoRoot = path.resolve(path.dirname(testFile), '..');
    const css = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'styles.css'), 'utf8');
    for (const token of [
      '--brand-blue-500',
      '--brand-orange-500',
      '--surface-canvas',
      '--text-primary',
      '--status-success',
      '--status-warning',
      '--status-danger',
      '--focus-ring'
    ]) {
      expect(css).toContain(token);
    }
    for (const component of [
      '.otto-button',
      '.otto-card',
      '.otto-table',
      '.otto-form',
      '.otto-modal',
      '.otto-sidebar',
      '.otto-tooltip',
      '.otto-notification',
      '.otto-status-badge'
    ]) {
      expect(css).toContain(component);
    }
  });

  it('Foundation includes navigation and accessibility behavior', () => {
    const testFile = fileURLToPath(import.meta.url);
    const repoRoot = path.resolve(path.dirname(testFile), '..');
    const app = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'app.js'), 'utf8');
    const css = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'styles.css'), 'utf8');
    expect(app).toContain('initializeNavigationFramework');
    expect(app).toContain('aria-current');
    expect(app).toContain('closeNavigation');
    expect(app).toContain('renderNav(navData)');
    expect(css).toContain(':focus-visible');
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
    expect(css).toContain('@media (forced-colors: active)');
  });

  it('Registry Browser vertical slice exposes provider and model controls', () => {
    const testFile = fileURLToPath(import.meta.url);
    const repoRoot = path.resolve(path.dirname(testFile), '..');
    const app = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'app.js'), 'utf8');
    const css = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'styles.css'), 'utf8');
    const html = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'index.html'), 'utf8');

    expect(app).toContain("label === 'Registry Browser'");
    expect(app).toContain('registry-provider-form');
    expect(app).toContain('registry-model-form');
    expect(app).toContain("postRegistryCommand('maestro.registry.register'");
    expect(app).toContain("postRegistryCommand('maestro.registry.list'");
    expect(app).toContain("aria-live=\"polite\"");
    expect(css).toContain('.registry-browser-panel');
    expect(css).toContain('.registry-health');
    expect(html).toContain('id="main-content"');
  });

  it('Registry commands route through Otto command service, not the UI server', () => {
    const testFile = fileURLToPath(import.meta.url);
    const repoRoot = path.resolve(path.dirname(testFile), '..');
    const app = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'app.js'), 'utf8');
    const server = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'server.mjs'), 'utf8');
    const manifest = readFileSync(path.join(repoRoot, 'otto', 'maestro-commands.json'), 'utf8');

    expect(app).toContain('fetch(`${OTTO_COMMAND_BASE}/${commandName}`');
    expect(server).not.toContain("pathname.startsWith('/v1/commands/')");
    expect(server).not.toContain('CanonicalRegistryService');
    expect(app).not.toMatch(/fetch\(`\/v1\/commands\/\$\{commandName\}`/);
    expect(manifest).toContain('maestro.registry.register');
    expect(manifest).toContain('maestro.registry.activate');
  });

  it('Registry Browser no longer contains legacy display-management screen assumptions', () => {
    const testFile = fileURLToPath(import.meta.url);
    const repoRoot = path.resolve(path.dirname(testFile), '..');
    const app = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'app.js'), 'utf8');
    expect(app).not.toContain('Content Library');
    expect(app).not.toContain('Display Inventory');
    expect(app).not.toContain('Schedule Editor');
  });

  it('Prompt Library vertical slice exposes create, preview, lifecycle, and navigation', () => {
    const testFile = fileURLToPath(import.meta.url);
    const repoRoot = path.resolve(path.dirname(testFile), '..');
    const app = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'app.js'), 'utf8');
    const css = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'styles.css'), 'utf8');
    const nav = readFileSync(path.join(repoRoot, 'ui', 'navigation', 'maestro-panels.json'), 'utf8');

    expect(app).toContain("label === 'Prompt Library'");
    expect(app).toContain('prompt-create-form');
    expect(app).toContain('prompt-preview-output');
    expect(app).toContain('maestro.prompt.create');
    expect(css).toContain('.prompt-library-grid');
    expect(nav).toContain('Prompt Library');
  });

  it('Prompt Library routes through Otto command service and service-owned preview', () => {
    const testFile = fileURLToPath(import.meta.url);
    const repoRoot = path.resolve(path.dirname(testFile), '..');
    const app = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'app.js'), 'utf8');
    const server = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'server.mjs'), 'utf8');
    const manifest = readFileSync(path.join(repoRoot, 'otto', 'maestro-commands.json'), 'utf8');
    expect(app).toContain("postPromptCommand('maestro.prompt.render'");
    expect(app).not.toContain('replaceAll(`{{${variableInput.dataset.previewVariable}}}`');
    expect(server).not.toContain('PromptLibraryService');
    expect(manifest).toContain('maestro.prompt.create');
    expect(manifest).toContain('maestro.prompt.share');
  });

  it('Context Library vertical slice exposes create, preview, and lifecycle controls', () => {
    const testFile = fileURLToPath(import.meta.url);
    const repoRoot = path.resolve(path.dirname(testFile), '..');
    const app = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'app.js'), 'utf8');
    const css = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'styles.css'), 'utf8');
    const nav = readFileSync(path.join(repoRoot, 'ui', 'navigation', 'maestro-panels.json'), 'utf8');

    expect(app).toContain("label === 'Context Library'");
    expect(app).toContain('context-create-form');
    expect(app).toContain('maestro.context.preview-with-prompt');
    expect(app).toContain('maestro.context.create');
    expect(app).toContain('maestro.context.serialize');
    expect(css).toContain('.context-library-grid');
    expect(nav).toContain('Context Library');
  });

  it('Context Library routes through Otto command service without UI composition', () => {
    const testFile = fileURLToPath(import.meta.url);
    const repoRoot = path.resolve(path.dirname(testFile), '..');
    const app = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'app.js'), 'utf8');
    const server = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'server.mjs'), 'utf8');
    const manifest = readFileSync(path.join(repoRoot, 'otto', 'maestro-commands.json'), 'utf8');
    expect(app).toContain("postContextCommand('maestro.context.preview-with-prompt'");
    expect(server).not.toContain('ContextLibraryService');
    expect(server).not.toMatch(/maestro\.context\.[a-z-]+.*fetch\(/);
    expect(manifest).toContain('maestro.context.create');
    expect(manifest).toContain('maestro.context.preview-with-prompt');
  });

  it('Workbench exposes session, composition, preview, and metadata controls', () => {
    const testFile = fileURLToPath(import.meta.url);
    const repoRoot = path.resolve(path.dirname(testFile), '..');
    const app = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'app.js'), 'utf8');
    const css = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'styles.css'), 'utf8');
    const nav = readFileSync(path.join(repoRoot, 'ui', 'navigation', 'maestro-panels.json'), 'utf8');
    expect(app).toContain("label === 'Workbench'");
    expect(app).toContain('workbench-session-form');
    expect(app).toContain('workbench-preview-output');
    expect(app).toContain('maestro.workbench.create');
    expect(app).toContain('maestro.workbench.compose');
    expect(app).toContain('workbench-create-profile-button');
    expect(app).toContain('No provider or agent execution occurs');
    expect(css).toContain('.workbench-grid');
    expect(nav).toContain('Workbench');
  });

  it('Workbench routes through Otto command service without agent execution', () => {
    const testFile = fileURLToPath(import.meta.url);
    const repoRoot = path.resolve(path.dirname(testFile), '..');
    const app = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'app.js'), 'utf8');
    const server = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'server.mjs'), 'utf8');
    const manifest = readFileSync(path.join(repoRoot, 'otto', 'maestro-commands.json'), 'utf8');
    expect(app).toContain("postWorkbenchCommand('maestro.workbench.compose'");
    expect(app).toContain("postProfileCommand('maestro.profile.create'");
    expect(server).not.toContain('WorkbenchService');
    expect(manifest).toContain('maestro.workbench.create');
    expect(manifest).toContain('maestro.workbench.archive');
    expect(manifest).toContain('maestro.profile.create');
  });

  it('Agent Profiles exposes draft profile creation and lifecycle controls', () => {
    const testFile = fileURLToPath(import.meta.url);
    const repoRoot = path.resolve(path.dirname(testFile), '..');
    const app = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'app.js'), 'utf8');
    const css = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'styles.css'), 'utf8');
    const nav = readFileSync(path.join(repoRoot, 'ui', 'navigation', 'maestro-panels.json'), 'utf8');
    expect(app).toContain("label === 'Agent Profiles'");
    expect(app).toContain('agent-profile-form');
    expect(app).toContain('maestro.profile.create');
    expect(app).toContain('maestro.profile.sandbox');
    expect(css).toContain('.agent-profile-grid');
    expect(nav).toContain('Agent Profiles');
  });

  it('Agent Profiles routes through Otto command service without UI runtime execution', () => {
    const testFile = fileURLToPath(import.meta.url);
    const repoRoot = path.resolve(path.dirname(testFile), '..');
    const app = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'app.js'), 'utf8');
    const server = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'server.mjs'), 'utf8');
    const manifest = readFileSync(path.join(repoRoot, 'otto', 'maestro-commands.json'), 'utf8');
    expect(app).toContain("postProfileCommand('maestro.profile.create'");
    expect(server).not.toContain('AgentProfileService');
    expect(manifest).toContain('maestro.profile.create');
    expect(manifest).toContain('maestro.profile.sandbox');
  });

  it('Occupied Port Recovery Test', async () => {
    const blocker = http.createServer((_request, response) => response.end('occupied'));
    await new Promise<void>((resolve) => blocker.listen(0, '0.0.0.0', resolve));
    const occupiedPort = (blocker.address() as { port: number }).port;
    const maestroServer = http.createServer((_request, response) => {
      response.setHeader('Content-Type', 'text/html');
      response.end('<title>Maestro</title>');
    });

    try {
      const started = await startUiServer(maestroServer, occupiedPort);
      expect(started.port).toBeGreaterThan(occupiedPort);
      expect(started.reused).toBe(false);
    } finally {
      await new Promise<void>((resolve) => maestroServer.close(() => resolve()));
      await new Promise<void>((resolve) => blocker.close(() => resolve()));
    }
  });
});
