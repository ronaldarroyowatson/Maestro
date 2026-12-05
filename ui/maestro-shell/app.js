const navItems = [
  'Runtime Status',
  'Workflow Builder',
  'Runtime Monitor',
  'Registry Browser',
  'Prompt Library',
  'Context Library',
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
const OTTO_COMMAND_BASE = await resolveOttoCommandBase();

async function resolveOttoCommandBase() {
  try {
    const response = await fetch('/runtime/otto-server-port.json', { cache: 'no-store' });
    if (response.ok) {
      const registration = await response.json();
      if (Number.isInteger(registration.port)) {
        return `http://127.0.0.1:${registration.port}/v1/commands`;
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
    await fetch(`${OTTO_COMMAND_BASE}/otto/notification/emit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ level, source, title, message })
    });
  } catch (error) {
    console.error('Failed to persist Otto notification', error);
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
    document.getElementById('logs-export-csv').addEventListener('click', () => downloadLogs(renderFilteredLogs(), 'csv'));
    document.getElementById('logs-download').addEventListener('click', () => downloadLogs(renderFilteredLogs(), 'jsonl'));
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

function downloadLogs(entries, format) {
  const csvCell = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
  const content = format === 'csv'
    ? ['timestamp,level,source,title,message', ...entries.map((entry) =>
      [entry.timestamp, entry.level, entry.source, entry.title, entry.message].map(csvCell).join(',')
    )].join('\n')
    : entries.map((entry) => JSON.stringify(entry)).join('\n');
  const blob = new Blob([content], { type: format === 'csv' ? 'text/csv' : 'application/x-ndjson' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `maestro-logs-${new Date().toISOString().replaceAll(':', '-')}.${format}`;
  anchor.click();
  URL.revokeObjectURL(url);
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
  const response = await fetch(`/v1/commands/${commandName}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ actorId: 'maestro-ui', ...payload })
  });
  const body = await response.json().catch(() => ({ ok: false, error: 'Invalid registry command response.' }));
  if (!response.ok || body.ok !== true) {
    throw new Error(body.error || `Registry command ${commandName} failed.`);
  }
  return body.result;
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
                      ${resource.lifecycle === 'registered' ? `<button class="otto-button otto-button-secondary" type="button" data-registry-action="activate" data-resource-id="${escapeHtml(resource.resourceId)}" data-resource-version="${escapeHtml(resource.version)}">Activate</button>` : ''}
                      ${resource.lifecycle === 'active' ? `<button class="otto-button otto-button-secondary" type="button" data-registry-action="deprecate" data-resource-id="${escapeHtml(resource.resourceId)}" data-resource-version="${escapeHtml(resource.version)}">Deprecate</button>` : ''}
                      ${resource.lifecycle !== 'retired' ? `<button class="otto-button otto-button-danger" type="button" data-registry-action="retire" data-resource-id="${escapeHtml(resource.resourceId)}" data-resource-version="${escapeHtml(resource.version)}">Retire</button>` : ''}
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
  const response = await fetch(`/v1/commands/${commandName}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ actorId: 'maestro-ui', ...payload })
  });
  const body = await response.json().catch(() => ({ ok: false, error: 'Invalid prompt command response.' }));
  if (!response.ok || body.ok !== true) {
    throw new Error(body.error || `Prompt command ${commandName} failed.`);
  }
  return body.result;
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
                      ${prompt.lifecycle === 'Draft' ? `<button class="otto-button otto-button-secondary" type="button" data-prompt-action="share" data-prompt-id="${escapeHtml(prompt.promptId)}">Share</button>` : ''}
                      ${prompt.lifecycle === 'Shared' ? `<button class="otto-button otto-button-secondary" type="button" data-prompt-action="deprecate" data-prompt-id="${escapeHtml(prompt.promptId)}">Deprecate</button>` : ''}
                      ${prompt.lifecycle === 'Deprecated' ? `<button class="otto-button otto-button-danger" type="button" data-prompt-action="archive" data-prompt-id="${escapeHtml(prompt.promptId)}">Archive</button>` : ''}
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
    const preparePreview = () => {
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
      if (output) output.textContent = templateInput.value;
      previewValues.querySelectorAll('[data-preview-variable]').forEach((input) => {
        input.addEventListener('input', () => {
          let rendered = templateInput.value;
          previewValues.querySelectorAll('[data-preview-variable]').forEach((variableInput) => {
            if (!(variableInput instanceof HTMLInputElement)) return;
            rendered = rendered.replaceAll(`{{${variableInput.dataset.previewVariable}}}`, variableInput.value);
          });
          if (output) output.textContent = rendered;
        });
      });
    };
    previewButton?.addEventListener('click', preparePreview);
    if (selected) preparePreview();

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
  const response = await fetch(`/v1/commands/${commandName}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ actorId: 'maestro-ui', ...payload })
  });
  const body = await response.json().catch(() => ({ ok: false, error: 'Invalid context command response.' }));
  if (!response.ok || body.ok !== true) {
    throw new Error(body.error || `Context command ${commandName} failed.`);
  }
  return body.result;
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
                      ${context.lifecycle === 'Draft' ? `<button class="otto-button otto-button-secondary" type="button" data-context-action="share" data-context-id="${escapeHtml(context.contextId)}">Share</button>` : ''}
                      ${context.lifecycle === 'Shared' ? `<button class="otto-button otto-button-secondary" type="button" data-context-action="deprecate" data-context-id="${escapeHtml(context.contextId)}">Deprecate</button>` : ''}
                      ${context.lifecycle === 'Deprecated' ? `<button class="otto-button otto-button-danger" type="button" data-context-action="archive" data-context-id="${escapeHtml(context.contextId)}">Archive</button>` : ''}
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
