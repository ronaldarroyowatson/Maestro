import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getAiDiscoveryInventory, getHealthStatus, runAiDiscoveryScan, runSandboxBoundaryProbe, runUiValidation } from '../ui/maestro-shell/server.mjs';

describe('Maestro UI runtime shell', () => {
  it('exposes a health status for the runtime services', () => {
    const health = getHealthStatus();
    expect(health.ok).toBe(true);
    expect(health.product).toBe('Maestro');
    expect(health.services.security).toBe('online');
    expect(health.services.sandbox).toBe('isolated');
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
  });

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
    expect(app).toContain('/v1/commands/otto/notification/emit');
  });

  it('UI exposes collapsible, draggable, resizable, and persistent layout controls', () => {
    const testFile = fileURLToPath(import.meta.url);
    const repoRoot = path.resolve(path.dirname(testFile), '..');
    const app = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'app.js'), 'utf8');
    const css = readFileSync(path.join(repoRoot, 'ui', 'maestro-shell', 'styles.css'), 'utf8');
    expect(app).toContain('dragstart');
    expect(app).toContain('/v1/commands/otto/layout/save');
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

  it('healthy repair result is not reported in repair mode', () => {
    const testFile = fileURLToPath(import.meta.url);
    const repoRoot = path.resolve(path.dirname(testFile), '..');
    const repairHandler = readFileSync(
      path.join(repoRoot, '..', 'otto-command-service', 'src', 'handlers', 'maestroRepair.mjs'),
      'utf8'
    );
    expect(repairHandler).toContain('mode: "verify"');
  });
});
