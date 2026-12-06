import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pathToFileURL } from 'node:url';

type GuiCapability = {
  feature: string;
  action: string;
  command: string;
  uiSignal: string;
};

type GuiCapabilityInventory = {
  version: string;
  thresholds: {
    warning: number;
    failure: number;
  };
  guiCapabilities: GuiCapability[];
  approvedCommandOnly: string[];
  approvedCommandOnlyPatterns: string[];
};

type CommandSchema = {
  name: string;
  routing: {
    handlerModule: string;
    handlerExport: string;
  };
};

type ManifestCommand = {
  id: string;
  commandServiceSchema: string;
  handler?: string;
};

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDirectory, '..');
const commandServiceRoot = path.resolve(repoRoot, '..', 'otto-command-service');
const updateRoot = path.resolve(repoRoot, '..', 'otto-update');
const outputPath = path.join(repoRoot, 'GUI-CLI-PARITY.json');

function readJson<T>(filePath: string): T {
  return JSON.parse(readFileSync(filePath, 'utf8')) as T;
}

function schemaPath(commandName: string): string {
  return path.join(commandServiceRoot, 'src', 'schemas', `${commandName}.json`);
}

function hasUiSignal(uiSource: string, signal: string): boolean {
  return uiSource.includes(signal);
}

export function evaluateArchitectureGovernance() {
  const failures: string[] = [];
  const warnings: string[] = [];
  const orphanCommands: string[] = [];
  const orphanGuiFeatures: string[] = [];
  const deadSchemas: string[] = [];
  const deadHandlers: string[] = [];
  const duplicateImplementations: string[] = [];
  const uiSource = readFileSync(
    path.join(repoRoot, 'ui', 'maestro-shell', 'app.js'),
    'utf8'
  );
  const uiServerSource = readFileSync(
    path.join(repoRoot, 'ui', 'maestro-shell', 'server.mjs'),
    'utf8'
  );
  const inventory = readJson<GuiCapabilityInventory>(
    path.join(repoRoot, 'ui', 'navigation', 'maestro-gui-capabilities.json')
  );
  const manifest = readJson<{ commands: ManifestCommand[] }>(
    path.join(repoRoot, 'otto', 'maestro-commands.json')
  );
  const manifestBySchema = new Map(
    manifest.commands
      .filter((command) => command.commandServiceSchema)
      .map((command) => [command.commandServiceSchema, command])
  );

  const schemaFiles = new Set<string>();
  for (const file of readDirectory(path.join(commandServiceRoot, 'src', 'schemas'))) {
    if (file.endsWith('.json')) schemaFiles.add(file.slice(0, -5));
  }

  const commandBacked = inventory.guiCapabilities.filter((capability) => {
    if (!hasUiSignal(uiSource, capability.uiSignal)) {
      orphanGuiFeatures.push(`${capability.feature}:${capability.action}`);
      return false;
    }
    const schemaFile = schemaPath(capability.command);
    if (!existsSync(schemaFile)) {
      failures.push(`Missing Otto schema for GUI command ${capability.command}`);
      return false;
    }
    return true;
  }).length;
  const rawParity = inventory.guiCapabilities.length === 0
    ? 1
    : commandBacked / inventory.guiCapabilities.length;
  const effectiveParity = rawParity;

  if (uiSource.includes("fetch(`/v1/commands/${commandName}`")) {
    failures.push('GUI contains a private /v1/commands command path.');
    duplicateImplementations.push('GUI-private command dispatch');
  }
  if (uiServerSource.includes("pathname.startsWith('/v1/commands/')")) {
    failures.push('UI server contains a private command gateway.');
    duplicateImplementations.push('UI-server command dispatcher');
  }
  if (/features\/(?:canonical-registry|prompt-engine|context-engine|workbench|agent-profile)/.test(uiServerSource)) {
    failures.push('UI server imports Maestro domain services or repositories.');
    duplicateImplementations.push('UI-owned domain service or repository');
  }
  if (uiSource.includes('replaceAll(`{{${variableInput.dataset.previewVariable}}}`')) {
    failures.push('GUI contains duplicate Prompt rendering logic.');
    duplicateImplementations.push('GUI Prompt rendering');
  }
  if (uiSource.includes("['timestamp,level,source,title,message'")) {
    failures.push('GUI contains local log export business logic.');
    duplicateImplementations.push('GUI log export');
  }

  const tauriVendorImport = /from\s+['"]@tauri-apps\/|require\(['"]@tauri-apps\//;
  const sourceRoots = [
    path.join(repoRoot, 'src'),
    path.join(repoRoot, 'ui'),
    path.join(repoRoot, 'scripts'),
    path.join(repoRoot, 'tests')
  ];
  const runtimeAdapterDirectory = path.join(repoRoot, 'src', 'runtime', 'adapters');
  for (const root of sourceRoots) {
    for (const filePath of listSourceFiles(root)) {
      if (filePath.startsWith(runtimeAdapterDirectory)) continue;
      const source = readFileSync(filePath, 'utf8');
      if (tauriVendorImport.test(source)) {
        failures.push(`Direct Tauri vendor import outside runtime adapters: ${path.relative(repoRoot, filePath)}`);
      }
    }
  }

  const featureFiles = listSourceFiles(path.join(repoRoot, 'src', 'features'));
  for (const filePath of featureFiles) {
    const source = readFileSync(filePath, 'utf8');
    if (
      source.includes('/runtime/adapters/') ||
      source.includes('createTauriRuntimeAdapter') ||
      source.includes('createBrowserRuntimeAdapter')
    ) {
      failures.push(`Domain module depends on runtime implementation adapter: ${path.relative(repoRoot, filePath)}`);
    }
  }

  const runtimeAdapterFiles = listSourceFiles(path.join(repoRoot, 'src', 'runtime', 'adapters'));
  for (const filePath of runtimeAdapterFiles) {
    const source = readFileSync(filePath, 'utf8');
    if (/features\/|executeCommand\(|@otto\/command-service/.test(source)) {
      failures.push(`Runtime adapter contains domain or Otto business logic indicators: ${path.relative(repoRoot, filePath)}`);
    }
  }

  for (const capability of inventory.guiCapabilities) {
    const manifestEntry = manifestBySchema.get(capability.command);
    if (manifestEntry) {
      if (!manifestEntry.handler) {
        failures.push(`Manifest command ${capability.command} has no handler.`);
      }
    }

    const filePath = schemaPath(capability.command);
    if (!existsSync(filePath)) continue;
    const schema = readJson<CommandSchema>(filePath);
    const handlerPath = path.join(
      commandServiceRoot,
      'src',
      'handlers',
      schema.routing.handlerModule
    );
    if (!existsSync(handlerPath)) {
      failures.push(`Missing handler module for ${capability.command}.`);
      deadSchemas.push(capability.command);
      continue;
    }
    const handlerSource = readFileSync(handlerPath, 'utf8');
    const exportName = schema.routing.handlerExport;
    if (!handlerSource.includes(`export async function ${exportName}`) &&
        !handlerSource.includes(`export function ${exportName}`)) {
      failures.push(`Missing handler export ${exportName} for ${capability.command}.`);
      deadSchemas.push(capability.command);
    }
  }

  for (const command of manifest.commands) {
    if (!command.handler) {
      failures.push(`Manifest command ${command.id} has no handler.`);
    }
    if (!existsSync(schemaPath(command.commandServiceSchema))) {
      failures.push(`Manifest command ${command.id} has no Otto schema.`);
    }
  }

  const guiCommandSet = new Set(inventory.guiCapabilities.map((entry) => entry.command));
  for (const schemaName of schemaFiles) {
    const approved =
      inventory.approvedCommandOnly.includes(schemaName) ||
      inventory.approvedCommandOnlyPatterns.some((prefix) => schemaName.startsWith(prefix));
    if (!guiCommandSet.has(schemaName) && !approved) {
      orphanCommands.push(schemaName);
    }
  }

  const domainHandlerPath = path.join(
    commandServiceRoot,
    'src',
    'handlers',
    'maestroDomains.mjs'
  );
  if (existsSync(domainHandlerPath)) {
    const handlerSource = readFileSync(domainHandlerPath, 'utf8');
    const exportNames = [...handlerSource.matchAll(/export async function ([A-Za-z0-9_]+)/g)]
      .map((match) => match[1]);
    const referencedExports = new Set(
      [...schemaFiles]
        .map((schemaName) => readJson<CommandSchema>(schemaPath(schemaName)))
        .filter((schema) => schema.routing.handlerModule === 'maestroDomains.mjs')
        .map((schema) => schema.routing.handlerExport)
    );
    for (const exportName of exportNames) {
      if (!referencedExports.has(exportName)) {
        deadHandlers.push(exportName);
      }
    }
  }

  const generatedCliPath = path.join(
    updateRoot,
    'src',
    'generated_cli',
    'index.ts'
  );
  const generatedApiPath = path.join(
    updateRoot,
    'src',
    'generated_api',
    'index.ts'
  );
  if (!existsSync(generatedCliPath) || !existsSync(generatedApiPath)) {
    failures.push('Generated CLI/API surfaces are missing.');
  } else {
    const generatedCli = readFileSync(generatedCliPath, 'utf8');
    const generatedApi = readFileSync(generatedApiPath, 'utf8');
    for (const command of guiCommandSet) {
      if (!generatedCli.includes(`"${command}"`)) {
        failures.push(`Generated CLI surface is missing ${command}.`);
      }
      if (!generatedApi.includes(`"name": "${command}"`)) {
        failures.push(`Generated API surface is missing ${command}.`);
      }
    }
  }

  if (rawParity < inventory.thresholds.failure) {
    failures.push(
      `Raw GUI/CLI parity ${(rawParity * 100).toFixed(1)}% is below failure threshold ${(inventory.thresholds.failure * 100).toFixed(1)}%.`
    );
  } else if (rawParity < inventory.thresholds.warning) {
    warnings.push(
      `Raw GUI/CLI parity ${(rawParity * 100).toFixed(1)}% is below warning threshold ${(inventory.thresholds.warning * 100).toFixed(1)}%.`
    );
  }

  const report = {
    version: '1.0.0',
    status: failures.length === 0 ? 'pass' : 'fail',
    inventoryVersion: inventory.version,
    thresholds: inventory.thresholds,
    guiActionCount: inventory.guiCapabilities.length,
    commandBackedGuiActions: commandBacked,
    rawParity,
    rawParityPercent: Number((rawParity * 100).toFixed(1)),
    effectiveParity,
    effectiveParityPercent: Number((effectiveParity * 100).toFixed(1)),
    orphanCommands,
    orphanGuiFeatures,
    deadSchemas,
    deadHandlers,
    duplicateImplementations,
    warnings,
    failures
  };

  return report;
}

function readDirectory(directory: string): string[] {
  return existsSync(directory) ? readdirSync(directory) : [];
}

function listSourceFiles(root: string): string[] {
  if (!existsSync(root)) return [];
  const entries = readdirSync(root);
  const files: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(root, entry);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      files.push(...listSourceFiles(fullPath));
      continue;
    }
    if (/\.(ts|tsx|js|mjs)$/.test(entry)) {
      files.push(fullPath);
    }
  }
  return files;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const checkOnly = process.argv.includes('--check');
  const report = evaluateArchitectureGovernance();
  const rendered = `${JSON.stringify(report, null, 2)}\n`;
  if (!checkOnly) {
    writeFileSync(outputPath, rendered);
  } else if (!existsSync(outputPath) || readFileSync(outputPath, 'utf8') !== rendered) {
    console.error('GUI-CLI-PARITY.json is stale. Run npm run generate:parity.');
    process.exit(1);
  }

  if (report.status !== 'pass') {
    console.error(JSON.stringify(report, null, 2));
    process.exit(1);
  }
  console.log(
    `Architecture governance PASS: ${report.rawParityPercent}% raw parity, ${report.effectiveParityPercent}% effective parity.`
  );
}
