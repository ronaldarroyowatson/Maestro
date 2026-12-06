const navItems = [
  'Runtime Status',
  'Workflow Builder',
  'Runtime Monitor',
  'Registry Browser',
  'Prompt Library',
  'Context Library',
  'Workbench',
  'Agent Profiles',
  'AI Center',
  'Node Graph',
  'Execution Timeline'
];

const settingsItems = [
  'Settings',
  'Diagnostics',
  'Logs',
  'Telemetry'
];

const nav = document.getElementById('nav');
const pageTitle = document.getElementById('page-title');
const panelSummary = document.getElementById('panel-summary');
const pageAction = document.getElementById('page-action');

let activePage = navItems[0];
let telemetryRefreshTimer = null;
let logEntries = [];
const tauriRuntimeBridge = globalThis.__MAESTRO_TAURI_BRIDGE__ || null;
let runtimeContext = {
  runtimeId: 'browser',
  target: 'browser',
  platform: 'unknown',
  architecture: 'unknown',
  runtimeVersion: 'unknown'
};
const OTTO_COMMAND_BASE = await resolveOttoCommandBase();
await bootstrapRuntimeContext();

async function resolveOttoCommandBase() {
  if (tauriRuntimeBridge?.ottoCommandBase) {
    try {
      return await tauriRuntimeBridge.ottoCommandBase();
    } catch (error) {
      console.warn('Tauri Otto command-base resolution failed; falling back to HTTP registration.', error);
    }
  }
  try {
    const response = await fetch('/runtime/otto-server-port.json', { cache: 'no-store' });
    if (response.ok) {
      const registration = await response.json();
      if (Number.isInteger(registration.port)) {
        return `http://127.0.0.1:${registration.port}/v1/commands`;
      }

      async function runtimeRequest(path, options = {}) {
        if (tauriRuntimeBridge) {
          const body = typeof options.body === 'string'
            ? (() => {
              try {
                return JSON.parse(options.body);
              } catch {
                return {};
              }
            })()
            : (options.body || {});
          if (path === '/platform-info' && tauriRuntimeBridge.platformInfo) {
            const info = await tauriRuntimeBridge.platformInfo();
            return {
              ok: true,
              runtimeId: info.runtime_id || 'tauri',
              target: info.target || 'tauri',
              platform: info.platform || 'unknown',
              architecture: info.architecture || 'unknown',
              runtimeVersion: info.runtime_version || 'tauri'
            };
          }
          if (path === '/notify' && tauriRuntimeBridge.notify) {
            return await tauriRuntimeBridge.notify(body.level || 'info', body.title || 'Maestro', body.message || '');
          }
          if (path === '/diagnostics/snapshot' && tauriRuntimeBridge.diagnosticsSnapshot) {
            return await tauriRuntimeBridge.diagnosticsSnapshot();
          }
          if (path === '/diagnostics/export' && tauriRuntimeBridge.diagnosticsExport) {
            return await tauriRuntimeBridge.diagnosticsExport(body.format || 'json');
          }
          if (path === '/file/write' && tauriRuntimeBridge.fileWrite) {
            return await tauriRuntimeBridge.fileWrite(body.path || '', body.content || '');
          }
        }
        const response = await fetch(`/runtime${path}`, options);
        const payload = await response.json().catch(() => ({ ok: false, error: 'Invalid runtime response.' }));
        if (!response.ok || payload.ok === false) {
          throw new Error(payload.error || `Runtime request failed with HTTP ${response.status}`);
        }
        return payload;
      }

      async function bootstrapRuntimeContext() {
        try {
          const info = await runtimeRequest('/platform-info');
          runtimeContext = {
            runtimeId: info.runtimeId || 'unknown',
            target: info.target || 'browser',
            platform: info.platform || 'unknown',
            architecture: info.architecture || 'unknown',
            runtimeVersion: info.runtimeVersion || 'unknown'
          };
        } catch (error) {
          console.warn('Runtime context unavailable; defaulting to browser assumptions.', error);
        }
      }
    }
  } catch (error) {
    console.warn('Otto port registration unavailable; using the preferred port.', error);
  }
  return 'http://127.0.0.1:7430/v1/commands';
}

function setPageAction(label, handler) {
  pageAction.hidden = !label;
  pageAction.textContent = label ?? '';
  pageAction.onclick = handler ?? null;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

let userLayout = {};

async function saveUserLayout() {
  const grid = document.querySelector('.content-grid');
  if (!grid) return;

  const panelOrder = Array.from(grid.querySelectorAll('[data-layout-id]'))
    .map((panel) => panel.dataset.layoutId);
  const collapsed = {};
  const sizes = {};

  grid.querySelectorAll('[data-layout-id]').forEach((panel) => {
    const id = panel.dataset.layoutId;
    collapsed[id] = panel.classList.contains('collapsed');
    sizes[id] = {
      width: panel.style.width || '',
      height: panel.style.height || ''
    };
  });

  userLayout = { panelOrder, collapsed, sizes };
  try {
    await fetch(`${OTTO_COMMAND_BASE}/otto/layout/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ layout: userLayout })
    });
  } catch (error) {
    console.error('Failed to save layout', error);
  }
}

function compactTextForPanel(panel) {
  if (panel.dataset.layoutId === 'runtime-health') return 'All runtime services healthy';
  if (panel.dataset.layoutId === 'node-graph') return 'Graph available';
  if (panel.dataset.layoutId === 'panel-summary') {
    const problemCount = panel.querySelectorAll('.tool-card-status.degraded, .tool-card-status.missing').length;
    if (problemCount > 0) return `${problemCount} resource issue(s) need attention`;
    const scan = panel.querySelector('.muted strong')?.textContent?.trim();
    if (scan) return `Last scan: ${scan} · All resources healthy`;
    return 'Summary available';
  }
  return 'Details available';
}

function shouldCollapsePanelByDefault(panel) {
  if (panel.dataset.layoutId === 'runtime-health') return true;
  if (panel.dataset.layoutId === 'node-graph') return true;
  if (panel.dataset.layoutId === 'panel-summary') {
    const heading = panel.querySelector(':scope > h2, :scope .panel-layout-header h2');
    const title = heading?.textContent?.trim() || '';
    return title.includes('AI Center') || title.includes('Discovery');
  }
  return false;
}

function updatePanelCompact(panel) {
  const compact = panel.querySelector(':scope > .panel-compact');
  const nextText = compactTextForPanel(panel);
  if (compact && compact.textContent !== nextText) {
    compact.textContent = nextText;
  }
}

function enhancePanel(panel) {
  if (!(panel instanceof HTMLElement) || panel.classList.contains('panel-layout-enhanced')) return;
  const heading = panel.querySelector(':scope > h2');
  if (!heading) return;

  panel.classList.add('panel-layout-enhanced');
  panel.draggable = true;
  panel.setAttribute('draggable', 'true');

  const header = document.createElement('div');
  header.className = 'panel-layout-header';
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'panel-toggle';
  toggle.textContent = 'Collapse';
  const dragHandle = document.createElement('button');
  dragHandle.type = 'button';
  dragHandle.className = 'panel-drag-handle';
  dragHandle.textContent = 'Drag';

  header.appendChild(heading);
  header.appendChild(dragHandle);
  header.appendChild(toggle);
  panel.insertBefore(header, panel.firstChild);

  const body = document.createElement('div');
  body.className = 'panel-body';
  while (header.nextSibling) {
    body.appendChild(header.nextSibling);
  }
  panel.appendChild(body);

  const compact = document.createElement('p');
  compact.className = 'panel-compact';
  compact.textContent = compactTextForPanel(panel);
  panel.appendChild(compact);

  if (
    userLayout.collapsed?.[panel.dataset.layoutId] === undefined &&
    shouldCollapsePanelByDefault(panel)
  ) {
    panel.classList.add('collapsed');
  }
  if (userLayout.collapsed?.[panel.dataset.layoutId]) {
    panel.classList.add('collapsed');
  }
  toggle.textContent = panel.classList.contains('collapsed') ? 'Expand' : 'Collapse';

  toggle.addEventListener('click', () => {
    const collapsed = panel.classList.toggle('collapsed');
    toggle.textContent = collapsed ? 'Expand' : 'Collapse';
    void saveUserLayout();
  });

  panel.addEventListener('mouseup', () => void saveUserLayout());
  panel.addEventListener('dragstart', (event) => {
    panel.classList.add('dragging');
    event.dataTransfer?.setData('text/plain', panel.dataset.layoutId || '');
  });
  panel.addEventListener('dragend', () => {
    panel.classList.remove('dragging');
    void saveUserLayout();
  });
  panel.addEventListener('dragover', (event) => event.preventEventDefault?.());
  panel.addEventListener('drop', (event) => {
    event.preventDefault();
    const grid = panel.parentElement;
    const dragging = grid?.querySelector('.panel.dragging');
    if (grid && dragging && dragging !== panel) {
      grid.insertBefore(dragging, panel);
      void saveUserLayout();
    }
  });
  panel.addEventListener('dragover', (event) => event.preventDefault());
}

function applyUserLayout() {
  const grid = document.querySelector('.content-grid');
  if (!grid) return;

  if (Array.isArray(userLayout.panelOrder)) {
    userLayout.panelOrder.forEach((id) => {
      const panel = grid.querySelector(`[data-layout-id="${CSS.escape(id)}"]`);
      if (panel) grid.appendChild(panel);
    });
  }

  grid.querySelectorAll('[data-layout-id]').forEach((panel) => {
    const id = panel.dataset.layoutId;
    if (userLayout.collapsed?.[id]) panel.classList.add('collapsed');
    const width = Number.parseFloat(userLayout.sizes?.[id]?.width || '');
    const height = Number.parseFloat(userLayout.sizes?.[id]?.height || '');
    if (width >= 280) panel.style.width = `${width}px`;
    if (height >= 120) panel.style.height = `${height}px`;
  });
}

async function loadUserLayout() {
  try {
    const response = await fetch(`${OTTO_COMMAND_BASE}/otto/layout/get`);
    const payload = await response.json();
    if (response.ok && payload.ok) {
      userLayout = payload.layout || {};
      applyUserLayout();
    }
  } catch (error) {
    console.error('Failed to load layout', error);
  }
}

async function restoreDefaultLayout() {
  try {
    await fetch(`${OTTO_COMMAND_BASE}/otto/layout/reset`, { method: 'POST' });
    userLayout = {};
    document.querySelectorAll('[data-layout-id]').forEach((panel) => {
      panel.classList.remove('collapsed');
      panel.style.width = '';
      panel.style.height = '';
    });
    await emitOttoNotification('success', 'settings', 'Layout restored', 'Default panel layout restored.');
  } catch (error) {
    await emitOttoNotification('error', 'settings', 'Layout reset failed', error.message);
  }
}

function initializeLayoutSystem() {
  document.querySelectorAll('.content-grid [data-layout-id]').forEach(enhancePanel);
  document.querySelectorAll('.content-grid [data-layout-id]').forEach((panel) => {
    panel.addEventListener('dragover', (event) => event.preventDefault());
  });
  void loadUserLayout();

  const observer = new MutationObserver(() => {
    document.querySelectorAll('.content-grid [data-layout-id]').forEach((panel) => {
      enhancePanel(panel);
      updatePanelCompact(panel);
    });
  });
  observer.observe(document.querySelector('.content-grid') || document.body, {
    childList: true,
    subtree: true
  });
}

function showToast(level, title, message) {
  const host = document.getElementById('otto-toast-host');
  if (!host) return;

  const toast = document.createElement('div');
  toast.className = `otto-toast ${escapeHtml(level)}`;
  toast.innerHTML = `
    <div>
      <strong>${escapeHtml(title)}</strong>
      <span>${escapeHtml(message)}</span>
    </div>
  `;
  host.appendChild(toast);
  window.setTimeout(() => toast.remove(), 5200);
}

async function emitOttoNotification(level, source, title, message) {
  showToast(level, title, message);
  try {
    await runtimeRequest('/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ level, title, message })
    });
  } catch (error) {
    console.error('Failed to emit runtime notification', error);
  }
  try {
    await fetch(`${OTTO_COMMAND_BASE}/otto/notification/emit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ level, source, title, message })
    });
  } catch (error) {
    console.error('Failed to persist Otto notification', error);
  }
}

async function persistRuntimeExport(fileName, content) {
  try {
    const extension = fileName.endsWith('.csv') ? 'csv' : fileName.endsWith('.json') ? 'json' : 'txt';
    const result = await runtimeRequest('/file/write', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        path: `exports/${fileName}`,
        content
      })
    });
    return { persisted: true, path: result.path, extension };
  } catch {
    return { persisted: false, path: null, extension: null };
  }
}

async function ottoRequest(path, options = {}) {
  const response = await fetch(`${OTTO_COMMAND_BASE}${path}`, options);
  const payload = await response.json();
  if (!response.ok || payload.ok === false) {
    throw new Error(payload.error || `Otto request failed with HTTP ${response.status}`);
  }
  return payload;
}

function postOptions(body = {}) {
  return {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  };
}

function formatStatus(value) {
  const normalized = String(value || 'not-run').toLowerCase();
  return `<span class="status-badge ${escapeHtml(normalized)}">${escapeHtml(normalized)}</span>`;
}

function stopTelemetryRefresh() {
  if (telemetryRefreshTimer !== null) {
    window.clearInterval(telemetryRefreshTimer);
    telemetryRefreshTimer = null;
  }
}

