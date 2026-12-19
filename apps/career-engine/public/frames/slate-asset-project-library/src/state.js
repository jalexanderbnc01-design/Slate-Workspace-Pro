import {
  SCHEMA_VERSION,
  ASSET_CATEGORIES,
  DEFAULT_TABLE_COLUMNS,
  DEFAULT_UI_PREFS
} from './constants.js';
import {
  LS_V13_KEY,
  LS_V12_KEY,
  LS_V1_KEY,
  createSeedDatabase,
  normalizeDatabase,
  migrateV12ToV13,
  migrateToV14,
  openVaultDB,
  readVaultDB,
  writeVaultDB
} from './db.js';
import { cloneDeep, uid, overdue } from './utils.js';

export const PREFS_KEY = 'slate.assetvault.v13.prefs';

function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return cloneDeep(DEFAULT_UI_PREFS);
    const parsed = JSON.parse(raw);
    return {
      ...cloneDeep(DEFAULT_UI_PREFS),
      ...parsed,
      tableColumns: { ...DEFAULT_TABLE_COLUMNS, ...(parsed.tableColumns || {}) },
      collapsedNav: parsed.collapsedNav && typeof parsed.collapsedNav === 'object' ? parsed.collapsedNav : {}
    };
  } catch {
    return cloneDeep(DEFAULT_UI_PREFS);
  }
}

export const state = {
  db: null,
  vaultDB: null,
  revision: 0,
  storageMode: 'Initializing',
  readyEmitted: false,

  // Primary navigation & filters
  tab: 'Overview',
  category: 'All assets',
  assetScope: '',
  collectionFilter: '',
  query: '',
  status: '',
  ownerFilter: '',
  tagFilter: '',
  overdueOnly: false,
  sortBy: 'updated',
  sortDir: 'desc',
  groupBy: 'none',
  viewMode: 'Grid',
  viewDensity: 'compact',

  // Selection & Workspace Tabs
  selected: null,
  editing: false,
  draft: null,
  assetSubTab: 'Overview',
  profileReturnContext: null,
  inspectorCollapsed: false,
  tabs: [], // { id, kind: 'asset'|'project'|'compare', targetId, title, compareA, compareB }
  activeWorkspaceTabId: null,
  compareIds: [null, null],
  quickPreviewKey: null,

  // V14 Universal Drag & Drop & Split-Pane Docking
  splitWorkspace: {
    active: false,
    rightTabId: null,
    ratio: 50 // percentage width of left pane (30% - 70%)
  },
  pendingFileImport: null, // { files: Array, defaultMethod: 'metadata' }
  pendingRelationshipDrop: null, // { sourceId, targetId, sourceName, targetName, type, direction, note }

  // Project state
  projectSelected: null,
  projectEditing: false,
  projectDraft: null,
  projectTab: 'Overview',
  projectQuery: '',
  projectStatus: '',
  projectView: 'Grid',

  // Graph & Map state
  graphConfig: {
    showAssets: true,
    showProjects: true,
    showOrgs: false,
    relFilter: '',
    groupMode: 'none',
    search: '',
    selectedNode: '',
    selectedEdgeId: '',
    zoom: 1,
    panX: 0,
    panY: 0
  },

  // Overlays
  commandPaletteOpen: false,
  commandQuery: '',
  contextMenu: null, // { x, y, kind, id }

  // V14 Operations Center state
  operationsSubTab: 'Queues',
  automationAlerts: [],
  lastScannerReport: '',
  githubLookupRepo: '',
  localFolderHandles: {}, // in-memory only FileSystemDirectoryHandle refs; never serialized

  // UI Preferences & AI config
  uiPrefs: loadPrefs(),
  ollamaConfig: {
    endpoint: 'http://localhost:11434',
    model: 'llama3.2',
    authorized: false,
    statusText: '',
    lastAudit: ''
  },
  proposals: [],
  saveLabel: 'Saved'
};

export function savePrefs() {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify({
      ...state.uiPrefs,
      ollamaEndpoint: state.ollamaConfig.endpoint,
      ollamaModel: state.ollamaConfig.model,
      ollamaAuthorized: state.ollamaConfig.authorized
    }));
  } catch {
    // ignore quota errors for UI prefs
  }
}

export function initOllamaPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed.ollamaEndpoint) state.ollamaConfig.endpoint = parsed.ollamaEndpoint;
    if (parsed.ollamaModel) state.ollamaConfig.model = parsed.ollamaModel;
    if (typeof parsed.ollamaAuthorized === 'boolean') state.ollamaConfig.authorized = parsed.ollamaAuthorized;
  } catch {
    // ignore
  }
}

export function applyTheme() {
  const theme = state.uiPrefs.theme === 'dark' ? 'dark' : 'light';
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.documentElement.style.colorScheme = theme;
}

