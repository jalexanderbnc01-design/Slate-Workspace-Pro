import { LIFECYCLE_STATES, DEFAULT_DASHBOARD_WIDGETS } from './constants.js';
import {
  state,
  save,
  savePrefs,
  toggleTheme,
  getFilteredAssets,
  openWorkspaceTab,
  closeWorkspaceTab,
  activateWorkspaceTab,
  switchMainTab,
  dockTabToSplit,
  closeSplitPane,
  reorderTabs,
  captureProfileReturnContext,
  returnFromProfile
} from './state.js';
import { dragDropManager, DRAG_TYPES } from './AssetDragDropManager.js';
import {
  $,
  esc,
  money,
  moneyPrecise,
  today,
  uid,
  fuzzyScore,
  overdue,
  safeLink,
  safeMediaData,
  mediaBytes,
  MEDIA_MAX_FILE,
  MEDIA_MAX_TOTAL,
  readFileAsDataURL,
  downloadJSON,
  parseCSV,
  cloneDeep
} from './utils.js';
import {
  validateRegistry,
  normalizeDatabase,
  migrateV12ToV13,
  migrateToV14,
  loadVaultSnapshots,
  recordAssetRevision,
  buildProjectPackage,
  createSeedDatabase
} from './db.js';
import {
  exportValuationCSV,
  renderValuationView,
  autoGuessColumnMapping,
  applyCSVImportRows,
  assetFinancialSummary
} from './financials.js';
import { calculateDocCompleteness, renderLifecycleView } from './lifecycle.js';
import {
  checkOllamaStatus,
  runOllamaAnalysis,
  generateHeuristicProposals,
  renderIntelligenceView
} from './intelligence.js';
import { recordHealthSnapshot } from './health.js';
import {
  renderOperationsView,
  extractCandidatesFromFiles,
  enqueueDiscoveryCandidates,
  approveDiscoveryCandidate,
  rejectDiscoveryCandidate,
  verifyProviderHealth,
  verifyRegisteredLocalFiles,
  walkDirectoryHandle,
  detectPortfolioOpportunities,
  analyzeOpportunitiesWithOllama,
  convertOpportunityToProject,
  evaluateAutomationRules,
  recordOperation
} from './operations.js';
import { renderAssetToolbar, renderAssetViews } from './views.js';
import {
  renderAssetWorkspace,
  renderAssetEditForm,
  renderProjectsList,
  renderProjectWorkspace,
  renderProjectEditForm,
  renderCompareWorkspace,
  renderTabPaneWorkspace
} from './workspace.js';
import {
  renderOverviewDashboard,
  renderAssetTypesView,
  renderOrganizationsView,
  renderRelationshipsView,
  renderMediaView,
  renderDatabaseView,
  renderSlateIntegrationView
} from './dashboard.js';

const PRIMARY_TABS = [
  ['Overview', 'Overview'],
  ['Operations', 'Operations'],
  ['Assets', 'Assets'],
  ['Projects', 'Projects'],
  ['Maintenance', 'Lifecycle'],
  ['Valuation', 'Financials'],
  ['Intelligence', 'Intelligence'],
  ['Asset Types', 'Types'],
  ['Organizations', 'Orgs'],
  ['Relationships', 'Links'],
  ['Media', 'Media'],
  ['Database', 'Database'],
  ['Slate', 'Slate']
];

export function showNotice(message, tone = 'info') {
  state.notice = { message, tone, time: Date.now() };
  const el = $('toastBar');
  if (!el) return;
  el.textContent = message;
  el.className = `toast-bar ${tone === 'danger' ? 'tone-danger' : tone === 'ok' ? 'tone-ok' : ''}`;
  el.classList.remove('hidden');
  clearTimeout(showNotice._timer);
  showNotice._timer = setTimeout(() => {
    el.classList.add('hidden');
  }, 4200);
}

export function render() {
  if (!state.db) return;
  const db = state.db;

  // Apply resizable panel widths & inspector collapse state
  const root = document.documentElement;
  root.style.setProperty('--left-w', `${state.uiPrefs.leftWidth || 240}px`);
  root.style.setProperty('--right-w', `${state.uiPrefs.rightWidth || 290}px`);
  document.querySelector('main.app-shell')?.classList.toggle('inspector-collapsed', Boolean(state.inspectorCollapsed));

  // Header controls sync
  const themeBtn = $('themeToggleBtn');
  if (themeBtn) themeBtn.textContent = state.uiPrefs.theme === 'dark' ? '☀ Light' : '☾ Dark';
  const saveEl = $('saveState');
  if (saveEl) saveEl.textContent = state.saveLabel;

  renderNavTabs();
  renderWorkspaceTabsStrip();
  renderLeftSidebar();
  renderMainCenter();
  renderRightInspector();
  renderQuickPreview();
  renderCommandPalette();
  renderContextMenu();
  renderImportReviewModal();
  renderRelationshipModal();

  if (typeof state._pendingRestoreScroll === 'number') {
    const restoreY = state._pendingRestoreScroll;
    state._pendingRestoreScroll = null;
    requestAnimationFrame(() => {
      const cp = document.querySelector('section.center-pane');
      if (cp) cp.scrollTop = restoreY;
    });
  }

  const foot = $('foot');
  if (foot) {
    foot.textContent = `V14 • ${db.assets.length} ASSETS • ${(db.projects || []).length} PROJECTS • ${(db.relationships || []).length} LINKS • ${state.storageMode.toUpperCase()}`;
  }
}

function renderNavTabs() {
  const nav = $('mainNav');
  if (!nav) return;
  nav.innerHTML = PRIMARY_TABS.map(([id, label]) => `
    <button class="${state.tab === id && !state.activeWorkspaceTabId && !state.splitWorkspace?.active ? 'active' : ''}" data-nav="${esc(id)}">${esc(label)}</button>
  `).join('');
}

function renderWorkspaceTabsStrip() {
  const strip = $('workspaceTabs');
  if (!strip) return;
  if (!state.tabs.length) {
    strip.innerHTML = '';
    strip.classList.add('hidden');
    return;
  }
  strip.classList.remove('hidden');
  const isSplit = state.splitWorkspace?.active;
  strip.innerHTML = `
    <button class="ws-tab ${!state.activeWorkspaceTabId && !isSplit ? 'active' : ''}" data-nav="Assets">Library</button>
    ${state.tabs.map((t) => {
      const isActive = state.activeWorkspaceTabId === t.id && !isSplit;
      const isDockedRight = isSplit && state.splitWorkspace?.rightTabId === t.id;
      const isDockedLeft = isSplit && state.activeWorkspaceTabId === t.id;
      const dockClass = isDockedLeft ? 'docked-left' : isDockedRight ? 'docked-right' : '';
      return `
        <div class="ws-tab ${isActive ? 'active' : ''} ${dockClass}"
             draggable="true"
             data-drag-tab="${esc(t.id)}"
             data-drop-tab-target="${esc(t.id)}"
             data-activate-tab="${esc(t.id)}">
          <span class="tab-drag-handle" title="Drag to reorder tabs">⠿</span>
          <span>${t.kind === 'project' ? '▣' : t.kind === 'compare' ? '⇄' : '◇'} ${esc(t.title)}</span>
          <button class="ws-tab-dock ${isDockedRight ? 'active' : ''}" data-action="dock-tab-split" data-tab-id="${esc(t.id)}" title="${isDockedRight ? 'Undock from split' : 'Dock to split pane (side-by-side)'}">◫</button>
          <button class="ws-tab-close" data-close-tab="${esc(t.id)}" title="Close tab">×</button>
        </div>
      `;
    }).join('')}
    ${state.tabs.length >= 2 ? `
      <button class="ws-split-toggle ${isSplit ? 'active' : ''}" data-action="toggle-split-mode" title="${isSplit ? 'Close split-pane view' : 'Split workspace side-by-side'}">
        ${isSplit ? '✕ Close Split' : '◫ Split View'}
      </button>
    ` : ''}
  `;
}

function renderLeftSidebar() {
  const aside = $('leftNav');
  if (!aside) return;
  const db = state.db;
  const collapsed = state.uiPrefs.collapsedNav || {};
  const collections = [...new Set(db.assets.map((a) => a.collection).filter(Boolean))].sort();

  const section = (key, title, body) => `
    <div class="nav-group">
      <button class="nav-group-head" data-toggle-nav-group="${key}">
        <span>${collapsed[key] ? '▸' : '▾'} ${esc(title)}</span>
      </button>
      ${collapsed[key] ? '' : `<div class="nav-group-body">${body}</div>`}
    </div>
  `;

  aside.innerHTML = `
    ${section('workspace', 'Workspace', `
      <button class="category ${state.tab === 'Overview' ? 'active' : ''}" data-nav="Overview"><span>Overview</span><span class="num">${db.assets.length}</span></button>
      <button class="category ${state.tab === 'Assets' && !state.assetScope && !state.collectionFilter && state.category === 'All assets' ? 'active' : ''}" data-choose-cat="All assets"><span>All assets</span><span class="num">${db.assets.length}</span></button>
      <button class="category ${state.assetScope === 'Recent' ? 'active' : ''}" data-nav="Recent"><span>Recent</span><span class="num">${Math.min(10, db.assets.length)}</span></button>
      <button class="category ${state.assetScope === 'Favorites' ? 'active' : ''}" data-nav="Favorites" data-drop-favorite-target="true" title="Drop assets here to star/favorite"><span>★ Favorites</span><span class="num">${db.assets.filter((a) => a.favorite).length}</span></button>
      <button class="category ${state.tab === 'Projects' ? 'active' : ''}" data-nav="Projects"><span>Projects</span><span class="num">${(db.projects || []).length}</span></button>
      <button class="category ${state.tab === 'Compare' ? 'active' : ''}" data-action="open-compare"><span>Compare Split-Pane</span><span>⇄</span></button>
    `)}

    ${section('classification', 'Domains', `
      ${db.categories.map((c) => {
        const count = db.assets.filter((a) => a.type === c).length;
        const active = state.tab === 'Assets' && !state.assetScope && !state.collectionFilter && state.category === c;
        return `<button class="category ${active ? 'active' : ''}" data-choose-cat="${esc(c)}" data-drop-category-target="${esc(c)}" title="Drop assets here to reclassify as ${esc(c)}"><span>${esc(c)}</span><span class="num">${count}</span></button>`;
      }).join('')}
    `)}

    ${collections.length ? section('collections', 'Collections', `
      ${collections.map((col) => {
        const count = db.assets.filter((a) => a.collection === col).length;
        return `<button class="category ${state.collectionFilter === col ? 'active' : ''}" data-choose-collection="${esc(col)}" data-drop-collection-target="${esc(col)}" title="Drop assets here to add to ${esc(col)}"><span>${esc(col)}</span><span class="num">${count}</span></button>`;
      }).join('')}
    `) : ''}

    ${(db.savedFilters || []).length ? section('filters', 'Saved Filters', `
      ${db.savedFilters.map((f) => `
        <button class="category" data-apply-saved-filter="${esc(f.id)}"><span>${esc(f.name)}</span><span>⌕</span></button>
      `).join('')}
    `) : ''}

    ${section('system', 'Operations & Governance', `
      <button class="category ${state.tab === 'Operations' ? 'active' : ''}" data-nav="Operations"><span>Operations Center</span><span class="num">${(db.discoveryInbox || []).filter((d) => d.status === 'pending').length || ''}</span></button>
      <button class="category ${state.tab === 'Maintenance' ? 'active' : ''}" data-nav="Maintenance" data-drop-status-target="Review" title="Drop assets here to move to Review"><span>Lifecycle &amp; Reviews</span><span class="num">${db.assets.filter(overdue).length || ''}</span></button>
      <button class="category ${state.tab === 'Valuation' ? 'active' : ''}" data-nav="Valuation"><span>Financials &amp; Value</span></button>
      <button class="category ${state.tab === 'Intelligence' ? 'active' : ''}" data-nav="Intelligence"><span>AI Intelligence</span><span class="num">${state.proposals.filter((p) => p.status === 'pending').length || ''}</span></button>
      <button class="category ${state.tab === 'Database' ? 'active' : ''}" data-nav="Database"><span>Database &amp; Backups</span></button>
    `)}
  `;
}

function renderMainCenter() {
  const head = $('viewHeading');
  const content = $('content');
  if (!head || !content) return;

  const setHeading = (title, subtitle) => {
    head.innerHTML = `<div class="page-head"><div><h2>${esc(title)}</h2><p class="muted">${esc(subtitle)}</p></div></div>`;
  };

  // Check for dual split-pane workspace
  if (state.splitWorkspace?.active && state.tabs.length >= 2) {
    head.innerHTML = '';
    const leftTabId = state.activeWorkspaceTabId || state.tabs[0].id;
    let rightTabId = state.splitWorkspace.rightTabId;
    if (!rightTabId || rightTabId === leftTabId) {
      rightTabId = state.tabs.find((t) => t.id !== leftTabId)?.id || state.tabs[1].id;
      state.splitWorkspace.rightTabId = rightTabId;
    }
    const leftTab = state.tabs.find((t) => t.id === leftTabId) || state.tabs[0];
    const rightTab = state.tabs.find((t) => t.id === rightTabId) || state.tabs[1];
    const ratio = Math.max(20, Math.min(80, state.splitWorkspace.ratio || 50));

    content.innerHTML = `
      <div class="split-workspace-container" id="splitWorkspaceContainer" style="--split-ratio: ${ratio}%;">
        <div class="split-workspace-pane split-pane-left">
          <div class="split-pane-header">
            <span class="split-pane-badge">Left Workspace</span>
            <strong class="split-pane-title">${leftTab.kind === 'project' ? '▣' : leftTab.kind === 'compare' ? '⇄' : '◇'} ${esc(leftTab.title)}</strong>
            <span class="spacer"></span>
            <button class="btn btn-sm" data-activate-tab="${esc(leftTab.id)}" title="Focus this tab">Focus</button>
            <button class="btn btn-sm" data-close-tab="${esc(leftTab.id)}" title="Close left tab">✕</button>
          </div>
          <div class="split-pane-body">
            ${renderTabPaneWorkspace(state, leftTab, 'left')}
          </div>
        </div>
        <div class="split-workspace-divider" id="splitWorkspaceDivider" title="Drag to resize split workspace panes">
          <div class="split-divider-handle"></div>
        </div>
        <div class="split-workspace-pane split-pane-right">
          <div class="split-pane-header">
            <span class="split-pane-badge">Right Workspace</span>
            <strong class="split-pane-title">${rightTab.kind === 'project' ? '▣' : rightTab.kind === 'compare' ? '⇄' : '◇'} ${esc(rightTab.title)}</strong>
            <span class="spacer"></span>
            <button class="btn btn-sm" data-activate-tab="${esc(rightTab.id)}" title="Focus this tab">Focus</button>
            <button class="btn btn-sm" data-action="close-split-pane" title="Close split view">✕ Undock</button>
          </div>
          <div class="split-pane-body">
            ${renderTabPaneWorkspace(state, rightTab, 'right')}
          </div>
        </div>
      </div>
    `;
    return;
  }

  const isNewAssetDraft = Boolean(state.draft && !state.db.assets.some((x) => x.id === state.draft.id));
  if (state.editing && isNewAssetDraft) {
    setHeading('Asset Editor', 'Configure asset identity, lifecycle dates, financials, and custom type properties.');
    content.innerHTML = renderAssetEditForm(state);
    return;
  }

  if (state.projectEditing) {
    setHeading('Project Editor', 'Manage project objectives, schedule, budget, and organization ownership.');
    content.innerHTML = renderProjectEditForm(state);
    return;
  }

  if (state.tab === 'AssetWorkspace') {
    const a = state.db.assets.find((x) => x.id === state.selected);
    if (a) {
      head.innerHTML = '';
      content.innerHTML = renderAssetWorkspace(state, a);
      return;
    }
    state.tab = 'Assets';
  }

  if (state.tab === 'ProjectWorkspace') {
    const p = (state.db.projects || []).find((x) => x.id === state.projectSelected);
    if (p) {
      head.innerHTML = '';
      content.innerHTML = renderProjectWorkspace(state, p);
      return;
    }
    state.tab = 'Projects';
  }

  if (state.tab === 'Compare') {
    const activeTab = state.tabs.find((t) => t.id === state.activeWorkspaceTabId);
    head.innerHTML = '';
    content.innerHTML = renderCompareWorkspace(state, activeTab);
    return;
  }

  switch (state.tab) {
    case 'Overview':
      setHeading('Portfolio Intelligence Overview', 'Live metrics calculated directly from your authoritative local registry.');
      content.innerHTML = renderOverviewDashboard(state);
      break;
    case 'Operations':
      head.innerHTML = '';
      content.innerHTML = renderOperationsView(state);
      break;
    case 'Assets': {
      const title = state.assetScope || state.collectionFilter || state.category || 'All assets';
      const sub = state.assetScope === 'Favorites'
        ? 'Starred high-priority assets.'
        : state.assetScope === 'Recent'
          ? 'Recently updated records across your registry.'
          : 'Switch between Gallery, Table, List, Kanban, Tree, Graph, Timeline, Calendar, and Map views on the same live database.';
      setHeading(title, sub);
      content.innerHTML = `${renderAssetToolbar(state)}${renderAssetViews(state)}`;
      break;
    }
    case 'Projects':
      setHeading('Project Portfolio', 'Manage initiatives, deliverables, milestones, budgets, and multi-asset links.');
      content.innerHTML = renderProjectsList(state);
      break;
    case 'Maintenance':
      setHeading('Lifecycle & Maintenance', 'Track lifecycle pipeline states, overdue reviews, expiring contracts, and service history.');
      content.innerHTML = renderLifecycleView(state.db);
      break;
    case 'Valuation':
      setHeading('Financial Intelligence & Valuation', 'Acquisition, development, maintenance, recurring expenses, depreciation, and verified vs estimated valuations.');
      content.innerHTML = renderValuationView(state.db);
      break;
    case 'Intelligence':
      setHeading('Asset Intelligence', 'Optional local Ollama analysis and offline heuristic auditing with explicit approval review.');
      content.innerHTML = renderIntelligenceView(state);
      break;
    case 'Asset Types':
      setHeading('Asset Classification & Schemas', 'Configure asset types, custom property groups, validation rules, templates, and lifecycle states.');
      content.innerHTML = renderAssetTypesView(state);
      break;
    case 'Organizations':
      setHeading('Organizations & Ownership', 'Manage companies, brands, divisions, teams, and ownership hierarchies.');
      content.innerHTML = renderOrganizationsView(state);
      break;
    case 'Relationships':
      setHeading('Structured Relationship Engine', 'Inspect and create typed directional dependencies across assets and projects.');
      content.innerHTML = renderRelationshipsView(state);
      break;
    case 'Media':
      setHeading('Media & Attachments', 'Files and external resource links stored across your portfolio.');
      content.innerHTML = renderMediaView(state);
      break;
    case 'Database':
      setHeading('Database, Health & Import/Export', 'IndexedDB persistence, integrity checks, duplicate detection, snapshots, CSV mapping, and bundles.');
      content.innerHTML = renderDatabaseView(state);
      break;
    case 'Slate':
      setHeading('Slate Host Adapter', 'Standalone compatibility and host environment diagnostics.');
      content.innerHTML = renderSlateIntegrationView(state);
      break;
    default:
      setHeading('Portfolio Intelligence Overview', '');
      content.innerHTML = renderOverviewDashboard(state);
  }
}