function renderGenericPage(label) {
  stopTelemetryRefresh();
  activePage = label;
  pageTitle.textContent = label;
  setPageAction(null);
  panelSummary.innerHTML = `
    <h2>${escapeHtml(label)}</h2>
    <p class="muted">View selected in the active Maestro runtime shell.</p>
    <p>This section is registered by the Maestro contract and is awaiting a feature-specific implementation.</p>
  `;
}

async function runDiscovery() {
  pageAction.disabled = true;
  pageAction.textContent = 'Scanning...';
  panelSummary.innerHTML = `
    <h2>Scanning local AI resources</h2>
    <p class="muted">Ollama, LM Studio, models, MCP servers, endpoints, repositories, and runtime processes are being inspected.</p>
  `;

  try {
    const response = await fetch(`${OTTO_COMMAND_BASE}/ai/discovery/scan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}'
    });
    const payload = await response.json();
    await emitOttoNotification(
      payload.ok ? 'success' : 'warning',
      'install-status',
      payload.ok ? 'Installation verified' : 'Installation needs attention',
      payload.ok
        ? 'Required artifacts and Otto lifecycle checks passed.'
        : `Missing artifacts: ${payload.missing?.length ?? 0}.`
    );
    if (!response.ok || !payload.ok) {
      throw new Error(payload.error || 'AI discovery failed');
    }

    await emitOttoNotification(
      'success',
      'ai-center',
      'Local AI scan complete',
      `Found ${payload.resourceCount} resources and saved ${payload.registryCount} inventory entries.`
    );

    const resourceRows = payload.resources.length
      ? payload.resources.map((resource) => `
          <div class="discovery-resource">
            <div>
              <strong>${escapeHtml(resource.name)}</strong>
              <small>${escapeHtml(resource.type)} · ${escapeHtml(resource.status)}</small>
            </div>
            <code>${escapeHtml(resource.path || 'No path')}</code>
          </div>
        `).join('')
      : '<p class="muted">No local AI resources detected. This result confirms the discovery scan ran successfully.</p>';

    panelSummary.innerHTML = `
      <h2>Discovery results</h2>
      <p class="muted">Scanned: <strong>${escapeHtml(payload.scannedAt)}</strong></p>
      <div class="summary-list">
        <div><span>Resources</span><strong>${payload.resourceCount}</strong></div>
        <div><span>Registry entries</span><strong>${payload.registryCount}</strong></div>
        <div><span>Graph nodes</span><strong>${payload.graphNodeCount}</strong></div>
        <div><span>Graph edges</span><strong>${payload.graphEdgeCount}</strong></div>
      </div>
      <div class="discovery-results">${resourceRows}</div>
    `;
  } catch (error) {
    await emitOttoNotification('error', 'ai-center', 'AI discovery failed', error.message);
    panelSummary.innerHTML = `
      <h2>Discovery failed</h2>
      <p>${escapeHtml(error.message)}</p>
    `;
  } finally {
    pageAction.disabled = false;
    pageAction.textContent = 'Rescan local machine';
  }
}

function formatBytes(value) {
  const bytes = Number(value);
  if (!Number.isFinite(bytes) || bytes <= 0) return 'Unknown';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

function readableMetadata(metadata) {
  return Object.entries(metadata ?? {})
    .filter(([key, value]) => key !== 'details' && value !== undefined && value !== null)
    .map(([key, value]) => `
      <div><span>${escapeHtml(key)}</span><strong>${escapeHtml(typeof value === 'object' ? JSON.stringify(value) : value)}</strong></div>
    `).join('');
}

async function renderAiCenter() {
  activePage = 'AI Center';
  pageTitle.textContent = 'AI Center';
  setPageAction('Rescan local machine', runDiscoveryFromCenter);
  panelSummary.innerHTML = `
    <h2>Loading AI Center</h2>
    <p class="muted">Reading persisted local discovery inventory.</p>
  `;

  try {
    const response = await fetch(`${OTTO_COMMAND_BASE}/ai/discovery/inventory`);
    const inventory = await response.json();
    if (!response.ok || !inventory.ok) {
      throw new Error(inventory.error || 'Unable to read AI inventory');
    }

    if (!inventory.nodes?.length) {
      panelSummary.innerHTML = `
        <h2>AI Center</h2>
        <p class="muted">No discovery data is saved yet.</p>
        <p>Run a local scan to populate the AI inventory.</p>
      `;
      return;
    }

    const cards = inventory.nodes.map((node) => `
      <button class="tool-card" type="button" data-resource-id="${escapeHtml(node.id)}">
        <span class="tool-card-status ${escapeHtml(node.status)}"></span>
        <div>
          <strong>${escapeHtml(node.name)}</strong>
          <small>${escapeHtml(node.type)} · ${escapeHtml(node.status)}</small>
        </div>
      </button>
    `).join('');

    panelSummary.innerHTML = `
      <h2>AI Center</h2>
      <p>Local runtimes, models, MCP servers, repositories, and endpoints in one persistent inventory.</p>
      <p class="muted">Persisted scan: <strong>${escapeHtml(inventory.scannedAt || 'Unknown')}</strong></p>
      <div class="summary-list">
        <div><span>Inventory entries</span><strong>${inventory.nodes.length}</strong></div>
        <div><span>Discovered resources</span><strong>${inventory.resourceCount}</strong></div>
      </div>
      <div class="tool-card-grid">${cards}</div>
      <article id="tool-detail" class="tool-detail">
        <p class="muted">Select an item to view details.</p>
      </article>
    `;

    panelSummary.querySelectorAll('.tool-card').forEach((card) => {
      card.addEventListener('click', () => {
        const node = inventory.nodes.find((item) => item.id === card.dataset.resourceId);
        if (!node) return;

        const sizeBytes = node.metadata?.sizeBytes ?? node.metadata?.modelSizeBytes;
        const detail = document.getElementById('tool-detail');
        detail.innerHTML = `
          <h3>${escapeHtml(node.name)}</h3>
          <div class="summary-list">
            <div><span>Type</span><strong>${escapeHtml(node.type)}</strong></div>
            <div><span>Status</span><strong>${escapeHtml(node.status)}</strong></div>
            <div><span>Location</span><strong>${escapeHtml(node.path || 'Not reported')}</strong></div>
            <div><span>Disk usage</span><strong>${sizeBytes ? formatBytes(sizeBytes) : 'Unknown / not reported'}</strong></div>
            <div><span>Memory usage</span><strong>Not reported by discovery</strong></div>
            <div><span>Last seen</span><strong>${escapeHtml(node.lastSeen || 'Unknown')}</strong></div>
          </div>
          ${readableMetadata(node.metadata)}
        `;
      });
    });
  } catch (error) {
    panelSummary.innerHTML = `
      <h2>AI Center unavailable</h2>
      <p>${escapeHtml(error.message)}</p>
    `;
  }
}

async function runDiscoveryFromCenter() {
  await runDiscovery();
  await renderAiCenter();
}

function renderSettingsLayout() {
  activePage = 'Settings';
  pageTitle.textContent = 'Settings';
  setPageAction(null);
  panelSummary.innerHTML = `
    <h2>Layout Settings</h2>
    <p>Control panel order, size, collapse state, and saved layout preferences.</p>
    <div class="settings-actions">
      <button id="save-layout" class="primary" type="button">Save Layout</button>
      <button id="restore-layout" type="button">Restore Saved Layout</button>
      <button id="reset-layout" type="button">Restore Default Layout</button>
    </div>
  `;

  document.getElementById('save-layout')?.addEventListener('click', async () => {
    await saveUserLayout();
    await emitOttoNotification('success', 'settings', 'Layout saved', 'Your panel layout has been saved.');
  });
  document.getElementById('restore-layout')?.addEventListener('click', async () => {
    await loadUserLayout();
    await emitOttoNotification('success', 'settings', 'Layout restored', 'Your saved panel layout was restored.');
  });
  document.getElementById('reset-layout')?.addEventListener('click', restoreDefaultLayout);
}

async function verifyAndRepairInstall() {
  pageAction.disabled = true;
  pageAction.textContent = 'Verifying...';
  panelSummary.innerHTML = `
    <h2>Verifying installation</h2>
    <p class="muted">Checking required runtime artifacts and Otto lifecycle state.</p>
  `;

  try {
    const response = await fetch(`${OTTO_COMMAND_BASE}/maestro/repair`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ verifyOnly: false })
    });
    const payload = await response.json();
    panelSummary.innerHTML = `
      <h2>${payload.ok ? 'Installation healthy' : 'Installation needs attention'}</h2>
      <p>${payload.ok ? 'Required artifacts and Otto lifecycle checks passed.' : escapeHtml(payload.error || 'Verification found missing or incomplete install artifacts.')}</p>
      <div class="summary-list">
        <div><span>Mode</span><strong>${escapeHtml(payload.mode || 'repair')}</strong></div>
        <div><span>Missing artifacts</span><strong>${payload.missing?.length ?? 0}</strong></div>
      </div>
    `;
  } catch (error) {
    panelSummary.innerHTML = `
      <h2>Verification failed</h2>
      <p>${escapeHtml(error.message)}</p>
    `;
  } finally {
    pageAction.disabled = false;
    pageAction.textContent = 'Verify & Repair';
  }
}

async function renderLogs() {
  stopTelemetryRefresh();
  activePage = 'Logs';
  pageTitle.textContent = 'Logs';
  setPageAction('Refresh logs', renderLogs);
  panelSummary.innerHTML = `
    <h2>Otto Notifications and Logs</h2>
    <p class="muted">Loading persisted Otto feedback entries.</p>
  `;

  try {
    const [logs, policy] = await Promise.all([
      ottoRequest('/otto/notification/list?limit=500'),
      ottoRequest('/otto/logs/settings/get')
    ]);
    logEntries = logs.entries ?? [];
    const settings = policy.settings;
    panelSummary.innerHTML = `
      <div class="view-heading">
        <div>
          <h2>Otto Notifications and Logs</h2>
          <p class="muted">Search, filter, export, and retain persisted Otto feedback.</p>
        </div>
        <div class="button-row">
          <button id="logs-export-csv" type="button">Export CSV</button>
          <button id="logs-download" class="primary" type="button">Download</button>
        </div>
      </div>
      <div class="filter-bar">
        <label>Severity
          <select id="log-severity-filter">
            <option value="">All severities</option>
            <option value="info">Info</option>
            <option value="success">Success</option>
            <option value="warning">Warning</option>
            <option value="error">Error</option>
          </select>
        </label>
        <label>Source
          <input id="log-source-filter" type="search" placeholder="Filter source" />
        </label>
        <label>Search
          <input id="log-search" type="search" placeholder="Title or message" />
        </label>
      </div>
      <div class="log-result-count" id="log-result-count"></div>
      <div class="discovery-results log-list" id="log-list"></div>
      <section class="settings-form">
        <h3>Retention and Rotation</h3>
        <div class="form-grid">
          <label>Max Log File Size (MB)
            <input id="log-max-size" type="number" min="1" max="1024" value="${Number(settings.maxLogFileSizeMb)}" />
          </label>
          <label>Max Log Entries
            <input id="log-max-entries" type="number" min="100" max="1000000" value="${Number(settings.maxLogEntries)}" />
          </label>
          <label>Retention Duration (Days)
            <input id="log-retention-days" type="number" min="1" max="3650" value="${Number(settings.retentionDays)}" />
          </label>
          <label>Rotation Policy
            <select id="log-rotation-policy">
              ${['size', 'daily', 'weekly'].map((value) => `<option value="${value}" ${settings.rotationPolicy === value ? 'selected' : ''}>${value}</option>`).join('')}
            </select>
          </label>
          <label>Compression Policy
            <select id="log-compression-policy">
              ${['none', 'gzip'].map((value) => `<option value="${value}" ${settings.compressionPolicy === value ? 'selected' : ''}>${value}</option>`).join('')}
            </select>
          </label>
        </div>
        <button id="save-log-settings" class="primary" type="button">Save Log Settings</button>
      </section>
    `;
    const renderFilteredLogs = () => {
      const severity = document.getElementById('log-severity-filter').value;
      const source = document.getElementById('log-source-filter').value.trim().toLowerCase();
      const search = document.getElementById('log-search').value.trim().toLowerCase();
      const filtered = logEntries.filter((entry) =>
        (!severity || entry.level === severity) &&
        (!source || String(entry.source).toLowerCase().includes(source)) &&
        (!search || `${entry.title} ${entry.message}`.toLowerCase().includes(search))
      );
      document.getElementById('log-result-count').textContent = `${filtered.length} of ${logEntries.length} entries`;
      document.getElementById('log-list').innerHTML = filtered.length
        ? filtered.map((entry) => `
            <div class="log-row ${escapeHtml(entry.level)}">
              <div>
                <strong>${escapeHtml(entry.title)}</strong>
                <small>${escapeHtml(entry.level)} · ${escapeHtml(entry.source)} · ${escapeHtml(entry.timestamp)}</small>
              </div>
              <p>${escapeHtml(entry.message)}</p>
            </div>
          `).join('')
        : '<p class="muted">No log entries match the current filters.</p>';
      return filtered;
    };
    ['log-severity-filter', 'log-source-filter', 'log-search'].forEach((id) => {
      document.getElementById(id).addEventListener('input', renderFilteredLogs);
      document.getElementById(id).addEventListener('change', renderFilteredLogs);
    });
    document.getElementById('logs-export-csv').addEventListener('click', () => exportLogs('csv'));
    document.getElementById('logs-download').addEventListener('click', () => exportLogs('jsonl'));
    document.getElementById('save-log-settings').addEventListener('click', async (event) => {
      event.currentTarget.disabled = true;
      try {
        await ottoRequest('/otto/logs/settings/save', postOptions({
          settings: {
            maxLogFileSizeMb: Number(document.getElementById('log-max-size').value),
            maxLogEntries: Number(document.getElementById('log-max-entries').value),
            retentionDays: Number(document.getElementById('log-retention-days').value),
            rotationPolicy: document.getElementById('log-rotation-policy').value,
            compressionPolicy: document.getElementById('log-compression-policy').value
          }
        }));
        await emitOttoNotification('success', 'logs', 'Log settings saved', 'Retention and rotation policy updated.');
      } catch (error) {
        await emitOttoNotification('error', 'logs', 'Log settings failed', error.message);
      } finally {
        event.currentTarget.disabled = false;
      }
    });
    renderFilteredLogs();
  } catch (error) {
    await emitOttoNotification('error', 'logs', 'Log load failed', error.message);
    panelSummary.innerHTML = `<h2>Logs unavailable</h2><p>${escapeHtml(error.message)}</p>`;
  }
}

async function exportLogs(format) {
  try {
    const result = await ottoRequest('/otto/logs/export', postOptions({
      format,
      severity: document.getElementById('log-severity-filter').value,
      source: document.getElementById('log-source-filter').value,
      search: document.getElementById('log-search').value,
      limit: 500
    }));
    const persisted = await persistRuntimeExport(result.fileName, result.content);
    if (persisted.persisted) {
      await emitOttoNotification('success', 'logs', 'Log export saved', `Saved runtime export to ${persisted.path}.`);
      return;
    }
    const blob = new Blob([result.content], { type: result.mimeType });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = result.fileName;
    anchor.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    await emitOttoNotification('error', 'logs', 'Log export failed', error.message);
  }
}

async function runDiagnosticPackages(packageIds) {
  await ottoRequest('/otto/diagnostics/run', postOptions({ packageIds }));
  await renderDiagnostics();
  await emitOttoNotification(
    packageIds.length ? 'success' : 'info',
    'diagnostics',
    'Diagnostics completed',
    `${packageIds.length || 'All'} diagnostic package(s) executed.`
  );
}

async function attemptInstallRepair(packageId) {
  try {
    await ottoRequest('/otto/diagnostics/repair', postOptions({ packageId }));
    await renderDiagnostics();
    await emitOttoNotification('success', 'diagnostics', 'Repair attempt completed', 'Install Status repair attempt was recorded.');
  } catch (error) {
    await emitOttoNotification('error', 'diagnostics', 'Repair attempt failed', error.message);
  }
}

async function exportRuntimeDiagnosticsSnapshot() {
  try {
    const snapshot = await runtimeRequest('/diagnostics/snapshot');
    const fileName = `runtime-diagnostics-${new Date().toISOString().replaceAll(':', '-').replaceAll('.', '-')}.json`;
    const content = JSON.stringify(snapshot.snapshot, null, 2);
    const persisted = await persistRuntimeExport(fileName, content);
    if (persisted.persisted) {
      await emitOttoNotification('success', 'diagnostics', 'Runtime diagnostics exported', `Saved runtime diagnostics to ${persisted.path}.`);
      return;
    }
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    await emitOttoNotification('error', 'diagnostics', 'Runtime diagnostics export failed', error.message);
  }
}

async function renderDiagnostics() {
  stopTelemetryRefresh();
  activePage = 'Diagnostics';
  pageTitle.textContent = 'Diagnostics';
  panelSummary.classList.add('diagnostics-panel');
  panelSummary.style.gridColumn = '1 / -1';
  panelSummary.style.height = 'auto';
  panelSummary.style.width = '100%';
  panelSummary.style.resize = 'none';
  panelSummary.style.overflow = 'visible';
  setPageAction('Run All', () => runDiagnosticPackages([]));
  panelSummary.innerHTML = '<h2>Diagnostics</h2><p class="muted">Loading installed Otto diagnostic packages.</p>';

  try {
    const { packages, availablePackages = [] } = await ottoRequest('/otto/diagnostics/packages');
    const installStatusPackage = packages.find((item) => item.packageId === 'otto.diagnostics.install-status');
    const rows = packages.map((item) => `
      <article class="diagnostic-package">
        <input class="diagnostic-select" type="checkbox" value="${escapeHtml(item.packageId)}" aria-label="Select ${escapeHtml(item.packageName)}" />
        <div class="diagnostic-package-main">
          <div class="diagnostic-package-title">
            <div>
              <h3>${escapeHtml(item.packageName)}</h3>
              <small>v${escapeHtml(item.version)}</small>
            </div>
            ${formatStatus(item.status)}
          </div>
          <p>${escapeHtml(item.description)}</p>
          <div class="diagnostic-meta">
            <span>Last run: <strong>${escapeHtml(item.lastRun || 'Never')}</strong></span>
            <span>Duration: <strong>${item.lastResult?.executionDuration ?? '—'}${item.lastResult ? ' ms' : ''}</strong></span>
          </div>
          ${item.lastResult ? `<p class="diagnostic-message">${escapeHtml(item.lastResult.message)}${item.lastResult.recommendation ? ` Recommendation: ${escapeHtml(item.lastResult.recommendation)}` : ''}</p>` : ''}
        </div>
        <div class="package-actions">
          <button class="run-package primary" type="button" data-package-id="${escapeHtml(item.packageId)}">Run</button>
          ${item.packageId === 'otto.diagnostics.install-status'
            ? `<button class="repair-package" type="button" data-package-id="${escapeHtml(item.packageId)}">Repair</button>`
            : ''}
          <button class="update-package" type="button" data-package-id="${escapeHtml(item.packageId)}">Update</button>
        </div>
      </article>
    `).join('');
    const installHistoryRows = (installStatusPackage?.repairHistory ?? []).length
      ? installStatusPackage.repairHistory.map((entry) => `
          <div class="discovery-resource">
            <div>
              <strong>${escapeHtml(entry.repaired ? 'Repair succeeded' : 'Repair attempted')}</strong>
              <small>${escapeHtml(entry.status)} · ${escapeHtml(entry.attemptedAt)} · mode=${escapeHtml(entry.mode || 'repair')}</small>
            </div>
            <code>${escapeHtml(entry.error || (entry.missing?.length ? `Missing: ${entry.missing.join(', ')}` : 'No missing artifacts reported.'))}</code>
          </div>
        `).join('')
      : '<p class="muted">No repair attempts have been recorded yet.</p>';
    panelSummary.innerHTML = `
      <div class="view-heading">
        <div>
          <h2>Installed Diagnostic Packages</h2>
          <p class="muted">${packages.length} Otto packages available for live validation.</p>
        </div>
        <div class="button-row">
          <button id="diagnostics-run-selected" class="primary" type="button">Run Selected</button>
          <button id="diagnostics-run-all" type="button">Run All</button>
          <button id="diagnostics-export-runtime" type="button">Export Runtime Diagnostics</button>
          <button id="diagnostics-install" type="button">Install Package</button>
          <button id="diagnostics-update" type="button">Update Package</button>
          <button id="diagnostics-remove" type="button">Remove Package</button>
        </div>
      </div>
      <div class="diagnostic-list">${rows || '<p class="muted">No diagnostic packages are installed.</p>'}</div>
      <section class="settings-form">
        <h3>Install Status Scan and Repair Activity</h3>
        <p class="muted">All install scans and repair attempts appear here so users can review outcomes in one window.</p>
        <div class="discovery-results">${installHistoryRows}</div>
      </section>
    `;
    panelSummary.querySelectorAll('.run-package').forEach((button) =>
      button.addEventListener('click', () => runDiagnosticPackages([button.dataset.packageId]))
    );
    panelSummary.querySelectorAll('.update-package').forEach((button) =>
      button.addEventListener('click', () => updateDiagnosticPackage([button.dataset.packageId]))
    );
    panelSummary.querySelectorAll('.repair-package').forEach((button) =>
      button.addEventListener('click', () => attemptInstallRepair(button.dataset.packageId))
    );
    document.getElementById('diagnostics-run-selected').addEventListener('click', () => {
      const selected = selectedDiagnosticPackages();
      if (selected.length === 0) {
        showToast('warning', 'Select a package', 'Select at least one diagnostic package to run.');
        return;
      }
      void runDiagnosticPackages(selected);
    });
    document.getElementById('diagnostics-run-all').addEventListener('click', () => runDiagnosticPackages([]));
    document.getElementById('diagnostics-export-runtime').addEventListener('click', exportRuntimeDiagnosticsSnapshot);
    document.getElementById('diagnostics-install').addEventListener('click', () => installDiagnosticPackage(availablePackages));
    document.getElementById('diagnostics-update').addEventListener('click', () => updateDiagnosticPackage(selectedDiagnosticPackages()));
    document.getElementById('diagnostics-remove').addEventListener('click', removeDiagnosticPackages);
  } catch (error) {
    panelSummary.innerHTML = `<h2>Diagnostics unavailable</h2><p>${escapeHtml(error.message)}</p>`;
  }
}

function selectedDiagnosticPackages() {
  return Array.from(document.querySelectorAll('.diagnostic-select:checked')).map((input) => input.value);
}

async function installDiagnosticPackage(availablePackages) {
  if (availablePackages.length === 0) {
    showToast('info', 'All packages installed', 'Remove a package before installing it again from the Otto catalog.');
    return;
  }
  const packageId = window.prompt(
    `Available package IDs:\n${availablePackages.map((item) => `${item.packageId} (${item.packageName})`).join('\n')}`,
    availablePackages[0].packageId
  );
  if (!packageId) return;
  try {
    const catalogPackage = availablePackages.find((item) => item.packageId === packageId.trim());
    if (!catalogPackage) throw new Error('Select a package ID from the available Otto catalog.');
    await ottoRequest('/otto/diagnostics/install', postOptions({ packageId: catalogPackage.packageId }));
    await renderDiagnostics();
    await emitOttoNotification('success', 'diagnostics', 'Package installed', catalogPackage.packageName);
  } catch (error) {
    await emitOttoNotification('error', 'diagnostics', 'Install failed', error.message);
  }
}

async function updateDiagnosticPackage(packageIds) {
  if (packageIds.length === 0) {
    showToast('warning', 'Select a package', 'Select a diagnostic package to update.');
    return;
  }
  try {
    await Promise.all(packageIds.map((packageId) =>
      ottoRequest('/otto/diagnostics/update', postOptions({ packageId }))
    ));
    await renderDiagnostics();
    await emitOttoNotification('success', 'diagnostics', 'Packages updated', `${packageIds.length} package(s) updated.`);
  } catch (error) {
    await emitOttoNotification('error', 'diagnostics', 'Update failed', error.message);
  }
}

async function removeDiagnosticPackages() {
  const packageIds = selectedDiagnosticPackages();
  if (packageIds.length === 0) {
    showToast('warning', 'Select a package', 'Select at least one diagnostic package to remove.');
    return;
  }
  if (!window.confirm(`Remove ${packageIds.length} diagnostic package(s)?`)) return;
  try {
    for (const packageId of packageIds) {
      await ottoRequest('/otto/diagnostics/remove', postOptions({ packageId }));
    }
    await renderDiagnostics();
    await emitOttoNotification('success', 'diagnostics', 'Packages removed', `${packageIds.length} package(s) removed.`);
  } catch (error) {
    await emitOttoNotification('error', 'diagnostics', 'Remove failed', error.message);
  }
}

async function renderTelemetry() {
  stopTelemetryRefresh();
  activePage = 'Telemetry';
  pageTitle.textContent = 'Telemetry';
  setPageAction('Refresh now', renderTelemetry);
  panelSummary.innerHTML = '<h2>Live Telemetry</h2><p class="muted">Collecting Otto runtime and host metrics.</p>';
  await refreshTelemetry();
  telemetryRefreshTimer = window.setInterval(refreshTelemetry, 5000);
}

async function refreshTelemetry() {
  if (activePage !== 'Telemetry') return;
  try {
    const snapshot = await ottoRequest('/otto/telemetry/snapshot');
    panelSummary.innerHTML = `
      <div class="view-heading">
        <div>
          <h2>Live Telemetry</h2>
          <p class="muted">Auto-refreshes every 5 seconds · Collected ${escapeHtml(snapshot.collectedAt)}</p>
        </div>
        <span class="live-indicator"><i></i> Live</span>
      </div>
      <div class="telemetry-grid">
        ${telemetryCard('Network', [
          ['Connected State', snapshot.network.connected ? 'Connected' : 'Disconnected'],
          ['Download Speed', `${Number(snapshot.network.downloadSpeed).toFixed(1)} Mbps`],
          ['Upload Speed', `${Number(snapshot.network.uploadSpeed).toFixed(1)} Mbps`],
          ['Latency', `${Number(snapshot.network.latency).toFixed(0)} ms`]
        ])}
        ${telemetryCard('CPU', [
          ['Utilization', `${Number(snapshot.cpu.utilization).toFixed(1)}%`],
          ['Core Count', snapshot.cpu.coreCount],
          ['Load', Number(snapshot.cpu.load).toFixed(2)]
        ])}
        ${telemetryCard('Memory', [
          ['Total RAM', formatBytes(snapshot.memory.total)],
          ['Used RAM', formatBytes(snapshot.memory.used)],
          ['Available RAM', formatBytes(snapshot.memory.available)]
        ])}
        ${telemetryCard('Storage', [
          ['Total Capacity', formatBytes(snapshot.storage.total)],
          ['Used Capacity', formatBytes(snapshot.storage.used)],
          ['Available Capacity', formatBytes(snapshot.storage.available)]
        ])}
        ${telemetryCard('GPU', [
          ['GPU Name', snapshot.gpu.name],
          ['VRAM Total', formatBytes(snapshot.gpu.vramTotal)],
          ['VRAM Used', formatBytes(snapshot.gpu.vramUsed)]
        ])}
        ${telemetryCard('Runtime', [
          ['Running Agents', snapshot.runtime.runningAgents],
          ['Running Workflows', snapshot.runtime.runningWorkflows],
          ['Active Models', snapshot.runtime.activeModels]
        ])}
      </div>
    `;
  } catch (error) {
    stopTelemetryRefresh();
    panelSummary.innerHTML = `<h2>Telemetry unavailable</h2><p>${escapeHtml(error.message)}</p>`;
  }
}

function telemetryCard(title, metrics) {
  return `
    <article class="telemetry-card">
      <h3>${escapeHtml(title)}</h3>
      <dl>
        ${metrics.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join('')}
      </dl>
    </article>
  `;
}

function renderNav(navContract) {
  const contractEntries = Array.isArray(navContract?.entries) ? navContract.entries : [];
  const contractLabels = contractEntries
    .filter((entry) => entry.id !== 'maestro.ai-discovery')
    .map((entry) => entry.label)
    .filter((label, index, labels) => labels.indexOf(label) === index);
  const contractSettings = contractLabels.filter((label) =>
    ['Settings', 'Diagnostics', 'Logs', 'Telemetry'].includes(label)
  );
  const contractProduct = contractLabels.filter((label) => !contractSettings.includes(label));

  const productItems = contractProduct.length > 0 ? contractProduct : navItems;
  const settingsItemsForShell = contractSettings.length > 0 ? contractSettings : settingsItems;

  const renderGroup = (items, label) => `
    <p class="nav-group" id="nav-${escapeHtml(label.toLowerCase())}">${escapeHtml(label)}</p>
    ${items.map((item) => `<button class="nav-item" type="button" data-page="${escapeHtml(item)}" aria-current="false">${escapeHtml(item)}</button>`).join('')}
  `;

  nav.innerHTML = [
    renderGroup(productItems, 'Product'),
    renderGroup(settingsItemsForShell, 'Settings')
  ].join('');

  nav.querySelectorAll('.nav-item').forEach((button) => {
    button.addEventListener('click', () => {
      const label = button.dataset.page;
      nav.querySelectorAll('.nav-item').forEach((item) => {
        item.classList.remove('active');
        item.setAttribute('aria-current', 'false');
      });
      button.classList.add('active');
      button.setAttribute('aria-current', 'page');
      navigateToPage(label, true);
      closeNavigation();
      document.getElementById('page-title')?.focus();
    });
  });

  const activeButton = nav.querySelector('[data-page="Runtime Status"]');
  activeButton?.classList.add('active');
  activeButton?.setAttribute('aria-current', 'page');
}

function openNavigation() {
  const appShell = document.querySelector('.app-shell');
  const toggle = document.getElementById('nav-toggle');
  appShell?.classList.add('navigation-open');
  toggle?.setAttribute('aria-expanded', 'true');
}

function closeNavigation() {
  const appShell = document.querySelector('.app-shell');
  const toggle = document.getElementById('nav-toggle');
  appShell?.classList.remove('navigation-open');
  toggle?.setAttribute('aria-expanded', 'false');
}

function initializeNavigationFramework() {
  const toggle = document.getElementById('nav-toggle');
  toggle?.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    if (open) closeNavigation();
    else openNavigation();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeNavigation();
  });

  const sidebar = document.getElementById('primary-sidebar');
  sidebar?.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeNavigation();
      toggle?.focus();
    }
  });
}

async function postRegistryCommand(commandName, payload = {}) {
  const response = await fetch(`${OTTO_COMMAND_BASE}/${commandName}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ actorId: 'maestro-ui', ...payload })
  });
  const body = await response.json().catch(() => ({ ok: false, error: 'Invalid registry command response.' }));
  if (!response.ok || body.ok === false || body.error) {
    throw new Error(body.error || `Registry command ${commandName} failed.`);
  }
  return Object.prototype.hasOwnProperty.call(body, 'result') ? body.result : body;
}

