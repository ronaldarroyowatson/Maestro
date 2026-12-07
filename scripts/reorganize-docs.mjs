import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const repoRoot = path.resolve(process.cwd());

const canonicalRoot = new Set([
  'readme.md',
  'MAESTRO_FOUNDATION.md',
  'PRODUCT_REQUIREMENTS.md',
  'ARCHITECTURE.md',
  'DESIGN_SYSTEM.md',
  'SECURITY.md',
  'AI_AGENT.md',
  'ROADMAP.md',
  'MAESTRO-DOMAIN-MODEL.md',
  'CHANGELOG.md',
  'CONTRIBUTING.md'
]);

const protectedDirectories = [
  path.join(repoRoot, 'docs', 'README.md'),
  path.join(repoRoot, 'docs', 'governance'),
  path.join(repoRoot, 'docs', 'adr'),
  path.join(repoRoot, 'docs', 'platform-notes'),
  path.join(repoRoot, 'features'),
  path.join(repoRoot, 'fixtures'),
  path.join(repoRoot, 'installer'),
  path.join(repoRoot, 'otto'),
  path.join(repoRoot, 'otto-ai-security-engine'),
  path.join(repoRoot, 'otto-history-engine'),
  path.join(repoRoot, 'otto-sandbox-engine'),
  path.join(repoRoot, '.github'),
  path.join(repoRoot, '.vscode')
];

function isProtected(filePath) {
  return protectedDirectories.some((directory) =>
    filePath === directory || filePath.startsWith(`${directory}${path.sep}`)
  );
}

function classifyDestination(filePath) {
  const relative = path.relative(repoRoot, filePath);
  const parts = relative.split(path.sep);
  const name = path.basename(filePath);
  const upper = name.toUpperCase();

  if (parts.length === 1 && canonicalRoot.has(name)) return null;
  if (isProtected(filePath)) return null;

  if (/PLATFORM-NOTES?|MACOS|WINDOWS|LINUX/.test(upper)) {
    return path.join(repoRoot, 'docs', 'platform-notes');
  }

  if (/DEPLOYMENT|INSTALLER|PACKAGING|DISTRIBUTION|SIGNING|RELEASE|RC1|UPDATE|RECOVERY|OTTO-TRUST|OTTO-TRANSACTION/.test(upper)) {
    return path.join(repoRoot, 'docs', 'deployment');
  }

  if (/RUNTIME|TAURI|DESKTOP|WORKBENCH|PARITY|SHELL/.test(upper)) {
    return path.join(repoRoot, 'docs', 'runtime');
  }

  if (/AUDIT|GAP-ANALYSIS|ASSESSMENT|READINESS|SCORECARD|VALIDATION|VERIFICATION|REPORT|CURRENT-STATE|COMPATIBILITY/.test(upper)) {
    return path.join(repoRoot, 'docs', 'audits');
  }

  if (/ARCHITECTURE|DOMAIN-MODEL|DOMAIN-DATA|ENTITY|CAPABILITY|CATALOG|BASELINE|MODEL|RESPONSIBILITY|SANDBOX|PERMISSION|THREAT/.test(upper)) {
    return path.join(repoRoot, 'docs', 'architecture');
  }

  if (/HANDOFF|PLAN|PHASE|MILESTONE|SPRINT|COMPLETION|JUSTIFICATION|RECOMMENDATION|BELLFORGE|PROJECT-VISION|IMPLEMENTATION|NEXT-|ROADMAP-PROGRESS|PROGRAM|BACKLOG|FUTURE|HISTORICAL|ARCHIVE/.test(upper)) {
    return path.join(repoRoot, 'docs', 'historical');
  }

  if (/GOVERNANCE|POLICY|LAW|STRATEGY|RECONCILIATION|MATRIX|CEC|INVENTORY/.test(upper)) {
    return path.join(repoRoot, 'docs', 'governance');
  }

  return path.join(repoRoot, 'docs', 'historical');
}

function listMarkdownFiles(directory) {
  const entries = fs.readdirSync(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === '.git') continue;
      files.push(...listMarkdownFiles(fullPath));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
      files.push(fullPath);
    }
  }
  return files;
}

const markdownFiles = listMarkdownFiles(repoRoot);
const moves = [];

for (const filePath of markdownFiles) {
  const destinationDirectory = classifyDestination(filePath);
  if (!destinationDirectory) continue;
  const destination = path.join(destinationDirectory, path.basename(filePath));
  if (destination !== filePath) moves.push({ from: filePath, to: destination });
}

const oldToNew = new Map(moves.map((move) => [move.from, move.to]));

function toPosix(value) {
  return value.split(path.sep).join('/');
}

function rewriteLinks(source, oldSource, newSource) {
  return source.replace(/(\[[^\]]*\]\()([^)]+)(\))/g, (match, prefix, target, suffix) => {
    const trimmed = target.trim();
    if (!trimmed || trimmed.startsWith('#') || /^(?:https?:|mailto:)/.test(trimmed)) {
      return match;
    }

    let oldTarget;
    if (trimmed.startsWith('D:/') || /^[A-Za-z]:[\\/]/.test(trimmed)) {
      oldTarget = path.resolve(trimmed.replace(/^D:\//, 'D:\\/'));
    } else {
      const oldSourceDirectory = path.dirname(oldSource);
      oldTarget = path.resolve(oldSourceDirectory, trimmed.split('#')[0]);
    }

    const newTarget = oldToNew.get(oldTarget);
    if (!newTarget) return match;

    const newSourceDirectory = path.dirname(newSource);
    const relative = path.relative(newSourceDirectory, newTarget).split(path.sep).join('/');
    const fragmentIndex = trimmed.indexOf('#');
    const fragment = fragmentIndex >= 0 ? trimmed.slice(fragmentIndex) : '';
    return `${prefix}${relative || path.basename(newTarget)}${fragment}${suffix}`;
  });
}

for (const move of moves) fs.mkdirSync(path.dirname(move.to), { recursive: true });

for (const filePath of markdownFiles) {
  const newSource = oldToNew.get(filePath) ?? filePath;
  let content = fs.readFileSync(filePath, 'utf8');
  content = rewriteLinks(content, filePath, newSource);
  fs.writeFileSync(filePath, content, 'utf8');
}

for (const move of moves) {
  fs.mkdirSync(path.dirname(move.to), { recursive: true });
  fs.renameSync(move.from, move.to);
  console.log(`${toPosix(path.relative(repoRoot, move.from))} -> ${toPosix(path.relative(repoRoot, move.to))}`);
}

const remainingMoves = moves.length;
if (remainingMoves > 0) {
  execFileSync('git', ['add', '-A'], { cwd: repoRoot, stdio: 'ignore' });
}

console.log(`Reorganization complete: ${remainingMoves} documents moved.`);