export function toggleTheme() {
  state.uiPrefs.theme = state.uiPrefs.theme === 'dark' ? 'light' : 'dark';
  applyTheme();
  savePrefs();
}

export function getFilteredAssets() {
  if (!state.db) return [];
  let list = [...state.db.assets];

  if (state.assetScope === 'Favorites') {
    list = list.filter((a) => a.favorite);
  }
  if (state.collectionFilter) {
    list = list.filter((a) => (a.collection || '') === state.collectionFilter);
  } else if (!state.assetScope && state.category && state.category !== 'All assets') {
    list = list.filter((a) => a.type === state.category);
  }
  if (state.status) {
    list = list.filter((a) => a.status === state.status);
  }
  if (state.ownerFilter) {
    list = list.filter((a) => a.owner === state.ownerFilter);
  }
  if (state.tagFilter) {
    const tf = state.tagFilter.toLowerCase();
    list = list.filter((a) => String(a.tags || '').toLowerCase().includes(tf));
  }
  if (state.overdueOnly) {
    list = list.filter((a) => overdue(a));
  }
  if (state.query) {
    const q = state.query.toLowerCase().trim();
    list = list.filter((a) => {
      const customText = Object.values(a.customValues || {}).join(' ');
      return [
        a.id, a.name, a.type, a.status, a.owner, a.location,
        a.tags, a.notes, a.collection, a.source, customText
      ].join(' ').toLowerCase().includes(q);
    });
  }

  const dir = state.sortDir === 'asc' ? 1 : -1;
  list.sort((a, b) => {
    if (state.assetScope === 'Recent' && state.sortBy === 'updated') {
      return String(b.updated || '').localeCompare(String(a.updated || ''));
    }
    switch (state.sortBy) {
      case 'name':
        return dir * String(a.name).localeCompare(String(b.name));
      case 'value':
        return dir * ((Number(a.value) || 0) - (Number(b.value) || 0));
      case 'cost':
        return dir * ((Number(a.acquisitionCost) || 0) - (Number(b.acquisitionCost) || 0));
      case 'due':
        return dir * String(a.due || '9999-99-99').localeCompare(String(b.due || '9999-99-99'));
      case 'status':
        return dir * String(a.status).localeCompare(String(b.status));
      case 'type':
        return dir * String(a.type).localeCompare(String(b.type));
      case 'updated':
      default:
        return dir * String(a.updated || '').localeCompare(String(b.updated || ''));
    }
  });

  return list;
}

export function captureProfileReturnContext() {
  const centerPane = typeof document !== 'undefined' ? document.querySelector('section.center-pane') : null;
  let label = state.tab || 'Assets';
  if (state.tab === 'Assets') {
    label = state.assetScope || state.collectionFilter || `${state.viewMode || 'Grid'} View`;
  } else if (state.tab === 'Operations') {
    label = `Operations (${state.operationsSubTab || 'Queues'})`;
  } else if (state.tab === 'Maintenance') {
    label = 'Lifecycle & Maintenance';
  } else if (state.tab === 'Valuation') {
    label = 'Financials & Valuation';
  }
  state.profileReturnContext = {
    tab: state.tab,
    category: state.category,
    assetScope: state.assetScope,
    collectionFilter: state.collectionFilter,
    viewMode: state.viewMode,
    query: state.query,
    status: state.status,
    ownerFilter: state.ownerFilter,
    tagFilter: state.tagFilter,
    overdueOnly: state.overdueOnly,
    sortBy: state.sortBy,
    sortDir: state.sortDir,
    groupBy: state.groupBy,
    selected: state.selected,
    operationsSubTab: state.operationsSubTab,
    scrollTop: centerPane ? centerPane.scrollTop : 0,
    label
  };
}

export function returnFromProfile() {
  const ctx = state.profileReturnContext;
  state.activeWorkspaceTabId = null;
  state.editing = false;
  state.draft = null;
  if (ctx) {
    state.tab = ctx.tab || 'Assets';
    state.category = ctx.category ?? 'All assets';
    state.assetScope = ctx.assetScope ?? '';
    state.collectionFilter = ctx.collectionFilter ?? '';
    state.viewMode = ctx.viewMode ?? state.viewMode;
    state.query = ctx.query ?? '';
    state.status = ctx.status ?? '';
    state.ownerFilter = ctx.ownerFilter ?? '';
    state.tagFilter = ctx.tagFilter ?? '';
    state.overdueOnly = Boolean(ctx.overdueOnly);
    state.sortBy = ctx.sortBy ?? 'updated';
    state.sortDir = ctx.sortDir ?? 'desc';
    state.groupBy = ctx.groupBy ?? 'none';
    if (ctx.selected) state.selected = ctx.selected;
    if (ctx.operationsSubTab) state.operationsSubTab = ctx.operationsSubTab;
    const scrollTop = Number(ctx.scrollTop || 0);
    state.profileReturnContext = null;
    return scrollTop;
  }
  state.tab = 'Assets';
  return 0;
}