async function renderRegistryBrowser() {
  activePage = 'Registry Browser';
  setPageAction('Refresh registry', renderRegistryBrowser);
  panelSummary.classList.add('registry-browser-panel');
  panelSummary.style.gridColumn = '1 / -1';

  try {
    const [resources, health] = await Promise.all([
      postRegistryCommand('maestro.registry.list'),
      postRegistryCommand('maestro.registry.health')
    ]);

    const providers = resources.filter((resource) => resource.kind === 'provider');
    panelSummary.innerHTML = `
      <div class="view-heading">
        <div>
          <h2>Registry Browser</h2>
          <p class="muted">Register provider and model resources with canonical identity.</p>
        </div>
      </div>
      <div class="registry-health" aria-label="Registry health summary">
        <div><span>Total</span><strong>${escapeHtml(String(health.total))}</strong></div>
        <div><span>Registered</span><strong>${escapeHtml(String(health.byLifecycle.registered ?? 0))}</strong></div>
        <div><span>Active</span><strong>${escapeHtml(String(health.byLifecycle.active ?? 0))}</strong></div>
        <div><span>Degraded</span><strong>${escapeHtml(String(health.byHealth.degraded ?? 0))}</strong></div>
      </div>
      <div class="registry-create-grid">
        <form id="registry-provider-form" class="otto-form registry-form">
          <h3>Register provider</h3>
          <label>
            Provider name
            <input name="resourceName" required minlength="2" maxlength="120" />
          </label>
          <label>
            Owner
            <input name="ownerId" required maxlength="120" value="maestro-platform" />
          </label>
          <label>
            Owner layer
            <select name="ownerLayer" required>
              <option value="maestro">Maestro</option>
              <option value="otto">Otto</option>
            </select>
          </label>
          <label>
            Provenance
            <input name="provenance" required minlength="3" maxlength="500" value="registered from Registry Browser" />
          </label>
          <button class="otto-button otto-button-primary" type="submit">Register provider</button>
        </form>
        <form id="registry-model-form" class="otto-form registry-form">
          <h3>Register model</h3>
          <label>
            Model name
            <input name="resourceName" required minlength="2" maxlength="120" />
          </label>
          <label>
            Provider
            <select name="providerId" required ${providers.length === 0 ? 'disabled' : ''}>
              ${providers.length === 0
                ? '<option value="">Register a provider first</option>'
                : providers.map((provider) => `<option value="${escapeHtml(provider.resourceId)}">${escapeHtml(provider.resourceName)} (${escapeHtml(provider.version)})</option>`).join('')}
            </select>
          </label>
          <label>
            Model version
            <input name="version" required pattern="\\d+\\.\\d+\\.\\d+" value="1.0.0" />
          </label>
          <label>
            Owner
            <input name="ownerId" required maxlength="120" value="maestro-platform" />
          </label>
          <label>
            Provenance
            <input name="provenance" required minlength="3" maxlength="500" value="registered from Registry Browser" />
          </label>
          <button class="otto-button otto-button-primary" type="submit" ${providers.length === 0 ? 'disabled' : ''}>Register model</button>
        </form>
      </div>
      <div id="registry-status" class="otto-status-region" role="status" aria-live="polite"></div>
      <div class="otto-table-wrap">
        <table class="otto-table">
          <thead>
            <tr>
              <th scope="col">Resource</th>
              <th scope="col">Kind</th>
              <th scope="col">Version</th>
              <th scope="col">Lifecycle</th>
              <th scope="col">Health</th>
              <th scope="col">Owner</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${resources.length === 0
              ? '<tr><td colspan="7">No registry resources are registered.</td></tr>'
              : resources.map((resource) => `
                <tr>
                  <td>${escapeHtml(resource.resourceName)}</td>
                  <td>${escapeHtml(resource.kind)}</td>
                  <td><code>${escapeHtml(resource.version)}</code></td>
                  <td><span class="otto-status-badge otto-status-${escapeHtml(resource.lifecycle === 'active' ? 'success' : resource.lifecycle === 'retired' ? 'danger' : 'info')}">${escapeHtml(resource.lifecycle)}</span></td>
                  <td><span class="otto-status-badge otto-status-${escapeHtml(resource.health === 'healthy' ? 'success' : resource.health === 'degraded' || resource.health === 'unreachable' ? 'danger' : 'unknown')}">${escapeHtml(resource.health)}</span></td>
                  <td>${escapeHtml(resource.ownerId)} · ${escapeHtml(resource.ownerLayer)}</td>
                  <td>
                    <div class="button-row">
                      ${resource.availableLifecycleActions?.includes('activate') ? `<button class="otto-button otto-button-secondary" type="button" data-registry-action="activate" data-resource-id="${escapeHtml(resource.resourceId)}" data-resource-version="${escapeHtml(resource.version)}">Activate</button>` : ''}
                      ${resource.availableLifecycleActions?.includes('deprecate') ? `<button class="otto-button otto-button-secondary" type="button" data-registry-action="deprecate" data-resource-id="${escapeHtml(resource.resourceId)}" data-resource-version="${escapeHtml(resource.version)}">Deprecate</button>` : ''}
                      ${resource.availableLifecycleActions?.includes('retire') ? `<button class="otto-button otto-button-danger" type="button" data-registry-action="retire" data-resource-id="${escapeHtml(resource.resourceId)}" data-resource-version="${escapeHtml(resource.version)}">Retire</button>` : ''}
                    </div>
                  </td>
                </tr>
              `).join('')}
          </tbody>
        </table>
      </div>
    `;

    const statusRegion = document.getElementById('registry-status');
    const showStatus = (message, type = 'info') => {
      if (!statusRegion) return;
      statusRegion.className = `otto-status-region otto-status-${type}`;
      statusRegion.textContent = message;
    };

    const providerForm = document.getElementById('registry-provider-form');
    providerForm?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      if (!(form instanceof HTMLFormElement) || !form.reportValidity()) return;
      const data = new FormData(form);
      try {
        await postRegistryCommand('maestro.registry.register', {
          resource: {
            resourceName: String(data.get('resourceName')),
            kind: 'provider',
            version: '1.0.0',
            ownerId: String(data.get('ownerId')),
            ownerLayer: String(data.get('ownerLayer')),
            provenance: String(data.get('provenance')),
            health: 'unknown',
            metadata: {}
          }
        });
        showStatus('Provider registered successfully.', 'success');
        await renderRegistryBrowser();
      } catch (error) {
        showStatus(error instanceof Error ? error.message : 'Provider registration failed.', 'danger');
        void emitOttoNotification('error', 'registry', 'Provider registration failed', error instanceof Error ? error.message : 'Unknown error');
      }
    });

    const modelForm = document.getElementById('registry-model-form');
    modelForm?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      if (!(form instanceof HTMLFormElement) || !form.reportValidity()) return;
      const data = new FormData(form);
      const providerId = String(data.get('providerId'));
      const selectedProvider = providers.find((provider) => provider.resourceId === providerId);
      try {
        await postRegistryCommand('maestro.registry.register', {
          resource: {
            resourceName: String(data.get('resourceName')),
            kind: 'model',
            version: String(data.get('version')),
            ownerId: String(data.get('ownerId')),
            ownerLayer: 'maestro',
            provenance: String(data.get('provenance')),
            health: 'unknown',
            metadata: {
              providerId,
              providerVersion: selectedProvider?.version
            }
          }
        });
        showStatus('Model registered successfully.', 'success');
        await renderRegistryBrowser();
      } catch (error) {
        showStatus(error instanceof Error ? error.message : 'Model registration failed.', 'danger');
        void emitOttoNotification('error', 'registry', 'Model registration failed', error instanceof Error ? error.message : 'Unknown error');
      }
    });

    panelSummary.querySelectorAll('[data-registry-action]').forEach((button) => {
      button.addEventListener('click', async () => {
        const action = button.dataset.registryAction;
        const resourceId = button.dataset.resourceId;
        const resourceVersion = button.dataset.resourceVersion;
        if (!action || !resourceId || !resourceVersion) return;
        if (action === 'retire' && !window.confirm('Retire this registry resource?')) return;
        try {
          await postRegistryCommand(`maestro.registry.${action}`, {
            resourceId,
            version: resourceVersion,
            reason: `${action} requested from Registry Browser`
          });
          showStatus(`Resource ${action}d successfully.`, 'success');
          await renderRegistryBrowser();
        } catch (error) {
          showStatus(error instanceof Error ? error.message : `Resource ${action} failed.`, 'danger');
        }
      });
    });
  } catch (error) {
    panelSummary.innerHTML = `
      <div class="otto-empty-state" role="alert">
        <h2>Registry unavailable</h2>
        <p>${escapeHtml(error instanceof Error ? error.message : 'The registry could not be loaded.')}</p>
        <button class="otto-button otto-button-secondary" type="button" id="registry-retry">Retry</button>
      </div>
    `;
    document.getElementById('registry-retry')?.addEventListener('click', renderRegistryBrowser);
  }
}

