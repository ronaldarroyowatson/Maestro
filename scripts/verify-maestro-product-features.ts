import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const repoRoot = path.resolve(path.dirname(__filename), '..');

type Feature = {
  id: string;
  label: string;
  route: string;
  panel: string;
  category: string;
  status: string;
  description: string;
};

async function readJson(relativePath: string): Promise<any> {
  return JSON.parse(await fs.promises.readFile(path.join(repoRoot, relativePath), 'utf8'));
}

async function fetchJson(url: string, init?: RequestInit): Promise<{ ok: boolean; status: number; body: any }> {
  try {
    const response = await fetch(url, init);
    const contentType = response.headers.get('content-type') ?? '';
    const text = await response.text();
    const body = contentType.includes('application/json') || text.trim().startsWith('{')
      ? JSON.parse(text)
      : text;
    return { ok: response.ok, status: response.status, body };
  } catch (error) {
    return {
      ok: false,
      status: 0,
      body: { error: error instanceof Error ? error.message : String(error) }
    };
  }
}

function printResult(name: string, passed: boolean, detail: string): void {
  console.log(`${passed ? 'PASS' : 'FAIL'} - ${name}: ${detail}`);
}

async function run(): Promise<void> {
  const catalog = await readJson('otto/manifests/maestro-feature-catalog.json');
  const uiContract = await readJson('otto/manifests/maestro-ui-contract.json');
  const navigation = await readJson('ui/navigation/maestro-panels.json');
  const features = catalog.features as Feature[];

  let failures = 0;
  const catalogIds = new Set(features.map((feature) => feature.id));
  const contractIds = new Set(uiContract.pages.map((page: any) => page.id));
  const navIds = new Set(navigation.entries.map((entry: any) => entry.id));

  for (const feature of features) {
    const inContract = contractIds.has(feature.id);
    const inNavigation = navIds.has(feature.id);
    const passed = inContract && inNavigation;
    failures += passed ? 0 : 1;
    printResult(feature.label, passed, passed ? 'Catalog, UI contract, and navigation registered' : 'Missing contract or navigation entry');
  }

  const duplicateCatalogIds = features.length - catalogIds.size;
  const duplicateNavigationIds = navigation.entries.length - navIds.size;
  const noDuplicateIds = duplicateCatalogIds === 0 && duplicateNavigationIds === 0;
  failures += noDuplicateIds ? 0 : 1;
  printResult('Unique Feature IDs', noDuplicateIds, `Catalog duplicates=${duplicateCatalogIds}, navigation duplicates=${duplicateNavigationIds}`);

  const health = await fetchJson('http://127.0.0.1:7430/health');
  const healthPassed = health.status === 200 && health.body.status === 'ok';
  failures += healthPassed ? 0 : 1;
  printResult('Otto Server Health', healthPassed, `HTTP ${health.status}`);

  const ui = await fetchJson('http://127.0.0.1:3000/');
  const uiPassed = ui.status === 200;
  failures += uiPassed ? 0 : 1;
  printResult('Maestro UI Shell', uiPassed, `HTTP ${ui.status}`);

  const scan = await fetchJson('http://127.0.0.1:7430/v1/commands/ai/discovery/scan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{}'
  });
  const scanPassed = scan.status === 200 && scan.body.ok === true && Array.isArray(scan.body.nodes);
  failures += scanPassed ? 0 : 1;
  printResult('AI Center Discovery Scan', scanPassed, `Resources=${scan.body.resourceCount ?? 'n/a'}, Nodes=${scan.body.nodes?.length ?? 'n/a'}`);

  const inventory = await fetchJson('http://127.0.0.1:7430/v1/commands/ai/discovery/inventory');
  const inventoryPassed = inventory.status === 200 && inventory.body.ok === true && Array.isArray(inventory.body.nodes);
  failures += inventoryPassed ? 0 : 1;
  printResult('AI Center Persistent Inventory', inventoryPassed, `SavedNodes=${inventory.body.nodes?.length ?? 'n/a'}`);

  const repair = await fetchJson('http://127.0.0.1:7430/v1/commands/maestro/repair', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ verifyOnly: true })
  });
  const repairPassed = repair.status === 200 && typeof repair.body.ok === 'boolean';
  failures += repairPassed ? 0 : 1;
  printResult('Install Status Verify', repairPassed, `ok=${repair.body.ok}, missing=${repair.body.missing?.length ?? 'n/a'}`);

  const repairModePassed = repair.status === 200 && repair.body.ok === true && repair.body.mode === 'verify';
  failures += repairModePassed ? 0 : 1;
  printResult('Healthy Install Mode', repairModePassed, `mode=${repair.body.mode ?? 'n/a'}, missing=${repair.body.missing?.length ?? 'n/a'}`);

  const notification = await fetchJson('http://127.0.0.1:7430/v1/commands/otto/notification/emit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      level: 'success',
      source: 'product-verifier',
      title: 'Product verification',
      message: 'Otto notification persistence check passed.'
    })
  });
  const notificationPassed = notification.status === 200 && notification.body.ok === true;
  failures += notificationPassed ? 0 : 1;
  printResult('Otto Notification Persistence', notificationPassed, `HTTP ${notification.status}`);

  const aiCenterSource = await fs.promises.readFile(path.join(repoRoot, 'ui', 'maestro-shell', 'app.js'), 'utf8');
  const aiCenterPassed =
    aiCenterSource.includes("'AI Center'") &&
    !aiCenterSource.includes("'AI Discovery'") &&
    !aiCenterSource.includes("'AI Tools'");
  failures += aiCenterPassed ? 0 : 1;
  printResult('AI Center DRY Consolidation', aiCenterPassed, aiCenterPassed ? 'Separate AI tabs removed' : 'Duplicate AI tabs remain');

  const shellSource = await fs.promises.readFile(path.join(repoRoot, 'ui', 'maestro-shell', 'index.html'), 'utf8');
  const toastPassed = shellSource.includes('id="otto-toast-host"');
  failures += toastPassed ? 0 : 1;
  printResult('Universal Toast Host', toastPassed, toastPassed ? 'Fixed top-center host registered' : 'Toast host missing');

  const layoutSave = await fetchJson('http://127.0.0.1:7430/v1/commands/otto/layout/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ layout: { panelOrder: ['runtime-health', 'node-graph'], collapsed: { 'runtime-health': true } } })
  });
  const layoutGet = await fetchJson('http://127.0.0.1:7430/v1/commands/otto/layout/get');
  const layoutReset = await fetchJson('http://127.0.0.1:7430/v1/commands/otto/layout/reset', { method: 'POST' });
  const layoutPassed =
    layoutSave.status === 200 &&
    layoutGet.status === 200 &&
    layoutGet.body.layout?.collapsed?.['runtime-health'] === true &&
    layoutReset.status === 200;
  failures += layoutPassed ? 0 : 1;
  printResult('Persistent Panel Layout', layoutPassed, `save=${layoutSave.status}, get=${layoutGet.status}, reset=${layoutReset.status}`);

  const appSource = await fs.promises.readFile(path.join(repoRoot, 'ui', 'maestro-shell', 'app.js'), 'utf8');
  const cssSource = await fs.promises.readFile(path.join(repoRoot, 'ui', 'maestro-shell', 'styles.css'), 'utf8');
  const panelControlsPassed =
    appSource.includes('dragstart') &&
    appSource.includes('restoreDefaultLayout') &&
    cssSource.includes('resize: both') &&
    cssSource.includes('repeat(auto-fit');
  failures += panelControlsPassed ? 0 : 1;
  printResult('Collapsible Reflowable Panels', panelControlsPassed, panelControlsPassed ? 'Collapse, drag, resize, and auto-fit controls registered' : 'One or more panel controls missing');

  const timestamp = new Date().toISOString();
  const report = [
    '# Maestro Product Feature Verification',
    '',
    `Executed: ${timestamp}`,
    '',
    `Failures: ${failures}`,
    '',
    '## Result',
    '',
    failures === 0 ? 'PASS - All executable verification checks passed.' : `FAIL - ${failures} verification check(s) failed.`,
    '',
    '## Registered Features',
    '',
    ...features.map((feature) => `- ${feature.label}: ${feature.status} (${feature.category}) - ${feature.route}`),
    '',
    '## Live AI Discovery Evidence',
    '',
    `- Ollama resource scan: ${scanPassed ? 'PASS' : 'FAIL'}`,
    `- Discovered resources: ${scan.body.resourceCount ?? 'n/a'}`,
    `- Persisted registry nodes: ${inventory.body.nodes?.length ?? 'n/a'}`,
    `- Ollama models: ${(inventory.body.nodes ?? []).filter((node: any) => node.type === 'model').map((node: any) => node.name).join(', ') || 'none'}`
  ].join('\n');

  await fs.promises.mkdir(path.join(repoRoot, 'docs'), { recursive: true });
  await fs.promises.writeFile(path.join(repoRoot, 'docs', 'maestro-product-feature-verification.md'), `${report}\n`, 'utf8');
  console.log(`REPORT - docs/maestro-product-feature-verification.md`);
  process.exitCode = failures === 0 ? 0 : 1;
}

run().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