export function openWorkspaceTab(kind, targetId, title, extra = {}) {
  let existing = null;
  if (kind === 'compare') {
    existing = state.tabs.find((t) => t.kind === 'compare');
    if (existing) {
      existing.compareA = extra.compareA ?? existing.compareA;
      existing.compareB = extra.compareB ?? existing.compareB;
      existing.title = 'Compare Assets';
    }
  } else {
    existing = state.tabs.find((t) => t.kind === kind && t.targetId === targetId);
  }

  if (existing) {
    state.activeWorkspaceTabId = existing.id;
  } else {
    const newTab = {
      id: 'TAB-' + uid().slice(0, 8),
      kind,
      targetId: targetId || null,
      title: title || (kind === 'compare' ? 'Compare Assets' : 'Workspace'),
      compareA: extra.compareA || null,
      compareB: extra.compareB || null
    };
    state.tabs.push(newTab);
    state.activeWorkspaceTabId = newTab.id;
  }

  if (kind === 'asset') {
    const prevTarget = state.selected;
    state.tab = 'AssetWorkspace';
    state.selected = targetId;
    state.editing = Boolean(extra.edit);
    if (!extra.edit) state.draft = null;
    if (extra.subTab) {
      state.assetSubTab = extra.subTab;
    } else if (prevTarget !== targetId) {
      state.assetSubTab = 'Overview';
    }
  } else if (kind === 'project') {
    state.tab = 'ProjectWorkspace';
    state.projectSelected = targetId;
    state.projectEditing = false;
    state.projectDraft = null;
    if (extra.subTab) state.projectTab = extra.subTab;
  } else if (kind === 'compare') {
    state.tab = 'Compare';
  }
}

export function closeWorkspaceTab(tabId) {
  const idx = state.tabs.findIndex((t) => t.id === tabId);
  if (idx < 0) return;
  const removed = state.tabs[idx];
  state.tabs.splice(idx, 1);

  if (state.splitWorkspace.rightTabId === tabId) {
    state.splitWorkspace.active = false;
    state.splitWorkspace.rightTabId = null;
  }

  if (state.activeWorkspaceTabId === tabId) {
    const next = state.tabs[idx] || state.tabs[idx - 1] || null;
    if (next) {
      activateWorkspaceTab(next.id);
    } else {
      state.activeWorkspaceTabId = null;
      if (removed.kind === 'project') {
        state.tab = 'Projects';
      } else {
        returnFromProfile();
      }
    }
  }
}

export function activateWorkspaceTab(tabId) {
  const t = state.tabs.find((x) => x.id === tabId);
  if (!t) return;
  state.activeWorkspaceTabId = t.id;
  if (t.kind === 'asset') {
    state.tab = 'AssetWorkspace';
    state.selected = t.targetId;
    state.editing = false;
  } else if (t.kind === 'project') {
    state.tab = 'ProjectWorkspace';
    state.projectSelected = t.targetId;
    state.projectEditing = false;
  } else if (t.kind === 'compare') {
    state.tab = 'Compare';
  }
}

export function dockTabToSplit(tabId) {
  const tab = state.tabs.find((t) => t.id === tabId);
  if (!tab) return;
  if (state.tabs.length < 2) return; // Need at least 2 tabs to split

  // If the docked tab is the current active tab, select another tab for the left pane
  if (state.activeWorkspaceTabId === tabId) {
    const other = state.tabs.find((t) => t.id !== tabId);
    if (other) state.activeWorkspaceTabId = other.id;
  }

  state.splitWorkspace.active = true;
  state.splitWorkspace.rightTabId = tabId;
}

export function closeSplitPane() {
  state.splitWorkspace.active = false;
  state.splitWorkspace.rightTabId = null;
}

export function reorderTabs(sourceTabId, targetTabId, placeAfter = false) {
  const srcIdx = state.tabs.findIndex((t) => t.id === sourceTabId);
  const tgtIdx = state.tabs.findIndex((t) => t.id === targetTabId);
  if (srcIdx < 0 || tgtIdx < 0 || srcIdx === tgtIdx) return;

  const [moved] = state.tabs.splice(srcIdx, 1);
  const insertIdx = state.tabs.findIndex((t) => t.id === targetTabId);
  state.tabs.splice(placeAfter ? insertIdx + 1 : insertIdx, 0, moved);
}

export function switchMainTab(nextTab) {
  state.tab = nextTab;
  if (!['AssetWorkspace', 'ProjectWorkspace', 'Compare'].includes(nextTab)) {
    state.activeWorkspaceTabId = null;
  }
  if (nextTab === 'Recent') {
    state.tab = 'Assets';
    state.assetScope = 'Recent';
    state.collectionFilter = '';
  } else if (nextTab === 'Favorites') {
    state.tab = 'Assets';
    state.assetScope = 'Favorites';
    state.collectionFilter = '';
  } else if (nextTab === 'Assets') {
    state.assetScope = '';
  }
}

