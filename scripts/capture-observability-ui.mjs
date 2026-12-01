import fs from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, "..");
const outputDir = path.join(repoRoot, "docs", "validation-evidence", "observability");
const edgePath = process.env.EDGE_PATH
  ?? "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const debugPort = Number(process.env.EDGE_DEBUG_PORT || 9237);
const baseUrl = process.env.MAESTRO_UI_URL || "http://localhost:3000";

function sleep(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function waitForJson(url, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) return await response.json();
    } catch (error) {
      void error;
    }
    await sleep(100);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function connectToPage(url) {
  const socket = new WebSocket(url);
  const pending = new Map();
  let id = 0;
  const exceptions = [];

  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });

  socket.addEventListener("message", async (event) => {
    let raw = event.data;
    if (typeof raw !== "string") {
      raw = typeof raw.text === "function"
        ? await raw.text()
        : Buffer.from(raw).toString("utf8");
    }
    const message = JSON.parse(raw);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
      return;
    }
    if (message.method === "Runtime.exceptionThrown") {
      exceptions.push(message.params.exceptionDetails.text);
    }
  });

  function send(method, params = {}) {
    const requestId = ++id;
    socket.send(JSON.stringify({ id: requestId, method, params }));
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        pending.delete(requestId);
        reject(new Error(`CDP command timed out: ${method}`));
      }, 15000);
      pending.set(requestId, {
        resolve: (value) => {
          clearTimeout(timeout);
          resolve(value);
        },
        reject: (error) => {
          clearTimeout(timeout);
          reject(error);
        }
      });
    });
  }

  return { socket, send, exceptions };
}

async function waitForSelector(client, selector, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const result = await client.send("Runtime.evaluate", {
      expression: `Boolean(document.querySelector(${JSON.stringify(selector)}))`,
      returnByValue: true
    });
    if (result.result.value) return;
    await sleep(150);
  }
  throw new Error(`UI selector did not appear: ${selector}`);
}

async function capturePage(client, label, selector) {
  await client.send("Runtime.evaluate", {
    expression: `document.querySelector('[data-page="${label}"]').click()`,
    awaitPromise: true
  });
  await waitForSelector(client, selector);
  await sleep(750);
  const screenshot = await client.send("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: false
  });
  const file = path.join(outputDir, `${label.toLowerCase()}.png`);
  await fs.writeFile(file, Buffer.from(screenshot.data, "base64"));
  const state = await client.send("Runtime.evaluate", {
    expression: `({
      title: document.querySelector('#page-title')?.textContent,
      matchedElements: document.querySelectorAll(${JSON.stringify(selector)}).length,
      panelOverflow: (() => {
        const panel = document.querySelector('#panel-summary');
        return panel ? panel.scrollWidth > panel.clientWidth + 1 : false;
      })(),
      packageOverflowCount: (() => {
        if (${JSON.stringify(label)} !== 'Diagnostics') return 0;
        return Array.from(document.querySelectorAll('.diagnostic-package'))
          .filter((card) => card.scrollWidth > card.clientWidth + 1).length;
      })()
    })`,
    returnByValue: true
  });
  return { label, file, selector, ...state.result.value };
}

async function main() {
  await fs.mkdir(outputDir, { recursive: true });
  const browser = spawn(edgePath, [
    "--headless",
    "--disable-gpu",
    "--no-first-run",
    `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${path.join(process.env.TEMP || process.env.TMP || "C:\\Temp", "maestro-cdp-profile")}`,
    "--window-size=1600,1200",
    baseUrl
  ], { stdio: "ignore", windowsHide: true });

  try {
    const targets = await waitForJson(`http://127.0.0.1:${debugPort}/json/list`);
    const page = targets.find((target) => target.type === "page");
    if (!page) throw new Error("Edge did not expose a page target.");
    const client = await connectToPage(page.webSocketDebuggerUrl);
    console.log("PASS - Connected to Maestro browser target.");
    await client.send("Runtime.enable");
    await client.send("Page.enable");
    await client.send("Emulation.setDeviceMetricsOverride", {
      width: 1600,
      height: 1200,
      deviceScaleFactor: 1,
      mobile: false
    });
    await waitForSelector(client, "[data-page=\"Diagnostics\"]");
    console.log("PASS - Maestro UI controls rendered.");

    const captures = [];
    captures.push(await capturePage(client, "Diagnostics", ".diagnostic-package"));
    console.log("PASS - Diagnostics UI captured.");
    captures.push(await capturePage(client, "Telemetry", ".telemetry-card"));
    console.log("PASS - Telemetry UI captured.");
    captures.push(await capturePage(client, "Logs", ".settings-form"));
    console.log("PASS - Logs UI captured.");

    const uiState = await client.send("Runtime.evaluate", {
      expression: `({
        page: document.querySelector('#page-title')?.textContent,
        logControls: Boolean(document.querySelector('#log-search') && document.querySelector('#save-log-settings')),
        exceptions: ${JSON.stringify(client.exceptions)}
      })`,
      returnByValue: true
    });
    client.socket.close();

    const layoutIssues = captures.filter((capture) => capture.panelOverflow || capture.packageOverflowCount > 0);
    const evidence = {
      ok: client.exceptions.length === 0 && layoutIssues.length === 0,
      capturedAt: new Date().toISOString(),
      baseUrl,
      captures,
      layoutIssues,
      exceptions: client.exceptions,
      uiState: uiState.result.value
    };
    await fs.writeFile(path.join(outputDir, "validation.json"), JSON.stringify(evidence, null, 2), "utf8");
    console.log(evidence.ok
      ? "PASS - Observability UI screenshots captured without browser exceptions."
      : `FAIL - Browser exceptions: ${client.exceptions.join("; ")}`);
    if (!evidence.ok) process.exitCode = 1;
  } finally {
    if (!browser.killed) browser.kill();
  }
}

main().catch((error) => {
  console.error(`FAIL - ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