function renderRightInspector() {
  const ins = $('rightInspector');
  if (!ins) return;
  const db = state.db;

  if (state.tab === 'ProjectWorkspace' || (state.tab === 'Projects' && state.projectSelected)) {
    const p = (db.projects || []).find((x) => x.id === state.projectSelected);
    if (p) {
      ins.innerHTML = `
        <div class="section-head">
          <h3>Project Inspector</h3>
          <button class="icon-btn" data-action="toggle-inspector" title="Collapse Inspector panel">◨</button>
        </div>
        <div class="meta-line"><span class="num muted">${esc(p.id)}</span> · <span>${esc(p.status)}</span></div>
        <h4>${esc(p.name)}</h4>
        <dl class="kv-grid">
          <dt>Type</dt><dd>${esc(p.type)}</dd>
          <dt>Organization</dt><dd>${esc(p.organization || '—')}</dd>
          <dt>Progress</dt><dd class="num">${Number(p.progress || 0)}%</dd>
          <dt>Budget</dt><dd class="num">${esc(money(p.budget))}</dd>
          <dt>Spent</dt><dd class="num">${esc(money(p.spent))}</dd>
          <dt>Assets</dt><dd class="num">${(p.assetIds || []).length}</dd>
        </dl>
        <div class="col-actions">
          <button class="primary" data-open-project="${esc(p.id)}">Open Project Tab</button>
          <button data-action="export-project-package" data-id="${esc(p.id)}">Export Package</button>
        </div>
      `;
      return;
    }
  }

  const a = db.assets.find((x) => x.id === state.selected);
  if (!a) {
    ins.innerHTML = `
      <div class="section-head">
        <h3>Inspector</h3>
        <button class="icon-btn" data-action="toggle-inspector" title="Collapse Inspector panel">◨</button>
      </div>
      <p class="muted">Click any asset to open its full Asset Profile, or use checkboxes / Ctrl+click to select multiple items for bulk actions.</p>
      <div class="col-actions">
        <button data-action="new-asset">＋ New Asset</button>
        <button data-action="new-project">＋ New Project</button>
        <button data-action="open-command-palette">Command Palette (⌘K)</button>
      </div>
      <div class="section-head"><h3>Recent Activity</h3></div>
      ${(db.logs || []).slice(0, 6).map((l) => `<div class="log"><small class="num muted">${esc(l.time.slice(0, 16).replace('T', ' '))}</small><div>${esc(l.message)}</div></div>`).join('')}
    `;
    return;
  }

  const fin = assetFinancialSummary(a);
  const doc = calculateDocCompleteness(a, db.schemas);
  const relatedProjects = (db.projects || []).filter((p) => (p.assetIds || []).includes(a.id));
  const relCount = (db.relationships || []).filter((r) => r.from === 'asset:' + a.id || r.to === 'asset:' + a.id).length;

  ins.innerHTML = `
    <div class="section-head">
      <h3>${state.tab === 'AssetWorkspace' ? 'Profile Inspector' : 'Asset Inspector'}</h3>
      <div class="row-actions">
        <button class="icon-btn" data-action="toggle-fav" data-id="${esc(a.id)}" title="Toggle favorite">${a.favorite ? '★' : '☆'}</button>
        <button class="icon-btn" data-action="toggle-inspector" title="Collapse Inspector panel">◨</button>
      </div>
    </div>
    <div class="meta-line"><span class="num muted">${esc(a.id)}</span> · <span>${esc(a.type)}</span></div>
    <h4>${esc(a.name)}</h4>
    <div class="col-actions">
      ${state.tab === 'AssetWorkspace' && state.selected === a.id ? `
        <button class="${state.editing ? 'active' : 'primary'}" data-edit-asset="${esc(a.id)}">${state.editing ? 'Close Inline Editor' : 'Edit Profile Inline'}</button>
      ` : `
        <button class="primary" data-open-asset="${esc(a.id)}">Open Asset Profile</button>
        <button data-edit-asset="${esc(a.id)}">Edit Properties</button>
      `}
      <button data-action="quick-preview" data-key="asset:${esc(a.id)}">Quick Preview</button>
      <button data-action="compare-with" data-id="${esc(a.id)}">Compare Side-by-Side</button>
    </div>

    <div class="section-head"><h3>Health &amp; Financials</h3></div>
    <dl class="kv-grid">
      <dt>State</dt><dd class="${overdue(a) ? 'tone-danger' : ''}">${esc(a.status)}</dd>
      <dt>Owner</dt><dd>${esc(a.owner || 'Unassigned')}</dd>
      <dt>Docs Score</dt><dd class="num">${doc.score}%</dd>
      <dt>Total Cost</dt><dd class="num">${esc(moneyPrecise(fin.totalCost, fin.currency))}</dd>
      <dt>Estimated</dt><dd class="num">${esc(moneyPrecise(fin.estimatedValue, fin.currency))}</dd>
      <dt>Verified</dt><dd class="num">${fin.hasVerified ? esc(moneyPrecise(fin.verifiedValuation, fin.currency)) : 'Unverified'}</dd>
      <dt>Review Due</dt><dd class="num">${esc(a.due || '—')}</dd>
      <dt>Relationships</dt><dd class="num">${relCount}</dd>
    </dl>

    <div class="section-head"><h3>Linked Projects (${relatedProjects.length})</h3></div>
    ${relatedProjects.map((p) => `
      <div class="linkrow" data-open-project="${esc(p.id)}">
        <b class="spacer">${esc(p.name)}</b>
        <small class="muted">${esc(p.status)}</small>
      </div>
    `).join('') || '<p class="muted">Not linked to a project.</p>'}

    <form id="inspectorLinkProjectForm" data-asset-id="${esc(a.id)}" class="toolbar">
      <select name="projectId" required>
        <option value="">Link to project…</option>
        ${(db.projects || []).filter((p) => !(p.assetIds || []).includes(a.id)).map((p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}
      </select>
      <button type="submit">Link</button>
    </form>
  `;
}

function renderQuickPreview() {
  const modal = $('quickPreviewModal');
  if (!modal) return;
  if (!state.quickPreviewKey) {
    modal.classList.add('hidden');
    modal.innerHTML = '';
    return;
  }

  const key = state.quickPreviewKey;
  if (key.startsWith('asset:')) {
    const a = state.db.assets.find((x) => x.id === key.slice(6));
    if (!a) { state.quickPreviewKey = null; modal.classList.add('hidden'); return; }
    const fin = assetFinancialSummary(a);
    const doc = calculateDocCompleteness(a, state.db.schemas);
    modal.classList.remove('hidden');
    modal.innerHTML = `
      <div class="modal-card">
        <div class="section-head">
          <div><small class="muted num">${esc(a.id)} · ${esc(a.type)}</small><h3>${esc(a.name)}</h3></div>
          <button data-action="close-quick-preview">✕</button>
        </div>
        <dl class="kv-grid">
          <dt>Status</dt><dd>${esc(a.status)}</dd>
          <dt>Owner</dt><dd>${esc(a.owner || 'Unassigned')}</dd>
          <dt>Location</dt><dd>${esc(a.location || '—')}</dd>
          <dt>Total Cost</dt><dd class="num">${esc(moneyPrecise(fin.totalCost, fin.currency))}</dd>
          <dt>Estimated Value</dt><dd class="num">${esc(moneyPrecise(fin.estimatedValue, fin.currency))}</dd>
          <dt>Verified Valuation</dt><dd class="num">${fin.hasVerified ? esc(moneyPrecise(fin.verifiedValuation, fin.currency)) : 'Unverified'}</dd>
          <dt>Docs Completeness</dt><dd class="num">${doc.score}%</dd>
          <dt>Review Due</dt><dd class="num">${esc(a.due || '—')}</dd>
        </dl>
        ${a.documentation?.overview ? `<p class="muted">${esc(a.documentation.overview)}</p>` : ''}
        <div class="toolbar">
          <button class="primary" data-open-asset="${esc(a.id)}" data-close-preview-first>Open Full Workspace Tab</button>
          <button data-action="compare-with" data-id="${esc(a.id)}" data-close-preview-first>Compare</button>
          <button data-action="close-quick-preview">Close</button>
        </div>
      </div>
    `;
  }
}