async function postPromptCommand(commandName, payload = {}) {
  const response = await fetch(`${OTTO_COMMAND_BASE}/${commandName}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ actorId: 'maestro-ui', ...payload })
  });
  const body = await response.json().catch(() => ({ ok: false, error: 'Invalid prompt command response.' }));
  if (!response.ok || body.ok === false || body.error) {
    throw new Error(body.error || `Prompt command ${commandName} failed.`);
  }
  return Object.prototype.hasOwnProperty.call(body, 'result') ? body.result : body;
}

async function renderPromptLibrary(selectedPromptId = null) {
  activePage = 'Prompt Library';
  setPageAction('New prompt', () => renderPromptLibrary());
  panelSummary.classList.add('prompt-library-panel');
  panelSummary.style.gridColumn = '1 / -1';

  try {
    const prompts = await postPromptCommand('maestro.prompt.list');
    const selected = selectedPromptId
      ? await postPromptCommand('maestro.prompt.get', { promptId: selectedPromptId })
      : null;

    panelSummary.innerHTML = `
      <div class="view-heading">
        <div>
          <h2>Prompt Library</h2>
          <p class="muted">Create, preview, share, and retire reusable prompt assets.</p>
        </div>
      </div>
      <div class="prompt-library-grid">
        <form id="prompt-create-form" class="otto-form prompt-form">
          <h3>${selected ? 'Edit prompt draft' : 'Create prompt draft'}</h3>
          <input type="hidden" name="promptId" value="${selected ? escapeHtml(selected.promptId) : ''}" />
          <label>
            Prompt name
            <input name="promptName" required minlength="3" maxlength="120" value="${selected ? escapeHtml(selected.promptName) : ''}" />
          </label>
          <label>
            Title
            <input name="title" required minlength="3" maxlength="160" value="${selected ? escapeHtml(selected.title) : ''}" />
          </label>
          <label>
            Owner
            <input name="ownerId" required maxlength="120" value="${selected ? escapeHtml(selected.ownerId) : 'maestro-platform'}" />
          </label>
          <label>
            Intended use
            <textarea name="intendedUse" required minlength="3" maxlength="500" rows="3">${selected ? escapeHtml(selected.intendedUse) : ''}</textarea>
          </label>
          <label>
            Prohibited use
            <textarea name="prohibitedUse" maxlength="500" rows="2">${selected ? escapeHtml(selected.prohibitedUse) : 'None stated'}</textarea>
          </label>
          <label>
            Variables
            <input name="variables" maxlength="500" value="${selected ? escapeHtml(selected.variables.join(', ')) : ''}" aria-describedby="prompt-variable-help" />
            <small id="prompt-variable-help">Comma-separated names used as {{variable}} placeholders.</small>
          </label>
          <label>
            Prompt template
            <textarea name="template" required minlength="3" maxlength="20000" rows="12">${selected ? escapeHtml(selected.template) : ''}</textarea>
          </label>
          <div class="button-row">
            <button class="otto-button otto-button-primary" type="submit">${selected ? 'Save new draft version' : 'Create draft'}</button>
            ${selected ? '<button class="otto-button otto-button-secondary" type="button" id="prompt-preview-button">Preview</button>' : ''}
          </div>
        </form>
        <section class="prompt-preview-panel" aria-labelledby="prompt-preview-heading">
          <h3 id="prompt-preview-heading">Preview</h3>
          <div id="prompt-preview-values" class="prompt-preview-values"></div>
          <pre id="prompt-preview-output" class="prompt-preview-output" aria-live="polite">${selected ? escapeHtml(selected.template) : 'Create or open a prompt to preview it.'}</pre>
        </section>
      </div>
      <div id="prompt-status" class="otto-status-region" role="status" aria-live="polite"></div>
      <div class="otto-table-wrap">
        <table class="otto-table">
          <thead>
            <tr>
              <th scope="col">Prompt</th>
              <th scope="col">Owner</th>
              <th scope="col">Version</th>
              <th scope="col">Lifecycle</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${prompts.length === 0
              ? '<tr><td colspan="5">No prompt assets are saved.</td></tr>'
              : prompts.map((prompt) => `
                <tr>
                  <td><button class="otto-button otto-button-secondary" type="button" data-prompt-open="${escapeHtml(prompt.promptId)}">${escapeHtml(prompt.promptName)}</button></td>
                  <td>${escapeHtml(prompt.ownerId)}</td>
                  <td><code>${escapeHtml(prompt.promptVersion)}</code></td>
                  <td><span class="otto-status-badge otto-status-${escapeHtml(prompt.lifecycle === 'Shared' ? 'success' : prompt.lifecycle === 'Archived' ? 'danger' : 'info')}">${escapeHtml(prompt.lifecycle)}</span></td>
                  <td>
                    <div class="button-row">
                      ${prompt.availableLifecycleActions?.includes('share') ? `<button class="otto-button otto-button-secondary" type="button" data-prompt-action="share" data-prompt-id="${escapeHtml(prompt.promptId)}">Share</button>` : ''}
                      ${prompt.availableLifecycleActions?.includes('deprecate') ? `<button class="otto-button otto-button-secondary" type="button" data-prompt-action="deprecate" data-prompt-id="${escapeHtml(prompt.promptId)}">Deprecate</button>` : ''}
                      ${prompt.availableLifecycleActions?.includes('archive') ? `<button class="otto-button otto-button-danger" type="button" data-prompt-action="archive" data-prompt-id="${escapeHtml(prompt.promptId)}">Archive</button>` : ''}
                    </div>
                  </td>
                </tr>
              `).join('')}
          </tbody>
        </table>
      </div>
    `;

    const statusRegion = document.getElementById('prompt-status');
    const showStatus = (message, type = 'info') => {
      if (!statusRegion) return;
      statusRegion.className = `otto-status-region otto-status-${type}`;
      statusRegion.textContent = message;
    };

    const form = document.getElementById('prompt-create-form');
    form?.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!(event.currentTarget instanceof HTMLFormElement) || !event.currentTarget.reportValidity()) return;
      const data = new FormData(event.currentTarget);
      const variables = String(data.get('variables') || '')
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean);
      const promptId = String(data.get('promptId') || '');
      try {
        const prompt = promptId
          ? await postPromptCommand('maestro.prompt.update', {
              prompt: {
                promptId,
                promptName: String(data.get('promptName')),
                ownerId: String(data.get('ownerId')),
                title: String(data.get('title')),
                intendedUse: String(data.get('intendedUse')),
                prohibitedUse: String(data.get('prohibitedUse')),
                variables,
                template: String(data.get('template'))
              }
            })
          : await postPromptCommand('maestro.prompt.create', {
              prompt: {
                promptName: String(data.get('promptName')),
                ownerId: String(data.get('ownerId')),
                title: String(data.get('title')),
                intendedUse: String(data.get('intendedUse')),
                prohibitedUse: String(data.get('prohibitedUse')),
                variables,
                template: String(data.get('template'))
              }
            });
        showStatus(promptId ? 'Prompt draft updated as a new version.' : 'Prompt draft created.', 'success');
        await renderPromptLibrary(prompt.promptId);
      } catch (error) {
        showStatus(error instanceof Error ? error.message : 'Prompt save failed.', 'danger');
        void emitOttoNotification('error', 'prompt-library', 'Prompt save failed', error instanceof Error ? error.message : 'Unknown error');
      }
    });

    const previewButton = document.getElementById('prompt-preview-button');
    const preparePreview = async () => {
      const formElement = document.getElementById('prompt-create-form');
      const templateInput = formElement?.querySelector('[name="template"]');
      const variablesInput = formElement?.querySelector('[name="variables"]');
      if (!(templateInput instanceof HTMLTextAreaElement) || !(variablesInput instanceof HTMLInputElement)) return;
      const variables = variablesInput.value.split(',').map((value) => value.trim()).filter(Boolean);
      const previewValues = document.getElementById('prompt-preview-values');
      if (!previewValues) return;
      previewValues.innerHTML = variables.map((variable) => `
        <label>
          ${escapeHtml(variable)}
          <input type="text" data-preview-variable="${escapeHtml(variable)}" value="${escapeHtml(variable)} value" />
        </label>
      `).join('');
      const output = document.getElementById('prompt-preview-output');
      const renderPreview = async () => {
        if (!selected || !output) return;
        const values = {};
        previewValues.querySelectorAll('[data-preview-variable]').forEach((variableInput) => {
          if (!(variableInput instanceof HTMLInputElement)) return;
          values[variableInput.dataset.previewVariable] = variableInput.value;
        });
        try {
          const result = await postPromptCommand('maestro.prompt.render', {
            promptId: selected.promptId,
            version: selected.promptVersion,
            values
          });
          output.textContent = result.prompt;
        } catch (error) {
          output.textContent = error instanceof Error ? error.message : 'Prompt preview failed.';
        }
      };
      await renderPreview();
      previewValues.querySelectorAll('[data-preview-variable]').forEach((input) => {
        input.addEventListener('input', renderPreview);
      });
    };
    previewButton?.addEventListener('click', () => void preparePreview());
    if (selected) void preparePreview();

    panelSummary.querySelectorAll('[data-prompt-open]').forEach((button) => {
      button.addEventListener('click', () => renderPromptLibrary(button.dataset.promptOpen));
    });

    panelSummary.querySelectorAll('[data-prompt-action]').forEach((button) => {
      button.addEventListener('click', async () => {
        const action = button.dataset.promptAction;
        const promptId = button.dataset.promptId;
        if (!action || !promptId) return;
        if (action === 'archive' && !window.confirm('Archive this prompt?')) return;
        try {
          await postPromptCommand(`maestro.prompt.${action}`, {
            promptId,
            reason: `${action} requested from Prompt Library`
          });
          showStatus(`Prompt ${action}d successfully.`, 'success');
          await renderPromptLibrary(promptId);
        } catch (error) {
          showStatus(error instanceof Error ? error.message : `Prompt ${action} failed.`, 'danger');
        }
      });
    });
  } catch (error) {
    panelSummary.innerHTML = `
      <div class="otto-empty-state" role="alert">
        <h2>Prompt Library unavailable</h2>
        <p>${escapeHtml(error instanceof Error ? error.message : 'The Prompt Library could not be loaded.')}</p>
        <button class="otto-button otto-button-secondary" type="button" id="prompt-retry">Retry</button>
      </div>
    `;
    document.getElementById('prompt-retry')?.addEventListener('click', () => renderPromptLibrary());
  }
}

async function postContextCommand(commandName, payload = {}) {
  const response = await fetch(`${OTTO_COMMAND_BASE}/${commandName}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ actorId: 'maestro-ui', ...payload })
  });
  const body = await response.json().catch(() => ({ ok: false, error: 'Invalid context command response.' }));
  if (!response.ok || body.ok === false || body.error) {
    throw new Error(body.error || `Context command ${commandName} failed.`);
  }
  return Object.prototype.hasOwnProperty.call(body, 'result') ? body.result : body;
}

