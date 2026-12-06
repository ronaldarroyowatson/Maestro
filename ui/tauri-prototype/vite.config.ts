import { defineConfig } from "vite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const configDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: configDir,
  server: {
    host: "127.0.0.1",
    port: 5176,
    strictPort: true
  },
  build: {
    outDir: path.resolve(configDir, "dist"),
    emptyOutDir: true
  }
});

