import fs from 'node:fs';
import path from 'node:path';

const repoRoot = path.resolve(process.cwd());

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

const missing = [];
for (const filePath of listMarkdownFiles(repoRoot)) {
  const content = fs.readFileSync(filePath, 'utf8');
  const matches = content.matchAll(/(?<!!)\\[[^\\]]*\\]\\(([^)]+)\\)/g);
  for (const match of matches) {
    let target = match[1].trim();
    if (!target || target.startsWith('#') || /^(?:https?:|mailto:)/.test(target)) continue;
    target = target.split('#')[0];
    if (!target) continue;

    let resolved;
    if (/^[A-Za-z]:[\\/]/.test(target)) {
      resolved = path.resolve(target);
    } else {
      resolved = path.resolve(path.dirname(filePath), decodeURIComponent(target));
    }

    if (!fs.existsSync(resolved)) {
      missing.push({
        source: path.relative(repoRoot, filePath).split(path.sep).join('/'),
        target
      });
    }
  }
}

if (missing.length > 0) {
  for (const item of missing) {
    console.error(`Missing link: ${item.source} -> ${item.target}`);
  }
  process.exit(1);
}

console.log('Document link validation PASS.');