async function renderContextLibrary(selectedContextId = null) {
  activePage = 'Context Library';
  setPageAction('New context', () => renderContextLibrary());
  panelSummary.classList.add('context-library-panel');
  panelSummary.style.gridColumn = '1 / -1';

  try {
    const [contexts, prompts] = await Promise.all([
      postContextCommand('maestro.context.list'),
      postPromptCommand('maestro.prompt.list')
    ]);
    const selected = selectedContextId
      ? await postContextCommand('maestro.context.get', { contextId: selectedContextId })
      : null;

    const vocabularyText = selected
      ? selected.vocabulary.map((entry) => `${entry.term}=${entry.definition}`).join('\n')
      : '';
    const layoutText = selected
      ? selected.layoutHints.map((hint) => `${hint.name}:${hint.value}`).join('\n')
      : '';
    const historyText = selected
      ? selected.historicalContext.map((entry) => `${entry.runId}|${entry.summary}|${entry.timestamp}`).join('\n')
      : '';

    panelSummary.innerHTML = `
      <div class="view-heading">
        <div>
          <h2>Context Library</h2>
          <p class="muted">Create, review, serialize, and compose reusable context assets.</p>
        </div>
      </div>
      <div class="context-library-grid">
        <form id="context-create-form" class="otto-form context-form">
          <h3>${selected ? 'Edit context draft' : 'Create context draft'}</h3>
          <input type="hidden" name="contextId" value="${selected ? escapeHtml(selected.contextId) : ''}" />
          <label>
            Context name
            <input name="contextName" required minlength="3" maxlength="120" value="${selected ? escapeHtml(selected.contextName) : ''}" />
          </label>
          <label>
            Owner
            <input name="ownerId" required maxlength="120" value="${selected ? escapeHtml(selected.ownerId) : 'maestro-platform'}" />
          </label>
          <label>
            Source
            <input name="sourceId" required maxlength="120" value="${selected ? escapeHtml(selected.sourceId) : ''}" />
          </label>
          <label>
            Classification
            <select name="classification" required>
              ${['public', 'internal', 'confidential', 'restricted'].map((classification) =>
                `<option value="${classification}" ${selected?.classification === classification ? 'selected' : ''}>${classification}</option>`
              ).join('')}
            </select>
          </label>
          <label>
            Freshness
            <input name="freshnessTimestamp" type="datetime-local" required value="${selected ? escapeHtml(selected.freshnessTimestamp.slice(0, 16)) : ''}" />
          </label>
          <label>
            Document ID
            <input name="documentId" required maxlength="120" value="${selected ? escapeHtml(selected.document.documentId) : ''}" />
          </label>
          <label>
            Page number
            <input name="pageNumber" type="number" min="1" value="${selected?.document.pageNumber ?? ''}" />
          </label>
          <label>
            Document text
            <textarea name="documentText" required maxlength="100000" rows="8">${selected ? escapeHtml(selected.document.text) : ''}</textarea>
          </label>
          <label>
            Vocabulary
            <textarea name="vocabulary" rows="4" placeholder="term=definition">${escapeHtml(vocabularyText)}</textarea>
          </label>
          <label>
            Layout hints
            <textarea name="layoutHints" rows="4" placeholder="name:value">${escapeHtml(layoutText)}</textarea>
          </label>
          <label>
            Historical context
            <textarea name="historicalContext" rows="4" placeholder="runId|summary|ISO timestamp">${escapeHtml(historyText)}</textarea>
          </label>
          <div class="button-row">
            <button class="otto-button otto-button-primary" type="submit">${selected ? 'Save new context version' : 'Create context draft'}</button>
          </div>
        </form>
        <section class="context-preview-panel" aria-labelledby="context-preview-heading">
          <h3 id="context-preview-heading">Preview</h3>
          <div class="context-preview-section">
            <h4>Serialized Context</h4>
            <pre id="context-preview-output" class="context-preview-output" aria-live="polite">${selected ? 'Select Preview Context to serialize this version.' : 'Create or open a context to preview it.'}</pre>
            ${selected ? '<button class="otto-button otto-button-secondary" type="button" id="context-preview-button">Preview context</button>' : ''}
          </div>
          <div class="context-preview-section">
            <h4>Prompt + Context Preview</h4>
            <label>
              Prompt
              <select id="context-prompt-select" ${prompts.length === 0 ? 'disabled' : ''}>
                ${prompts.length === 0
                  ? '<option value="">Create a prompt first</option>'
                  : prompts.map((prompt) =>
                      `<option value="${escapeHtml(prompt.promptId)}" data-version="${escapeHtml(prompt.promptVersion)}">${escapeHtml(prompt.promptName)} (${escapeHtml(prompt.promptVersion)})</option>`
                    ).join('')}
              </select>
            </label>
            <label>
              Preview values
              <textarea id="context-preview-values" rows="4" placeholder='{"document":"Example text"}'>{}</textarea>
            </label>
            <button class="otto-button otto-button-secondary" type="button" id="context-prompt-preview-button" ${selected && prompts.length > 0 ? '' : 'disabled'}>Preview with prompt</button>
            <pre id="context-prompt-output" class="context-preview-output" aria-live="polite">Prompt + context preview is unavailable until both assets exist.</pre>
          </div>
        </section>
      </div>
      <div id="context-status" class="otto-status-region" role="status" aria-live="polite"></div>
      <div class="otto-table-wrap">
        <table class="otto-table">
          <thead>
            <tr>
              <th scope="col">Context</th>
              <th scope="col">Owner</th>
              <th scope="col">Classification</th>
              <th scope="col">Freshness</th>
              <th scope="col">Version</th>
              <th scope="col">Lifecycle</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${contexts.length === 0
              ? '<tr><td colspan="7">No context assets are saved.</td></tr>'
              : contexts.map((context) => `
                <tr>
                  <td><button class="otto-button otto-button-secondary" type="button" data-context-open="${escapeHtml(context.contextId)}">${escapeHtml(context.contextName)}</button></td>
                  <td>${escapeHtml(context.ownerId)}</td>
                  <td>${escapeHtml(context.classification)}</td>
                  <td>${escapeHtml(context.freshnessTimestamp)}</td>
                  <td><code>${escapeHtml(context.contextVersion)}</code></td>
                  <td><span class="otto-status-badge otto-status-${escapeHtml(context.lifecycle === 'Shared' ? 'success' : context.lifecycle === 'Archived' ? 'danger' : 'info')}">${escapeHtml(context.lifecycle)}</span></td>
                  <td>
                    <div class="button-row">
                      ${context.availableLifecycleActions?.includes('share') ? `<button class="otto-button otto-button-secondary" type="button" data-context-action="share" data-context-id="${escapeHtml(context.contextId)}">Share</button>` : ''}
                      ${context.availableLifecycleActions?.includes('deprecate') ? `<button class="otto-button otto-button-secondary" type="button" data-context-action="deprecate" data-context-id="${escapeHtml(context.contextId)}">Deprecate</button>` : ''}
                      ${context.availableLifecycleActions?.includes('archive') ? `<button class="otto-button otto-button-danger" type="button" data-context-action="archive" data-context-id="${escapeHtml(context.contextId)}">Archive</button>` : ''}
                    </div>
                  </td>
                </tr>
              `).join('')}
          </tbody>
        </table>
      </div>
    `;

    const statusRegion = document.getElementById('context-status');
    const showStatus = (message, type = 'info') => {
      if (!statusRegion) return;
      statusRegion.className = `otto-status-region otto-status-${type}`;
      statusRegion.textContent = message;
    };

    const form = document.getElementById('context-create-form');
    form?.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!(event.currentTarget instanceof HTMLFormElement) || !event.currentTarget.reportValidity()) return;
      const data = new FormData(event.currentTarget);
      const parsePairs = (text, separator) => text
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const index = line.indexOf(separator);
          return index >= 0
            ? [line.slice(0, index).trim(), line.slice(index + separator.length).trim()]
            : [line.trim(), ''];
        });
      const vocabulary = parsePairs(String(data.get('vocabulary') || ''), '=')
        .filter(([term, definition]) => term && definition)
        .map(([term, definition]) => ({ term, definition }));
      const layoutHints = parsePairs(String(data.get('layoutHints') || ''), ':')
        .filter(([name, value]) => name && value)
        .map(([name, value]) => ({ name, value }));
      const historicalContext = String(data.get('historicalContext') || '')
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [runId, summary, timestamp] = line.split('|').map((value) => value.trim());
          return { runId, summary, timestamp };
        })
        .filter((entry) => entry.runId && entry.summary && entry.timestamp);
      const contextId = String(data.get('contextId') || '');
      const documentText = String(data.get('documentText'));
      const pageNumberValue = String(data.get('pageNumber') || '');
      const freshnessLocal = String(data.get('freshnessTimestamp'));
      const freshnessTimestamp = new Date(freshnessLocal).toISOString();

      try {
        const context = contextId
          ? await postContextCommand('maestro.context.update', {
              context: {
                contextId,
                contextName: String(data.get('contextName')),
                ownerId: String(data.get('ownerId')),
                sourceId: String(data.get('sourceId')),
                classification: String(data.get('classification')),
                freshnessTimestamp,
                document: {
                  documentId: String(data.get('documentId')),
                  text: documentText,
                  pageNumber: pageNumberValue ? Number(pageNumberValue) : undefined
                },
                vocabulary,
                layoutHints,
                historicalContext
              }
            })
          : await postContextCommand('maestro.context.create', {
              context: {
                contextName: String(data.get('contextName')),
                ownerId: String(data.get('ownerId')),
                sourceId: String(data.get('sourceId')),
                classification: String(data.get('classification')),
                freshnessTimestamp,
                document: {
                  documentId: String(data.get('documentId')),
                  text: documentText,
                  pageNumber: pageNumberValue ? Number(pageNumberValue) : undefined
                },
                vocabulary,
                layoutHints,
                historicalContext
              }
            });
        showStatus(contextId ? 'Context draft updated as a new version.' : 'Context draft created.', 'success');
        await renderContextLibrary(context.contextId);
      } catch (error) {
        showStatus(error instanceof Error ? error.message : 'Context save failed.', 'danger');
        void emitOttoNotification('error', 'context-library', 'Context save failed', error instanceof Error ? error.message : 'Unknown error');
      }
    });

    document.getElementById('context-preview-button')?.addEventListener('click', async () => {
      if (!selected) return;
      try {
        const serialized = await postContextCommand('maestro.context.serialize', {
          contextId: selected.contextId,
          version: selected.contextVersion
        });
        const output = document.getElementById('context-preview-output');
        if (output) output.textContent = serialized.context;
        showStatus('Context serialized successfully.', 'success');
      } catch (error) {
        showStatus(error instanceof Error ? error.message : 'Context preview failed.', 'danger');
      }
    });

    document.getElementById('context-prompt-preview-button')?.addEventListener('click', async () => {
      if (!selected) return;
      const promptSelect = document.getElementById('context-prompt-select');
      const valuesInput = document.getElementById('context-preview-values');
      if (!(promptSelect instanceof HTMLSelectElement) || !(valuesInput instanceof HTMLTextAreaElement)) return;
      const selectedOption = promptSelect.options[promptSelect.selectedIndex];
      let values = {};
      try {
        values = JSON.parse(valuesInput.value || '{}');
      } catch {
        showStatus('Preview values must be valid JSON.', 'danger');
        return;
      }
      try {
        const preview = await postContextCommand('maestro.context.preview-with-prompt', {
          promptId: promptSelect.value,
          promptVersion: selectedOption?.dataset.version,
          contextId: selected.contextId,
          version: selected.contextVersion,
          values
        });
        const output = document.getElementById('context-prompt-output');
        if (output) {
          output.textContent = `${preview.prompt}\n\nCONTEXT:\n${preview.context}`;
        }
        showStatus('Prompt + Context preview composed.', 'success');
      } catch (error) {
        showStatus(error instanceof Error ? error.message : 'Prompt + Context preview failed.', 'danger');
      }
    });

    panelSummary.querySelectorAll('[data-context-open]').forEach((button) => {
      button.addEventListener('click', () => renderContextLibrary(button.dataset.contextOpen));
    });

    panelSummary.querySelectorAll('[data-context-action]').forEach((button) => {
      button.addEventListener('click', async () => {
        const action = button.dataset.contextAction;
        const contextId = button.dataset.contextId;
        if (!action || !contextId) return;
        if (action === 'archive' && !window.confirm('Archive this context?')) return;
        try {
          await postContextCommand(`maestro.context.${action}`, {
            contextId,
            reason: `${action} requested from Context Library`
          });
          showStatus(`Context ${action}d successfully.`, 'success');
          await renderContextLibrary(contextId);
        } catch (error) {
          showStatus(error instanceof Error ? error.message : `Context ${action} failed.`, 'danger');
        }
      });
    });
  } catch (error) {
    panelSummary.innerHTML = `
      <div class="otto-empty-state" role="alert">
        <h2>Context Library unavailable</h2>
        <p>${escapeHtml(error instanceof Error ? error.message : 'The Context Library could not be loaded.')}</p>
        <button class="otto-button otto-button-secondary" type="button" id="context-retry">Retry</button>
      </div>
    `;
    document.getElementById('context-retry')?.addEventListener('click', () => renderContextLibrary());
  }
}

