import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { Ajv2020 } from 'ajv/dist/2020.js';
import { describe, expect, it } from 'vitest';
import { loadCommandSchemas } from '@otto/command-service';

const repoRoot = process.cwd();
const commandServiceRoot = path.resolve(repoRoot, '..', 'otto-command-service');

const domainCommandPrefix = /^maestro\.(registry|prompt|context|workbench|profile)\./;

describe('command architecture parity and compliance', () => {
  it('registers every Maestro domain manifest command in Otto command service', async () => {
    const manifest = JSON.parse(
      readFileSync(path.join(repoRoot, 'otto', 'maestro-commands.json'), 'utf8')
    ) as {
      commands: Array<{ id: string; commandServiceSchema: string; handler?: string }>;
    };
    const schemas = await loadCommandSchemas();
    const schemaNames = new Set(schemas.map((schema) => schema.name));
    const domainCommands = manifest.commands.filter((command) =>
      domainCommandPrefix.test(command.commandServiceSchema)
    );

    expect(domainCommands).toHaveLength(36);
    for (const command of domainCommands) {
      expect(schemaNames.has(command.commandServiceSchema), command.id).toBe(true);
      expect(command.handler, command.id).toMatch(/^maestroDomains\.mjs#/);
    }
  });

  it('gives every Maestro manifest command a handler source reference', () => {
    const manifest = JSON.parse(
      readFileSync(path.join(repoRoot, 'otto', 'maestro-commands.json'), 'utf8')
    ) as { commands: Array<{ id: string; handler?: string }> };

    for (const command of manifest.commands) {
      expect(command.handler, command.id).toBeTruthy();
      expect(command.handler, command.id).toMatch(/\.mjs#/);
    }
  });

  it('validates the Maestro command manifest against its required schema', () => {
    const schema = JSON.parse(
      readFileSync(path.join(repoRoot, 'otto', 'schemas', 'maestro-commands.schema.json'), 'utf8')
    );
    const manifest = JSON.parse(
      readFileSync(path.join(repoRoot, 'otto', 'maestro-commands.json'), 'utf8')
    );
    const validate = new Ajv2020().compile(schema);
    expect(validate(manifest), JSON.stringify(validate.errors)).toBe(true);
  });

  it('resolves every domain command to an Otto handler export', async () => {
    const schemas = await loadCommandSchemas();
    const domainSchemas = schemas.filter((schema) => domainCommandPrefix.test(schema.name));
    const handlerPath = path.join(commandServiceRoot, 'src', 'handlers', 'maestroDomains.mjs');
    const handlerSource = readFileSync(handlerPath, 'utf8');

    expect(domainSchemas).toHaveLength(36);
    for (const schema of domainSchemas) {
      expect(schema.routing.handlerModule).toBe('maestroDomains.mjs');
      expect(handlerSource).toContain(`export async function ${schema.routing.handlerExport}`);
    }
  });

  it('routes all GUI domain operations through OTTO_COMMAND_BASE', () => {
    const app = readFileSync(
      path.join(repoRoot, 'ui', 'maestro-shell', 'app.js'),
      'utf8'
    );

    expect(app).toContain('fetch(`${OTTO_COMMAND_BASE}/${commandName}`');
    expect(app).not.toMatch(/fetch\(`\/v1\/commands\/\$\{commandName\}`/);
    expect(app).not.toContain('replaceAll(`{{${variableInput.dataset.previewVariable}}}`');
    expect(app).toContain("postPromptCommand('maestro.prompt.render'");
  });

  it('routes runtime shell operations through runtime abstraction endpoints', () => {
    const app = readFileSync(
      path.join(repoRoot, 'ui', 'maestro-shell', 'app.js'),
      'utf8'
    );
    expect(app).toContain("runtimeRequest('/platform-info')");
    expect(app).toContain("runtimeRequest('/notify'");
    expect(app).toContain("runtimeRequest('/diagnostics/snapshot')");
    expect(app).toContain("runtimeRequest('/file/write'");
  });

  it('keeps direct Tauri vendor imports inside runtime adapters only', () => {
    const roots = [
      path.join(repoRoot, 'src'),
      path.join(repoRoot, 'ui'),
      path.join(repoRoot, 'scripts')
    ];
    const tauriImportPattern = /from\s+['"]@tauri-apps\/|require\(['"]@tauri-apps\//;
    const adapterRoot = path.join(repoRoot, 'src', 'runtime', 'adapters');

    const walk = (directory: string): string[] => {
      return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
        const fullPath = path.join(directory, entry.name);
        if (entry.isDirectory()) return walk(fullPath);
        return /\.(ts|tsx|js|mjs)$/.test(entry.name) ? [fullPath] : [];
      });

      it('routes Tauri prototype Otto workflows through runtime bridge resolution', () => {
        const source = readFileSync(
          path.join(repoRoot, 'ui', 'tauri-prototype', 'src', 'main.ts'),
          'utf8'
        );
        expect(source).toContain('resolveTauriOttoCommandBase()');
        expect(source).toContain('fetch(`${base}/otto/layout/get`)');
        expect(source).not.toContain('/v1/commands/');
      });

      it('uses full-shell desktop staging for Tauri packaging', () => {
        const config = readFileSync(
          path.join(repoRoot, 'src-tauri', 'tauri.conf.json'),
          'utf8'
        );
        expect(config).toContain('npm run tauri:desktop:stage');
        expect(config).toContain('../.tauri-desktop-dist');
      });

      it('hardens Tauri host with distribution gate, transactional updater, and shell policy controls', () => {
        const source = readFileSync(
          path.join(repoRoot, 'src-tauri', 'src', 'main.rs'),
          'utf8'
        );
        expect(source).toContain('runtime_distribution_gate_decide');
        expect(source).toContain('otto/distribution/trust/decide');
        expect(source).toContain('otto/release/trust/decide');
        expect(source).toContain('otto/install/transaction/begin');
        expect(source).toContain('otto/update/transaction/apply');
        expect(source).toContain('otto/install/transaction/abort');
        expect(source).toContain('otto/rollback/execute/state');
        expect(source).toContain('allowed_shell_commands');
        expect(source).toContain('only https/http/mailto URLs are permitted');
      });
    };

    for (const root of roots) {
      for (const filePath of walk(root)) {
        if (filePath.startsWith(adapterRoot)) continue;
        const source = readFileSync(filePath, 'utf8');
        expect(tauriImportPattern.test(source), path.relative(repoRoot, filePath)).toBe(false);
      }
    }
  });

  it('keeps the UI server free of private command gateways and domain stores', () => {
    const server = readFileSync(
      path.join(repoRoot, 'ui', 'maestro-shell', 'server.mjs'),
      'utf8'
    );

    expect(server).not.toContain("pathname.startsWith('/v1/commands/')");
    expect(server).not.toContain('CanonicalRegistryService');
    expect(server).not.toContain('PromptLibraryService');
    expect(server).not.toContain('ContextLibraryService');
    expect(server).not.toContain('WorkbenchService');
    expect(server).not.toMatch(/features\/(?:canonical-registry|prompt-engine|context-engine|workbench|agent-profile)/);
  });

  it('keeps UI domain command names synchronized with the Maestro manifest', () => {
    const app = readFileSync(
      path.join(repoRoot, 'ui', 'maestro-shell', 'app.js'),
      'utf8'
    );
    const manifest = JSON.parse(
      readFileSync(path.join(repoRoot, 'otto', 'maestro-commands.json'), 'utf8')
    ) as { commands: Array<{ commandServiceSchema: string }> };
    const manifestNames = new Set(manifest.commands.map((command) => command.commandServiceSchema));
    const staticGuiCommands = [
      ...app.matchAll(/post(?:Registry|Prompt|Context|Workbench|Profile)Command\('([^']+)'/g)
    ].map((match) => match[1]);

    expect(staticGuiCommands.length).toBeGreaterThan(0);
    for (const commandName of staticGuiCommands) {
      expect(manifestNames.has(commandName), commandName).toBe(true);
    }
  });

  it('keeps command schema files named after their command identities', () => {
    const schemaFiles = readdirSync(path.join(commandServiceRoot, 'src', 'schemas'))
      .filter((file) => file.startsWith('maestro.'))
      .sort();
    const requiredDomains = schemaFiles.filter((file) =>
      file.includes('registry') || file.includes('prompt') ||
      file.includes('context') || file.includes('workbench') || file.includes('profile')
    );
    expect(requiredDomains).toHaveLength(36);
  });
});