function renderCommandPalette() {
  const modal = $('commandPaletteModal');
  if (!modal) return;
  if (!state.commandPaletteOpen) {
    modal.classList.add('hidden');
    return;
  }
  modal.classList.remove('hidden');

  const q = state.commandQuery || '';
  const commands = [
    { kind: 'action', id: 'new-asset', title: 'New Asset', sub: 'Create a new asset record' },
    { kind: 'action', id: 'new-project', title: 'New Project', sub: 'Create a new project workspace' },
    { kind: 'action', id: 'open-compare', title: 'Split-Pane Asset Comparison', sub: 'Compare two assets side-by-side' },
    { kind: 'action', id: 'toggle-theme', title: 'Toggle Light / Dark Theme', sub: 'Switch workspace appearance' },
    { kind: 'action', id: 'run-heuristics', title: 'Run Portfolio Intelligence Audit', sub: 'Scan classifications, docs, and maintenance' },
    { kind: 'action', id: 'export-json', title: 'Export Full JSON Backup', sub: 'Download authoritative IndexedDB registry' },
    { kind: 'action', id: 'export-valuation-csv', title: 'Export Valuation CSV', sub: 'Download asset financial spreadsheet' },
    ...PRIMARY_TABS.map(([id, label]) => ({ kind: 'nav', id, title: `Go to ${label}`, sub: 'Workspace view' })),
    ...state.db.assets.map((a) => ({ kind: 'asset', id: a.id, title: a.name, sub: `Asset · ${a.type} · ${a.status}` })),
    ...(state.db.projects || []).map((p) => ({ kind: 'project', id: p.id, title: p.name, sub: `Project · ${p.status} · ${p.progress}%` }))
  ];

  const scored = commands
    .map((c) => ({ c, score: fuzzyScore(`${c.title} ${c.sub} ${c.id}`, q) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 14);

  const resultsEl = $('cmdPaletteResults');
  if (resultsEl) {
    resultsEl.innerHTML = scored.map(({ c }, i) => `
      <button class="cmd-item ${i === 0 ? 'active' : ''}" data-cmd-kind="${esc(c.kind)}" data-cmd-id="${esc(c.id)}">
        <b class="spacer">${esc(c.title)}</b>
        <small class="muted">${esc(c.sub)}</small>
      </button>
    `).join('') || '<div class="empty">No matching commands or records.</div>';
  }
}

function renderContextMenu() {
  const menu = $('contextMenu');
  if (!menu) return;
  if (!state.contextMenu) {
    menu.classList.add('hidden');
    return;
  }
  const { x, y, kind, id } = state.contextMenu;
  menu.classList.remove('hidden');
  menu.style.left = `${Math.min(x, window.innerWidth - 210)}px`;
  menu.style.top = `${Math.min(y, window.innerHeight - 220)}px`;

  if (kind === 'asset') {
    menu.innerHTML = `
      <button data-open-asset="${esc(id)}">Open Workspace Tab</button>
      <button data-action="quick-preview" data-key="asset:${esc(id)}">Quick Preview</button>
      <button data-action="compare-with" data-id="${esc(id)}">Compare Side-by-Side</button>
      <button data-action="toggle-fav" data-id="${esc(id)}">Toggle Favorite</button>
      <button data-edit-asset="${esc(id)}">Edit Asset</button>
      <button class="danger" data-action="delete-asset" data-id="${esc(id)}">Delete Asset</button>
    `;
  } else {
    menu.innerHTML = `
      <button data-open-project="${esc(id)}">Open Project Tab</button>
      <button data-action="edit-project" data-id="${esc(id)}">Edit Project</button>
      <button data-action="export-project-package" data-id="${esc(id)}">Export Package</button>
    `;
  }
}

function renderImportReviewModal() {
  const modal = $('importReviewModal');
  if (!modal) return;
  const p = state.pendingFileImport;
  if (!p || !p.files?.length) {
    modal.classList.add('hidden');
    modal.innerHTML = '';
    return;
  }
  modal.classList.remove('hidden');

  const files = p.files;
  const totalBytes = files.reduce((s, f) => s + (f.size || 0), 0);
  const sizeFormatted = totalBytes < 1024 * 1024
    ? `${(totalBytes / 1024).toFixed(1)} KB`
    : `${(totalBytes / (1024 * 1024)).toFixed(2)} MB`;

  const duplicateCount = files.filter((f) => f.isDuplicate).length;
  const db = state.db;

  modal.innerHTML = `
    <div class="modal-card import-review-card" role="dialog" aria-modal="true">
      <div class="modal-header">
        <div>
          <h3 id="importReviewTitle">Import External Files into Asset Vault</h3>
          <p class="muted">Review extracted metadata, duplicate checks, and select storage method for ${files.length} file(s) (${sizeFormatted})</p>
        </div>
        <button class="modal-close" data-action="cancel-file-import" title="Cancel import">×</button>
      </div>

      <form id="confirmFileImportForm">
        <div class="import-review-body">
          <div class="import-method-section">
            <label class="field-title">Storage &amp; Registration Method</label>
            <div class="import-method-options">
              <label class="method-option-card ${p.importMethod === 'metadata' ? 'selected' : ''}">
                <input type="radio" name="importMethod" value="metadata" ${p.importMethod === 'metadata' ? 'checked' : ''} data-import-method-radio>
                <div class="method-info">
                  <strong>Metadata Registration (Recommended)</strong>
                  <p class="muted">Registers asset records with extracted file properties, MIME classification, and name. Zero storage quota consumption.</p>
                </div>
              </label>

              <label class="method-option-card ${p.importMethod === 'file-copy' ? 'selected' : ''}">
                <input type="radio" name="importMethod" value="file-copy" ${p.importMethod === 'file-copy' ? 'checked' : ''} data-import-method-radio>
                <div class="method-info">
                  <strong>Local File Copy (Stored in Vault)</strong>
                  <p class="muted">Copies file payload into Asset Vault IndexedDB storage. Files must be under 512 KB (max total 2 MB media quota).</p>
                </div>
              </label>

              <label class="method-option-card ${p.importMethod === 'uri-ref' ? 'selected' : ''}">
                <input type="radio" name="importMethod" value="uri-ref" ${p.importMethod === 'uri-ref' ? 'checked' : ''} data-import-method-radio>
                <div class="method-info">
                  <strong>Authorized Persistent Resource URI</strong>
                  <p class="muted">Registers file with local/network URI reference (<code>file:///</code>, intranet, or cloud URL). Preserves link without duplicating data.</p>
                </div>
              </label>
            </div>
          </div>

          <div class="import-defaults-grid">
            <div class="field">
              <label>Default Domain Classification</label>
              <select name="targetCategory" id="importDefaultCategory">
                ${db.categories.map((c) => `
                  <option value="${esc(c)}" ${p.targetCategory === c ? 'selected' : ''}>${esc(c)}</option>
                `).join('')}
              </select>
            </div>

            <div class="field">
              <label>Link to Project (Optional)</label>
              <select name="targetProject" id="importTargetProject">
                <option value="">(None - Independent assets)</option>
                ${(db.projects || []).map((prj) => `
                  <option value="${esc(prj.id)}" ${p.targetProject === prj.id ? 'selected' : ''}>${esc(prj.name)}</option>
                `).join('')}
              </select>
            </div>

            <div class="field">
              <label>Assign Collection</label>
              <input name="targetCollection" list="importCollectionList" value="${esc(p.targetCollection || '')}" placeholder="e.g. Q4 Deliverables">
              <datalist id="importCollectionList">
                ${[...new Set(db.assets.map((a) => a.collection).filter(Boolean))].map((col) => `
                  <option value="${esc(col)}">
                `).join('')}
              </datalist>
            </div>

            <div class="field">
              <label>Initial Lifecycle State</label>
              <select name="targetStatus">
                ${LIFECYCLE_STATES.map((st) => `
                  <option value="${esc(st)}" ${st === 'Draft' ? 'selected' : ''}>${esc(st)}</option>
                `).join('')}
              </select>
            </div>
          </div>

          <div class="field">
            <label>Tags (comma-separated)</label>
            <input name="tags" value="${esc(p.tags || '')}" placeholder="e.g. import, external, v14">
          </div>

          ${duplicateCount > 0 ? `
            <div class="notice-box warn-box">
              ⚠️ <strong>${duplicateCount} file(s)</strong> share names with existing assets in your registry. Duplicate handling: existing records will be preserved; new assets will be registered with a distinct ID.
            </div>
          ` : ''}

          <div class="import-files-table-wrapper">
            <label class="field-title">Files to Register (${files.length})</label>
            <table class="import-files-table">
              <thead>
                <tr>
                  <th>File Name</th>
                  <th>Relative Path</th>
                  <th>Size</th>
                  <th>Suggested Domain</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${files.map((f) => `
                  <tr>
                    <td><strong>${esc(f.name)}</strong></td>
                    <td class="muted">${esc(f.relativePath || f.name)}</td>
                    <td class="tabular-nums">${f.sizeFormatted}</td>
                    <td><span class="badge">${esc(f.suggestedDomain)}</span></td>
                    <td>
                      ${f.isDuplicate
                        ? '<span class="status-badge warn">Existing Name</span>'
                        : '<span class="status-badge ok">New</span>'}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn" data-action="cancel-file-import">Cancel</button>
          <button type="submit" class="btn primary">Confirm &amp; Register ${files.length} Asset(s)</button>
        </div>
      </form>
    </div>
  `;
}

function renderRelationshipModal() {
  const modal = $('relationshipModal');
  if (!modal) return;
  const p = state.pendingRelationshipDrop;
  if (!p) {
    modal.classList.add('hidden');
    modal.innerHTML = '';
    return;
  }
  modal.classList.remove('hidden');

  const db = state.db;
  const src = db.assets.find((a) => a.id === p.sourceId);
  const tgt = db.assets.find((a) => a.id === p.targetId);

  if (!src || !tgt) {
    modal.classList.add('hidden');
    state.pendingRelationshipDrop = null;
    return;
  }

  const existingForward = (db.relationships || []).find((r) => r.from === 'asset:' + src.id && r.to === 'asset:' + tgt.id);
  const existingReverse = (db.relationships || []).find((r) => r.from === 'asset:' + tgt.id && r.to === 'asset:' + src.id);

  const REL_TYPES = [
    ['references', 'References (General citation / link)'],
    ['depends-on', 'Depends On (Prerequisite / upstream dependency)'],
    ['contains', 'Contains (Parent / child composition)'],
    ['implements', 'Implements (Specification / fulfillment)'],
    ['derived-from', 'Derived From (Origin / lineage)'],
    ['integrates-with', 'Integrates With (Interface / service connector)'],
    ['replaces', 'Replaces (Superseded version)']
  ];

  modal.innerHTML = `
    <div class="modal-card relationship-modal-card" role="dialog" aria-modal="true">
      <div class="modal-header">
        <div>
          <h3 id="relationshipModalTitle">Connect Assets via Relationship</h3>
          <p class="muted">Create an authoritative semantic relationship between dropped assets</p>
        </div>
        <button class="modal-close" data-action="cancel-relationship-modal" title="Cancel">×</button>
      </div>

      <form id="confirmRelationshipForm">
        <div class="relationship-modal-body">
          <div class="rel-preview-strip">
            <div class="rel-node-box">
              <span class="rel-node-badge">${esc(src.type)}</span>
              <strong>${esc(src.name)}</strong>
              <small class="muted">${esc(src.id)}</small>
            </div>

            <div class="rel-arrow-connector">
              <span class="rel-arrow-label" id="relDirectionLabel">
                ${p.direction === 'reverse' ? '←' : p.direction === 'bidirectional' ? '⇄' : '→'}
              </span>
            </div>

            <div class="rel-node-box">
              <span class="rel-node-badge">${esc(tgt.type)}</span>
              <strong>${esc(tgt.name)}</strong>
              <small class="muted">${esc(tgt.id)}</small>
            </div>
          </div>

          ${(existingForward || existingReverse) ? `
            <div class="notice-box warn-box">
              ⚠️ A link already exists between these assets:
              <code>${existingForward ? `${existingForward.type} (Forward)` : ''}${existingReverse ? ` ${existingReverse.type} (Reverse)` : ''}</code>.
              Adding this connection will establish an additional semantic link.
            </div>
          ` : ''}

          <div class="field">
            <label>Relationship Direction</label>
            <div class="segmented-control">
              <label class="seg-btn">
                <input type="radio" name="relDirection" value="forward" ${p.direction !== 'reverse' && p.direction !== 'bidirectional' ? 'checked' : ''} data-rel-dir-radio>
                <span>${esc(src.name)} → ${esc(tgt.name)}</span>
              </label>
              <label class="seg-btn">
                <input type="radio" name="relDirection" value="reverse" ${p.direction === 'reverse' ? 'checked' : ''} data-rel-dir-radio>
                <span>${esc(tgt.name)} → ${esc(src.name)}</span>
              </label>
              <label class="seg-btn">
                <input type="radio" name="relDirection" value="bidirectional" ${p.direction === 'bidirectional' ? 'checked' : ''} data-rel-dir-radio>
                <span>⇄ Bidirectional</span>
              </label>
            </div>
          </div>

          <div class="field">
            <label>Relationship Type</label>
            <select name="relType" id="relTypeSelect">
              ${REL_TYPES.map(([val, label]) => `
                <option value="${val}" ${p.type === val ? 'selected' : ''}>${esc(label)}</option>
              `).join('')}
            </select>
          </div>

          <div class="field">
            <label>Notes / Context / Evidence</label>
            <textarea name="relNote" rows="2" placeholder="e.g. Upstream API dependency, shared CAD assembly, or specification reference">${esc(p.note || '')}</textarea>
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn" data-action="cancel-relationship-modal">Cancel</button>
          <button type="submit" class="btn primary">Create Relationship</button>
        </div>
      </form>
    </div>
  `;
}

export function bindGlobalUIEvents() {
  // Resizable side panels
  const attachResizer = (handleId, prefKey, minW, maxW, invert = false) => {
    const handle = $(handleId);
    if (!handle) return;
    handle.addEventListener('mousedown', (e) => {
      e.preventDefault();
      const startX = e.clientX;
      const startW = state.uiPrefs[prefKey] || (invert ? 300 : 228);
      const onMove = (mv) => {
        const dx = invert ? (startX - mv.clientX) : (mv.clientX - startX);
        const nextW = Math.max(minW, Math.min(maxW, startW + dx));
        state.uiPrefs[prefKey] = nextW;
        document.documentElement.style.setProperty(invert ? '--right-w' : '--left-w', `${nextW}px`);
      };
      const onUp = () => {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        savePrefs();
      };
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    });
  };
  attachResizer('leftResizer', 'leftWidth', 165, 360, false);
  attachResizer('rightResizer', 'rightWidth', 220, 440, true);

  // Header buttons
  $('themeToggleBtn')?.addEventListener('click', () => { toggleTheme(); render(); });
  $('cmdPaletteBtn')?.addEventListener('click', () => {
    state.commandPaletteOpen = true;
    state.commandQuery = '';
    render();
    setTimeout(() => $('cmdPaletteInput')?.focus(), 20);
  });
  $('newAssetHeaderBtn')?.addEventListener('click', () => startNewAsset());

  // Command palette input
  $('cmdPaletteInput')?.addEventListener('input', (e) => {
    state.commandQuery = e.target.value;
    renderCommandPalette();
  });
  $('cmdPaletteInput')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      $('cmdPaletteResults')?.querySelector('.cmd-item')?.click();
    }
  });

  // Global keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      state.commandPaletteOpen = !state.commandPaletteOpen;
      state.commandQuery = '';
      render();
      if (state.commandPaletteOpen) setTimeout(() => $('cmdPaletteInput')?.focus(), 20);
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
      if (e.shiftKey) {
        e.preventDefault();
        dragDropManager.redo(state.db, save, showNotice, render);
      } else {
        e.preventDefault();
        dragDropManager.undo(state.db, save, showNotice, render);
      }
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      dragDropManager.redo(state.db, save, showNotice, render);
      return;
    }
    if (e.key === 'Escape') {
      if (state.commandPaletteOpen || state.quickPreviewKey || state.contextMenu || state.pendingFileImport || state.pendingRelationshipDrop) {
        state.commandPaletteOpen = false;
        state.quickPreviewKey = null;
        state.contextMenu = null;
        state.pendingFileImport = null;
        state.pendingRelationshipDrop = null;
        render();
      }
      return;
    }
    const activeTag = document.activeElement?.tagName;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(activeTag)) return;

    if (e.altKey && e.key >= '1' && e.key <= '9') {
      const idx = Number(e.key) - 1;
      if (PRIMARY_TABS[idx]) {
        e.preventDefault();
        switchMainTab(PRIMARY_TABS[idx][0]);
        render();
      }
    } else if (e.key === 'n' && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      startNewAsset();
    } else if (e.key === 't' && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      toggleTheme();
      render();
    }
  });

  // Context menu trigger
  document.addEventListener('contextmenu', (e) => {
    const target = e.target.closest('[data-context-kind][data-context-id]');
    if (!target) {
      if (state.contextMenu) { state.contextMenu = null; renderContextMenu(); }
      return;
    }
    e.preventDefault();
    state.contextMenu = {
      x: e.clientX,
      y: e.clientY,
      kind: target.dataset.contextKind,
      id: target.dataset.contextId
    };
    renderContextMenu();
  });

  // File inputs
  $('import')?.addEventListener('change', handleJSONImport);
  $('csvImportInput')?.addEventListener('change', handleCSVFileSelected);
  $('folderScanInput')?.addEventListener('change', handleLocalScanInput);
  $('archiveScanInput')?.addEventListener('change', handleLocalScanInput);

  // Delegated click & drag-threshold guards
  document.addEventListener('mousedown', (e) => {
    if (e.button === 0) {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    } else {
      pointerDownPos = null;
    }
  });
  document.addEventListener('click', handleDocumentClick);
  document.addEventListener('dblclick', handleDocumentDblClick);
  document.addEventListener('input', handleDocumentInput);
  document.addEventListener('change', handleDocumentChange);
  document.addEventListener('submit', handleDocumentSubmit);

  // Window drag & drop for external files from OS
  let dragCounter = 0;
  window.addEventListener('dragenter', (e) => {
    if (e.dataTransfer?.types?.includes('Files')) {
      dragCounter++;
      $('globalDropOverlay')?.classList.remove('hidden');
    }
  });

  window.addEventListener('dragleave', (e) => {
    if (e.dataTransfer?.types?.includes('Files')) {
      dragCounter = Math.max(0, dragCounter - 1);
      if (dragCounter === 0) {
        $('globalDropOverlay')?.classList.add('hidden');
      }
    }
  });

  window.addEventListener('dragover', (e) => {
    if (e.dataTransfer?.types?.includes('Files')) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    }
  });

  window.addEventListener('drop', async (e) => {
    dragCounter = 0;
    $('globalDropOverlay')?.classList.add('hidden');

    if (e.dataTransfer?.files?.length) {
      e.preventDefault();
      const extracted = await dragDropManager.extractFilesFromDrop(e.dataTransfer, state.db.assets);
      if (extracted.length > 0) {
        state.pendingFileImport = {
          files: extracted,
          importMethod: 'metadata', // Default: Metadata registration
          targetCategory: state.category && state.category !== 'All assets' ? state.category : extracted[0]?.suggestedDomain || 'Digital',
          targetProject: (state.db.projects && state.db.projects[0]) ? state.db.projects[0].id : '',
          targetCollection: state.collectionFilter || '',
          targetStatus: 'Draft',
          tags: ''
        };
        render();
      }
    }
  });

  // Central Drag & Drop Controller
  document.addEventListener('dragstart', (e) => {
    const card = e.target.closest('[data-drag-asset]');
    if (card) {
      const aid = card.dataset.dragAsset;
      let selectedIds = dragDropManager.getSelectedIds();
      if (!selectedIds.includes(aid)) {
        dragDropManager.clearSelection();
        dragDropManager.select(aid, true);
        selectedIds = [aid];
      }
      const a = state.db.assets.find((x) => x.id === aid);
      const ghost = dragDropManager.createDragGhost(
        `${a?.name || aid}${selectedIds.length > 1 ? ` (+${selectedIds.length - 1} more)` : ''}`,
        selectedIds.length
      );
      e.dataTransfer.setDragImage(ghost, 20, 20);
      e.dataTransfer.setData('text/plain', JSON.stringify({
        type: DRAG_TYPES.ASSET,
        assetIds: selectedIds,
        primaryId: aid
      }));
      e.dataTransfer.effectAllowed = 'copyMove';
      dragDropManager.startDrag(DRAG_TYPES.ASSET, { assetIds: selectedIds, primaryId: aid }, ghost);
      return;
    }

    const tabEl = e.target.closest('[data-drag-tab]');
    if (tabEl) {
      const tabId = tabEl.dataset.dragTab;
      e.dataTransfer.setData('text/plain', JSON.stringify({ type: DRAG_TYPES.TAB, tabId }));
      e.dataTransfer.effectAllowed = 'move';
      dragDropManager.startDrag(DRAG_TYPES.TAB, { tabId }, null);
      return;
    }

    const widgetEl = e.target.closest('[data-drag-widget]');
    if (widgetEl) {
      const widgetId = widgetEl.dataset.dragWidget;
      e.dataTransfer.setData('text/plain', JSON.stringify({ type: DRAG_TYPES.WIDGET, widgetId }));
      e.dataTransfer.effectAllowed = 'move';
      dragDropManager.startDrag(DRAG_TYPES.WIDGET, { widgetId }, null);
      return;
    }
  });

  const getDropTargetEl = (target) => {
    return target.closest([
      '[data-drop-asset-target]',
      '[data-drop-category-target]',
      '[data-drop-collection-target]',
      '[data-drop-project-target]',
      '[data-drop-favorite-target]',
      '[data-drop-status-target]',
      '[data-drop-kanban-status]',
      '[data-drop-calendar-date]',
      '[data-drop-tab-target]',
      '[data-drop-widget-target]'
    ].join(','));
  };

  document.addEventListener('dragover', (e) => {
    const dropTarget = getDropTargetEl(e.target);
    if (!dropTarget) return;

    const payload = dragDropManager.getPayload();
    if (!payload) return;

    if (payload.type === DRAG_TYPES.ASSET) {
      if (dropTarget.hasAttribute('data-drop-asset-target')) {
        const targetAid = dropTarget.dataset.dropAssetTarget;
        if (targetAid === payload.primaryId) return; // Cannot drop asset onto itself
      }
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      dropTarget.classList.add('drop-target-active');
    } else if (payload.type === DRAG_TYPES.TAB && dropTarget.hasAttribute('data-drop-tab-target')) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      dropTarget.classList.add('drop-target-active');
    } else if (payload.type === DRAG_TYPES.WIDGET && dropTarget.hasAttribute('data-drop-widget-target')) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      dropTarget.classList.add('drop-target-active');
    }
  });

  document.addEventListener('dragleave', (e) => {
    const dropTarget = getDropTargetEl(e.target);
    if (dropTarget && !dropTarget.contains(e.relatedTarget)) {
      dropTarget.classList.remove('drop-target-active');
    }
  });

  document.addEventListener('drop', (e) => {
    const dropTarget = getDropTargetEl(e.target);
    if (!dropTarget) return;

    const payload = dragDropManager.getPayload();
    if (!payload) return;

    e.preventDefault();
    dropTarget.classList.remove('drop-target-active');

    // 1. Asset dropped onto Asset -> Open Relationship Modal
    if (payload.type === DRAG_TYPES.ASSET && dropTarget.hasAttribute('data-drop-asset-target')) {
      const targetAid = dropTarget.dataset.dropAssetTarget;
      if (targetAid && targetAid !== payload.primaryId) {
        state.pendingRelationshipDrop = {
          sourceId: payload.primaryId,
          targetId: targetAid,
          direction: 'forward',
          type: 'references',
          note: ''
        };
        dragDropManager.endDrag();
        render();
      }
      return;
    }

    // 2. Asset dropped onto Category -> Reclassify
    if (payload.type === DRAG_TYPES.ASSET && dropTarget.hasAttribute('data-drop-category-target')) {
      const cat = dropTarget.dataset.dropCategoryTarget;
      const ids = payload.assetIds || [payload.primaryId];
      const prevMap = {};
      ids.forEach((id) => {
        const a = state.db.assets.find((x) => x.id === id);
        if (a) { prevMap[id] = a.type; a.type = cat; a.updated = new Date().toISOString(); }
      });
      dragDropManager.pushUndo({
        type: 'DROP_CATEGORY',
        description: `Reclassified ${ids.length} asset(s) to ${cat}`,
        undo: (database) => {
          Object.entries(prevMap).forEach(([aid, prevCat]) => {
            const a = database.assets.find((x) => x.id === aid);
            if (a) a.type = prevCat;
          });
        },
        redo: (database) => {
          ids.forEach((aid) => {
            const a = database.assets.find((x) => x.id === aid);
            if (a) a.type = cat;
          });
        }
      });
      dragDropManager.endDrag();
      save(`Reclassified ${ids.length} asset(s) to ${cat}`);
      showNotice(`Moved ${ids.length} asset(s) to ${cat}.`, 'ok');
      render();
      return;
    }

    // 3. Asset dropped onto Collection -> Assign collection
    if (payload.type === DRAG_TYPES.ASSET && dropTarget.hasAttribute('data-drop-collection-target')) {
      const col = dropTarget.dataset.dropCollectionTarget;
      const ids = payload.assetIds || [payload.primaryId];
      const prevMap = {};
      ids.forEach((id) => {
        const a = state.db.assets.find((x) => x.id === id);
        if (a) { prevMap[id] = a.collection; a.collection = col; a.updated = new Date().toISOString(); }
      });
      dragDropManager.pushUndo({
        type: 'DROP_COLLECTION',
        description: `Assigned ${ids.length} asset(s) to ${col}`,
        undo: (database) => {
          Object.entries(prevMap).forEach(([aid, prevCol]) => {
            const a = database.assets.find((x) => x.id === aid);
            if (a) a.collection = prevCol;
          });
        },
        redo: (database) => {
          ids.forEach((aid) => {
            const a = database.assets.find((x) => x.id === aid);
            if (a) a.collection = col;
          });
        }
      });
      dragDropManager.endDrag();
      save(`Assigned ${ids.length} asset(s) to ${col}`);
      showNotice(`Added ${ids.length} asset(s) to collection "${col}".`, 'ok');
      render();
      return;
    }

    // 4. Asset dropped onto Favorite target -> Star/Favorite
    if (payload.type === DRAG_TYPES.ASSET && dropTarget.hasAttribute('data-drop-favorite-target')) {
      const ids = payload.assetIds || [payload.primaryId];
      const prevMap = {};
      ids.forEach((id) => {
        const a = state.db.assets.find((x) => x.id === id);
        if (a) { prevMap[id] = a.favorite; a.favorite = true; a.updated = new Date().toISOString(); }
      });
      dragDropManager.pushUndo({
        type: 'DROP_FAVORITE',
        description: `Starred ${ids.length} asset(s)`,
        undo: (database) => {
          Object.entries(prevMap).forEach(([aid, prevFav]) => {
            const a = database.assets.find((x) => x.id === aid);
            if (a) a.favorite = prevFav;
          });
        },
        redo: (database) => {
          ids.forEach((aid) => {
            const a = database.assets.find((x) => x.id === aid);
            if (a) a.favorite = true;
          });
        }
      });
      dragDropManager.endDrag();
      save(`Starred ${ids.length} asset(s)`);
      showNotice(`Starred ${ids.length} asset(s).`, 'ok');
      render();
      return;
    }

    // 5. Asset dropped onto Kanban Status -> Update Status
    if (payload.type === DRAG_TYPES.ASSET && dropTarget.hasAttribute('data-drop-kanban-status')) {
      const nextStatus = dropTarget.dataset.dropKanbanStatus;
      const ids = payload.assetIds || [payload.primaryId];
      const prevMap = {};
      ids.forEach((id) => {
        const a = state.db.assets.find((x) => x.id === id);
        if (a && a.status !== nextStatus) {
          prevMap[id] = a.status;
          recordAssetRevision(state.db, a, `Status ${a.status} → ${nextStatus}`);
          a.status = nextStatus;
          if (nextStatus === 'Active' && !a.activationDate) a.activationDate = today();
          if (nextStatus === 'Archived' && !a.archiveDate) a.archiveDate = today();
          a.updated = new Date().toISOString();
        }
      });
      dragDropManager.pushUndo({
        type: 'DROP_STATUS',
        description: `Moved ${ids.length} asset(s) to ${nextStatus}`,
        undo: (database) => {
          Object.entries(prevMap).forEach(([aid, prevSt]) => {
            const a = database.assets.find((x) => x.id === aid);
            if (a) a.status = prevSt;
          });
        },
        redo: (database) => {
          ids.forEach((aid) => {
            const a = database.assets.find((x) => x.id === aid);
            if (a) a.status = nextStatus;
          });
        }
      });
      dragDropManager.endDrag();
      save(`Moved ${ids.length} asset(s) to ${nextStatus}`);
      showNotice(`Updated ${ids.length} asset(s) to ${nextStatus}.`, 'ok');
      render();
      return;
    }

    // 6. Asset dropped onto Calendar Date -> Update Due Date
    if (payload.type === DRAG_TYPES.ASSET && dropTarget.hasAttribute('data-drop-calendar-date')) {
      const nextDate = dropTarget.dataset.dropCalendarDate;
      const ids = payload.assetIds || [payload.primaryId];
      const prevMap = {};
      ids.forEach((id) => {
        const a = state.db.assets.find((x) => x.id === id);
        if (a) { prevMap[id] = a.due; a.due = nextDate; a.updated = new Date().toISOString(); }
      });
      dragDropManager.pushUndo({
        type: 'DROP_CALENDAR_DATE',
        description: `Rescheduled ${ids.length} asset(s) to ${nextDate}`,
        undo: (database) => {
          Object.entries(prevMap).forEach(([aid, prevDue]) => {
            const a = database.assets.find((x) => x.id === aid);
            if (a) a.due = prevDue;
          });
        },
        redo: (database) => {
          ids.forEach((aid) => {
            const a = database.assets.find((x) => x.id === aid);
            if (a) a.due = nextDate;
          });
        }
      });
      dragDropManager.endDrag();
      save(`Rescheduled ${ids.length} asset(s) to ${nextDate}`);
      showNotice(`Rescheduled ${ids.length} asset(s) to ${nextDate}.`, 'ok');
      render();
      return;
    }

    // 7. Tab dropped onto Tab -> Reorder
    if (payload.type === DRAG_TYPES.TAB && dropTarget.hasAttribute('data-drop-tab-target')) {
      const targetTabId = dropTarget.dataset.dropTabTarget;
      if (targetTabId && targetTabId !== payload.tabId) {
        reorderTabs(payload.tabId, targetTabId, false);
        dragDropManager.endDrag();
        render();
      }
      return;
    }

    // 8. Widget dropped onto Widget -> Reorder Dashboard
    if (payload.type === DRAG_TYPES.WIDGET && dropTarget.hasAttribute('data-drop-widget-target')) {
      const targetWidgetId = dropTarget.dataset.dropWidgetTarget;
      if (targetWidgetId && targetWidgetId !== payload.widgetId) {
        const widgets = [...(state.db.dashboardWidgets || [])].sort((a, b) => a.order - b.order);
        const srcIdx = widgets.findIndex((w) => w.id === payload.widgetId);
        const tgtIdx = widgets.findIndex((w) => w.id === targetWidgetId);
        if (srcIdx >= 0 && tgtIdx >= 0) {
          const [moved] = widgets.splice(srcIdx, 1);
          widgets.splice(tgtIdx, 0, moved);
          widgets.forEach((w, i) => { w.order = i; });
          state.db.dashboardWidgets = widgets;
          save('Reordered dashboard layout');
          dragDropManager.endDrag();
          render();
        }
      }
      return;
    }
  });

  document.addEventListener('dragend', () => {
    lastDragEndAt = Date.now();
    dragDropManager.endDrag();
    document.querySelectorAll('.drop-target-active').forEach((el) => el.classList.remove('drop-target-active'));
  });

  // Split Workspace Resizer interaction
  let splitResizing = false;
  document.addEventListener('mousedown', (e) => {
    if (e.target.closest('#splitWorkspaceDivider')) {
      splitResizing = true;
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    }
  });

  window.addEventListener('mousemove', (e) => {
    if (!splitResizing) return;
    const container = $('splitWorkspaceContainer');
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const currentX = e.clientX - rect.left;
    const ratio = Math.max(20, Math.min(80, (currentX / rect.width) * 100));
    state.splitWorkspace.ratio = Math.round(ratio);
    container.style.setProperty('--split-ratio', `${state.splitWorkspace.ratio}%`);
  });

  window.addEventListener('mouseup', () => {
    if (splitResizing) {
      splitResizing = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      savePrefs();
    }
  });

  // Graph pan & wheel zoom
  let graphPanning = false;
  let panStart = { x: 0, y: 0 };
  document.addEventListener('mousedown', (e) => {
    const svg = e.target.closest('#vaultGraphSvg');
    if (svg && !e.target.closest('.graph-node') && !e.target.closest('.graph-edge')) {
      graphPanning = true;
      panStart = { x: e.clientX, y: e.clientY };
    }
  });
  window.addEventListener('mousemove', (e) => {
    if (!graphPanning) return;
    const dx = (e.clientX - panStart.x) / (state.graphConfig.zoom || 1);
    const dy = (e.clientY - panStart.y) / (state.graphConfig.zoom || 1);
    panStart = { x: e.clientX, y: e.clientY };
    state.graphConfig.panX += dx;
    state.graphConfig.panY += dy;
    const svg = $('vaultGraphSvg');
    if (svg) {
      const z = state.graphConfig.zoom || 1;
      const vbW = 920 / z;
      const vbH = 500 / z;
      const vbX = (920 - vbW) / 2 - state.graphConfig.panX;
      const vbY = (500 - vbH) / 2 - state.graphConfig.panY;
      svg.setAttribute('viewBox', `${vbX.toFixed(1)} ${vbY.toFixed(1)} ${vbW.toFixed(1)} ${vbH.toFixed(1)}`);
    }
  });
  window.addEventListener('mouseup', () => { graphPanning = false; });
  document.addEventListener('wheel', (e) => {
    if (!e.target.closest('#vaultGraphSvg')) return;
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 0.9;
    state.graphConfig.zoom = Math.max(0.4, Math.min(2.4, (state.graphConfig.zoom || 1) * factor));
    render();
  }, { passive: false });
}

let pointerDownPos = null;
let lastDragEndAt = 0;

function openAssetProfileFromContext(asset, subTab = 'Overview', extra = {}) {
  if (!asset) return;
  if (state.tab !== 'AssetWorkspace') {
    captureProfileReturnContext();
  }
  openWorkspaceTab('asset', asset.id, asset.name, { subTab, ...extra });
  render();
  requestAnimationFrame(() => {
    const cp = document.querySelector('section.center-pane');
    if (cp) cp.scrollTop = 0;
  });
}

function startNewAsset(prefill = {}) {
  const type = state.category && state.category !== 'All assets' ? state.category : (state.db.categories[0] || 'Custom');
  state.editing = true;
  state.draft = {
    id: 'AST-' + uid().slice(0, 8),
    name: '',
    type,
    status: 'Draft',
    currency: 'USD',
    createdDate: today(),
    customValues: {},
    ...prefill
  };
  render();
}

function startNewProject() {
  state.projectEditing = true;
  state.projectDraft = {
    id: 'PRJ-' + uid().slice(0, 8),
    name: '',
    type: 'Software development',
    status: 'Planned',
    priority: 'Normal',
    progress: 0,
    budget: 0,
    spent: 0,
    assetIds: []
  };
  render();
}

async function handleDocumentClick(e) {
  if (state.contextMenu && !e.target.closest('#contextMenu')) {
    state.contextMenu = null;
    renderContextMenu();
  }
  if (e.target.id === 'commandPaletteModal') {
    state.commandPaletteOpen = false;
    render();
    return;
  }
  if (e.target.id === 'quickPreviewModal') {
    state.quickPreviewKey = null;
    render();
    return;
  }

  const closeFirst = e.target.closest('[data-close-preview-first]');
  if (closeFirst) state.quickPreviewKey = null;

  // Navigation & Tabs
  const navBtn = e.target.closest('[data-nav]');
  if (navBtn) {
    state.editing = false;
    state.projectEditing = false;
    switchMainTab(navBtn.dataset.nav);
    if (navBtn.dataset.nav === 'Database') refreshSnapshots();
    render();
    return;
  }

  const navToggle = e.target.closest('[data-toggle-nav-group]');
  if (navToggle) {
    const k = navToggle.dataset.toggleNavGroup;
    state.uiPrefs.collapsedNav[k] = !state.uiPrefs.collapsedNav[k];
    savePrefs();
    renderLeftSidebar();
    return;
  }

  const catBtn = e.target.closest('[data-choose-cat]');
  if (catBtn) {
    state.tab = 'Assets';
    state.activeWorkspaceTabId = null;
    state.assetScope = '';
    state.collectionFilter = '';
    state.category = catBtn.dataset.chooseCat;
    state.editing = false;
    render();
    return;
  }

  const colBtn = e.target.closest('[data-choose-collection]');
  if (colBtn) {
    state.tab = 'Assets';
    state.activeWorkspaceTabId = null;
    state.assetScope = '';
    state.collectionFilter = colBtn.dataset.chooseCollection;
    state.editing = false;
    render();
    return;
  }

  const filterPresetBtn = e.target.closest('[data-apply-saved-filter]');
  if (filterPresetBtn) {
    applySavedFilter(filterPresetBtn.dataset.applySavedFilter);
    return;
  }

  const closeTabBtn = e.target.closest('[data-close-tab]');
  if (closeTabBtn) {
    e.stopPropagation();
    const pendingScroll = state.profileReturnContext?.scrollTop;
    closeWorkspaceTab(closeTabBtn.dataset.closeTab);
    if (state.tab !== 'AssetWorkspace' && typeof pendingScroll === 'number') {
      state._pendingRestoreScroll = pendingScroll;
    }
    render();
    return;
  }

  const actTabBtn = e.target.closest('[data-activate-tab]');
  if (actTabBtn) {
    activateWorkspaceTab(actTabBtn.dataset.activateTab);
    render();
    return;
  }

  const openAssetEl = e.target.closest('[data-open-asset]');
  if (openAssetEl && !e.target.closest('button:not([data-open-asset])')) {
    const id = openAssetEl.dataset.openAsset;
    const a = state.db.assets.find((x) => x.id === id);
    if (a) {
      openAssetProfileFromContext(a, openAssetEl.dataset.assetSubtab || 'Overview');
    }
    return;
  }

  const editAssetEl = e.target.closest('[data-edit-asset]');
  if (editAssetEl) {
    const a = state.db.assets.find((x) => x.id === editAssetEl.dataset.editAsset);
    if (a) {
      if (state.tab === 'AssetWorkspace' && state.selected === a.id) {
        state.editing = !state.editing;
        state.draft = state.editing ? cloneDeep(a) : null;
        render();
      } else {
        state.draft = cloneDeep(a);
        openAssetProfileFromContext(a, state.assetSubTab || 'Overview', { edit: true });
      }
    }
    return;
  }

  const openProjectEl = e.target.closest('[data-open-project]');
  if (openProjectEl && !e.target.closest('button:not([data-open-project])')) {
    const id = openProjectEl.dataset.openProject;
    const p = (state.db.projects || []).find((x) => x.id === id);
    if (p) {
      openWorkspaceTab('project', p.id, p.name);
      render();
    }
    return;
  }

  const subTabBtn = e.target.closest('[data-asset-subtab-set]');
  if (subTabBtn) {
    state.assetSubTab = subTabBtn.dataset.assetSubtabSet;
    render();
    return;
  }

  const projSubBtn = e.target.closest('[data-project-subtab-set]');
  if (projSubBtn) {
    state.projectTab = projSubBtn.dataset.projectSubtabSet;
    render();
    return;
  }

  const opsSubBtn = e.target.closest('[data-ops-subtab-set]');
  if (opsSubBtn) {
    state.tab = 'Operations';
    state.activeWorkspaceTabId = null;
    state.operationsSubTab = opsSubBtn.dataset.opsSubtabSet;
    render();
    return;
  }

  const opsJumpBtn = e.target.closest('[data-ops-jump]');
  if (opsJumpBtn) {
    state.tab = 'Operations';
    state.activeWorkspaceTabId = null;
    state.operationsSubTab = opsJumpBtn.dataset.opsJump;
    render();
    return;
  }

  const viewModeBtn = e.target.closest('[data-view-mode]');
  if (viewModeBtn) {
    state.viewMode = viewModeBtn.dataset.viewMode;
    render();
    return;
  }

  const selectBox = e.target.closest('[data-action="toggle-asset-select"]');
  if (selectBox) {
    e.stopPropagation();
    const aid = selectBox.dataset.assetId || selectBox.dataset.id;
    const isShift = e.shiftKey;
    const allVisible = getFilteredAssets(state).map((a) => a.id);
    dragDropManager.select(aid, !dragDropManager.isSelected(aid), isShift, allVisible);
    renderMainCenter();
    return;
  }

  const importMethodRadio = e.target.closest('[data-import-method-radio]');
  if (importMethodRadio) {
    if (state.pendingFileImport) {
      state.pendingFileImport.importMethod = importMethodRadio.value;
      renderImportReviewModal();
    }
    return;
  }

  const relDirRadio = e.target.closest('[data-rel-dir-radio]');
  if (relDirRadio) {
    if (state.pendingRelationshipDrop) {
      state.pendingRelationshipDrop.direction = relDirRadio.value;
      const lbl = $('relDirectionLabel');
      if (lbl) {
        lbl.textContent = relDirRadio.value === 'reverse' ? '←' : relDirRadio.value === 'bidirectional' ? '⇄' : '→';
      }
    }
    return;
  }

  const selAssetEl = e.target.closest('[data-select-asset]');
  if (selAssetEl && !e.target.closest('button, input, a, .card-check-overlay, select, label')) {
    if (Date.now() - lastDragEndAt < 250) return;
    if (pointerDownPos) {
      const dx = Math.abs(e.clientX - pointerDownPos.x);
      const dy = Math.abs(e.clientY - pointerDownPos.y);
      if (dx > 8 || dy > 8) return;
    }
    const aid = selAssetEl.dataset.selectAsset;
    if (e.ctrlKey || e.metaKey || e.shiftKey) {
      const allVisible = getFilteredAssets(state).map((a) => a.id);
      dragDropManager.select(aid, !dragDropManager.isSelected(aid), e.shiftKey, allVisible);
      renderMainCenter();
      return;
    }
    const a = state.db.assets.find((x) => x.id === aid);
    if (a) {
      openAssetProfileFromContext(a, 'Overview');
    } else {
      state.selected = aid;
      renderMainCenter();
      renderRightInspector();
    }
    return;
  }

  const quickPrevEl = e.target.closest('[data-quick-preview]');
  if (quickPrevEl) {
    state.quickPreviewKey = quickPrevEl.dataset.quickPreview;
    renderQuickPreview();
    return;
  }

  const schemaBtn = e.target.closest('[data-select-schema]');
  if (schemaBtn) {
    state.selectedSchemaType = schemaBtn.dataset.selectSchema;
    renderMainCenter();
    return;
  }

  const filterStatusBtn = e.target.closest('[data-filter-status]');
  if (filterStatusBtn) {
    state.tab = 'Assets';
    state.status = filterStatusBtn.dataset.filterStatus;
    render();
    return;
  }

  // Graph node / edge inspection
  const graphNode = e.target.closest('.graph-node');
  if (graphNode) {
    state.graphConfig.selectedNode = graphNode.dataset.nodeKey;
    state.graphConfig.selectedEdgeId = '';
    renderMainCenter();
    return;
  }
  const graphEdge = e.target.closest('.graph-edge');
  if (graphEdge) {
    state.graphConfig.selectedEdgeId = graphEdge.dataset.edgeId;
    renderMainCenter();
    return;
  }

  // Command palette item execution
  const cmdItem = e.target.closest('[data-cmd-kind]');
  if (cmdItem) {
    state.commandPaletteOpen = false;
    const { cmdKind, cmdId } = cmdItem.dataset;
    if (cmdKind === 'nav') {
      switchMainTab(cmdId);
    } else if (cmdKind === 'asset') {
      const a = state.db.assets.find((x) => x.id === cmdId);
      if (a) {
        if (state.tab !== 'AssetWorkspace') captureProfileReturnContext();
        openWorkspaceTab('asset', a.id, a.name, { subTab: 'Overview' });
      }
    } else if (cmdKind === 'project') {
      const p = (state.db.projects || []).find((x) => x.id === cmdId);
      if (p) openWorkspaceTab('project', p.id, p.name);
    } else if (cmdKind === 'action') {
      await executeAction(cmdId, {});
    }
    render();
    return;
  }

  // Widget reorder
  const widgetMove = e.target.closest('[data-widget-move]');
  if (widgetMove) {
    const id = widgetMove.dataset.widgetMove;
    const dir = Number(widgetMove.dataset.dir);
    const widgets = [...(state.db.dashboardWidgets || [])].sort((a, b) => a.order - b.order);
    const idx = widgets.findIndex((w) => w.id === id);
    const targetIdx = idx + dir;
    if (idx >= 0 && targetIdx >= 0 && targetIdx < widgets.length) {
      const tmp = widgets[idx].order;
      widgets[idx].order = widgets[targetIdx].order;
      widgets[targetIdx].order = tmp;
      state.db.dashboardWidgets = widgets;
      save('Reordered dashboard widgets');
      render();
    }
    return;
  }

  const actionEl = e.target.closest('[data-action]');
  if (actionEl) {
    e.stopPropagation();
    await executeAction(actionEl.dataset.action, actionEl.dataset);
    render();
  }
}

function handleDocumentDblClick(e) {
  const node = e.target.closest('.graph-node');
  if (node) {
    const key = node.dataset.nodeKey;
    if (key.startsWith('asset:')) {
      const a = state.db.assets.find((x) => x.id === key.slice(6));
      if (a) openAssetProfileFromContext(a, 'Overview');
    } else if (key.startsWith('project:')) {
      const p = (state.db.projects || []).find((x) => x.id === key.slice(8));
      if (p) { openWorkspaceTab('project', p.id, p.name); render(); }
    }
    return;
  }
  const sel = e.target.closest('[data-select-asset]');
  if (sel && !e.target.closest('button, input, a, .card-check-overlay, select, label')) {
    const a = state.db.assets.find((x) => x.id === sel.dataset.selectAsset);
    if (a) openAssetProfileFromContext(a, 'Overview');
  }
}

function handleDocumentInput(e) {
  if (e.target.id === 'assetSearch') {
    state.query = e.target.value;
    renderAssetResultsOnly();
  } else if (e.target.id === 'projectSearch') {
    state.projectQuery = e.target.value;
    renderMainCenter();
  } else if (e.target.hasAttribute('data-graph-search')) {
    state.graphConfig.search = e.target.value;
    renderMainCenter();
  }
}

function renderAssetResultsOnly() {
  const content = $('content');
  if (!content || state.tab !== 'Assets') return;
  const toolbar = content.querySelector('.toolbar');
  const nextHtml = `${renderAssetToolbar(state)}${renderAssetViews(state)}`;
  if (!toolbar) {
    content.innerHTML = nextHtml;
    return;
  }
  const activeId = document.activeElement?.id;
  const selStart = document.activeElement?.selectionStart;
  content.innerHTML = nextHtml;
  if (activeId) {
    const el = $(activeId);
    if (el) {
      el.focus();
      if (typeof selStart === 'number' && el.setSelectionRange) {
        el.setSelectionRange(selStart, selStart);
      }
    }
  }
}

function handleDocumentChange(e) {
  const t = e.target;
  if (t.id === 'filterStatus') { state.status = t.value; render(); }
  else if (t.id === 'filterOwner') { state.ownerFilter = t.value; render(); }
  else if (t.id === 'sortBySel') { state.sortBy = t.value; render(); }
  else if (t.id === 'groupBySel') { state.groupBy = t.value; render(); }
  else if (t.id === 'projectStatusFilter') { state.projectStatus = t.value; render(); }
  else if (t.id === 'savedFilterSelect' && t.value) { applySavedFilter(t.value); }
  else if (t.id === 'compareSelectA' || t.id === 'compareSelectB') {
    const activeTab = state.tabs.find((x) => x.id === state.activeWorkspaceTabId);
    const valA = $('compareSelectA')?.value;
    const valB = $('compareSelectB')?.value;
    state.compareIds = [valA, valB];
    if (activeTab && activeTab.kind === 'compare') {
      activeTab.compareA = valA;
      activeTab.compareB = valB;
    }
    render();
  } else if (t.id === 'editAssetTypeSel' && state.editing && state.draft) {
    state.draft.type = t.value;
    renderMainCenter();
  } else if (t.hasAttribute('data-col-toggle')) {
    const col = t.dataset.colToggle;
    state.uiPrefs.tableColumns[col] = t.checked;
    savePrefs();
    renderMainCenter();
  } else if (t.hasAttribute('data-widget-toggle')) {
    const id = t.dataset.widgetToggle;
    const w = (state.db.dashboardWidgets || []).find((x) => x.id === id);
    if (w) {
      w.visible = t.checked;
      save('Updated dashboard layout');
      renderMainCenter();
    }
  } else if (t.hasAttribute('data-graph-toggle')) {
    state.graphConfig[t.dataset.graphToggle] = t.checked;
    renderMainCenter();
  } else if (t.hasAttribute('data-graph-select')) {
    state.graphConfig[t.dataset.graphSelect] = t.value;
    renderMainCenter();
  } else if (t.hasAttribute('data-csv-map-col') && state.csvImportPreview) {
    state.csvImportPreview.mapping[Number(t.dataset.csvMapCol)] = t.value;
  } else if (t.hasAttribute('data-discovery-cat')) {
    const item = (state.db.discoveryInbox || []).find((d) => d.id === t.dataset.discoveryCat);
    if (item) { item.category = t.value; save(`Updated candidate category for ${item.name}`); }
  } else if (t.hasAttribute('data-toggle-auto-rule')) {
    const rule = (state.db.automationRules || []).find((r) => r.id === t.dataset.toggleAutoRule);
    if (rule) {
      rule.enabled = t.checked;
      state.automationAlerts = evaluateAutomationRules(state.db);
      save(`${rule.enabled ? 'Enabled' : 'Disabled'} session rule: ${rule.name}`);
      render();
    }
  }
}

async function handleDocumentSubmit(e) {
  e.preventDefault();
  const f = e.target;
  const fd = new FormData(f);

  if (f.id === 'confirmFileImportForm') {
    const p = state.pendingFileImport;
    if (!p || !p.files?.length) return;
    const method = String(fd.get('importMethod') || 'metadata');
    const targetCategory = String(fd.get('targetCategory') || state.db.categories[0] || 'Custom');
    const targetProject = String(fd.get('targetProject') || '');
    const targetCollection = String(fd.get('targetCollection') || '').trim();
    const targetStatus = String(fd.get('targetStatus') || 'Draft');
    const extraTags = String(fd.get('tags') || '').trim();

    const createdAssets = [];
    for (const fileItem of p.files) {
      const assetId = 'AST-' + uid().slice(0, 8);
      const category = targetCategory || fileItem.suggestedDomain || 'Digital';
      const fileTags = [
        fileItem.extension ? fileItem.extension.slice(1) : '',
        'imported',
        extraTags
      ].filter(Boolean).join(', ');

      let localMediaId = null;
      if (method === 'file-copy' && fileItem.rawFile && fileItem.rawFile.size <= MEDIA_MAX_FILE) {
        try {
          const dataUrl = await readFileAsDataURL(fileItem.rawFile);
          if (safeMediaData(dataUrl)) {
            const used = (state.db.media || []).reduce((s, m) => s + mediaBytes(m), 0);
            if (used + fileItem.rawFile.size <= MEDIA_MAX_TOTAL) {
              localMediaId = 'MED-' + uid().slice(0, 8);
              state.db.media.push({
                id: localMediaId,
                owner: 'asset:' + assetId,
                name: fileItem.name,
                kind: 'file',
                data: dataUrl,
                url: '',
                mime: fileItem.mimeType || 'application/octet-stream',
                note: `Imported via external drag & drop (${fileItem.sizeFormatted})`,
                created: new Date().toISOString()
              });
            }
          }
        } catch {
          // ignore file read error
        }
      }

      const uriRef = method === 'uri-ref'
        ? (fileItem.relativePath ? `file:///${fileItem.relativePath}` : `file:///${fileItem.name}`)
        : '';

      const newAsset = {
        id: assetId,
        name: fileItem.name,
        type: category,
        status: targetStatus,
        owner: '',
        location: fileItem.relativePath ? `Folder: ${fileItem.relativePath}` : '',
        collection: targetCollection,
        parentId: '',
        tags: fileTags,
        cost: 0,
        acquisitionCost: 0,
        value: 0,
        verifiedValuation: null,
        currency: 'USD',
        createdDate: today(),
        due: '',
        source: uriRef || (method === 'file-copy' ? 'Local IndexedDB file' : 'External file metadata'),
        notes: `Imported from external file: ${fileItem.name} (${fileItem.sizeFormatted}, ${fileItem.mimeType || 'unknown MIME'})`,
        coverMediaId: localMediaId,
        customValues: {
          fileExtension: fileItem.extension,
          fileSize: fileItem.size,
          mimeType: fileItem.mimeType
        },
        updated: new Date().toISOString()
      };

      state.db.assets.unshift(newAsset);
      createdAssets.push(newAsset);

      if (targetProject) {
        const prj = (state.db.projects || []).find((x) => x.id === targetProject);
        if (prj && !(prj.assetIds || []).includes(assetId)) {
          prj.assetIds = [...(prj.assetIds || []), assetId];
        }
      }
    }

    state.db = normalizeDatabase(state.db);
    state.pendingFileImport = null;

    dragDropManager.pushUndo({
      type: 'IMPORT_FILES',
      description: `Imported ${createdAssets.length} file(s)`,
      undo: (database) => {
        const ids = new Set(createdAssets.map((a) => a.id));
        database.assets = database.assets.filter((a) => !ids.has(a.id));
        (database.projects || []).forEach((p) => {
          p.assetIds = (p.assetIds || []).filter((id) => !ids.has(id));
        });
        database.media = (database.media || []).filter((m) => !m.owner.startsWith('asset:') || !ids.has(m.owner.slice(6)));
      },
      redo: (database) => {
        database.assets.unshift(...createdAssets);
      }
    });

    save(`Imported ${createdAssets.length} asset(s) via external drag & drop`);
    showNotice(`Successfully imported ${createdAssets.length} asset(s).`, 'ok');
    render();
    return;
  }

  if (f.id === 'confirmRelationshipForm') {
    const p = state.pendingRelationshipDrop;
    if (!p) return;
    const direction = String(fd.get('relDirection') || 'forward');
    const type = String(fd.get('relType') || 'references');
    const note = String(fd.get('relNote') || '').trim();

    const srcId = p.sourceId;
    const tgtId = p.targetId;

    const createdRelIds = [];
    if (direction === 'forward' || direction === 'bidirectional') {
      const relId = 'REL-' + uid().slice(0, 8);
      state.db.relationships.push({
        id: relId,
        from: 'asset:' + srcId,
        to: 'asset:' + tgtId,
        type,
        note,
        updated: new Date().toISOString()
      });
      createdRelIds.push(relId);
    }
    if (direction === 'reverse' || direction === 'bidirectional') {
      const relId = 'REL-' + uid().slice(0, 8);
      state.db.relationships.push({
        id: relId,
        from: 'asset:' + tgtId,
        to: 'asset:' + srcId,
        type,
        note,
        updated: new Date().toISOString()
      });
      createdRelIds.push(relId);
    }

    state.pendingRelationshipDrop = null;

    dragDropManager.pushUndo({
      type: 'CREATE_RELATIONSHIP',
      description: `Created relationship between ${srcId} and ${tgtId}`,
      undo: (database) => {
        const idSet = new Set(createdRelIds);
        database.relationships = (database.relationships || []).filter((r) => !idSet.has(r.id));
      },
      redo: (database) => {
        // Redo re-creates relationships
      }
    });

    save(`Connected relationship: ${srcId} → ${tgtId} (${type})`);
    showNotice(`Relationship connected successfully.`, 'ok');
    render();
    return;
  }

  if (f.id === 'assetEditForm') {
    const prev = state.db.assets.find((x) => x.id === state.selected);
    const base = state.draft || prev || {};
    const type = String(fd.get('type') || state.db.categories[0]);
    const schema = (state.db.schemas || []).find((s) => s.type === type);
    const customValues = { ...(base.customValues || {}) };
    for (const field of schema?.fields || []) {
      customValues[field.id] = field.kind === 'checkbox' ? fd.has('cf_' + field.id) : String(fd.get('cf_' + field.id) ?? '');
    }

    const updated = {
      ...base,
      id: base.id || 'AST-' + uid().slice(0, 8),
      name: String(fd.get('name') || '').trim() || 'Untitled asset',
      type,
      status: String(fd.get('status') || 'Draft'),
      owner: String(fd.get('owner') || '').trim(),
      location: String(fd.get('location') || '').trim(),
      collection: String(fd.get('collection') || '').trim(),
      parentId: String(fd.get('parentId') || ''),
      tags: String(fd.get('tags') || '').trim(),
      acquisitionCost: Number(fd.get('acquisitionCost') || 0),
      cost: Number(fd.get('acquisitionCost') || 0),
      value: Number(fd.get('value') || 0),
      verifiedValuation: fd.get('verifiedValuation') === '' ? null : Number(fd.get('verifiedValuation')),
      currency: String(fd.get('currency') || 'USD'),
      createdDate: String(fd.get('createdDate') || today()),
      acquisitionDate: String(fd.get('acquisitionDate') || ''),
      activationDate: String(fd.get('activationDate') || ''),
      due: String(fd.get('due') || ''),
      expirationDate: String(fd.get('expirationDate') || ''),
      disposalDate: String(fd.get('disposalDate') || ''),
      latitude: fd.get('latitude') === '' ? null : Number(fd.get('latitude')),
      longitude: fd.get('longitude') === '' ? null : Number(fd.get('longitude')),
      source: String(fd.get('source') || '').trim(),
      notes: String(fd.get('notes') || ''),
      customValues,
      updated: new Date().toISOString()
    };

    const idx = state.db.assets.findIndex((x) => x.id === updated.id);
    if (idx >= 0) {
      recordAssetRevision(state.db, state.db.assets[idx], 'Edited asset fields');
      state.db.assets[idx] = updated;
    } else {
      state.db.assets.unshift(updated);
    }
    state.db = normalizeDatabase(state.db);
    state.editing = false;
    state.draft = null;
    state.selected = updated.id;
    openWorkspaceTab('asset', updated.id, updated.name, { subTab: idx >= 0 ? (state.assetSubTab || 'Overview') : 'Overview' });
    const openTab = state.tabs.find((t) => t.kind === 'asset' && t.targetId === updated.id);
    if (openTab) openTab.title = updated.name;
    save((idx >= 0 ? 'Updated ' : 'Registered ') + updated.name);
    render();
    return;
  }

  if (f.id === 'assetPropsForm') {
    const a = state.db.assets.find((x) => x.id === f.dataset.assetId);
    if (!a) return;
    const schema = (state.db.schemas || []).find((s) => s.type === a.type);
    recordAssetRevision(state.db, a, 'Updated custom properties');
    a.customValues = { ...(a.customValues || {}) };
    for (const field of schema?.fields || []) {
      a.customValues[field.id] = field.kind === 'checkbox' ? fd.has('cf_' + field.id) : String(fd.get('cf_' + field.id) ?? '');
    }
    a.updated = new Date().toISOString();
    save(`Updated custom properties for ${a.name}`);
    render();
    return;
  }

  if (f.id === 'assetDocForm') {
    const a = state.db.assets.find((x) => x.id === f.dataset.assetId);
    if (!a) return;
    recordAssetRevision(state.db, a, 'Updated documentation');
    a.documentation = {
      overview: String(fd.get('overview') || ''),
      architecture: String(fd.get('architecture') || ''),
      runbook: String(fd.get('runbook') || ''),
      licensing: String(fd.get('licensing') || '')
    };
    a.updated = new Date().toISOString();
    save(`Saved documentation for ${a.name}`);
    render();
    return;
  }

  if (f.id === 'assetFinForm') {
    const a = state.db.assets.find((x) => x.id === f.dataset.assetId);
    if (!a) return;
    recordAssetRevision(state.db, a, 'Updated financial parameters');
    a.currency = String(fd.get('currency') || 'USD');
    a.acquisitionCost = Number(fd.get('acquisitionCost') || 0);
    a.cost = a.acquisitionCost;
    a.developmentCost = Number(fd.get('developmentCost') || 0);
    a.maintenanceCost = Number(fd.get('maintenanceCost') || 0);
    a.operationalExpense = Number(fd.get('operationalExpense') || 0);
    a.recurringExpense = Number(fd.get('recurringExpense') || 0);
    a.value = Number(fd.get('value') || 0);
    a.verifiedValuation = fd.get('verifiedValuation') === '' ? null : Number(fd.get('verifiedValuation'));
    a.valuationDate = String(fd.get('valuationDate') || '');
    a.valuationEvidence = String(fd.get('valuationEvidence') || '');
    a.actualRevenue = Number(fd.get('actualRevenue') || 0);
    a.licensingRevenue = Number(fd.get('licensingRevenue') || 0);
    a.saleProceeds = Number(fd.get('saleProceeds') || 0);
    a.potentialRevenue = Number(fd.get('potentialRevenue') || 0);
    a.depreciationMethod = String(fd.get('depreciationMethod') || 'none');
    a.usefulLifeYears = Number(fd.get('usefulLifeYears') || 0);
    a.salvageValue = Number(fd.get('salvageValue') || 0);
    a.updated = new Date().toISOString();
    recordOperation(state.db, { type: 'financial-update', summary: `Updated financials for ${a.name}`, targetType: 'asset', targetId: a.id, targetName: a.name });
    save(`Updated financials for ${a.name}`);
    render();
    return;
  }

  if (f.id === 'assetLedgerForm') {
    const a = state.db.assets.find((x) => x.id === f.dataset.assetId);
    if (!a) return;
    const kind = String(fd.get('kind'));
    const date = String(fd.get('date') || today());
    const amount = Number(fd.get('amount') || 0);
    const note = String(fd.get('note') || '');
    const evidence = String(fd.get('evidence') || '').trim();
    state.db.valueHistory.push({
      id: 'VAL-' + uid().slice(0, 8),
      owner: 'asset:' + a.id,
      kind,
      date,
      amount,
      note,
      evidence,
      created: new Date().toISOString()
    });
    if (kind === 'Verified') {
      a.verifiedValuation = amount;
      a.valuationDate = date;
      if (evidence || note) a.valuationEvidence = evidence || note;
    } else if (kind === 'Estimate') {
      a.value = amount;
    } else if (kind === 'Revenue') {
      a.actualRevenue = Number(a.actualRevenue || 0) + amount;
    } else if (kind === 'Licensing') {
      a.licensingRevenue = Number(a.licensingRevenue || 0) + amount;
    } else if (kind === 'Sale') {
      a.saleProceeds = Number(a.saleProceeds || 0) + amount;
    } else if (kind === 'Acquisition') {
      a.acquisitionCost = Number(a.acquisitionCost || 0) + amount;
      a.cost = a.acquisitionCost;
    } else if (kind === 'Development') {
      a.developmentCost = Number(a.developmentCost || 0) + amount;
    } else if (kind === 'Operational' || kind === 'Expense') {
      a.operationalExpense = Number(a.operationalExpense || 0) + amount;
    } else if (kind === 'Maintenance') {
      a.maintenanceCost = Number(a.maintenanceCost || 0) + amount;
    }
    a.updated = new Date().toISOString();
    recordOperation(state.db, { type: 'financial-ledger', summary: `Recorded ${kind} ledger entry (${amount}) for ${a.name}`, targetType: 'asset', targetId: a.id, targetName: a.name });
    save(`Recorded ${kind} ledger entry for ${a.name}`);
    render();
    return;
  }

  if (f.id === 'assetDevForm') {
    const a = state.db.assets.find((x) => x.id === f.dataset.assetId);
    if (!a) return;
    recordAssetRevision(state.db, a, 'Updated development status');
    a.developmentStage = String(fd.get('developmentStage') || a.developmentStage || 'Development');
    a.developmentProgress = Math.min(100, Math.max(0, Number(fd.get('developmentProgress') || 0)));
    a.version = String(fd.get('version') || '').trim();
    a.developmentCost = Number(fd.get('developmentCost') || a.developmentCost || 0);
    a.repositoryUrl = String(fd.get('repositoryUrl') || '').trim();
    a.deliverables = String(fd.get('deliverables') || '').split('\n').map((s) => s.trim()).filter(Boolean);
    a.updated = new Date().toISOString();
    recordOperation(state.db, { type: 'development-update', summary: `Updated stage (${a.developmentStage}, ${a.developmentProgress}%) for ${a.name}`, targetType: 'asset', targetId: a.id, targetName: a.name });
    save(`Updated development status for ${a.name}`);
    render();
    return;
  }

  if (f.id === 'assetReleaseForm') {
    const a = state.db.assets.find((x) => x.id === f.dataset.assetId);
    if (!a) return;
    const version = String(fd.get('version') || '').trim();
    if (!version) return;
    const release = {
      id: 'RELV-' + uid().slice(0, 8),
      version,
      date: String(fd.get('date') || today()),
      notes: String(fd.get('notes') || '').trim(),
      url: safeLink(String(fd.get('url') || '')) || ''
    };
    a.releases = [release, ...(a.releases || [])];
    a.version = version;
    a.updated = new Date().toISOString();
    recordOperation(state.db, { type: 'asset-release', summary: `Recorded release v${version} for ${a.name}`, targetType: 'asset', targetId: a.id, targetName: a.name });
    save(`Recorded release v${version} for ${a.name}`);
    render();
    return;
  }

  if (f.id === 'assetTaskForm') {
    const a = state.db.assets.find((x) => x.id === f.dataset.assetId);
    if (!a) return;
    a.tasks = [...(a.tasks || []), {
      id: 'TSK-' + uid().slice(0, 8),
      title: String(fd.get('title') || '').trim(),
      priority: String(fd.get('priority') || 'Normal'),
      due: String(fd.get('due') || ''),
      done: false
    }];
    a.updated = new Date().toISOString();
    save(`Added task to ${a.name}`);
    render();
    return;
  }

  if (f.id === 'assetMaintForm') {
    const a = state.db.assets.find((x) => x.id === f.dataset.assetId);
    if (!a) return;
    const cost = Number(fd.get('cost') || 0);
    a.maintenanceHistory = [{
      id: 'MNT-' + uid().slice(0, 8),
      date: String(fd.get('date') || today()),
      cost,
      summary: String(fd.get('summary') || '').trim(),
      performedBy: String(fd.get('performedBy') || '').trim()
    }, ...(a.maintenanceHistory || [])];
    a.maintenanceCost = Number(a.maintenanceCost || 0) + cost;
    const nextDue = String(fd.get('nextDue') || '');
    if (nextDue) a.due = nextDue;
    a.updated = new Date().toISOString();
    save(`Logged maintenance for ${a.name}`);
    render();
    return;
  }

  if (f.id === 'assetRelForm' || f.id === 'globalRelForm') {
    const from = f.dataset.from || String(fd.get('from'));
    const to = String(fd.get('to'));
    const type = String(fd.get('type'));
    const note = String(fd.get('note') || '');
    if (from && to && from !== to) {
      state.db.relationships.push({
        id: 'REL-' + uid().slice(0, 8),
        from,
        to,
        type,
        note,
        updated: new Date().toISOString()
      });
      save(`Connected ${type} relationship`);
      render();
    }
    return;
  }

  if (f.id === 'mediaUploadForm') {
    const owner = f.dataset.owner;
    const file = fd.get('file');
    const url = safeLink(String(fd.get('url') || ''));
    const label = String(fd.get('name') || '').trim();
    const note = String(fd.get('note') || '').trim();

    if (file && file.size > 0) {
      if (file.size > MEDIA_MAX_FILE) {
        showNotice(`File exceeds ${Math.round(MEDIA_MAX_FILE / 1024)} KB single-file limit.`, 'danger');
        return;
      }
      const dataUrl = await readFileAsDataURL(file);
      if (!safeMediaData(dataUrl)) {
        showNotice('Unsupported or malformed file encoding.', 'danger');
        return;
      }
      const used = (state.db.media || []).reduce((s, m) => s + mediaBytes(m), 0);
      if (used + file.size > MEDIA_MAX_TOTAL) {
        showNotice('Total media quota (2 MB) exceeded.', 'danger');
        return;
      }
      state.db.media.push({
        id: 'MED-' + uid().slice(0, 8),
        owner,
        name: label || file.name,
        kind: 'file',
        data: dataUrl,
        url: '',
        mime: file.type || 'application/octet-stream',
        note,
        created: new Date().toISOString()
      });
      save(`Attached file ${label || file.name}`);
      render();
    } else if (url) {
      state.db.media.push({
        id: 'MED-' + uid().slice(0, 8),
        owner,
        name: label || url,
        kind: 'link',
        data: '',
        url,
        mime: '',
        note,
        created: new Date().toISOString()
      });
      save(`Attached link ${label || url}`);
      render();
    }
    return;
  }

  if (f.id === 'projectEditForm') {
    const prev = (state.db.projects || []).find((x) => x.id === state.projectSelected);
    const base = state.projectDraft || prev || {};
    const updated = {
      ...base,
      id: base.id || 'PRJ-' + uid().slice(0, 8),
      name: String(fd.get('name') || '').trim() || 'Untitled project',
      type: String(fd.get('type') || 'Custom'),
      organization: String(fd.get('organization') || '').trim(),
      status: String(fd.get('status') || 'Planned'),
      priority: String(fd.get('priority') || 'Normal'),
      progress: Math.min(100, Math.max(0, Number(fd.get('progress') || 0))),
      budget: Number(fd.get('budget') || 0),
      spent: Number(fd.get('spent') || 0),
      start: String(fd.get('start') || ''),
      due: String(fd.get('due') || ''),
      description: String(fd.get('description') || ''),
      updated: new Date().toISOString()
    };
    const idx = (state.db.projects || []).findIndex((x) => x.id === updated.id);
    if (idx >= 0) state.db.projects[idx] = updated;
    else state.db.projects.unshift(updated);
    state.db = normalizeDatabase(state.db);
    state.projectEditing = false;
    state.projectDraft = null;
    state.projectSelected = updated.id;
    openWorkspaceTab('project', updated.id, updated.name);
    save((idx >= 0 ? 'Updated project ' : 'Created project ') + updated.name);
    render();
    return;
  }

  if (f.id === 'projectLinkAssetForm') {
    const p = (state.db.projects || []).find((x) => x.id === f.dataset.projectId);
    const aid = String(fd.get('assetId') || '');
    if (p && aid && !(p.assetIds || []).includes(aid)) {
      p.assetIds = [...(p.assetIds || []), aid];
      p.updated = new Date().toISOString();
      save(`Linked asset ${aid} to ${p.name}`);
      render();
    }
    return;
  }

  if (f.id === 'projectDeliverableForm') {
    const p = (state.db.projects || []).find((x) => x.id === f.dataset.projectId);
    const kind = String(fd.get('kind'));
    const text = String(fd.get('text') || '').trim();
    if (p && text) {
      p[kind] = [...(p[kind] || []), text];
      p.updated = new Date().toISOString();
      save(`Updated ${kind} for ${p.name}`);
      render();
    }
    return;
  }

  if (f.id === 'projectMilestoneForm') {
    const p = (state.db.projects || []).find((x) => x.id === f.dataset.projectId);
    if (p) {
      p.milestones = [...(p.milestones || []), {
        id: 'MS-' + uid().slice(0, 8),
        title: String(fd.get('title') || '').trim(),
        due: String(fd.get('due') || ''),
        completed: false
      }];
      save(`Added milestone to ${p.name}`);
      render();
    }
    return;
  }

  if (f.id === 'projectTaskForm') {
    const p = (state.db.projects || []).find((x) => x.id === f.dataset.projectId);
    if (p) {
      p.tasks = [...(p.tasks || []), {
        id: 'TSK-' + uid().slice(0, 8),
        title: String(fd.get('title') || '').trim(),
        priority: String(fd.get('priority') || 'Normal'),
        due: String(fd.get('due') || ''),
        status: 'Open'
      }];
      save(`Added task to ${p.name}`);
      render();
    }
    return;
  }

  if (f.id === 'projectBudgetForm') {
    const p = (state.db.projects || []).find((x) => x.id === f.dataset.projectId);
    if (p) {
      p.budget = Number(fd.get('budget') || 0);
      p.spent = Number(fd.get('spent') || 0);
      p.progress = Math.min(100, Math.max(0, Number(fd.get('progress') || 0)));
      p.updated = new Date().toISOString();
      save(`Updated budget for ${p.name}`);
      render();
    }
    return;
  }

  if (f.id === 'projectDocForm') {
    const p = (state.db.projects || []).find((x) => x.id === f.dataset.projectId);
    if (p) {
      p.documentation = String(fd.get('documentation') || '');
      p.workflows = String(fd.get('workflows') || '');
      p.notes = String(fd.get('notes') || '');
      p.updated = new Date().toISOString();
      save(`Updated documentation for ${p.name}`);
      render();
    }
    return;
  }

  if (f.id === 'projectIpForm') {
    const p = (state.db.projects || []).find((x) => x.id === f.dataset.projectId);
    const aid = String(fd.get('assetId') || '');
    if (p && aid && !(p.ipReferences || []).includes(aid)) {
      p.ipReferences = [...(p.ipReferences || []), aid];
      save(`Associated IP asset ${aid} with ${p.name}`);
      render();
    }
    return;
  }

  if (f.id === 'inspectorLinkProjectForm' || f.id === 'assetLinkProjectForm') {
    const a = state.db.assets.find((x) => x.id === f.dataset.assetId);
    const p = (state.db.projects || []).find((x) => x.id === fd.get('projectId'));
    if (a && p && !(p.assetIds || []).includes(a.id)) {
      p.assetIds = [...(p.assetIds || []), a.id];
      p.updated = new Date().toISOString();
      save(`Linked ${a.name} to ${p.name}`);
      render();
    }
    return;
  }

  if (f.id === 'newCategoryForm') {
    const name = String(fd.get('name') || '').trim();
    const icon = String(fd.get('icon') || '◇').trim() || '◇';
    if (name && !state.db.categories.includes(name)) {
      state.db.categories.push(name);
      state.db.schemas.push({
        type: name,
        description: '',
        icon,
        lifecycleStates: [...LIFECYCLE_STATES],
        templates: [],
        fields: []
      });
      state.selectedSchemaType = name;
      save(`Created custom asset type ${name}`);
      render();
    }
    return;
  }

  if (f.id === 'schemaMetaForm') {
    const sc = state.db.schemas.find((s) => s.type === f.dataset.type);
    if (sc) {
      sc.icon = String(fd.get('icon') || '◇').trim() || '◇';
      sc.description = String(fd.get('description') || '');
      const states = fd.getAll('states').map(String);
      if (states.length) sc.lifecycleStates = states;
      save(`Updated schema settings for ${sc.type}`);
      render();
    }
    return;
  }

  if (f.id === 'addSchemaFieldForm') {
    const sc = state.db.schemas.find((s) => s.type === f.dataset.type);
    const label = String(fd.get('label') || '').trim();
    if (sc && label) {
      sc.fields.push({
        id: 'FLD-' + uid().slice(0, 8),
        label,
        kind: String(fd.get('kind') || 'text'),
        group: String(fd.get('group') || 'General').trim() || 'General',
        defaultValue: String(fd.get('defaultValue') || ''),
        options: String(fd.get('options') || '').split(',').map((o) => o.trim()).filter(Boolean),
        validation: String(fd.get('validation') || ''),
        required: fd.has('required')
      });
      save(`Added property "${label}" to ${sc.type}`);
      render();
    }
    return;
  }

  if (f.id === 'addSchemaTemplateForm') {
    const sc = state.db.schemas.find((s) => s.type === f.dataset.type);
    const name = String(fd.get('name') || '').trim();
    if (sc && name) {
      sc.templates = [...(sc.templates || []), {
        id: 'TPL-' + uid().slice(0, 8),
        name,
        defaults: { status: String(fd.get('status') || 'Planned').trim() || 'Planned' }
      }];
      save(`Added template "${name}" to ${sc.type}`);
      render();
    }
    return;
  }

  if (f.id === 'addOrgForm') {
    const name = String(fd.get('name') || '').trim();
    if (name && !state.db.organizations.some((o) => o.name.toLowerCase() === name.toLowerCase())) {
      state.db.organizations.push({
        id: 'ORG-' + uid().slice(0, 8),
        name,
        kind: String(fd.get('kind') || 'Company'),
        parentId: String(fd.get('parentId') || ''),
        website: safeLink(String(fd.get('website') || '')) || '',
        description: String(fd.get('description') || ''),
        color: '#2f665c',
        status: 'Active'
      });
      save(`Added organization ${name}`);
      render();
    }
    return;
  }

  if (f.id === 'selectiveExportForm') {
    const cat = String(fd.get('category') || '');
    const inc = String(fd.get('include') || 'all');
    const assets = cat ? state.db.assets.filter((a) => a.type === cat) : state.db.assets;
    const assetIds = new Set(assets.map((a) => a.id));
    const bundle = {
      schemaVersion: state.db.schemaVersion,
      categories: cat ? [cat] : state.db.categories,
      assets,
      projects: inc === 'all' ? (state.db.projects || []).filter((p) => (p.assetIds || []).some((id) => assetIds.has(id))) : [],
      media: inc === 'all' ? (state.db.media || []).filter((m) => m.owner.startsWith('asset:') && assetIds.has(m.owner.slice(6))) : [],
      logs: []
    };
    downloadJSON(bundle, `asset-vault-selective-${today()}.json`);
    return;
  }

  if (f.id === 'exportPackageForm') {
    const pkg = buildProjectPackage(state.db, String(fd.get('projectId')));
    if (pkg) downloadJSON(pkg, `project-package-${pkg.projects[0].id}-${today()}.json`);
    return;
  }

  if (f.id === 'githubSourceForm') {
    const repo = String(fd.get('repo') || '').trim();
    const res = await verifyProviderHealth(state.db, 'SRC-GITHUB', { repo });
    save(res.ok ? `Verified GitHub repo ${repo}` : `GitHub lookup failed for ${repo}`);
    showNotice(res.message, res.ok ? 'ok' : 'danger');
    render();
    return;
  }

  if (f.id === 'healthWeightsForm') {
    const nextWeights = {};
    for (const [k, v] of fd.entries()) {
      nextWeights[k] = Math.max(0, Number(v) || 0);
    }
    state.db.healthConfig = { weights: nextWeights };
    recordOperation(state.db, { type: 'health-config', summary: 'Updated Asset Health Engine criteria weights', targetType: 'database', targetId: state.db.workspaceId, targetName: 'Health Config' });
    save('Updated health criteria weights');
    showNotice('Health weights saved and scores recalculated.', 'ok');
    render();
  }
}