async function postWorkbenchCommand(commandName, payload = {}) {
  const response = await fetch(`${OTTO_COMMAND_BASE}/${commandName}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ actorId: 'maestro-ui', ...payload })
  });
  const body = await response.json().catch(() => ({ ok: false, error: 'Invalid Workbench command response.' }));
  if (!response.ok || body.ok === false || body.error) {
    throw new Error(body.error || `Workbench command ${commandName} failed.`);
  }
  return Object.prototype.hasOwnProperty.call(body, 'result') ? body.result : body;
}

async function renderWorkbench(selectedSessionId = null) {
  activePage = 'Workbench';
  setPageAction('New session', () => renderWorkbench());
  panelSummary.classList.add('workbench-panel');
  panelSummary.style.gridColumn = '1 / -1';

  try {
    const [prompts, contexts, sessions] = await Promise.all([
      postPromptCommand('maestro.prompt.list'),
      postContextCommand('maestro.context.list'),
      postWorkbenchCommand('maestro.workbench.list')
    ]);
    const selected = selectedSessionId
      ? await postWorkbenchCommand('maestro.workbench.get', { sessionId: selectedSessionId })
      : null;

    panelSummary.innerHTML = `
      <div class="view-heading">
        <div>
          <h2>Workbench</h2>
          <p class="muted">Compose exact Prompt and Context versions locally. No provider or agent execution occurs.</p>
        </div>
      </div>
      <div class="workbench-grid">
        <form id="workbench-session-form" class="otto-form workbench-form">
          <h3>${selected ? 'Edit Workbench session' : 'Create Workbench session'}</h3>
          <input type="hidden" name="sessionId" value="${selected ? escapeHtml(selected.sessionId) : ''}" />
          <label>
            Session name
            <input name="sessionName" required minlength="3" maxlength="120" value="${selected ? escapeHtml(selected.sessionName) : ''}" />
          </label>
          <label>
            Owner
            <input name="ownerId" required maxlength="120" value="${selected ? escapeHtml(selected.ownerId) : 'maestro-platform'}" />
          </label>
          <label>
            Prompt
            <select name="promptId" required ${prompts.length === 0 ? 'disabled' : ''}>
              ${prompts.length === 0
                ? '<option value="">Create a prompt first</option>'
                : prompts.map((prompt) => `<option value="${escapeHtml(prompt.promptId)}" data-version="${escapeHtml(prompt.promptVersion)}" ${selected?.promptId === prompt.promptId ? 'selected' : ''}>${escapeHtml(prompt.promptName)} (${escapeHtml(prompt.promptVersion)})</option>`).join('')}
            </select>
          </label>
          <label>
            Context
            <select name="contextId" required ${contexts.length === 0 ? 'disabled' : ''}>
              ${contexts.length === 0
                ? '<option value="">Create a context first</option>'
                : contexts.map((context) => `<option value="${escapeHtml(context.contextId)}" data-version="${escapeHtml(context.contextVersion)}" ${selected?.contextId === context.contextId ? 'selected' : ''}>${escapeHtml(context.contextName)} (${escapeHtml(context.contextVersion)})</option>`).join('')}
            </select>
          </label>
          <label>
            Preview values
            <textarea name="previewValues" rows="5" placeholder='{"document":"Example text"}'>${selected ? escapeHtml(JSON.stringify(selected.previewValues, null, 2)) : '{}'}</textarea>
          </label>
          <fieldset>
            <legend>Create Agent Profile draft</legend>
            <label>
              Profile name
              <input name="profileName" maxlength="80" value="${selected ? escapeHtml(`${selected.sessionName} Profile`) : ''}" />
            </label>
            <label>
              Intended use
              <textarea name="profileIntendedUse" rows="2" maxlength="500">${selected ? escapeHtml(`Workbench composition session ${selected.sessionName}`) : ''}</textarea>
            </label>
            <label>
              Provider ID
              <input name="profileProviderId" maxlength="120" placeholder="provider-openai" />
            </label>
            <label>
              Model ID
              <input name="profileModelId" maxlength="120" placeholder="gpt-4.1" />
            </label>
            <label>
              Model version
              <input name="profileModelVersion" maxlength="120" placeholder="2026-01-01" />
            </label>
          </fieldset>
          <div class="button-row">
            <button class="otto-button otto-button-primary" type="submit">${selected ? 'Save session update' : 'Save session'}</button>
            <button class="otto-button otto-button-secondary" type="button" id="workbench-preview-button" ${prompts.length > 0 && contexts.length > 0 ? '' : 'disabled'}>Preview</button>
            <button class="otto-button otto-button-secondary" type="button" id="workbench-create-profile-button" data-workbench-action="create-profile" ${selected ? '' : 'disabled'}>Create profile draft</button>
          </div>
        </form>
        <section class="workbench-preview-panel" aria-labelledby="workbench-preview-heading">
          <h3 id="workbench-preview-heading">Composition Preview</h3>
          <div id="workbench-preview-status" class="otto-status-region" role="status" aria-live="polite">Select a prompt and context, then preview.</div>
          <pre id="workbench-preview-output" class="workbench-preview-output" aria-live="polite">No composition has been previewed.</pre>
        </section>
      </div>
      <div id="workbench-status" class="otto-status-region" role="status" aria-live="polite"></div>
      <div class="otto-table-wrap">
        <table class="otto-table">
          <thead>
            <tr>
              <th scope="col">Session</th>
              <th scope="col">Owner</th>
              <th scope="col">Prompt</th>
              <th scope="col">Context</th>
              <th scope="col">Validation</th>
              <th scope="col">Lifecycle</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${sessions.length === 0
              ? '<tr><td colspan="7">No Workbench sessions are saved.</td></tr>'
              : sessions.map((session) => `
                <tr>
                  <td><button class="otto-button otto-button-secondary" type="button" data-workbench-open="${escapeHtml(session.sessionId)}">${escapeHtml(session.sessionName)}</button></td>
                  <td>${escapeHtml(session.ownerId)}</td>
                  <td><code>${escapeHtml(session.promptVersion)}</code></td>
                  <td><code>${escapeHtml(session.contextVersion)}</code></td>
                  <td><span class="otto-status-badge otto-status-${escapeHtml(session.validationState === 'valid' ? 'success' : 'warning')}">${escapeHtml(session.validationState)}</span></td>
                  <td><span class="otto-status-badge otto-status-${escapeHtml(session.lifecycle === 'Draft' ? 'info' : 'danger')}">${escapeHtml(session.lifecycle)}</span></td>
                  <td>
                    ${session.availableLifecycleActions?.includes('archive')
                      ? `<button class="otto-button otto-button-danger" type="button" data-workbench-action="archive" data-session-id="${escapeHtml(session.sessionId)}">Archive</button>`
                      : ''}
                  </td>
                </tr>
              `).join('')}
          </tbody>
        </table>
      </div>
    `;

    const statusRegion = document.getElementById('workbench-status');
    const showStatus = (message, type = 'info') => {
      if (!statusRegion) return;
      statusRegion.className = `otto-status-region otto-status-${type}`;
      statusRegion.textContent = message;
    };
    const form = document.getElementById('workbench-session-form');

    form?.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!(event.currentTarget instanceof HTMLFormElement) || !event.currentTarget.reportValidity()) return;
      const data = new FormData(event.currentTarget);
      const promptSelect = form.querySelector('[name="promptId"]');
      const contextSelect = form.querySelector('[name="contextId"]');
      if (!(promptSelect instanceof HTMLSelectElement) || !(contextSelect instanceof HTMLSelectElement)) return;
      let previewValues = {};
      try {
        previewValues = JSON.parse(String(data.get('previewValues') || '{}'));
      } catch {
        showStatus('Preview values must be valid JSON.', 'danger');
        return;
      }
      const promptOption = promptSelect.options[promptSelect.selectedIndex];
      const contextOption = contextSelect.options[contextSelect.selectedIndex];
      const sessionId = String(data.get('sessionId') || '');
      try {
        const session = sessionId
          ? await postWorkbenchCommand('maestro.workbench.update', {
              session: {
                sessionId,
                sessionName: String(data.get('sessionName')),
                ownerId: String(data.get('ownerId')),
                promptId: promptSelect.value,
                promptVersion: promptOption?.dataset.version,
                contextId: contextSelect.value,
                contextVersion: contextOption?.dataset.version,
                previewValues
              }
            })
          : await postWorkbenchCommand('maestro.workbench.create', {
              session: {
                sessionName: String(data.get('sessionName')),
                ownerId: String(data.get('ownerId')),
                promptId: promptSelect.value,
                promptVersion: promptOption?.dataset.version,
                contextId: contextSelect.value,
                contextVersion: contextOption?.dataset.version,
                previewValues
              }
            });
        showStatus(sessionId ? 'Workbench session updated.' : 'Workbench session saved.', 'success');
        await renderWorkbench(session.sessionId);
      } catch (error) {
        showStatus(error instanceof Error ? error.message : 'Workbench save failed.', 'danger');
        void emitOttoNotification('error', 'workbench', 'Workbench save failed', error instanceof Error ? error.message : 'Unknown error');
      }
    });

    document.getElementById('workbench-preview-button')?.addEventListener('click', async () => {
      const sessionId = String(form?.querySelector('[name="sessionId"]')?.value || '');
      if (!sessionId) {
        showStatus('Save the session before composing a preview.', 'danger');
        return;
      }
      try {
        const preview = await postWorkbenchCommand('maestro.workbench.compose', { sessionId });
        const output = document.getElementById('workbench-preview-output');
        const previewStatus = document.getElementById('workbench-preview-status');
        if (output) output.textContent = `${preview.prompt}\n\nCONTEXT:\n${preview.context}`;
        if (previewStatus) {
          previewStatus.textContent = `Validation: ${preview.validationState}`;
          previewStatus.className = `otto-status-region otto-status-${preview.validationState === 'valid' ? 'success' : 'warning'}`;
        }
      } catch (error) {
        showStatus(error instanceof Error ? error.message : 'Workbench preview failed.', 'danger');
      }
    });

    document.getElementById('workbench-create-profile-button')?.addEventListener('click', async () => {
      const sessionId = String(form?.querySelector('[name="sessionId"]')?.value || '');
      if (!sessionId) {
        showStatus('Save the session before creating an Agent Profile draft.', 'danger');
        return;
      }
      const profileName = String(form?.querySelector('[name="profileName"]')?.value || '').trim();
      const intendedUse = String(form?.querySelector('[name="profileIntendedUse"]')?.value || '').trim();
      const providerId = String(form?.querySelector('[name="profileProviderId"]')?.value || '').trim();
      const modelId = String(form?.querySelector('[name="profileModelId"]')?.value || '').trim();
      const modelVersion = String(form?.querySelector('[name="profileModelVersion"]')?.value || '').trim();
      const ownerId = String(form?.querySelector('[name="ownerId"]')?.value || '').trim() || 'maestro-platform';
      if (!profileName || !intendedUse || !providerId || !modelId || !modelVersion) {
        showStatus('Profile name, intended use, provider ID, model ID, and model version are required.', 'danger');
        return;
      }

      try {
        const session = await postWorkbenchCommand('maestro.workbench.get', { sessionId });
        const context = await postContextCommand('maestro.context.get', {
          contextId: session.contextId,
          version: session.contextVersion
        });
        const profile = await postProfileCommand('maestro.profile.create', {
          profile: {
            profileName,
            ownerId,
            description: `Created from Workbench session ${session.sessionName}`,
            intendedUse,
            prohibitedUse: 'None stated',
            modelBinding: {
              providerId,
              modelId,
              modelVersion,
              fallbackPolicy: 'none',
              parametersHash: `workbench:${session.sessionId}`
            },
            promptReferences: [{
              promptId: session.promptId,
              promptVersion: session.promptVersion
            }],
            contextReferences: [{
              contextId: session.contextId,
              contextVersion: session.contextVersion,
              classification: context.classification,
              freshnessTimestamp: context.freshnessTimestamp
            }],
            changeSummary: `Created from Workbench session ${session.sessionName}`
          }
        });
        showStatus('Agent Profile draft created from Workbench session.', 'success');
        await renderAgentProfiles(profile.profileId);
      } catch (error) {
        showStatus(error instanceof Error ? error.message : 'Agent Profile draft creation failed.', 'danger');
      }
    });

    panelSummary.querySelectorAll('[data-workbench-open]').forEach((button) => {
      button.addEventListener('click', () => renderWorkbench(button.dataset.workbenchOpen));
    });

    panelSummary.querySelectorAll('[data-workbench-action="archive"]').forEach((button) => {
      button.addEventListener('click', async () => {
        const sessionId = button.dataset.sessionId;
        if (!sessionId || !window.confirm('Archive this Workbench session?')) return;
        try {
          await postWorkbenchCommand('maestro.workbench.archive', {
            sessionId,
            reason: 'Archived from Workbench'
          });
          showStatus('Workbench session archived.', 'success');
          await renderWorkbench();
        } catch (error) {
          showStatus(error instanceof Error ? error.message : 'Session archive failed.', 'danger');
        }
      });
    });
  } catch (error) {
    panelSummary.innerHTML = `
      <div class="otto-empty-state" role="alert">
        <h2>Workbench unavailable</h2>
        <p>${escapeHtml(error instanceof Error ? error.message : 'The Workbench could not be loaded.')}</p>
        <button class="otto-button otto-button-secondary" type="button" id="workbench-retry">Retry</button>
      </div>
    `;
    document.getElementById('workbench-retry')?.addEventListener('click', () => renderWorkbench());
  }
}

async function postProfileCommand(commandName, payload = {}) {
  const response = await fetch(`${OTTO_COMMAND_BASE}/${commandName}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ actorId: 'maestro-ui', ...payload })
  });
  const body = await response.json().catch(() => ({ ok: false, error: 'Invalid Agent Profile command response.' }));
  if (!response.ok || body.ok === false || body.error) {
    throw new Error(body.error || `Agent Profile command ${commandName} failed.`);
  }
  return Object.prototype.hasOwnProperty.call(body, 'result') ? body.result : body;
}

