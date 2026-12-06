import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, "..");
const outputRoot = path.join(repoRoot, ".tauri-desktop-dist");

const filesToCopy = [
  "ui/maestro-shell/index.html",
  "ui/maestro-shell/app.js",
  "ui/maestro-shell/styles.css",
  "ui/navigation/maestro-panels.json",
  "ui/settings/maestro-ui-settings.json",
  "otto/manifests/maestro-ui-contract.json",
  "src/runtime/adapters/tauri-web-global.js"
];

async function ensureParent(targetPath) {
  await fs.mkdir(path.dirname(targetPath), { recursive: true });
}

await fs.rm(outputRoot, { recursive: true, force: true });
await fs.mkdir(outputRoot, { recursive: true });

for (const relativePath of filesToCopy) {
  const source = path.join(repoRoot, relativePath);
  const target = path.join(outputRoot, relativePath);
  await ensureParent(target);
  await fs.copyFile(source, target);
}

const indexSource = path.join(outputRoot, "ui", "maestro-shell", "index.html");
const indexTarget = path.join(outputRoot, "index.html");
await fs.copyFile(indexSource, indexTarget);

console.log(`Staged Tauri full-shell frontend at ${outputRoot}`);