export function logActivity(message) {
  if (!state.db) return;
  state.db.logs = [
    { time: new Date().toISOString(), message },
    ...(state.db.logs || [])
  ].slice(0, 300);
}

let saveQueue = Promise.resolve();

export function save(reason = 'Workspace update') {
  if (!state.db) return Promise.resolve();
  if (reason) logActivity(reason);

  // Sync open tab titles
  for (const t of state.tabs) {
    if (t.kind === 'asset') {
      const a = state.db.assets.find((x) => x.id === t.targetId);
      if (a) t.title = a.name;
    } else if (t.kind === 'project') {
      const p = (state.db.projects || []).find((x) => x.id === t.targetId);
      if (p) t.title = p.name;
    }
  }

  state.saveLabel = 'Saving…';
  const el = document.getElementById('saveState');
  if (el) el.textContent = 'Saving…';

  if (state.vaultDB) {
    const payload = cloneDeep(state.db);
    saveQueue = saveQueue
      .then(() => writeVaultDB(state.vaultDB, payload, reason, state.revision, true))
      .then((nextRev) => {
        state.revision = nextRev;
        state.storageMode = `IndexedDB rev ${state.revision}`;
        state.saveLabel = 'Saved';
        if (el) el.textContent = 'Saved';
      })
      .catch((err) => {
        state.saveLabel = 'Save error';
        if (el) el.textContent = 'Save error';
        console.error(err);
      });
    return saveQueue;
  }

  try {
    localStorage.setItem(LS_V13_KEY, JSON.stringify(state.db));
    state.saveLabel = 'Saved locally';
    if (el) el.textContent = 'Saved locally';
  } catch {
    state.saveLabel = 'Save error';
    if (el) el.textContent = 'Save error';
  }
  return Promise.resolve();
}

export async function bootWorkspace() {
  initOllamaPrefs();
  applyTheme();

  try {
    state.vaultDB = await openVaultDB();
    const record = await readVaultDB(state.vaultDB);
    if (record?.data) {
      state.revision = record.revision || 1;
      const incomingVersion = Number(record.data.schemaVersion || 12);
      if (incomingVersion < SCHEMA_VERSION) {
        // Save pre-migration snapshot safely before upgrading to V14
        const migrated = migrateToV14(record.data);
        migrated.logs = [
          { time: new Date().toISOString(), message: `Migrated registry from V${incomingVersion} to V${SCHEMA_VERSION}` },
          ...(migrated.logs || [])
        ].slice(0, 300);
        state.db = migrated;
        state.revision = await writeVaultDB(state.vaultDB, cloneDeep(state.db), `Auto-migrate V${incomingVersion} → V${SCHEMA_VERSION}`, state.revision, true);
      } else {
        state.db = normalizeDatabase(record.data);
      }
      state.storageMode = `IndexedDB rev ${state.revision}`;
    } else {
      // Check legacy localStorage fallback first
      const legacyRaw = localStorage.getItem(LS_V13_KEY) || localStorage.getItem(LS_V12_KEY) || localStorage.getItem(LS_V1_KEY);
      if (legacyRaw) {
        const parsed = JSON.parse(legacyRaw);
        state.db = Number(parsed.schemaVersion || 12) < SCHEMA_VERSION
          ? migrateToV14(parsed)
          : normalizeDatabase(parsed);
        state.revision = await writeVaultDB(state.vaultDB, cloneDeep(state.db), 'Imported legacy localStorage registry', 0, false);
      } else {
        state.db = createSeedDatabase();
        state.revision = await writeVaultDB(state.vaultDB, cloneDeep(state.db), 'Initial V14 seed registry', 0, false);
      }
      state.storageMode = `IndexedDB rev ${state.revision}`;
    }
  } catch (err) {
    console.warn('IndexedDB unavailable, falling back to localStorage:', err);
    state.vaultDB = null;
    const raw = localStorage.getItem(LS_V13_KEY) || localStorage.getItem(LS_V12_KEY) || localStorage.getItem(LS_V1_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state.db = Number(parsed.schemaVersion || 12) < SCHEMA_VERSION
        ? migrateToV14(parsed)
        : normalizeDatabase(parsed);
    } else {
      state.db = createSeedDatabase();
    }
    state.storageMode = 'localStorage fallback';
    try {
      localStorage.setItem(LS_V13_KEY, JSON.stringify(state.db));
    } catch {
      // ignore
    }
  }

  state.saveLabel = 'Saved';
  if (!state.db.categories?.length) {
    state.db.categories = [...ASSET_CATEGORIES];
  }
}