async function renderAgentProfiles(selectedProfileId = null) {
  activePage = 'Agent Profiles';
  setPageAction('New profile', () => renderAgentProfiles());
  panelSummary.classList.add('agent-profile-panel');
  panelSummary.style.gridColumn = '1 / -1';

  try {
    const [profiles, prompts, contexts] = await Promise.all([
      postProfileCommand('maestro.profile.list'),
      postPromptCommand('maestro.prompt.list'),
      postContextCommand('maestro.context.list')
    ]);
    const selected = selectedProfileId
      ? await postProfileCommand('maestro.profile.get', { profileId: selectedProfileId })
      : null;

    panelSummary.innerHTML = `
      <div class="view-heading">
        <div>
          <h2>Agent Profiles</h2>
          <p class="muted">Create draft Agent Profiles using exact Prompt and Context versions. No runtime execution occurs in this view.</p>
        </div>
      </div>
      <div class="agent-profile-grid">
        <form id="agent-profile-form" class="otto-form agent-profile-form">
          <h3>${selected ? (selected.lifecycleState === 'Draft' ? 'Edit Agent Profile draft' : `Create draft revision from ${escapeHtml(selected.lifecycleState)}`) : 'Create Agent Profile draft'}</h3>
          <input type="hidden" name="profileId" value="${selected ? escapeHtml(selected.profileId) : ''}" />
          <label>
            Profile name
            <input name="profileName" required minlength="3" maxlength="80" value="${selected ? escapeHtml(selected.profileName) : ''}" />
          </label>
          <label>
            Owner
            <input name="ownerId" required maxlength="120" value="${selected ? escapeHtml(selected.ownerId) : 'maestro-platform'}" />
          </label>
          <label>
            Description
            <textarea name="description" rows="2" maxlength="500">${selected ? escapeHtml(selected.description) : ''}</textarea>
          </label>
          <label>
            Intended use
            <textarea name="intendedUse" required rows="3" maxlength="500">${selected ? escapeHtml(selected.intendedUse) : ''}</textarea>
          </label>
          <label>
            Prohibited use
            <textarea name="prohibitedUse" rows="2" maxlength="500">${selected ? escapeHtml(selected.prohibitedUse) : 'None stated'}</textarea>
          </label>
          <label>
            Change summary
            <input name="changeSummary" required minlength="3" maxlength="240" value="${selected ? escapeHtml(selected.changeSummary || '') : 'Initial draft version'}" />
          </label>
          <label>
            Provider ID
            <input name="providerId" required maxlength="120" value="${selected ? escapeHtml(selected.modelBinding.providerId) : ''}" />
          </label>
          <label>
            Model ID
            <input name="modelId" required maxlength="120" value="${selected ? escapeHtml(selected.modelBinding.modelId) : ''}" />
          </label>
          <label>
            Model version
            <input name="modelVersion" required maxlength="120" value="${selected ? escapeHtml(selected.modelBinding.modelVersion) : ''}" />
          </label>
          <label>
            Prompt reference
            <select name="promptReference" required ${prompts.length === 0 ? 'disabled' : ''}>
              ${prompts.length === 0
                ? '<option value="">Create a prompt first</option>'
                : prompts.map((prompt) => {
                    const value = `${prompt.promptId}|${prompt.promptVersion}`;
                    const selectedValue = selected?.promptReferences?.[0]
                      && selected.promptReferences[0].promptId === prompt.promptId
                      && selected.promptReferences[0].promptVersion === prompt.promptVersion;
                    return `<option value="${escapeHtml(value)}" ${selectedValue ? 'selected' : ''}>${escapeHtml(prompt.promptName)} (${escapeHtml(prompt.promptVersion)})</option>`;
                  }).join('')}
            </select>
          </label>
          <label>
            Context reference
            <select name="contextReference" required ${contexts.length === 0 ? 'disabled' : ''}>
              ${contexts.length === 0
                ? '<option value="">Create a context first</option>'
                : contexts.map((context) => {
                    const value = `${context.contextId}|${context.contextVersion}|${context.classification}|${context.freshnessTimestamp}`;
                    const selectedValue = selected?.contextReferences?.[0]
                      && selected.contextReferences[0].contextId === context.contextId
                      && selected.contextReferences[0].contextVersion === context.contextVersion;
                    return `<option value="${escapeHtml(value)}" ${selectedValue ? 'selected' : ''}>${escapeHtml(context.contextName)} (${escapeHtml(context.contextVersion)})</option>`;
                  }).join('')}
            </select>
          </label>
          <label>
            Evidence references (comma separated)
            <input name="evidenceRefs" maxlength="400" value="${selected ? escapeHtml((selected.governanceArtifacts?.evidenceRefIds || []).join(', ')) : ''}" />
          </label>
          <label>
            Approval reference
            <input name="approvalReference" maxlength="120" value="${selected ? escapeHtml(selected.governanceArtifacts?.approvalReference || '') : ''}" />
          </label>
          <div class="button-row">
            <button class="otto-button otto-button-primary" type="submit">${selected ? (selected.lifecycleState === 'Draft' ? 'Save profile update' : 'Create draft revision') : 'Create profile draft'}</button>
            ${selected?.availableLifecycleActions?.includes('sandbox')
              ? '<button class="otto-button otto-button-secondary" type="button" id="profile-sandbox-button">Move to Sandboxed Testing</button>'
              : ''}
          </div>
        </form>
        <section class="agent-profile-preview-panel" aria-labelledby="agent-profile-preview-heading">
          <h3 id="agent-profile-preview-heading">Profile Metadata</h3>
          <div class="summary-list">
            <div><span>Profile version</span><strong>${selected ? escapeHtml(selected.profileVersion) : 'N/A'}</strong></div>
            <div><span>Parent version</span><strong>${selected?.parentProfileVersion ? escapeHtml(selected.parentProfileVersion) : 'N/A'}</strong></div>
            <div><span>Lifecycle</span><strong>${selected ? escapeHtml(selected.lifecycleState) : 'N/A'}</strong></div>
            <div><span>Prompt reference</span><strong>${selected?.promptReferences?.[0] ? escapeHtml(`${selected.promptReferences[0].promptId}@${selected.promptReferences[0].promptVersion}`) : 'N/A'}</strong></div>
            <div><span>Context reference</span><strong>${selected?.contextReferences?.[0] ? escapeHtml(`${selected.contextReferences[0].contextId}@${selected.contextReferences[0].contextVersion}`) : 'N/A'}</strong></div>
            <div><span>Permission profile</span><strong>${selected ? escapeHtml(selected.permissionProfile.dataClassification) : 'internal (default deny)'}</strong></div>
            <div><span>Promotion readiness</span><strong>${selected?.promotionReadiness?.ready ? 'Ready' : 'Not ready'}</strong></div>
            <div><span>Missing requirements</span><strong>${selected?.promotionReadiness?.missingRequirements?.length ? escapeHtml(selected.promotionReadiness.missingRequirements.join('; ')) : 'None'}</strong></div>
            <div><span>Trust state</span><strong>${selected ? escapeHtml(selected.trustState) : 'Unverified'}</strong></div>
            <div><span>Evidence invalidation</span><strong>${selected?.evidenceInvalidationReasons?.length ? escapeHtml(selected.evidenceInvalidationReasons.join('; ')) : 'None'}</strong></div>
          </div>
          <p class="muted">Profile drafts are configuration records only. Runtime, orchestration, delegation, and approvals remain out of scope.</p>
        </section>
      </div>
      <div id="agent-profile-status" class="otto-status-region" role="status" aria-live="polite"></div>
      <div class="otto-table-wrap">
        <table class="otto-table">
          <thead>
            <tr>
              <th scope="col">Profile</th>
              <th scope="col">Owner</th>
              <th scope="col">Version</th>
              <th scope="col">Lifecycle</th>
              <th scope="col">Prompt</th>
              <th scope="col">Context</th>
            </tr>
          </thead>
          <tbody>
            ${profiles.length === 0
              ? '<tr><td colspan="6">No Agent Profiles are saved.</td></tr>'
              : profiles.map((profile) => `
                <tr>
                  <td><button class="otto-button otto-button-secondary" type="button" data-profile-open="${escapeHtml(profile.profileId)}">${escapeHtml(profile.profileName)}</button></td>
                  <td>${escapeHtml(profile.ownerId)}</td>
                  <td><code>${escapeHtml(profile.profileVersion)}</code></td>
                  <td><span class="otto-status-badge otto-status-${escapeHtml(profile.lifecycleState === 'Sandboxed Testing' ? 'success' : 'info')}">${escapeHtml(profile.lifecycleState)}</span></td>
                  <td><code>${escapeHtml(profile.promptReferences?.[0] ? profile.promptReferences[0].promptVersion : 'n/a')}</code></td>
                  <td><code>${escapeHtml(profile.contextReferences?.[0] ? profile.contextReferences[0].contextVersion : 'n/a')}</code></td>
                </tr>
              `).join('')}
          </tbody>
        </table>
      </div>
    `;

    const statusRegion = document.getElementById('agent-profile-status');
    const showStatus = (message, type = 'info') => {
      if (!statusRegion) return;
      statusRegion.className = `otto-status-region otto-status-${type}`;
      statusRegion.textContent = message;
    };

    const form = document.getElementById('agent-profile-form');
    form?.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!(event.currentTarget instanceof HTMLFormElement) || !event.currentTarget.reportValidity()) return;
      const data = new FormData(event.currentTarget);
      const profileId = String(data.get('profileId') || '');
      const promptReference = String(data.get('promptReference') || '').split('|');
      const contextReference = String(data.get('contextReference') || '').split('|');
      if (promptReference.length < 2 || contextReference.length < 4) {
        showStatus('Prompt and Context references are required.', 'danger');
        return;
      }

      const payload = {
        profileName: String(data.get('profileName')),
        ownerId: String(data.get('ownerId')),
        description: String(data.get('description') || ''),
        intendedUse: String(data.get('intendedUse')),
        prohibitedUse: String(data.get('prohibitedUse') || ''),
        modelBinding: {
          providerId: String(data.get('providerId')),
          modelId: String(data.get('modelId')),
          modelVersion: String(data.get('modelVersion')),
          fallbackPolicy: 'none',
          parametersHash: 'pending'
        },
        promptReferences: [{
          promptId: promptReference[0],
          promptVersion: promptReference[1]
        }],
        contextReferences: [{
          contextId: contextReference[0],
          contextVersion: contextReference[1],
          classification: contextReference[2],
          freshnessTimestamp: contextReference[3]
        }],
        governanceArtifacts: {
          evidenceRefIds: String(data.get('evidenceRefs') || '')
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean),
          approvalReference: String(data.get('approvalReference') || '').trim() || undefined
        },
        changeSummary: String(data.get('changeSummary'))
      };

      try {
        const profile = profileId
          ? await postProfileCommand('maestro.profile.update', { profile: { profileId, ...payload } })
          : await postProfileCommand('maestro.profile.create', { profile: payload });
        showStatus(profileId ? 'Agent Profile updated.' : 'Agent Profile draft created.', 'success');
        await renderAgentProfiles(profile.profileId);
      } catch (error) {
        showStatus(error instanceof Error ? error.message : 'Agent Profile save failed.', 'danger');
      }
    });

    document.getElementById('profile-sandbox-button')?.addEventListener('click', async () => {
      const profileId = String(form?.querySelector('[name="profileId"]')?.value || '');
      if (!profileId) return;
      try {
        await postProfileCommand('maestro.profile.sandbox', {
          profileId,
          reason: 'Moved to Sandboxed Testing from Agent Profiles'
        });
        showStatus('Profile moved to Sandboxed Testing.', 'success');
        await renderAgentProfiles(profileId);
      } catch (error) {
        showStatus(error instanceof Error ? error.message : 'Sandbox transition failed.', 'danger');
      }
    });

    panelSummary.querySelectorAll('[data-profile-open]').forEach((button) => {
      button.addEventListener('click', () => renderAgentProfiles(button.dataset.profileOpen));
    });
  } catch (error) {
    panelSummary.innerHTML = `
      <div class="otto-empty-state" role="alert">
        <h2>Agent Profiles unavailable</h2>
        <p>${escapeHtml(error instanceof Error ? error.message : 'The Agent Profiles view could not be loaded.')}</p>
        <button class="otto-button otto-button-secondary" type="button" id="profile-retry">Retry</button>
      </div>
    `;
    document.getElementById('profile-retry')?.addEventListener('click', () => renderAgentProfiles());
  }
}