async function executeAction(action, ds) {
  const db = state.db;

  switch (action) {
    case 'return-from-profile':
      state._pendingRestoreScroll = returnFromProfile();
      break;
    case 'toggle-inspector':
      state.inspectorCollapsed = !state.inspectorCollapsed;
      break;
    case 'new-asset':
      startNewAsset();
      break;
    case 'cancel-asset-edit':
      state.editing = false;
      state.draft = null;
      break;
    case 'new-project':
      startNewProject();
      break;
    case 'cancel-project-edit':
      state.projectEditing = false;
      state.projectDraft = null;
      break;
    case 'edit-project': {
      const p = (db.projects || []).find((x) => x.id === ds.id);
      if (p) { state.projectSelected = p.id; state.projectDraft = cloneDeep(p); state.projectEditing = true; }
      break;
    }
    case 'delete-project': {
      const p = (db.projects || []).find((x) => x.id === ds.id);
      if (p && confirm(`Delete project "${p.name}"? Linked assets remain safely in your registry.`)) {
        db.projects = db.projects.filter((x) => x.id !== p.id);
        state.tabs = state.tabs.filter((t) => !(t.kind === 'project' && t.targetId === p.id));
        state.activeWorkspaceTabId = null;
        state.projectSelected = null;
        state.tab = 'Projects';
        save(`Deleted project ${p.name}`);
      }
      break;
    }
    case 'toggle-project-view':
      state.projectView = state.projectView === 'Grid' ? 'Table' : 'Grid';
      break;
    case 'toggle-fav': {
      const a = db.assets.find((x) => x.id === ds.id);
      if (a) { a.favorite = !a.favorite; save(`${a.favorite ? 'Favorited' : 'Unfavorited'} ${a.name}`); }
      break;
    }
    case 'delete-asset': {
      const a = db.assets.find((x) => x.id === ds.id);
      if (a && confirm(`Delete asset "${a.name}"?`)) {
        db.assets = db.assets.filter((x) => x.id !== a.id);
        (db.projects || []).forEach((p) => { p.assetIds = (p.assetIds || []).filter((id) => id !== a.id); });
        db.relationships = (db.relationships || []).filter((r) => r.from !== 'asset:' + a.id && r.to !== 'asset:' + a.id);
        state.tabs = state.tabs.filter((t) => !(t.kind === 'asset' && t.targetId === a.id));
        if (state.selected === a.id) state.selected = null;
        if (state.tab === 'AssetWorkspace') { state.tab = 'Assets'; state.activeWorkspaceTabId = null; }
        save(`Deleted asset ${a.name}`);
      }
      break;
    }
    case 'open-compare':
      openWorkspaceTab('compare', null, 'Compare Assets', {
        compareA: state.selected || db.assets[0]?.id,
        compareB: db.assets.find((x) => x.id !== state.selected)?.id || db.assets[0]?.id
      });
      break;
    case 'compare-with':
      openWorkspaceTab('compare', null, 'Compare Assets', {
        compareA: ds.id,
        compareB: db.assets.find((x) => x.id !== ds.id)?.id || ds.id
      });
      break;
    case 'quick-preview':
      state.quickPreviewKey = ds.key;
      break;
    case 'close-quick-preview':
      state.quickPreviewKey = null;
      break;
    case 'open-command-palette':
      state.commandPaletteOpen = true;
      state.commandQuery = '';
      setTimeout(() => $('cmdPaletteInput')?.focus(), 20);
      break;
    case 'toggle-theme':
      toggleTheme();
      break;
    case 'sort-dir':
      state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
      break;
    case 'toggle-overdue-only':
      state.overdueOnly = !state.overdueOnly;
      break;
    case 'clear-filters':
      state.query = ''; state.status = ''; state.ownerFilter = ''; state.tagFilter = ''; state.overdueOnly = false; state.category = 'All assets'; state.assetScope = ''; state.collectionFilter = '';
      break;
    case 'save-filter-preset': {
      const name = prompt('Name this filter preset:');
      if (name && name.trim()) {
        db.savedFilters = [...(db.savedFilters || []), {
          id: 'FLT-' + uid().slice(0, 8),
          name: name.trim(),
          query: state.query,
          status: state.status,
          type: state.category === 'All assets' ? '' : state.category,
          owner: state.ownerFilter,
          overdueOnly: state.overdueOnly
        }];
        save(`Saved filter preset "${name.trim()}"`);
      }
      break;
    }
    case 'graph-zoom-in':
      state.graphConfig.zoom = Math.min(2.4, (state.graphConfig.zoom || 1) * 1.2);
      break;
    case 'graph-zoom-out':
      state.graphConfig.zoom = Math.max(0.4, (state.graphConfig.zoom || 1) * 0.85);
      break;
    case 'graph-reset':
      state.graphConfig.zoom = 1; state.graphConfig.panX = 0; state.graphConfig.panY = 0;
      break;
    case 'open-graph-view':
      state.tab = 'Assets'; state.viewMode = 'Graph'; state.activeWorkspaceTabId = null;
      break;
    case 'focus-graph':
      state.tab = 'Assets'; state.viewMode = 'Graph'; state.activeWorkspaceTabId = null; state.graphConfig.selectedNode = ds.key;
      break;
    case 'cal-prev': {
      const d = state.calendarCursor ? new Date(state.calendarCursor) : new Date();
      d.setMonth(d.getMonth() - 1);
      state.calendarCursor = d.toISOString();
      break;
    }
    case 'cal-next': {
      const d = state.calendarCursor ? new Date(state.calendarCursor) : new Date();
      d.setMonth(d.getMonth() + 1);
      state.calendarCursor = d.toISOString();
      break;
    }
    case 'cal-today':
      state.calendarCursor = new Date().toISOString();
      break;
    case 'export-json':
      window.exportData();
      break;
    case 'export-valuation-csv':
      exportValuationCSV(db);
      break;
    case 'export-project-package': {
      const pkg = buildProjectPackage(db, ds.id);
      if (pkg) downloadJSON(pkg, `project-package-${ds.id}-${today()}.json`);
      break;
    }
    case 'trigger-import-json':
      $('import')?.click();
      break;
    case 'trigger-import-csv':
      $('csvImportInput')?.click();
      break;
    case 'cancel-csv-import':
      state.csvImportPreview = null;
      break;
    case 'confirm-csv-import':
      if (state.csvImportPreview) {
        const { imported } = applyCSVImportRows(state.csvImportPreview, state.csvImportPreview.mapping, db.categories);
        for (const rec of imported) {
          if (rec._newCategory && !db.categories.includes(rec._newCategory)) {
            db.categories.push(rec._newCategory);
          }
          delete rec._newCategory;
          db.assets.push(rec);
        }
        state.db = normalizeDatabase(db);
        state.csvImportPreview = null;
        save(`Imported ${imported.length} assets from CSV`);
      }
      break;
    case 'refresh-snapshots':
      await refreshSnapshots();
      break;
    case 'restore-snapshot': {
      await refreshSnapshots();
      const snap = (state.snapshots || []).find((s) => String(s.id) === String(ds.id));
      if (snap && confirm(`Restore snapshot Rev ${snap.id} (${snap.reason})?`)) {
        state.db = normalizeDatabase(snap.data);
        save(`Restored snapshot Rev ${snap.id}`);
      }
      break;
    }
    case 'reset-seed':
      if (confirm('Reset local registry to sample Asset Vault V14 portfolio?')) {
        state.db = createSeedDatabase();
        state.tabs = [];
        state.activeWorkspaceTabId = null;
        save('Reset registry to sample portfolio');
      }
      break;
    case 'reset-empty':
      if (confirm('Clear all assets, projects, and relationships?')) {
        state.db = normalizeDatabase({ categories: db.categories, schemas: db.schemas, assets: [], projects: [], logs: [] });
        state.tabs = [];
        state.activeWorkspaceTabId = null;
        save('Cleared registry');
      }
      break;
    case 'delete-rel':
      db.relationships = (db.relationships || []).filter((r) => r.id !== ds.id);
      save('Removed relationship');
      break;
    case 'delete-media':
      db.media = (db.media || []).filter((m) => m.id !== ds.id);
      save('Deleted media attachment');
      break;
    case 'set-cover-media': {
      const owner = ds.owner;
      const mid = ds.mediaId;
      if (owner.startsWith('asset:')) {
        const a = db.assets.find((x) => x.id === owner.slice(6));
        if (a) { a.coverMediaId = mid; save(`Updated cover media for ${a.name}`); }
      } else if (owner.startsWith('project:')) {
        const p = (db.projects || []).find((x) => x.id === owner.slice(8));
        if (p) { p.coverMediaId = mid; save(`Updated cover media for ${p.name}`); }
      }
      break;
    }
    case 'delete-org':
      db.organizations = (db.organizations || []).filter((o) => o.id !== ds.id);
      save('Removed organization');
      break;
    case 'delete-schema-field': {
      const sc = db.schemas.find((s) => s.type === ds.type);
      if (sc) { sc.fields = sc.fields.filter((f) => f.id !== ds.fieldId); save(`Removed custom field from ${sc.type}`); }
      break;
    }
    case 'delete-schema-template': {
      const sc = db.schemas.find((s) => s.type === ds.type);
      if (sc) { sc.templates = (sc.templates || []).filter((t) => t.id !== ds.tplId); save(`Removed template from ${sc.type}`); }
      break;
    }
    case 'apply-asset-template': {
      const a = db.assets.find((x) => x.id === ds.id);
      const tplId = $('applyTemplateSelect')?.value;
      const sc = db.schemas.find((s) => s.type === a?.type);
      const tpl = sc?.templates?.find((t) => t.id === tplId);
      if (a && tpl) {
        recordAssetRevision(db, a, `Applied template ${tpl.name}`);
        Object.assign(a, tpl.defaults);
        save(`Applied template "${tpl.name}" to ${a.name}`);
      }
      break;
    }
    case 'restore-asset-rev': {
      const a = db.assets.find((x) => x.id === ds.assetId);
      const rev = (db.recordHistory?.[ds.assetId] || []).find((r) => r.revId === ds.revId);
      if (a && rev?.snapshot) {
        recordAssetRevision(db, a, 'Pre-restore backup');
        const idx = db.assets.findIndex((x) => x.id === a.id);
        db.assets[idx] = cloneDeep(rev.snapshot);
        state.db = normalizeDatabase(db);
        save(`Restored ${a.name} to ${rev.revId}`);
      }
      break;
    }
    case 'toggle-asset-task': {
      const a = db.assets.find((x) => x.id === ds.assetId);
      const t = a?.tasks?.find((x) => x.id === ds.taskId);
      if (t) { t.done = !t.done; save(`Updated task on ${a.name}`); }
      break;
    }
    case 'delete-asset-task': {
      const a = db.assets.find((x) => x.id === ds.assetId);
      if (a) { a.tasks = (a.tasks || []).filter((x) => x.id !== ds.taskId); save(`Removed task from ${a.name}`); }
      break;
    }
    case 'unlink-project-asset': {
      const p = (db.projects || []).find((x) => x.id === ds.projectId);
      if (p) { p.assetIds = (p.assetIds || []).filter((id) => id !== ds.assetId); save(`Unlinked asset from ${p.name}`); }
      break;
    }
    case 'unlink-project-ip': {
      const p = (db.projects || []).find((x) => x.id === ds.projectId);
      if (p) { p.ipReferences = (p.ipReferences || []).filter((id) => id !== ds.assetId); save(`Removed IP association from ${p.name}`); }
      break;
    }
    case 'toggle-project-milestone': {
      const p = (db.projects || []).find((x) => x.id === ds.projectId);
      const m = p?.milestones?.find((x) => x.id === ds.msId);
      if (m) { m.completed = !m.completed; save(`Updated milestone on ${p.name}`); }
      break;
    }
    case 'toggle-project-task': {
      const p = (db.projects || []).find((x) => x.id === ds.projectId);
      const t = p?.tasks?.find((x) => x.id === ds.taskId);
      if (t) { t.status = t.status === 'Done' ? 'Open' : 'Done'; save(`Updated task on ${p.name}`); }
      break;
    }
    case 'delete-project-task': {
      const p = (db.projects || []).find((x) => x.id === ds.projectId);
      if (p) { p.tasks = (p.tasks || []).filter((x) => x.id !== ds.taskId); save(`Removed task from ${p.name}`); }
      break;
    }
    case 'quick-maint': {
      const a = db.assets.find((x) => x.id === ds.id);
      if (a) {
        if (state.tab !== 'AssetWorkspace') captureProfileReturnContext();
        openWorkspaceTab('asset', a.id, a.name, { subTab: 'Maintenance' });
      }
      break;
    }
    case 'ollama-save':
      state.ollamaConfig.endpoint = $('ollamaEndpoint')?.value.trim() || 'http://localhost:11434';
      state.ollamaConfig.model = $('ollamaModel')?.value.trim() || 'llama3.2';
      state.ollamaConfig.authorized = Boolean($('ollamaAuth')?.checked);
      savePrefs();
      state.ollamaConfig.statusText = 'Settings saved locally.';
      break;
    case 'ollama-test': {
      state.ollamaConfig.endpoint = $('ollamaEndpoint')?.value.trim() || state.ollamaConfig.endpoint;
      const res = await checkOllamaStatus(state.ollamaConfig.endpoint);
      state.ollamaConfig.statusText = res.reachable
        ? `Connected. Available models: ${res.models.join(', ') || 'none listed'}`
        : `Unavailable (${res.error}). Offline heuristic engine remains active.`;
      break;
    }
    case 'ollama-analyze-selected': {
      const a = db.assets.find((x) => x.id === state.selected);
      if (!a) break;
      try {
        state.ollamaConfig.statusText = `Analyzing ${a.name} via ${state.ollamaConfig.model}…`;
        render();
        const generated = await runOllamaAnalysis(state.ollamaConfig, a, db);
        state.proposals = [...generated, ...state.proposals];
        state.ollamaConfig.statusText = `Added ${generated.length} proposal(s) for review.`;
      } catch (err) {
        state.ollamaConfig.statusText = `Ollama error: ${err.message}`;
      }
      break;
    }
    case 'run-heuristics': {
      const generated = generateHeuristicProposals(db);
      const existingTitles = new Set(state.proposals.filter((p) => p.status === 'pending').map((p) => p.title));
      const fresh = generated.filter((g) => !existingTitles.has(g.title));
      state.proposals = [...fresh, ...state.proposals];
      state.ollamaConfig.lastAudit = new Date().toLocaleTimeString();
      break;
    }
    case 'ai-draft-doc': {
      const fresh = generateHeuristicProposals(db, ds.id).filter((p) => p.kind === 'documentation');
      state.proposals = [...fresh, ...state.proposals];
      state.tab = 'Intelligence';
      state.activeWorkspaceTabId = null;
      break;
    }
    case 'approve-proposal': {
      const p = state.proposals.find((x) => x.id === ds.id);
      if (p && p.patch) {
        if (p.targetType === 'asset') {
          const a = db.assets.find((x) => x.id === p.targetId);
          if (a) {
            recordAssetRevision(db, a, `AI Proposal: ${p.title}`);
            Object.assign(a, p.patch);
            a.updated = new Date().toISOString();
          }
        } else if (p.targetType === 'relationship') {
          db.relationships.push({ id: 'REL-' + uid().slice(0, 8), ...p.patch, updated: new Date().toISOString() });
        }
        p.status = 'approved';
        save(`Approved intelligence proposal: ${p.title}`);
      }
      break;
    }
    case 'reject-proposal': {
      const p = state.proposals.find((x) => x.id === ds.id);
      if (p) p.status = 'rejected';
      break;
    }
    case 'clear-resolved-proposals':
      state.proposals = state.proposals.filter((p) => p.status === 'pending');
      break;
    case 'compare-from-proposal': {
      const p = state.proposals.find((x) => x.id === ds.id);
      const a = p ? db.assets.find((x) => x.id === p.targetId) : null;
      if (a) {
        if (state.tab !== 'AssetWorkspace') captureProfileReturnContext();
        openWorkspaceTab('asset', a.id, a.name);
      }
      break;
    }
    case 'bulk-set-status': {
      const ids = dragDropManager.getSelectedIds();
      if (!ids.length) { showNotice('No assets selected.', 'info'); break; }
      const st = prompt(`Set lifecycle status for ${ids.length} asset(s) (${LIFECYCLE_STATES.join(', ')}):`);
      if (st && LIFECYCLE_STATES.includes(st.trim())) {
        const nextSt = st.trim();
        const prevMap = {};
        ids.forEach((id) => {
          const a = db.assets.find((x) => x.id === id);
          if (a) {
            prevMap[id] = a.status;
            a.status = nextSt;
            if (nextSt === 'Active' && !a.activationDate) a.activationDate = today();
            if (nextSt === 'Archived' && !a.archiveDate) a.archiveDate = today();
            a.updated = new Date().toISOString();
          }
        });
        dragDropManager.pushUndo({
          type: 'BULK_STATUS',
          description: `Set status to ${nextSt} for ${ids.length} asset(s)`,
          undo: (database) => {
            Object.entries(prevMap).forEach(([aid, prevSt]) => {
              const a = database.assets.find((x) => x.id === aid);
              if (a) a.status = prevSt;
            });
          },
          redo: (database) => {
            ids.forEach((aid) => {
              const a = database.assets.find((x) => x.id === aid);
              if (a) a.status = nextSt;
            });
          }
        });
        save(`Updated status to ${nextSt} for ${ids.length} assets`);
        showNotice(`Updated ${ids.length} asset(s) to ${nextSt}.`, 'ok');
        render();
      }
      break;
    }
    case 'bulk-set-project': {
      const ids = dragDropManager.getSelectedIds();
      if (!ids.length) { showNotice('No assets selected.', 'info'); break; }
      const prjList = (db.projects || []).map((p) => `${p.name} (${p.id})`).join('\n');
      const input = prompt(`Link ${ids.length} asset(s) to project (enter Project ID or Name):\n${prjList}`);
      if (input) {
        const p = (db.projects || []).find((x) => x.id === input.trim() || x.name.toLowerCase() === input.trim().toLowerCase());
        if (p) {
          const prevAssetIds = [...(p.assetIds || [])];
          p.assetIds = [...new Set([...(p.assetIds || []), ...ids])];
          dragDropManager.pushUndo({
            type: 'BULK_PROJECT',
            description: `Linked ${ids.length} asset(s) to ${p.name}`,
            undo: (database) => {
              const targetP = (database.projects || []).find((x) => x.id === p.id);
              if (targetP) targetP.assetIds = prevAssetIds;
            },
            redo: (database) => {
              const targetP = (database.projects || []).find((x) => x.id === p.id);
              if (targetP) targetP.assetIds = [...new Set([...(targetP.assetIds || []), ...ids])];
            }
          });
          save(`Linked ${ids.length} assets to project ${p.name}`);
          showNotice(`Linked ${ids.length} asset(s) to project ${p.name}.`, 'ok');
          render();
        } else {
          showNotice('Project not found.', 'danger');
        }
      }
      break;
    }
    case 'bulk-set-collection': {
      const ids = dragDropManager.getSelectedIds();
      if (!ids.length) { showNotice('No assets selected.', 'info'); break; }
      const col = prompt(`Assign collection for ${ids.length} asset(s):`);
      if (col !== null) {
        const colVal = col.trim();
        const prevMap = {};
        ids.forEach((id) => {
          const a = db.assets.find((x) => x.id === id);
          if (a) {
            prevMap[id] = a.collection;
            a.collection = colVal;
            a.updated = new Date().toISOString();
          }
        });
        dragDropManager.pushUndo({
          type: 'BULK_COLLECTION',
          description: `Set collection to "${colVal}" for ${ids.length} asset(s)`,
          undo: (database) => {
            Object.entries(prevMap).forEach(([aid, prevCol]) => {
              const a = database.assets.find((x) => x.id === aid);
              if (a) a.collection = prevCol;
            });
          },
          redo: (database) => {
            ids.forEach((aid) => {
              const a = database.assets.find((x) => x.id === aid);
              if (a) a.collection = colVal;
            });
          }
        });
        save(`Updated collection to "${colVal}" for ${ids.length} assets`);
        showNotice(`Assigned collection "${colVal}" to ${ids.length} asset(s).`, 'ok');
        render();
      }
      break;
    }
    case 'bulk-set-category': {
      const ids = dragDropManager.getSelectedIds();
      if (!ids.length) { showNotice('No assets selected.', 'info'); break; }
      const cat = prompt(`Reclassify domain for ${ids.length} asset(s) (${db.categories.join(', ')}):`);
      if (cat && db.categories.includes(cat.trim())) {
        const catVal = cat.trim();
        const prevMap = {};
        ids.forEach((id) => {
          const a = db.assets.find((x) => x.id === id);
          if (a) {
            prevMap[id] = a.type;
            a.type = catVal;
            a.updated = new Date().toISOString();
          }
        });
        dragDropManager.pushUndo({
          type: 'BULK_CATEGORY',
          description: `Reclassified ${ids.length} asset(s) to ${catVal}`,
          undo: (database) => {
            Object.entries(prevMap).forEach(([aid, prevCat]) => {
              const a = database.assets.find((x) => x.id === aid);
              if (a) a.type = prevCat;
            });
          },
          redo: (database) => {
            ids.forEach((aid) => {
              const a = database.assets.find((x) => x.id === aid);
              if (a) a.type = catVal;
            });
          }
        });
        save(`Reclassified ${ids.length} assets to ${catVal}`);
        showNotice(`Reclassified ${ids.length} asset(s) as ${catVal}.`, 'ok');
        render();
      }
      break;
    }
    case 'bulk-add-tag': {
      const ids = dragDropManager.getSelectedIds();
      if (!ids.length) { showNotice('No assets selected.', 'info'); break; }
      const tag = prompt(`Enter tag to append to ${ids.length} asset(s):`);
      if (tag && tag.trim()) {
        const tagVal = tag.trim();
        const prevMap = {};
        ids.forEach((id) => {
          const a = db.assets.find((x) => x.id === id);
          if (a) {
            prevMap[id] = a.tags;
            const currentTags = (a.tags || '').split(',').map((t) => t.trim()).filter(Boolean);
            if (!currentTags.includes(tagVal)) {
              currentTags.push(tagVal);
              a.tags = currentTags.join(', ');
              a.updated = new Date().toISOString();
            }
          }
        });
        dragDropManager.pushUndo({
          type: 'BULK_TAGS',
          description: `Added tag "${tagVal}" to ${ids.length} asset(s)`,
          undo: (database) => {
            Object.entries(prevMap).forEach(([aid, prevT]) => {
              const a = database.assets.find((x) => x.id === aid);
              if (a) a.tags = prevT;
            });
          },
          redo: (database) => {
            ids.forEach((aid) => {
              const a = database.assets.find((x) => x.id === aid);
              if (a && !(a.tags || '').includes(tagVal)) {
                a.tags = a.tags ? `${a.tags}, ${tagVal}` : tagVal;
              }
            });
          }
        });
        save(`Added tag "${tagVal}" to ${ids.length} assets`);
        showNotice(`Added tag "${tagVal}" to ${ids.length} asset(s).`, 'ok');
        render();
      }
      break;
    }
    case 'bulk-toggle-fav': {
      const ids = dragDropManager.getSelectedIds();
      if (!ids.length) { showNotice('No assets selected.', 'info'); break; }
      const prevMap = {};
      const shouldFav = ids.some((id) => !db.assets.find((x) => x.id === id)?.favorite);
      ids.forEach((id) => {
        const a = db.assets.find((x) => x.id === id);
        if (a) {
          prevMap[id] = a.favorite;
          a.favorite = shouldFav;
          a.updated = new Date().toISOString();
        }
      });
      dragDropManager.pushUndo({
        type: 'BULK_FAVORITE',
        description: `${shouldFav ? 'Starred' : 'Unstarred'} ${ids.length} asset(s)`,
        undo: (database) => {
          Object.entries(prevMap).forEach(([aid, prevF]) => {
            const a = database.assets.find((x) => x.id === aid);
            if (a) a.favorite = prevF;
          });
        },
        redo: (database) => {
          ids.forEach((aid) => {
            const a = database.assets.find((x) => x.id === aid);
            if (a) a.favorite = shouldFav;
          });
        }
      });
      save(`${shouldFav ? 'Starred' : 'Unstarred'} ${ids.length} assets`);
      showNotice(`${shouldFav ? 'Starred' : 'Unstarred'} ${ids.length} asset(s).`, 'ok');
      render();
      break;
    }
    case 'bulk-delete-selected': {
      const ids = dragDropManager.getSelectedIds();
      if (!ids.length) { showNotice('No assets selected.', 'info'); break; }
      if (confirm(`Permanently delete ${ids.length} selected asset(s)?`)) {
        const deletedAssets = db.assets.filter((a) => ids.includes(a.id));
        db.assets = db.assets.filter((a) => !ids.includes(a.id));
        (db.projects || []).forEach((p) => {
          p.assetIds = (p.assetIds || []).filter((id) => !ids.includes(id));
        });
        db.relationships = (db.relationships || []).filter((r) => {
          const fromId = r.from.startsWith('asset:') ? r.from.slice(6) : '';
          const toId = r.to.startsWith('asset:') ? r.to.slice(6) : '';
          return !ids.includes(fromId) && !ids.includes(toId);
        });
        dragDropManager.clearSelection();
        dragDropManager.pushUndo({
          type: 'BULK_DELETE',
          description: `Deleted ${deletedAssets.length} asset(s)`,
          undo: (database) => {
            database.assets.unshift(...deletedAssets);
          },
          redo: (database) => {
            database.assets = database.assets.filter((a) => !ids.includes(a.id));
          }
        });
        save(`Deleted ${deletedAssets.length} assets`);
        showNotice(`Deleted ${deletedAssets.length} asset(s).`, 'ok');
        render();
      }
      break;
    }
    case 'clear-asset-selection':
      dragDropManager.clearSelection();
      renderMainCenter();
      break;
    case 'select-all-visible':
      dragDropManager.selectAll(getFilteredAssets(state).map((a) => a.id));
      renderMainCenter();
      break;
    case 'dock-tab-split':
      dockTabToSplit(ds.tabId);
      render();
      break;
    case 'toggle-split-mode':
      if (state.splitWorkspace?.active) {
        closeSplitPane();
      } else if (state.tabs.length >= 2) {
        const rightTab = state.tabs.find((t) => t.id !== state.activeWorkspaceTabId) || state.tabs[1];
        dockTabToSplit(rightTab.id);
      } else {
        showNotice('Open at least 2 workspace tabs to dock side-by-side.', 'info');
      }
      render();
      break;
    case 'close-split-pane':
      closeSplitPane();
      render();
      break;
    case 'reset-dashboard-layout':
      state.db.dashboardWidgets = cloneDeep(DEFAULT_DASHBOARD_WIDGETS);
      save('Reset dashboard layout');
      showNotice('Dashboard layout reset to default order.', 'ok');
      render();
      break;
    case 'cancel-file-import':
      state.pendingFileImport = null;
      render();
      break;
    case 'cancel-relationship-modal':
      state.pendingRelationshipDrop = null;
      render();
      break;
    case 'scan-local-folder': {
      if (typeof window.showDirectoryPicker === 'function') {
        try {
          const handle = await window.showDirectoryPicker({ mode: 'read' });
          state.localFolderHandles['SRC-LOCAL-FOLDERS'] = handle;
          const files = await walkDirectoryHandle(handle);
          const candidates = await extractCandidatesFromFiles(files, db);
          const added = enqueueDiscoveryCandidates(db, candidates);
          const src = (db.sources || []).find((s) => s.id === 'SRC-LOCAL-FOLDERS');
          if (src) {
            src.status = 'Operational';
            src.configLabel = handle.name;
            src.lastChecked = new Date().toISOString();
            src.lastSynced = src.lastChecked;
            src.lastError = '';
            src.discoveredCount = (src.discoveredCount || 0) + added;
          }
          state.lastScannerReport = `Scanned folder "${handle.name}": found ${files.length} file(s), queued ${added} new candidate(s) into Discovery Inbox.`;
          recordOperation(db, { type: 'local-folder-scan', summary: state.lastScannerReport, targetType: 'source', targetId: 'SRC-LOCAL-FOLDERS', targetName: handle.name });
          state.tab = 'Operations';
          state.operationsSubTab = 'Discovery';
          await save(`Scanned local folder "${handle.name}"`);
          showNotice(state.lastScannerReport, 'ok');
        } catch (err) {
          if (err?.name !== 'AbortError') {
            showNotice(`Folder scan declined or unavailable (${err.message}).`, 'warn');
          }
        }
      } else {
        $('folderScanInput')?.click();
      }
      break;
    }
    case 'scan-archive-files':
      $('archiveScanInput')?.click();
      break;
    case 'verify-local-files': {
      const handle = state.localFolderHandles?.['SRC-LOCAL-FOLDERS'];
      if (!handle) {
        showNotice('Authorize a local folder first.', 'info');
        break;
      }
      const res = await verifyRegisteredLocalFiles(db, handle);
      await save(`Verified local files (${res.available} ok, ${res.missing} missing)`);
      showNotice(`Checked ${res.checked} local asset(s): ${res.available} available, ${res.missing} missing.`, res.missing ? 'warn' : 'ok');
      break;
    }
    case 'check-provider-health': {
      const res = await verifyProviderHealth(db, ds.id, { folderHandle: state.localFolderHandles?.[ds.id] });
      await save(`Checked source ${ds.id}: ${res.status}`);
      showNotice(res.message, res.ok ? 'ok' : 'info');
      break;
    }
    case 'approve-discovery': {
      const asset = approveDiscoveryCandidate(db, ds.id);
      if (asset) {
        state.db = normalizeDatabase(db);
        await save(`Registered discovered asset ${asset.name}`);
        showNotice(`Registered "${asset.name}" in Asset Vault.`, 'ok');
      }
      break;
    }
    case 'approve-all-discovery': {
      const pending = (db.discoveryInbox || []).filter((d) => d.status === 'pending');
      let count = 0;
      for (const item of pending) {
        if (approveDiscoveryCandidate(db, item.id)) count++;
      }
      if (count > 0) {
        state.db = normalizeDatabase(db);
        await save(`Registered ${count} discovered asset(s)`);
        showNotice(`Registered ${count} candidate asset(s) from Discovery Inbox.`, 'ok');
      }
      break;
    }
    case 'reject-discovery':
      if (rejectDiscoveryCandidate(db, ds.id)) {
        await save('Dismissed discovery candidate');
      }
      break;
    case 'record-health-snapshot': {
      const snap = recordHealthSnapshot(db);
      recordOperation(db, { type: 'health-snapshot', summary: `Recorded portfolio health snapshot (${snap.averageScore}/100)`, targetType: 'database', targetId: db.workspaceId, targetName: 'Health Engine' });
      await save(`Recorded portfolio health snapshot (${snap.averageScore}/100)`);
      showNotice(`Health snapshot saved: ${snap.averageScore}/100 average.`, 'ok');
      break;
    }
    case 'detect-opportunities': {
      const created = detectPortfolioOpportunities(db);
      await save(`Scanned opportunities (${created.length} new)`);
      showNotice(created.length ? `Identified ${created.length} new opportunity(s).` : 'No additional opportunities found beyond current items.', 'ok');
      break;
    }
    case 'ollama-opportunities':
      try {
        showNotice(`Analyzing portfolio opportunities via ${state.ollamaConfig.model}…`, 'info');
        const created = await analyzeOpportunitiesWithOllama(state.ollamaConfig, db);
        await save(`Ollama added ${created.length} opportunity(s)`);
        showNotice(`Added ${created.length} Ollama opportunity draft(s).`, 'ok');
      } catch (err) {
        showNotice(`Ollama opportunity error: ${err.message}`, 'danger');
      }
      break;
    case 'convert-opportunity-project': {
      const prj = convertOpportunityToProject(db, ds.id);
      if (prj) {
        state.db = normalizeDatabase(db);
        await save(`Converted opportunity to project ${prj.name}`);
        openWorkspaceTab('project', prj.id, prj.name);
        showNotice(`Created Project "${prj.name}".`, 'ok');
      }
      break;
    }
    case 'dismiss-opportunity': {
      const opp = (db.opportunities || []).find((o) => o.id === ds.id);
      if (opp) {
        opp.status = 'dismissed';
        await save(`Dismissed opportunity "${opp.title}"`);
      }
      break;
    }
    case 'run-automation-now': {
      state.automationAlerts = evaluateAutomationRules(db);
      recordOperation(db, { type: 'automation-run', summary: `Evaluated browser-session rules (${state.automationAlerts.length} alert(s))`, targetType: 'database', targetId: db.workspaceId, targetName: 'Automation Engine' });
      await save(`Evaluated browser-session rules (${state.automationAlerts.length} alerts)`);
      showNotice(`Session evaluation complete: ${state.automationAlerts.length} alert(s).`, state.automationAlerts.length ? 'info' : 'ok');
      break;
    }
    case 'test-slate-action':
      if (window.SlateAssetVaultHost?.invoke) {
        const res = await window.SlateAssetVaultHost.invoke({
          requestId: uid(),
          action: ds.slateAction,
          assetId: state.selected
        });
        showNotice(res?.message || 'Slate host action invoked.', 'info');
      }
      break;
  }
}

