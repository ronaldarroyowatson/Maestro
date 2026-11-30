const navItems = [
  'Runtime Status',
  'Workflow Builder',
  'Runtime Monitor',
  'Registry Browser',
  'AI Center',
  'Node Graph',
  'Execution Timeline'
];

const settingsItems = [
  'Settings',
  'Install Status',
  'Diagnostics',
  'Logs',
  'Telemetry'
];

const nav = document.getElementById('nav');
const pageTitle = document.getElementById('page-title');
const panelSummary = document.getElementById('panel-summary');
const pageAction = document.getElementById('page-action');

let activePage = navItems[0];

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
    await fetch('http://127.0.0.1:7430/v1/commands/otto/layout/save', {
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
  if (compact) compact.textContent = compactTextForPanel(panel);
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
  panel.insertBefore(header, heading.nextSibling);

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
    const response = await fetch('http://127.0.0.1:7430/v1/commands/otto/layout/get');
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
    await fetch('http://127.0.0.1:7430/v1/commands/otto/layout/reset', { method: 'POST' });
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
    await fetch('http://127.0.0.1:7430/v1/commands/otto/notification/emit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ level, source, title, message })
    });
  } catch (error) {
    console.error('Failed to persist Otto notification', error);
  }
}

function renderGenericPage(label) {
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
    const response = await fetch('http://127.0.0.1:7430/v1/commands/ai/discovery/scan', {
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
    const response = await fetch('http://127.0.0.1:7430/v1/commands/ai/discovery/inventory');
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

function renderInstallStatus() {
  activePage = 'Install Status';
  pageTitle.textContent = 'Install Status';
  setPageAction('Verify & Repair', verifyAndRepairInstall);
  panelSummary.innerHTML = `
    <h2>Installation</h2>
    <p>Maestro runtime shell and Otto integration are installed for this local session.</p>
  `;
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
    const response = await fetch('http://127.0.0.1:7430/v1/commands/maestro/repair', {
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
  activePage = 'Logs';
  pageTitle.textContent = 'Logs';
  setPageAction('Refresh logs', renderLogs);
  panelSummary.innerHTML = `
    <h2>Otto Notifications and Logs</h2>
    <p class="muted">Loading persisted Otto feedback entries.</p>
  `;

  try {
    const response = await fetch('http://127.0.0.1:7430/v1/commands/otto/notification/list?limit=100');
    const payload = await response.json();
    if (!response.ok || !payload.ok) {
      throw new Error(payload.error || 'Unable to load logs');
    }

    const rows = payload.entries?.length
      ? payload.entries.map((entry) => `
          <div class="discovery-resource">
            <div>
              <strong>${escapeHtml(entry.title)}</strong>
              <small>${escapeHtml(entry.level)} · ${escapeHtml(entry.source)} · ${escapeHtml(entry.timestamp)}</small>
            </div>
            <code>${escapeHtml(entry.message)}</code>
          </div>
        `).join('')
      : '<p class="muted">No Otto notification entries have been recorded yet.</p>';

    panelSummary.innerHTML = `
      <h2>Otto Notifications and Logs</h2>
      <p class="muted">Persisted feedback entries can be retrieved across tabs and sessions.</p>
      <div class="discovery-results">${rows}</div>
    `;
  } catch (error) {
    await emitOttoNotification('error', 'logs', 'Log load failed', error.message);
    panelSummary.innerHTML = `
      <h2>Logs unavailable</h2>
      <p>${escapeHtml(error.message)}</p>
    `;
  }
}

function renderNav() {
  const renderGroup = (items, label) => `
    <p class="nav-group">${escapeHtml(label)}</p>
    ${items.map((item) => `<button class="nav-item" type="button" data-page="${escapeHtml(item)}">${escapeHtml(item)}</button>`).join('')}
  `;

  nav.innerHTML = [
    renderGroup(navItems, 'Product'),
    renderGroup(settingsItems, 'Settings')
  ].join('');

  nav.querySelectorAll('.nav-item').forEach((button) => {
    button.addEventListener('click', () => {
      const label = button.dataset.page;
      nav.querySelectorAll('.nav-item').forEach((item) => item.classList.remove('active'));
      button.classList.add('active');

      if (label === 'AI Center') {
        renderAiCenter();
      } else if (label === 'Install Status') {
        renderInstallStatus();
      } else if (label === 'Logs') {
        renderLogs();
      } else if (label === 'Settings') {
        renderSettingsLayout();
      } else {
        renderGenericPage(label);
      }
    });
  });

  nav.querySelector('[data-page="Runtime Status"]')?.classList.add('active');
}

async function loadContract() {
  const [navData, settingsData, uiContract] = await Promise.all([
    fetch('/ui/navigation/maestro-panels.json').then((r) => r.json()),
    fetch('/ui/settings/maestro-ui-settings.json').then((r) => r.json()),
    fetch('/otto/manifests/maestro-ui-contract.json').then((r) => r.json())
  ]);

  const installStatus = uiContract.pages.find((page) => page.id === 'maestro.install-status');
  const defaultSettings = settingsData.defaults || {};

  pageTitle.textContent = 'Runtime Status';

  panelSummary.innerHTML = `
    <h2>Runtime Status</h2>
    <p class="muted">Entry route: <strong>${installStatus?.route || '/maestro/install-status'}</strong></p>
    <p>Maestro is serving a live runtime shell backed by the installed Otto + Maestro contract and runtime services.</p>
    <div class="summary-list">
      <div><span>Entry page</span><strong>${uiContract.entryPageId || 'maestro.install-status'}</strong></div>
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
loadContract().catch((error) => {
  console.error('Failed to load Maestro UI contract', error);
  pageTitle.textContent = 'Runtime Status';
  panelSummary.innerHTML = `
    <h2>Runtime Status</h2>
    <p>Maestro runtime shell is active, but the contract metadata could not be loaded.</p>
  `;
});