function navigateToPage(label, updateHash = false) {
  stopTelemetryRefresh();
  const pageStatus = document.getElementById('otto-page-status');
  if (pageStatus) pageStatus.textContent = `${label} page selected`;
  document.getElementById('page-title')?.setAttribute('aria-live', 'polite');
  if (label !== 'Diagnostics') {
    panelSummary.classList.remove('diagnostics-panel');
    panelSummary.style.gridColumn = '';
    panelSummary.style.height = '';
    panelSummary.style.width = '';
    panelSummary.style.resize = '';
    panelSummary.style.overflow = '';
  }
  if (label === 'AI Center') {
    renderAiCenter();
  } else if (label === 'Registry Browser') {
    renderRegistryBrowser();
  } else if (label === 'Prompt Library') {
    renderPromptLibrary();
  } else if (label === 'Context Library') {
    renderContextLibrary();
  } else if (label === 'Workbench') {
    renderWorkbench();
  } else if (label === 'Agent Profiles') {
    renderAgentProfiles();
  } else if (label === 'Diagnostics') {
    renderDiagnostics();
  } else if (label === 'Logs') {
    renderLogs();
  } else if (label === 'Telemetry') {
    renderTelemetry();
  } else if (label === 'Settings') {
    renderSettingsLayout();
  } else {
    renderGenericPage(label);
  }
  if (updateHash) {
    window.location.hash = label.toLowerCase().replaceAll(' ', '-');
  }
}

function navigateFromHash() {
  const label = decodeURIComponent(window.location.hash.slice(1))
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
  if (![...navItems, ...settingsItems].includes(label)) return;
  nav.querySelectorAll('.nav-item').forEach((button) => {
    const active = button.dataset.page === label;
    button.classList.toggle('active', active);
    button.setAttribute('aria-current', active ? 'page' : 'false');
  });
  navigateToPage(label);
}

async function loadContract() {
  const [navData, settingsData, uiContract] = await Promise.all([
    fetch('/ui/navigation/maestro-panels.json').then((r) => r.json()),
    fetch('/ui/settings/maestro-ui-settings.json').then((r) => r.json()),
    fetch('/otto/manifests/maestro-ui-contract.json').then((r) => r.json())
  ]);

  renderNav(navData);
  const defaultSettings = settingsData.defaults || {};

  if (window.location.hash) {
    console.log('Maestro UI shell data loaded', { navData, settingsData, uiContract });
    return;
  }

  pageTitle.textContent = 'Runtime Status';

  panelSummary.innerHTML = `
    <h2>Runtime Status</h2>
    <p class="muted">Entry route: <strong>${uiContract.pages.find((page) => page.id === uiContract.entryPageId)?.route || '/maestro/runtime-status'}</strong></p>
    <p>Maestro is serving a live runtime shell backed by the installed Otto + Maestro contract and runtime services.</p>
    <div class="summary-list">
      <div><span>Entry page</span><strong>${uiContract.entryPageId || 'maestro.runtime-status'}</strong></div>
      <div><span>Default view</span><strong>${defaultSettings.startView || 'runtime-monitor'}</strong></div>
      <div><span>Mode</span><strong>${defaultSettings.enableOttoNodeEngine ? 'Otto enabled' : 'Manual'}</strong></div>
      <div><span>Telemetry</span><strong>${defaultSettings.telemetryEnabled ? 'enabled' : 'disabled'}</strong></div>
      <div><span>Runtime adapter</span><strong>${escapeHtml(runtimeContext.runtimeId)}</strong></div>
      <div><span>Host platform</span><strong>${escapeHtml(`${runtimeContext.platform} (${runtimeContext.architecture})`)}</strong></div>
    </div>
  `;

  const style = document.createElement('style');
  style.textContent = `
    .muted { color: #9fb3cf; }
    .summary-list { display: grid; gap: 0.75rem; margin-top: 1rem; }
    .summary-list div {
      display: flex; justify-content: space-between; gap: 1rem;
      border-bottom: 1px solid rgba(148, 163, 184, 0.18);
      padding-bottom: 0.45rem;
    }
  `;
  document.head.appendChild(style);

  console.log('Maestro UI shell data loaded', { navData, settingsData, uiContract });
}

renderNav();
initializeLayoutSystem();
initializeNavigationFramework();
navigateFromHash();
loadContract()
  .then(() => {
    if (window.location.hash) navigateFromHash();
  })
  .catch((error) => {
    console.error('Failed to load Maestro UI contract', error);
    pageTitle.textContent = 'Runtime Status';
    panelSummary.innerHTML = `
      <h2>Runtime Status</h2>
      <p>Maestro runtime shell is active, but the contract metadata could not be loaded.</p>
    `;
  });