function applySavedFilter(filterId) {
  const f = (state.db.savedFilters || []).find((x) => x.id === filterId);
  if (!f) return;
  state.tab = 'Assets';
  state.activeWorkspaceTabId = null;
  state.query = f.query || '';
  state.status = f.status || '';
  state.category = f.type || 'All assets';
  state.ownerFilter = f.owner || '';
  state.overdueOnly = Boolean(f.overdueOnly);
  render();
}

export async function refreshSnapshots() {
  if (!state.vaultDB) { state.snapshots = []; return; }
  state.snapshots = await loadVaultSnapshots(state.vaultDB);
}

async function handleLocalScanInput(e) {
  const files = [...(e.target.files || [])];
  e.target.value = '';
  if (!files.length) return;
  const items = files.map((f) => ({
    name: f.name,
    relativePath: f.webkitRelativePath || f.name,
    size: f.size || 0,
    type: f.type || '',
    lastModified: f.lastModified || Date.now(),
    rawFile: f
  }));
  const candidates = await extractCandidatesFromFiles(items, state.db);
  const added = enqueueDiscoveryCandidates(state.db, candidates);
  const src = (state.db.sources || []).find((s) => s.id === 'SRC-LOCAL-FOLDERS');
  if (src) {
    src.status = 'Operational';
    src.configLabel = `${files.length} selected item(s)`;
    src.lastChecked = new Date().toISOString();
    src.lastSynced = src.lastChecked;
    src.lastError = '';
    src.discoveredCount = (src.discoveredCount || 0) + added;
  }
  state.lastScannerReport = `Scanned ${files.length} local file(s)/archive(s): queued ${added} new candidate(s) into Discovery Inbox.`;
  recordOperation(state.db, { type: 'local-file-scan', summary: state.lastScannerReport, targetType: 'source', targetId: 'SRC-LOCAL-FOLDERS', targetName: 'Local Folders & Archives' });
  state.tab = 'Operations';
  state.operationsSubTab = 'Discovery';
  await save(`Scanned ${files.length} local file(s)`);
  showNotice(state.lastScannerReport, 'ok');
  render();
}

async function handleJSONImport(e) {
  const file = e.target.files?.[0];
  e.target.value = '';
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    validateRegistry(parsed);
    const migrated = Number(parsed.schemaVersion || 12) < 14 ? migrateToV14(parsed) : normalizeDatabase(parsed);
    state.db = migrated;
    state.tabs = [];
    state.activeWorkspaceTabId = null;
    await save(`Imported JSON backup (${migrated.assets.length} assets)`);
    render();
  } catch (err) {
    showNotice('Import failed: ' + err.message, 'danger');
  }
}

async function handleCSVFileSelected(e) {
  const file = e.target.files?.[0];
  e.target.value = '';
  if (!file) return;
  const parsed = parseCSV(await file.text());
  if (!parsed.headers.length || !parsed.rows.length) {
    showNotice('CSV file appears empty.', 'danger');
    return;
  }
  state.csvImportPreview = {
    headers: parsed.headers,
    rows: parsed.rows,
    mapping: autoGuessColumnMapping(parsed.headers)
  };
  state.tab = 'Database';
  state.activeWorkspaceTabId = null;
  render();
}
