/* Slate Workspace Pro — Shared Center Multi-Panel Layout Controller (Phase 2)
 *
 * Single authoritative controller for per-tab split-tree layouts inside
 * main.ce-body > section.flex-1.min-w-0.
 *
 * Guarantees:
 * - Strictly confined to the center workspace area (never touches top bar or sidebars).
 * - Default mode for every tab is Single (zero extra strip or chrome).
 * - Non-destructive: mounted iframes & native app view stay alive across preset,
 *   resize, collapse, maximize, swap, undo/redo, and tab switches.
 * - Single-instance lock enforced across center panes and detached/floating views.
 * - Extends workspace_pro_layout_state_v1 safely alongside panelsByApp.
 */
(function () {
  'use strict';

  if (window.__SWP_MULTIVIEW__) return;

  const LAYOUT_STORAGE_KEY = 'workspace_pro_layout_state_v1';
  const LAYOUT_SCHEMA_VERSION = 2;
  const STRIP_H = 36;
  const PANE_HEAD_H = 30;
  const COLLAPSED_PX = 30;
  const MIN_PANE_X = 200;
  const MIN_PANE_Y = 130;
  const MAX_PANES = 6;
  const MAX_DEPTH = 9;
  const SCRATCHPAD_ID = '__swp_notes__';

  const PRESETS = [
    ['1', 'Single'],
    ['2', 'Side by side'],
    ['vertical', 'Stacked'],
    ['3', 'Three views'],
    ['three', 'Large + two'],
    ['4', 'Quad (2×2)'],
    ['six', 'Six (2×3)'],
  ];

  const LINK_OPTIONS = [
    ['global', 'Global'],
    ['independent', 'Independent'],
    ['A', 'Group A'],
    ['B', 'Group B'],
    ['C', 'Group C'],
    ['D', 'Group D'],
  ];

  const DEFAULT_COMPANIONS = [
    'work-orders',
    'clay',
    'arduplan',
    'accountBrief',
    'document-control',
    'general-knowledge',
    'security-diagnostics',
    'settings-connections',
    'slate-notes',
    'lexstratum',
  ];

  let sequence = 0;
  let activeTabId = 'workspace-pro-home';
  let layoutByApp = {};
  let historyByApp = new Map();
  let futureByApp = new Map();
  let externalViews = new Map(); // key -> { key, kind, appId, frameId, label, meta, active, focus, dock, close }
  let paneNotesCache = new Map();
  let groupSelections = new Map();
  let contextRevision = 0;

  let editing = false;
  let managerOpen = false;
  let dragPaneId = null;
  let noticeText = '';
  let noticeTimer = null;
  let saveError = '';
  let rafId = null;
  let observedCenter = null;
  let resizeObserver = null;
  let isResizing = false;

  // Persistent DOM elements owned strictly inside center container.
  let stripEl = null;
  let chromeEl = null;
  let managerEl = null;
  let paneBoxes = new Map(); // paneId -> { box, head, handle, appSelect, linkSelect, titleEl, collapseBtn, maxBtn, splitXBtn, splitYBtn, closeBtn, bodyOverlay, noteArea, leaf, lastOptionsSig, lastExtSig }
  let gripEls = [];
  let stripRefs = null;
  let lastManagerSig = '';
  let lastSingleKey = '';
  let savedCenterStyles = null;
  let previewDockedEl = null;

  const setStyle = (el, prop, value) => {
    if (el && el.style[prop] !== value) el.style[prop] = value;
  };

  const clone = (val) => JSON.parse(JSON.stringify(val));
  const nextPaneId = () => 'swp-pane-' + Date.now().toString(36) + '-' + (++sequence);

  const shell = () => window.__SWP_SHELL__ || null;
  const getRegistryApps = () => {
    const sh = shell();
    if (sh && typeof sh.getAppRegistry === 'function') return sh.getAppRegistry();
    return [];
  };
  const getApp = (appId) => {
    if (!appId) return null;
    if (appId === SCRATCHPAD_ID) {
      return { id: SCRATCHPAD_ID, label: 'Quick Notes', kind: 'companion', src: '' };
    }
    return getRegistryApps().find((a) => a.id === appId) || null;
  };
  const getCenter = () => document.querySelector('main.ce-body > section.flex-1.min-w-0');
  const getHost = () => document.getElementById('workspace-pro-application-host');
  const getFrameId = (app) => {
    if (!app) return '';
    return app.hostedFrameId || app.id;
  };

  function getCapability(app) {
    if (!app) return 'unknown';
    if (app.id === SCRATCHPAD_ID) return 'multi-companion';
    if (app.id === 'universal-preview') return 'companion-preview';
    if (app.kind === 'native') return 'native-single';
    if (app.hostedFrameId === 'slate-workspace') return 'shared-frame';
    return 'single-instance';
  }

  function makeLeaf(appId) {
    return {
      id: nextPaneId(),
      appId,
      link: 'global',
      collapsed: false,
      note: '',
    };
  }

  function makeSplit(axis, a, b, ratio = 0.5) {
    return { axis, a, b, ratio };
  }

  function getLeaves(node) {
    if (!node) return [];
    return node.axis ? [...getLeaves(node.a), ...getLeaves(node.b)] : [node];
  }

  function findLeaf(node, paneId) {
    if (!node) return null;
    if (!node.axis) return node.id === paneId ? node : null;
    return findLeaf(node.a, paneId) || findLeaf(node.b, paneId);
  }

  function replaceNode(node, paneId, next) {
    if (!node) return null;
    if (!node.axis) return node.id === paneId ? next : node;
    return { ...node, a: replaceNode(node.a, paneId, next), b: replaceNode(node.b, paneId, next) };
  }

  function removeLeaf(node, paneId) {
    if (!node) return null;
    if (!node.axis) return node.id === paneId ? null : node;
    const a = removeLeaf(node.a, paneId);
    const b = removeLeaf(node.b, paneId);
    if (!a) return b;
    if (!b) return a;
    return { ...node, a, b };
  }

  function isMultiPanelLayout(layout) {
    if (!layout || !layout.tree) return false;
    return layout.active === true && getLeaves(layout.tree).length > 1;
  }

  function isAppExternallyOpen(appId) {
    for (const view of externalViews.values()) {
      if (view.appId === appId && (view.kind === 'float' || view.kind === 'window' || view.kind === 'split')) {
        return view;
      }
    }
    return null;
  }

  function getEligibleCompanions(primaryAppId, usedAppIds, countNeeded) {
    const apps = getRegistryApps();
    const out = [];
    const usedFrameIds = new Set();
    const primaryApp = getApp(primaryAppId);
    if (primaryApp && primaryApp.kind !== 'native') {
      usedFrameIds.add(getFrameId(primaryApp));
    }
    usedAppIds.forEach((id) => {
      const a = getApp(id);
      if (a && a.kind !== 'native' && a.id !== SCRATCHPAD_ID) usedFrameIds.add(getFrameId(a));
    });

    const tryPush = (candidateId) => {
      if (out.length >= countNeeded) return;
      if (candidateId === SCRATCHPAD_ID) {
        out.push(SCRATCHPAD_ID);
        return;
      }
      const app = apps.find((a) => a.id === candidateId);
      if (!app || app.hiddenTab || app.isModalTrigger) return;
      if (app.kind === 'native') return;
      if (app.id === primaryAppId || usedAppIds.has(app.id)) return;
      if (isAppExternallyOpen(app.id)) return;
      const fid = getFrameId(app);
      if (usedFrameIds.has(fid)) return;
      usedFrameIds.add(fid);
      out.push(app.id);
    };

    // Context-smart first companion for File Browser -> Quick Notes / Preview pair
    if (primaryAppId === 'fileBrowser') {
      tryPush('general-knowledge');
    }
    DEFAULT_COMPANIONS.forEach(tryPush);
    apps.forEach((a) => tryPush(a.id));
    while (out.length < countNeeded) {
      out.push(SCRATCHPAD_ID);
    }
    return out;
  }

  function buildPresetTree(presetKey, primaryAppId, existingLayout) {
    const existingLeaves = existingLayout?.tree ? getLeaves(existingLayout.tree) : [];
    const primaryLeaf = existingLeaves.find((l) => l.appId === primaryAppId) || makeLeaf(primaryAppId);
    primaryLeaf.collapsed = false;

    if (presetKey === '1') {
      return primaryLeaf;
    }

    const total = presetKey === 'six' ? 6 : presetKey === '4' ? 4 : presetKey === '3' || presetKey === 'three' ? 3 : 2;
    const reuse = existingLeaves.filter((l) => l.id !== primaryLeaf.id).slice(0, total - 1);
    reuse.forEach((l) => { l.collapsed = false; });
    const usedIds = new Set([primaryAppId, ...reuse.map((l) => l.appId)]);
    const needed = Math.max(0, total - 1 - reuse.length);
    const companions = needed > 0 ? getEligibleCompanions(primaryAppId, usedIds, needed).map((id) => makeLeaf(id)) : [];
    const items = [primaryLeaf, ...reuse, ...companions];

    if (presetKey === '2') return makeSplit('x', items[0], items[1], 0.52);
    if (presetKey === 'vertical') return makeSplit('y', items[0], items[1], 0.55);
    if (presetKey === '3') {
      return makeSplit('x', items[0], makeSplit('x', items[1], items[2], 0.5), 1 / 3);
    }
    if (presetKey === 'three') {
      return makeSplit('x', items[0], makeSplit('y', items[1], items[2], 0.5), 0.58);
    }
    if (presetKey === '4') {
      // True 2x2 quad
      return makeSplit('y',
        makeSplit('x', items[0], items[1], 0.5),
        makeSplit('x', items[2], items[3], 0.5),
        0.5);
    }
    // True 2x3 six-grid
    const top = makeSplit('x', items[0], makeSplit('x', items[1], items[2], 0.5), 1 / 3);
    const bottom = makeSplit('x', items[3], makeSplit('x', items[4], items[5], 0.5), 1 / 3);
    return makeSplit('y', top, bottom, 0.5);
  }

  function defaultLayoutForApp(appId) {
    const primary = makeLeaf(appId);
    return {
      active: false,
      preset: '1',
      name: 'Single',
      tree: primary,
      focusedId: primary.id,
      maximizedId: null,
      settings: { gap: 6, locked: false, autosave: true },
    };
  }

  function readLayoutStore() {
    try {
      const raw = window.localStorage ? window.localStorage.getItem(LAYOUT_STORAGE_KEY) : null;
      if (!raw) return { version: LAYOUT_SCHEMA_VERSION, panelsByApp: {}, centerLayoutsByApp: {} };
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') {
        return { version: LAYOUT_SCHEMA_VERSION, panelsByApp: {}, centerLayoutsByApp: {} };
      }
      return {
        version: LAYOUT_SCHEMA_VERSION,
        panelsByApp: parsed.panelsByApp && typeof parsed.panelsByApp === 'object' ? parsed.panelsByApp : {},
        centerLayoutsByApp: parsed.centerLayoutsByApp && typeof parsed.centerLayoutsByApp === 'object' ? parsed.centerLayoutsByApp : {},
      };
    } catch {
      saveError = 'Saved layout state was unreadable; fell back safely to Single mode.';
      return { version: LAYOUT_SCHEMA_VERSION, panelsByApp: {}, centerLayoutsByApp: {} };
    }
  }

  function normalizeLayout(raw, ownerAppId) {
    if (!raw || typeof raw !== 'object' || !raw.tree) return defaultLayoutForApp(ownerAppId);
    const seenIds = new Set();
    const seenSingleFrameIds = new Set();
    let seenNative = false;
    let leafCount = 0;

    const walk = (node, depth = 0) => {
      if (!node || typeof node !== 'object' || depth > MAX_DEPTH || leafCount >= MAX_PANES) return null;
      if (node.axis === 'x' || node.axis === 'y') {
        const a = walk(node.a, depth + 1);
        const b = walk(node.b, depth + 1);
        if (!a) return b;
        if (!b) return a;
        const r = Number(node.ratio);
        return makeSplit(node.axis, a, b, Number.isFinite(r) ? Math.max(0.12, Math.min(0.88, r)) : 0.5);
      }

      leafCount += 1;
      let appId = typeof node.appId === 'string' ? node.appId : SCRATCHPAD_ID;
      let app = getApp(appId);
      if (!app || (app.hiddenTab && app.id !== ownerAppId && app.id !== 'universal-preview')) {
        appId = SCRATCHPAD_ID;
        app = getApp(appId);
      }
      const cap = getCapability(app);
      if (cap === 'native-single') {
        if (seenNative || appId !== ownerAppId) {
          appId = SCRATCHPAD_ID;
        } else {
          seenNative = true;
        }
      } else if (cap === 'single-instance' || cap === 'shared-frame') {
        const fid = getFrameId(app);
        if (seenSingleFrameIds.has(fid)) {
          appId = SCRATCHPAD_ID;
        } else {
          seenSingleFrameIds.add(fid);
        }
      }

      const item = makeLeaf(appId);
      if (typeof node.id === 'string' && /^swp-pane-[\w-]{1,80}$/.test(node.id) && !seenIds.has(node.id)) {
        item.id = node.id;
      }
      seenIds.add(item.id);
      item.link = ['global', 'independent', 'A', 'B', 'C', 'D'].includes(node.link) ? node.link : 'global';
      item.collapsed = Boolean(node.collapsed);
      item.note = String(node.note || '').slice(0, 10000);
      if (item.note) paneNotesCache.set(item.id, item.note);
      return item;
    };

    const tree = walk(raw.tree);
    if (!tree) return defaultLayoutForApp(ownerAppId);
    const all = getLeaves(tree);
    const active = Boolean(raw.active && all.length > 1);
    const focusedId = all.some((l) => l.id === raw.focusedId) ? raw.focusedId : all[0].id;
    const maximizedId = raw.maximizedId && all.some((l) => l.id === raw.maximizedId) ? raw.maximizedId : null;
    const gap = [0, 4, 6, 8].includes(Number(raw.settings?.gap)) ? Number(raw.settings.gap) : 6;
    return {
      active,
      preset: PRESETS.some(([k]) => k === raw.preset) ? raw.preset : 'custom',
      name: String(raw.name || 'Custom').slice(0, 60),
      tree,
      focusedId,
      maximizedId,
      settings: {
        gap,
        locked: Boolean(raw.settings?.locked),
        autosave: raw.settings?.autosave !== false,
      },
    };
  }

  function hydrateStoredLayouts() {
    const store = readLayoutStore();
    const out = {};
    Object.entries(store.centerLayoutsByApp).forEach(([appId, raw]) => {
      if (getApp(appId)) {
        out[appId] = normalizeLayout(raw, appId);
      }
    });
    layoutByApp = out;
  }

  function persistLayoutStore() {
    try {
      if (!window.localStorage) return false;
      // Preserve panelsByApp untouched when persisting center multi-panel layouts.
      const current = readLayoutStore();
      const centerLayoutsByApp = {};
      Object.entries(layoutByApp).forEach(([appId, cfg]) => {
        if (cfg && cfg.settings?.autosave !== false) {
          centerLayoutsByApp[appId] = cfg;
        }
      });
      window.localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify({
        version: LAYOUT_SCHEMA_VERSION,
        panelsByApp: current.panelsByApp || {},
        centerLayoutsByApp,
      }));
      saveError = '';
      return true;
    } catch {
      saveError = 'Could not save layout (storage unavailable or full).';
      updateStripMeta();
      return false;
    }
  }

  function getLayout(appId = activeTabId) {
    if (!layoutByApp[appId]) {
      layoutByApp[appId] = defaultLayoutForApp(appId);
    }
    return layoutByApp[appId];
  }

  function showNotice(message) {
    noticeText = message || '';
    if (noticeTimer) clearTimeout(noticeTimer);
    updateStripMeta();
    if (message) {
      noticeTimer = setTimeout(() => {
        noticeText = '';
        updateStripMeta();
      }, 4200);
    }
  }

  function pushHistory(appId) {
    const list = historyByApp.get(appId) || [];
    list.push(clone(getLayout(appId)));
    if (list.length > 35) list.shift();
    historyByApp.set(appId, list);
    futureByApp.set(appId, []);
  }

  function mutateLayout(appId, fn, options = {}) {
    const { skipHistory = false, skipPersist = false } = options;
    const cfg = getLayout(appId);
    if (!skipHistory) pushHistory(appId);
    fn(cfg);
    const all = getLeaves(cfg.tree);
    if (!all.length) {
      cfg.tree = makeLeaf(appId);
      cfg.active = false;
      cfg.preset = '1';
      cfg.name = 'Single';
    }
    if (!findLeaf(cfg.tree, cfg.focusedId)) {
      cfg.focusedId = getLeaves(cfg.tree)[0].id;
    }
    if (cfg.maximizedId && !findLeaf(cfg.tree, cfg.maximizedId)) {
      cfg.maximizedId = null;
    }
    if (!skipPersist) persistLayoutStore();
    scheduleLayout();
    notifyOpenViewsChanged();
  }

  function notifyOpenViewsChanged() {
    window.dispatchEvent(new CustomEvent('swp:multiview-changed', {
      detail: { appId: activeTabId, active: isMultiPanelLayout(getLayout(activeTabId)) },
    }));
  }

  function applyPreset(presetKey, appId = activeTabId) {
    const cfg = getLayout(appId);
    if (cfg.settings.locked && presetKey !== '1') {
      showNotice('Layout is locked. Unlock to change presets.');
      return;
    }
    mutateLayout(appId, (target) => {
      if (presetKey === '1') {
        target.active = false;
        target.preset = '1';
        target.name = 'Single';
        target.maximizedId = null;
        editing = false;
        managerOpen = false;
      } else {
        target.tree = buildPresetTree(presetKey, appId, target);
        target.active = true;
        target.preset = presetKey;
        target.name = PRESETS.find(([k]) => k === presetKey)?.[1] || 'Custom';
        target.maximizedId = null;
      }
    });
  }

  function returnToSingle(appId = activeTabId) {
    applyPreset('1', appId);
  }

  function addPanel(axis = 'x', nearPaneId = null, appId = activeTabId) {
    const cfg = getLayout(appId);
    if (cfg.settings.locked) {
      showNotice('Layout is locked. Unlock to add panes.');
      return;
    }
    const all = getLeaves(cfg.tree);
    if (all.length >= MAX_PANES) {
      showNotice(`Maximum ${MAX_PANES} visible center panes reached.`);
      return;
    }
    const targetId = nearPaneId || cfg.focusedId || all[0].id;
    const usedIds = new Set(all.map((l) => l.appId));
    const companionId = getEligibleCompanions(appId, usedIds, 1)[0] || SCRATCHPAD_ID;
    mutateLayout(appId, (target) => {
      const targetLeaf = findLeaf(target.tree, targetId) || getLeaves(target.tree)[0];
      const next = makeLeaf(companionId);
      target.tree = replaceNode(target.tree, targetLeaf.id, makeSplit(axis, targetLeaf, next, 0.5));
      target.active = true;
      target.preset = 'custom';
      target.name = 'Custom';
      target.focusedId = next.id;
    });
  }

  function closePane(paneId, appId = activeTabId) {
    const cfg = getLayout(appId);
    if (cfg.settings.locked) {
      showNotice('Layout is locked.');
      return;
    }
    const all = getLeaves(cfg.tree);
    if (all.length <= 1) {
      returnToSingle(appId);
      return;
    }
    mutateLayout(appId, (target) => {
      target.tree = removeLeaf(target.tree, paneId);
      const remaining = getLeaves(target.tree);
      if (remaining.length <= 1) {
        target.active = false;
        target.preset = '1';
        target.name = 'Single';
        managerOpen = false;
        editing = false;
      } else {
        target.preset = 'custom';
        target.name = 'Custom';
      }
    });
  }

  function assignPaneApp(paneId, nextAppId, appId = activeTabId) {
    const cfg = getLayout(appId);
    if (cfg.settings.locked) return;
    const leaf = findLeaf(cfg.tree, paneId);
    if (!leaf || leaf.appId === nextAppId) return;
    const nextApp = getApp(nextAppId);
    if (!nextApp) return;

    // 1. Check detached/floating external owner first (unified single-instance lock)
    const external = isAppExternallyOpen(nextAppId);
    if (external) {
      showNotice(`${nextApp.label} is already open in a ${external.kind} view — focusing it.`);
      external.focus?.();
      scheduleLayout();
      return;
    }

    // 2. Native single-instance enforcement
    const cap = getCapability(nextApp);
    if (cap === 'native-single' && nextAppId !== appId) {
      showNotice(`${nextApp.label} is a native view. Switch to its tab to view it.`);
      scheduleLayout();
      return;
    }

    // 3. Enforce single instance across center panes for framed & shared-frame apps
    if (cap === 'single-instance' || cap === 'shared-frame' || cap === 'native-single') {
      const targetFrameId = nextApp.kind === 'native' ? nextApp.id : getFrameId(nextApp);
      const duplicate = getLeaves(cfg.tree).find((other) => {
        if (other.id === paneId) return false;
        const otherApp = getApp(other.appId);
        if (!otherApp || otherApp.id === SCRATCHPAD_ID) return false;
        const otherFrameId = otherApp.kind === 'native' ? otherApp.id : getFrameId(otherApp);
        return otherFrameId === targetFrameId;
      });
      if (duplicate) {
        mutateLayout(appId, (target) => {
          target.focusedId = duplicate.id;
          const dupLeaf = findLeaf(target.tree, duplicate.id);
          if (dupLeaf) dupLeaf.collapsed = false;
        }, { skipHistory: true, skipPersist: false });
        showNotice(
          cap === 'shared-frame'
            ? 'Google Workspace views share one frame — focused the existing pane.'
            : `${nextApp.label} is already open in another pane — focused it.`
        );
        return;
      }
    }

    mutateLayout(appId, (target) => {
      const item = findLeaf(target.tree, paneId);
      if (item) {
        item.appId = nextAppId;
        item.collapsed = false;
        target.focusedId = item.id;
      }
    });
  }

  function swapPanes(idA, idB, appId = activeTabId) {
    const cfg = getLayout(appId);
    if (cfg.settings.locked || idA === idB) return;
    const leafA = findLeaf(cfg.tree, idA);
    const leafB = findLeaf(cfg.tree, idB);
    if (!leafA || !leafB) return;
    mutateLayout(appId, (target) => {
      const walk = (node) => {
        if (!node.axis) {
          if (node.id === idA) return leafB;
          if (node.id === idB) return leafA;
          return node;
        }
        return { ...node, a: walk(node.a), b: walk(node.b) };
      };
      target.tree = walk(target.tree);
    });
  }

  function undo(appId = activeTabId) {
    const hist = historyByApp.get(appId);
    if (!hist || !hist.length) return;
    const fut = futureByApp.get(appId) || [];
    fut.push(clone(getLayout(appId)));
    futureByApp.set(appId, fut);
    layoutByApp[appId] = hist.pop();
    persistLayoutStore();
    scheduleLayout();
    notifyOpenViewsChanged();
  }

  function redo(appId = activeTabId) {
    const fut = futureByApp.get(appId);
    if (!fut || !fut.length) return;
    const hist = historyByApp.get(appId) || [];
    hist.push(clone(getLayout(appId)));
    historyByApp.set(appId, hist);
    layoutByApp[appId] = fut.pop();
    persistLayoutStore();
    scheduleLayout();
    notifyOpenViewsChanged();
  }

  function publishContext(originPaneId, linkGroup, payload) {
    if (!linkGroup || linkGroup === 'independent') return;
    contextRevision += 1;
    const eventDetail = {
      originPaneId,
      linkGroup,
      revision: contextRevision,
      appId: activeTabId,
      payload,
    };
    groupSelections.set(linkGroup, eventDetail);
    window.dispatchEvent(new CustomEvent('swp:pane-context', { detail: eventDetail }));
  }

  function openManager(forceOpen = true) {
    const cfg = getLayout(activeTabId);
    if (!isMultiPanelLayout(cfg) && forceOpen) {
      applyPreset('2', activeTabId);
    }
    managerOpen = Boolean(forceOpen);
    scheduleLayout();
  }

  function toggleManager() {
    openManager(!managerOpen);
  }

  function ensureCenterContainers() {
    const center = getCenter();
    if (!center) return null;
    if (observedCenter !== center) {
      if (resizeObserver && observedCenter) resizeObserver.unobserve(observedCenter);
      observedCenter = center;
      savedCenterStyles = null;
      if (stripEl) { stripEl.remove(); stripEl = null; stripRefs = null; }
      if (chromeEl) { chromeEl.remove(); chromeEl = null; }
      if (managerEl) { managerEl.remove(); managerEl = null; lastManagerSig = ''; }
      lastSingleKey = '';
      paneBoxes.clear();
      gripEls = [];
      if (resizeObserver) resizeObserver.observe(center);
    }
    if (getComputedStyle(center).position === 'static') center.style.position = 'relative';

    if (!stripEl) {
      stripEl = document.createElement('div');
      stripEl.id = 'swp-mv-strip';
      stripEl.hidden = true;
      stripEl.setAttribute('role', 'toolbar');
      stripEl.setAttribute('aria-label', 'Center multi-panel layout controls');
      center.appendChild(stripEl);
    }
    if (!chromeEl) {
      chromeEl = document.createElement('div');
      chromeEl.id = 'swp-mv-chrome-layer';
      chromeEl.hidden = true;
      center.appendChild(chromeEl);
    }
    if (!managerEl) {
      managerEl = document.createElement('aside');
      managerEl.id = 'swp-mv-manager';
      managerEl.hidden = true;
      managerEl.setAttribute('aria-label', 'Multi-panel layout manager');
      center.appendChild(managerEl);
    }
    return center;
  }

  function getPreviewInsetRight(center) {
    const panel = document.getElementById('swpPreviewPanel');
    if (!panel || panel.style.display === 'none' || panel.parentNode !== center) return 0;
    const w = panel.getBoundingClientRect().width;
    return w > 0 ? Math.round(w + 8) : 0;
  }

  function captureCenterBaselineStyles(center) {
    if (savedCenterStyles) return;
    savedCenterStyles = {
      paddingTop: center.style.paddingTop,
      paddingRight: center.style.paddingRight,
      paddingBottom: center.style.paddingBottom,
      paddingLeft: center.style.paddingLeft,
      boxSizing: center.style.boxSizing,
    };
  }

  function restoreCenterBaselineStyles(center) {
    if (!center) return;
    delete center.dataset.swpMvActive;
    delete center.dataset.swpMvAllFramed;
    delete center.dataset.swpMvResizing;
    if (savedCenterStyles) {
      center.style.paddingTop = savedCenterStyles.paddingTop;
      center.style.paddingBottom = savedCenterStyles.paddingBottom;
      center.style.paddingLeft = savedCenterStyles.paddingLeft;
      center.style.boxSizing = savedCenterStyles.boxSizing;
      // Preserve Preview docked paddingRight if Preview is currently docked.
      const previewInset = getPreviewInsetRight(center);
      if (previewInset > 0) center.style.paddingRight = previewInset + 'px';
      else center.style.paddingRight = savedCenterStyles.paddingRight;
      savedCenterStyles = null;
    }
  }

  function resetHostFramePlacements() {
    const host = getHost();
    if (!host) return;
    delete host.dataset.swpMvHost;
    setStyle(host, 'right', '0px');
    host.querySelectorAll('[data-workspace-pro-frame][data-swp-mv-placed="true"]').forEach((wrapper) => {
      delete wrapper.dataset.swpMvPlaced;
      wrapper.style.position = '';
      wrapper.style.left = '';
      wrapper.style.top = '';
      wrapper.style.width = '100%';
      wrapper.style.height = '100%';
    });
  }

  function updateStripMeta() {
    if (!stripEl) return;
    const meta = stripEl.querySelector('.swp-mv-strip-meta');
    if (!meta) return;
    const cfg = getLayout(activeTabId);
    const count = getLeaves(cfg.tree).length;
    meta.classList.toggle('is-warning', Boolean(saveError || noticeText));
    if (saveError) meta.textContent = saveError;
    else if (noticeText) meta.textContent = noticeText;
    else meta.textContent = `${count} panes · ${cfg.name} · ${cfg.settings.locked ? 'Locked' : 'Saved'}`;
  }

  function makeBtn(label, onClick, title, active = false, disabled = false) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'swp-mv-btn' + (active ? ' is-active' : '');
    b.textContent = label;
    b.title = title || label;
    b.disabled = Boolean(disabled);
    b.addEventListener('click', onClick);
    return b;
  }

  function ensureStripRefs() {
    if (!stripEl) return null;
    if (stripRefs && stripRefs.root === stripEl) return stripRefs;

    stripEl.replaceChildren();
    const left = document.createElement('div');
    left.className = 'swp-mv-strip-group';

    const presetSel = document.createElement('select');
    presetSel.className = 'swp-mv-select';
    presetSel.setAttribute('aria-label', 'Center layout preset');
    [['', 'Layout preset…'], ...PRESETS].forEach(([k, label]) => {
      const opt = document.createElement('option');
      opt.value = k;
      opt.textContent = label;
      presetSel.appendChild(opt);
    });
    presetSel.addEventListener('change', () => {
      if (presetSel.value) applyPreset(presetSel.value, activeTabId);
    });
    left.appendChild(presetSel);

    const addBtn = makeBtn('+ Panel', () => addPanel('x'), 'Split focused pane side by side');
    const meta = document.createElement('span');
    meta.className = 'swp-mv-strip-meta';
    left.append(addBtn, meta);

    const right = document.createElement('div');
    right.className = 'swp-mv-strip-group';
    const lockBtn = makeBtn('Lock', () => {
      mutateLayout(activeTabId, (target) => {
        target.settings.locked = !target.settings.locked;
        if (target.settings.locked) editing = false;
      });
    }, 'Lock layout');
    const singleBtn = makeBtn('Single', () => returnToSingle(activeTabId), 'Return to single view');
    right.append(lockBtn, singleBtn);

    stripEl.append(left, right);
    stripRefs = { root: stripEl, presetSel, addBtn, meta, lockBtn, singleBtn };
    return stripRefs;
  }

  function renderStrip(cfg) {
    const refs = ensureStripRefs();
    if (!refs) return;

    const locked = Boolean(cfg.settings.locked);
    if (refs.presetSel.disabled !== locked) refs.presetSel.disabled = locked;
    const targetPreset = cfg.preset !== 'custom' ? cfg.preset : '';
    if (document.activeElement !== refs.presetSel && refs.presetSel.value !== targetPreset) {
      refs.presetSel.value = targetPreset;
    }

    const disableAdd = locked || getLeaves(cfg.tree).length >= MAX_PANES;
    if (refs.addBtn.disabled !== disableAdd) refs.addBtn.disabled = disableAdd;

    const lockLabel = locked ? 'Unlock' : 'Lock';
    if (refs.lockBtn.textContent !== lockLabel) refs.lockBtn.textContent = lockLabel;
    refs.lockBtn.title = locked ? 'Unlock layout' : 'Lock layout';
    refs.lockBtn.classList.toggle('is-active', locked);

    updateStripMeta();
  }

  function getAppOptionsSig(currentLeaf) {
    const apps = getRegistryApps();
    const extKeys = [];
    externalViews.forEach((v) => extKeys.push(`${v.appId}:${v.kind}`));
    return `${activeTabId}|${currentLeaf.appId}|${apps.length}|${extKeys.sort().join(',')}`;
  }

  function populateAppSelect(selectEl, currentLeaf, cfg, cacheRec) {
    const sig = getAppOptionsSig(currentLeaf);
    if (!cacheRec || cacheRec.lastOptionsSig !== sig) {
      selectEl.replaceChildren();
      const apps = getRegistryApps();

      const makeOpt = (value, label, disabled = false) => {
        const o = document.createElement('option');
        o.value = value;
        o.textContent = label;
        o.disabled = disabled;
        return o;
      };

      // Active tab's own view first
      const ownerApp = getApp(activeTabId);
      if (ownerApp) {
        selectEl.appendChild(makeOpt(ownerApp.id, ownerApp.label + (ownerApp.kind === 'native' ? ' (Active tab)' : '')));
      }

      // Companion utilities
      selectEl.appendChild(makeOpt(SCRATCHPAD_ID, 'Quick Notes'));

      // Eligible framed apps from existing appRegistry (respecting hiddenTab)
      const framedGroup = document.createElement('optgroup');
      framedGroup.label = 'Registered apps';
      apps.forEach((app) => {
        if (app.id === activeTabId) return;
        if (app.hiddenTab || app.isModalTrigger) return;
        if (app.kind === 'native') return;
        const ext = isAppExternallyOpen(app.id);
        const label = ext ? `${app.label} (${ext.kind})` : app.label;
        framedGroup.appendChild(makeOpt(app.id, label));
      });
      selectEl.appendChild(framedGroup);

      // Ensure current value exists even if special/hidden alias
      if (!Array.from(selectEl.options).some((o) => o.value === currentLeaf.appId)) {
        const curApp = getApp(currentLeaf.appId);
        selectEl.appendChild(makeOpt(currentLeaf.appId, curApp ? curApp.label : currentLeaf.appId));
      }
      if (cacheRec) cacheRec.lastOptionsSig = sig;
    }
    if (document.activeElement !== selectEl && selectEl.value !== currentLeaf.appId) {
      selectEl.value = currentLeaf.appId;
    }
    const disabled = Boolean(cfg.settings.locked);
    if (selectEl.disabled !== disabled) selectEl.disabled = disabled;
  }

  function ensurePaneBox(leaf, idx, totalCount, cfg) {
    let rec = paneBoxes.get(leaf.id);
    if (!rec) {
      const box = document.createElement('div');
      box.className = 'swp-mv-pane-box';
      box.dataset.swpPaneId = leaf.id;

      const head = document.createElement('div');
      head.className = 'swp-mv-pane-head';

      const handle = document.createElement('span');
      handle.className = 'swp-mv-handle';
      handle.title = 'Drag to swap pane positions in Edit mode';
      handle.addEventListener('dragstart', (e) => {
        if (!editing || getLayout(activeTabId).settings.locked) { e.preventDefault(); return; }
        dragPaneId = leaf.id;
        e.dataTransfer?.setData('text/plain', leaf.id);
      });
      handle.addEventListener('dragend', () => {
        dragPaneId = null;
        chromeEl?.querySelectorAll('.is-drop-target').forEach((n) => n.classList.remove('is-drop-target'));
      });

      box.addEventListener('dragover', (e) => {
        if (dragPaneId && dragPaneId !== leaf.id && editing) {
          e.preventDefault();
          box.classList.add('is-drop-target');
        }
      });
      box.addEventListener('dragleave', () => box.classList.remove('is-drop-target'));
      box.addEventListener('drop', (e) => {
        e.preventDefault();
        box.classList.remove('is-drop-target');
        if (dragPaneId && dragPaneId !== leaf.id && editing) {
          swapPanes(dragPaneId, leaf.id, activeTabId);
        }
        dragPaneId = null;
      });
      head.addEventListener('pointerdown', () => {
        const curCfg = getLayout(activeTabId);
        if (curCfg.focusedId !== leaf.id) {
          curCfg.focusedId = leaf.id;
          paneBoxes.forEach((r, id) => r.box.classList.toggle('is-focused', id === leaf.id));
        }
      });

      const appSelect = document.createElement('select');
      appSelect.className = 'swp-mv-select swp-mv-pane-app-select';
      appSelect.setAttribute('aria-label', 'Pane application');
      appSelect.addEventListener('change', () => {
        const chosen = appSelect.value;
        assignPaneApp(leaf.id, chosen, activeTabId);
        // Reset displayed value if lock rejected the swap
        const latest = findLeaf(getLayout(activeTabId).tree, leaf.id);
        if (latest && appSelect.value !== latest.appId) appSelect.value = latest.appId;
      });

      const linkSelect = document.createElement('select');
      linkSelect.className = 'swp-mv-select swp-mv-pane-link-select';
      linkSelect.setAttribute('aria-label', 'Pane link group');
      LINK_OPTIONS.forEach(([v, label]) => {
        const o = document.createElement('option');
        o.value = v;
        o.textContent = label;
        linkSelect.appendChild(o);
      });
      linkSelect.addEventListener('change', () => {
        mutateLayout(activeTabId, (target) => {
          const item = findLeaf(target.tree, leaf.id);
          if (item) item.link = linkSelect.value;
        });
      });

      const splitXBtn = document.createElement('button');
      splitXBtn.type = 'button';
      splitXBtn.className = 'swp-mv-pane-icon-btn';
      splitXBtn.textContent = '◫';
      splitXBtn.title = 'Split side by side';
      splitXBtn.setAttribute('aria-label', 'Split pane side by side');
      splitXBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        addPanel('x', leaf.id, activeTabId);
      });

      const splitYBtn = document.createElement('button');
      splitYBtn.type = 'button';
      splitYBtn.className = 'swp-mv-pane-icon-btn';
      splitYBtn.textContent = '⬒';
      splitYBtn.title = 'Split stacked';
      splitYBtn.setAttribute('aria-label', 'Split pane stacked');
      splitYBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        addPanel('y', leaf.id, activeTabId);
      });

      const collapseBtn = document.createElement('button');
      collapseBtn.type = 'button';
      collapseBtn.className = 'swp-mv-pane-icon-btn';
      collapseBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        mutateLayout(activeTabId, (target) => {
          const item = findLeaf(target.tree, leaf.id);
          if (item) item.collapsed = !item.collapsed;
        });
      });

      const maxBtn = document.createElement('button');
      maxBtn.type = 'button';
      maxBtn.className = 'swp-mv-pane-icon-btn';
      maxBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        mutateLayout(activeTabId, (target) => {
          target.maximizedId = target.maximizedId === leaf.id ? null : leaf.id;
        }, { skipHistory: true });
      });

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'swp-mv-pane-icon-btn';
      closeBtn.textContent = '×';
      closeBtn.title = 'Close pane (preserves app data)';
      closeBtn.setAttribute('aria-label', 'Close pane');
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        closePane(leaf.id, activeTabId);
      });

      head.append(handle, appSelect, collapseBtn, maxBtn, closeBtn);

      const bodyOverlay = document.createElement('div');
      bodyOverlay.className = 'swp-mv-pane-companion';
      bodyOverlay.hidden = true;

      box.append(head, bodyOverlay);
      chromeEl.appendChild(box);

      rec = { box, head, handle, appSelect, linkSelect, splitXBtn, splitYBtn, collapseBtn, maxBtn, closeBtn, bodyOverlay, noteArea: null, leaf, lastOptionsSig: '', lastExtSig: '' };
      paneBoxes.set(leaf.id, rec);
    }

    rec.leaf = leaf;
    const handleText = String(idx + 1).padStart(2, '0');
    if (rec.handle.textContent !== handleText) rec.handle.textContent = handleText;
    const isDraggable = editing && !cfg.settings.locked;
    if (rec.handle.draggable !== isDraggable) rec.handle.draggable = isDraggable;
    rec.handle.classList.toggle('is-draggable', isDraggable);
    populateAppSelect(rec.appSelect, leaf, cfg, rec);
    if (document.activeElement !== rec.linkSelect && rec.linkSelect.value !== leaf.link) {
      rec.linkSelect.value = leaf.link;
    }
    const lockDisabled = Boolean(cfg.settings.locked);
    if (rec.linkSelect.disabled !== lockDisabled) rec.linkSelect.disabled = lockDisabled;

    const hideSplit = !(editing && !cfg.settings.locked && totalCount < MAX_PANES);
    if (rec.splitXBtn.hidden !== hideSplit) rec.splitXBtn.hidden = hideSplit;
    if (rec.splitYBtn.hidden !== hideSplit) rec.splitYBtn.hidden = hideSplit;
    const cLabel = leaf.collapsed ? '+' : '–';
    if (rec.collapseBtn.textContent !== cLabel) {
      rec.collapseBtn.textContent = cLabel;
      rec.collapseBtn.title = leaf.collapsed ? 'Restore pane' : 'Collapse pane';
      rec.collapseBtn.setAttribute('aria-label', leaf.collapsed ? 'Restore pane' : 'Collapse pane');
    }
    const mLabel = cfg.maximizedId === leaf.id ? '❐' : '□';
    if (rec.maxBtn.textContent !== mLabel) {
      rec.maxBtn.textContent = mLabel;
      rec.maxBtn.title = cfg.maximizedId === leaf.id ? 'Restore split layout' : 'Expand pane in center';
      rec.maxBtn.setAttribute('aria-label', cfg.maximizedId === leaf.id ? 'Restore split layout' : 'Expand pane');
    }
    const closeDisabled = cfg.settings.locked || totalCount <= 1;
    if (rec.closeBtn.disabled !== closeDisabled) rec.closeBtn.disabled = closeDisabled;

    rec.box.classList.toggle('is-focused', cfg.focusedId === leaf.id);
    rec.box.classList.toggle('is-collapsed', Boolean(leaf.collapsed));

    // Companion inline content (Quick Notes or notice when app is detached/unavailable)
    const app = getApp(leaf.appId);
    const ext = isAppExternallyOpen(leaf.appId);
    if (!leaf.collapsed && leaf.appId === SCRATCHPAD_ID) {
      rec.lastExtSig = '';
      if (rec.bodyOverlay.hidden) rec.bodyOverlay.hidden = false;
      if (!rec.noteArea || !rec.noteArea.isConnected) {
        const area = document.createElement('textarea');
        area.className = 'swp-mv-note-area';
        area.placeholder = 'Quick notes for this workspace pane…';
        area.value = leaf.note || paneNotesCache.get(leaf.id) || '';
        area.addEventListener('input', () => {
          const val = area.value.slice(0, 10000);
          paneNotesCache.set(leaf.id, val);
          const targetLeaf = findLeaf(getLayout(activeTabId).tree, leaf.id);
          if (targetLeaf) targetLeaf.note = val;
          persistLayoutStore();
        });
        rec.noteArea = area;
        rec.bodyOverlay.replaceChildren(area);
      } else if (document.activeElement !== rec.noteArea && rec.noteArea.value !== (leaf.note || '')) {
        rec.noteArea.value = leaf.note || '';
      }
    } else if (!leaf.collapsed && ext) {
      rec.noteArea = null;
      if (rec.bodyOverlay.hidden) rec.bodyOverlay.hidden = false;
      const extSig = `${leaf.appId}|${ext.kind}|${typeof ext.dock === 'function'}`;
      if (rec.lastExtSig !== extSig) {
        rec.lastExtSig = extSig;
        const card = document.createElement('div');
        card.className = 'swp-mv-empty-card';
        const p = document.createElement('p');
        p.textContent = `${app ? app.label : leaf.appId} is currently open in a ${ext.kind} view so no duplicate frame is mounted.`;
        const actions = document.createElement('div');
        actions.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;';
        actions.appendChild(makeBtn('Focus view', () => ext.focus?.(), 'Focus open view'));
        if (typeof ext.dock === 'function') {
          actions.appendChild(makeBtn('Dock here', () => { ext.dock(); scheduleLayout(); }, 'Bring view back into center layout'));
        }
        card.append(p, actions);
        rec.bodyOverlay.replaceChildren(card);
      }
    } else {
      rec.lastExtSig = '';
      if (!rec.bodyOverlay.hidden) rec.bodyOverlay.hidden = true;
    }

    return rec;
  }

  function renderManager(cfg) {
    if (!managerEl) return;
    if (!managerEl.hidden) managerEl.hidden = true;
    lastManagerSig = '';
    return;
    const all = getLeaves(cfg.tree);
    const extList = [];
    externalViews.forEach((v) => extList.push(`${v.appId}:${v.kind}`));
    const sig = [
      activeTabId,
      cfg.settings.gap,
      cfg.settings.locked,
      cfg.maximizedId || '',
      cfg.focusedId || '',
      extList.sort().join(','),
      all.map((l) => `${l.id}:${l.appId}:${l.collapsed ? 1 : 0}`).join('|'),
    ].join('||');
    if (lastManagerSig === sig) return;
    lastManagerSig = sig;
    managerEl.replaceChildren();

    const head = document.createElement('div');
    head.className = 'swp-mv-manager-head';
    const h3 = document.createElement('h3');
    h3.textContent = 'Center Layout Manager';
    head.append(h3, makeBtn('×', () => { managerOpen = false; scheduleLayout(); }, 'Close layout manager'));

    const desc = document.createElement('p');
    desc.className = 'swp-mv-manager-desc';
    desc.textContent = 'Layouts stay strictly inside the center workspace per tab. Each app uses a single-instance lock unless proven safe.';

    const paneSection = document.createElement('div');
    paneSection.className = 'swp-mv-manager-section';
    const ph = document.createElement('h4');
    ph.textContent = 'Active panes';
    paneSection.appendChild(ph);

    all.forEach((leaf, idx) => {
      const app = getApp(leaf.appId);
      const row = document.createElement('div');
      row.className = 'swp-mv-manager-row';
      const top = document.createElement('div');
      top.className = 'swp-mv-manager-row-top';
      const title = document.createElement('span');
      title.textContent = `${String(idx + 1).padStart(2, '0')} · ${app ? app.label : leaf.appId}${leaf.collapsed ? ' (Collapsed)' : ''}`;
      const cap = document.createElement('span');
      cap.style.cssText = 'color:#848b96;font-size:10px;font-weight:400;';
      cap.textContent = getCapability(app) === 'native-single' ? 'Native' : getCapability(app) === 'shared-frame' ? 'Shared frame' : getCapability(app) === 'multi-companion' ? 'Notes' : 'Single lock';
      top.append(title, cap);

      const sel = document.createElement('select');
      sel.className = 'swp-mv-select';
      sel.style.width = '100%';
      populateAppSelect(sel, leaf, cfg, null);
      sel.addEventListener('change', () => assignPaneApp(leaf.id, sel.value, activeTabId));

      const acts = document.createElement('div');
      acts.className = 'swp-mv-manager-actions';
      acts.append(
        makeBtn('Focus', () => mutateLayout(activeTabId, (t) => { t.focusedId = leaf.id; const l = findLeaf(t.tree, leaf.id); if (l) l.collapsed = false; }, { skipHistory: true })),
        makeBtn(leaf.collapsed ? 'Restore' : 'Collapse', () => mutateLayout(activeTabId, (t) => { const l = findLeaf(t.tree, leaf.id); if (l) l.collapsed = !l.collapsed; })),
        makeBtn(cfg.maximizedId === leaf.id ? 'Restore size' : 'Expand', () => mutateLayout(activeTabId, (t) => { t.maximizedId = t.maximizedId === leaf.id ? null : leaf.id; }, { skipHistory: true })),
        makeBtn('Close', () => closePane(leaf.id, activeTabId), 'Close pane without deleting data', false, cfg.settings.locked || all.length <= 1)
      );
      row.append(top, sel, acts);
      paneSection.appendChild(row);
    });

    const settingsSection = document.createElement('div');
    settingsSection.className = 'swp-mv-manager-section';
    const sh = document.createElement('h4');
    sh.textContent = 'Spacing & reset';
    const gapRow = document.createElement('div');
    gapRow.style.cssText = 'display:flex;align-items:center;gap:6px;';
    const gapSel = document.createElement('select');
    gapSel.className = 'swp-mv-select';
    [['0', 'Gap 0px'], ['4', 'Gap 4px'], ['6', 'Gap 6px'], ['8', 'Gap 8px']].forEach(([v, t]) => {
      const o = document.createElement('option');
      o.value = v;
      o.textContent = t;
      gapSel.appendChild(o);
    });
    gapSel.value = String(cfg.settings.gap);
    gapSel.disabled = cfg.settings.locked;
    gapSel.addEventListener('change', () => mutateLayout(activeTabId, (t) => { t.settings.gap = Number(gapSel.value); }));
    gapRow.append(gapSel, makeBtn('Reset to Single', () => returnToSingle(activeTabId), 'Return this tab to single view', false, cfg.settings.locked));
    settingsSection.append(sh, gapRow);

    managerEl.append(head, desc, paneSection, settingsSection);
  }

  function computeRects(node, rect, gap, outLeaves, outGrips) {
    if (!node.axis) {
      outLeaves.set(node.id, rect);
      return;
    }
    const horizontal = node.axis === 'x';
    const total = horizontal ? rect.w : rect.h;
    const g = Math.max(5, gap);
    const usable = Math.max(0, total - g);

    const aCollapsed = !node.a.axis && node.a.collapsed;
    const bCollapsed = !node.b.axis && node.b.collapsed;
    let sizeA;
    if (aCollapsed && !bCollapsed) sizeA = Math.min(COLLAPSED_PX, usable);
    else if (bCollapsed && !aCollapsed) sizeA = Math.max(0, usable - COLLAPSED_PX);
    else {
      const minPx = horizontal ? MIN_PANE_X : MIN_PANE_Y;
      const rawA = Math.round(usable * node.ratio);
      sizeA = usable >= minPx * 2 ? Math.max(minPx, Math.min(usable - minPx, rawA)) : Math.round(usable * 0.5);
    }
    const sizeB = Math.max(0, usable - sizeA);

    if (horizontal) {
      computeRects(node.a, { x: rect.x, y: rect.y, w: sizeA, h: rect.h }, gap, outLeaves, outGrips);
      outGrips.push({ node, x: rect.x + sizeA, y: rect.y, w: g, h: rect.h, wrapSize: Math.max(1, usable) });
      computeRects(node.b, { x: rect.x + sizeA + g, y: rect.y, w: sizeB, h: rect.h }, gap, outLeaves, outGrips);
    } else {
      computeRects(node.a, { x: rect.x, y: rect.y, w: rect.w, h: sizeA }, gap, outLeaves, outGrips);
      outGrips.push({ node, x: rect.x, y: rect.y + sizeA, w: rect.w, h: g, wrapSize: Math.max(1, usable) });
      computeRects(node.b, { x: rect.x, y: rect.y + sizeA + g, w: rect.w, h: sizeB }, gap, outLeaves, outGrips);
    }
  }

  function renderActiveLayout() {
    rafId = null;
    const sh = shell();
    if (!sh) return;
    const center = ensureCenterContainers();
    if (!center) return;

    const cfg = getLayout(activeTabId);
    const active = isMultiPanelLayout(cfg);

    if (!active) {
      const previewInset = getPreviewInsetRight(center);
      const singleKey = `${activeTabId}|${previewInset}`;
      if (!stripEl.hidden) stripEl.hidden = true;
      if (!chromeEl.hidden) chromeEl.hidden = true;
      if (!managerEl.hidden) managerEl.hidden = true;
      if (lastSingleKey === singleKey && !center.dataset.swpMvActive) {
        return;
      }
      lastSingleKey = singleKey;
      lastManagerSig = '';
      resetHostFramePlacements();
      restoreCenterBaselineStyles(center);
      // Let shell re-apply normal single-view frame visibility cleanly.
      const host = getHost();
      const ownerApp = getApp(activeTabId);
      if (host && ownerApp) {
        if (ownerApp.kind === 'native') {
          setStyle(host, 'display', 'none');
        } else {
          const fid = getFrameId(ownerApp);
          setStyle(host, 'display', 'block');
          host.querySelectorAll('[data-workspace-pro-frame]').forEach((w) => {
            const show = w.dataset.workspaceProFrame === fid;
            if (w.hidden !== !show) w.hidden = !show;
            setStyle(w, 'display', show ? 'flex' : 'none');
          });
        }
      }
      return;
    }

    lastSingleKey = '';
    captureCenterBaselineStyles(center);
    if (center.dataset.swpMvActive !== 'true') center.dataset.swpMvActive = 'true';

    const previewInset = getPreviewInsetRight(center);
    const stageW = Math.max(0, center.clientWidth - previewInset - 8);
    const stageH = Math.max(0, center.clientHeight - STRIP_H - 8);
    const offsetLeft = 4;
    const offsetTop = 4;

    if (stripEl.hidden) stripEl.hidden = false;
    setStyle(stripEl, 'right', previewInset + 'px');
    if (chromeEl.hidden) chromeEl.hidden = false;
    setStyle(chromeEl, 'right', previewInset + 'px');
    setStyle(managerEl, 'right', (previewInset + 8) + 'px');

    renderStrip(cfg);
    renderManager(cfg);

    const activeRoot = cfg.maximizedId && findLeaf(cfg.tree, cfg.maximizedId) ? findLeaf(cfg.tree, cfg.maximizedId) : cfg.tree;
    const leafRects = new Map();
    const gripDefs = [];
    computeRects(activeRoot, { x: offsetLeft, y: offsetTop, w: stageW, h: stageH }, cfg.settings.gap, leafRects, gripDefs);

    const allLeaves = getLeaves(cfg.tree);
    const liveIds = new Set(allLeaves.map((l) => l.id));
    paneBoxes.forEach((rec, id) => {
      if (!liveIds.has(id)) {
        rec.box.remove();
        paneBoxes.delete(id);
      }
    });

    const visibleFrameIds = new Set();
    let hasVisibleNative = false;

    allLeaves.forEach((leaf, idx) => {
      const rec = ensurePaneBox(leaf, idx, allLeaves.length, cfg);
      const r = leafRects.get(leaf.id);
      if (!r) {
        if (!rec.box.hidden) rec.box.hidden = true;
        return;
      }
      if (rec.box.hidden) rec.box.hidden = false;
      setStyle(rec.box, 'left', r.x + 'px');
      setStyle(rec.box, 'top', r.y + 'px');
      setStyle(rec.box, 'width', r.w + 'px');
      setStyle(rec.box, 'height', r.h + 'px');

      if (leaf.collapsed || leaf.appId === SCRATCHPAD_ID || isAppExternallyOpen(leaf.appId)) return;

      const app = getApp(leaf.appId);
      if (!app) return;

      if (app.kind === 'native') {
        hasVisibleNative = true;
        setStyle(center, 'boxSizing', 'border-box');
        setStyle(center, 'paddingTop', (STRIP_H + r.y + PANE_HEAD_H) + 'px');
        setStyle(center, 'paddingLeft', r.x + 'px');
        setStyle(center, 'paddingRight', Math.max(0, center.clientWidth - (r.x + r.w)) + 'px');
        setStyle(center, 'paddingBottom', Math.max(0, center.clientHeight - (r.y + r.h)) + 'px');
      } else {
        const fid = getFrameId(app);
        visibleFrameIds.add(fid);
        const frameRecord = sh.ensureFrameForApp?.(app);
        if (frameRecord?.wrapper) {
          const w = frameRecord.wrapper;
          if (w.dataset.swpMvPlaced !== 'true') w.dataset.swpMvPlaced = 'true';
          if (w.hidden) w.hidden = false;
          setStyle(w, 'display', 'flex');
          setStyle(w, 'position', 'absolute');
          setStyle(w, 'left', r.x + 'px');
          setStyle(w, 'top', (STRIP_H + r.y + PANE_HEAD_H) + 'px');
          setStyle(w, 'width', r.w + 'px');
          setStyle(w, 'height', Math.max(0, r.h - PANE_HEAD_H) + 'px');
        }
      }
    });

    if (hasVisibleNative) {
      if (center.dataset.swpMvAllFramed) delete center.dataset.swpMvAllFramed;
    } else {
      if (center.dataset.swpMvAllFramed !== 'true') center.dataset.swpMvAllFramed = 'true';
      setStyle(center, 'paddingTop', STRIP_H + 'px');
      setStyle(center, 'paddingLeft', '0px');
      setStyle(center, 'paddingRight', previewInset + 'px');
      setStyle(center, 'paddingBottom', '0px');
    }

    const host = getHost();
    if (host) {
      const nextHostMode = hasVisibleNative ? 'true' : 'all-framed';
      if (host.dataset.swpMvHost !== nextHostMode) host.dataset.swpMvHost = nextHostMode;
      setStyle(host, 'display', 'block');
      setStyle(host, 'right', previewInset + 'px');
      host.querySelectorAll('[data-workspace-pro-frame]').forEach((wrapper) => {
        const fid = wrapper.dataset.workspaceProFrame;
        if (!visibleFrameIds.has(fid)) {
          if (wrapper.dataset.swpMvPlaced) delete wrapper.dataset.swpMvPlaced;
          if (!wrapper.hidden) wrapper.hidden = true;
          setStyle(wrapper, 'display', 'none');
        }
      });
    }

    // Reuse grip separator elements in place to avoid continuous DOM churn
    while (gripEls.length > gripDefs.length) {
      gripEls.pop().remove();
    }
    gripDefs.forEach((def, idx) => {
      let grip = gripEls[idx];
      if (!grip) {
        grip = document.createElement('div');
        let start = null;
        grip.addEventListener('pointerdown', (e) => {
          const d = grip._swpDef;
          const curCfg = getLayout(activeTabId);
          if (!d || curCfg.settings.locked || e.button !== 0) return;
          const horiz = d.node.axis === 'x';
          e.preventDefault();
          pushHistory(activeTabId);
          isResizing = true;
          center.dataset.swpMvResizing = 'true';
          start = { pos: horiz ? e.clientX : e.clientY, ratio: d.node.ratio, size: d.wrapSize, horiz, node: d.node };
          grip.setPointerCapture(e.pointerId);
        });
        grip.addEventListener('pointermove', (e) => {
          if (!start) return;
          const delta = (start.horiz ? e.clientX : e.clientY) - start.pos;
          const minPx = start.horiz ? MIN_PANE_X : MIN_PANE_Y;
          const minRatio = start.size >= minPx * 2 ? minPx / start.size : 0.2;
          start.node.ratio = Math.max(minRatio, Math.min(1 - minRatio, start.ratio + delta / start.size));
          grip.setAttribute('aria-valuenow', String(Math.round(start.node.ratio * 100)));
          scheduleLayout();
        });
        const end = () => {
          if (!start) return;
          start = null;
          isResizing = false;
          delete center.dataset.swpMvResizing;
          persistLayoutStore();
          scheduleLayout();
        };
        grip.addEventListener('pointerup', end);
        grip.addEventListener('pointercancel', end);
        grip.addEventListener('keydown', (e) => {
          const d = grip._swpDef;
          const curCfg = getLayout(activeTabId);
          if (!d || curCfg.settings.locked || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
          e.preventDefault();
          pushHistory(activeTabId);
          const step = ['ArrowLeft', 'ArrowUp'].includes(e.key) ? -0.04 : 0.04;
          d.node.ratio = Math.max(0.12, Math.min(0.88, d.node.ratio + step));
          persistLayoutStore();
          scheduleLayout();
        });
        chromeEl.appendChild(grip);
        gripEls.push(grip);
      }

      const { node, x, y, w, h } = def;
      const horizontal = node.axis === 'x';
      grip._swpDef = def;
      const cls = 'swp-mv-grip ' + (horizontal ? 'horizontal' : 'vertical');
      if (grip.className !== cls) grip.className = cls;
      const tabIdx = cfg.settings.locked ? -1 : 0;
      if (grip.tabIndex !== tabIdx) grip.tabIndex = tabIdx;
      const ariaLabel = horizontal ? 'Resize center panes horizontally' : 'Resize center panes vertically';
      if (grip.getAttribute('aria-label') !== ariaLabel) {
        grip.setAttribute('role', 'separator');
        grip.setAttribute('aria-label', ariaLabel);
        grip.setAttribute('aria-orientation', horizontal ? 'vertical' : 'horizontal');
        grip.setAttribute('aria-valuemin', '12');
        grip.setAttribute('aria-valuemax', '88');
      }
      const nowVal = String(Math.round(node.ratio * 100));
      if (grip.getAttribute('aria-valuenow') !== nowVal) grip.setAttribute('aria-valuenow', nowVal);
      setStyle(grip, 'left', x + 'px');
      setStyle(grip, 'top', y + 'px');
      setStyle(grip, 'width', w + 'px');
      setStyle(grip, 'height', h + 'px');
    });
  }

  function scheduleLayout() {
    if (rafId != null) return;
    rafId = window.requestAnimationFrame(renderActiveLayout);
  }

  function onAppActivated(appId) {
    if (!appId) return;
    activeTabId = appId;
    editing = false;
    managerOpen = false;
    getLayout(appId);
    scheduleLayout();
  }

  function registerExternalView(entry) {
    if (!entry || !entry.key) return;
    externalViews.set(entry.key, entry);
    scheduleLayout();
    notifyOpenViewsChanged();
  }

  function unregisterExternalView(key) {
    if (!key) return;
    if (externalViews.delete(key)) {
      scheduleLayout();
      notifyOpenViewsChanged();
    }
  }

  function getOpenViewsSnapshot() {
    const out = [];
    const cfg = getLayout(activeTabId);
    if (isMultiPanelLayout(cfg)) {
      getLeaves(cfg.tree).forEach((leaf, idx) => {
        const app = getApp(leaf.appId);
        out.push({
          key: `mv-pane:${leaf.id}`,
          label: `${app ? app.label : leaf.appId}`,
          meta: `Center Pane ${idx + 1}${leaf.collapsed ? ' · Collapsed' : ''}`,
          active: cfg.focusedId === leaf.id,
          run: () => {
            mutateLayout(activeTabId, (t) => {
              t.focusedId = leaf.id;
              const l = findLeaf(t.tree, leaf.id);
              if (l) l.collapsed = false;
            }, { skipHistory: true });
          },
        });
      });
    }
    externalViews.forEach((ext) => {
      out.push({
        key: `ext:${ext.key}`,
        label: ext.label || ext.appId,
        meta: ext.meta || `Window · ${ext.kind}`,
        active: Boolean(ext.active),
        run: () => ext.focus?.(),
      });
    });
    return out;
  }

  function init() {
    hydrateStoredLayouts();
    if (typeof ResizeObserver === 'function') {
      resizeObserver = new ResizeObserver(() => {
        if (!isResizing) scheduleLayout();
      });
    }
    const sh = shell();
    if (sh && typeof sh.getStatus === 'function') {
      const id = sh.getStatus().activeAppId;
      if (id) activeTabId = id;
    }
    scheduleLayout();
    window.addEventListener('resize', scheduleLayout);
    window.addEventListener('swp-workspace-app-activated', (e) => {
      if (e.detail?.appId) onAppActivated(e.detail.appId);
    });
  }

  window.__SWP_MULTIVIEW__ = {
    PRESETS,
    applyPreset,
    returnToSingle,
    addPanel,
    closePane,
    openManager,
    toggleManager,
    scheduleLayout,
    onAppActivated,
    registerExternalView,
    unregisterExternalView,
    getOpenViewsSnapshot,
    publishContext,
    getActiveLayout: () => clone(getLayout(activeTabId)),
    isMultiPanelActive: (appId = activeTabId) => isMultiPanelLayout(getLayout(appId)),
    getCapability,
    isAppExternallyOpen,
    getSaveError: () => saveError,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(init, 0), { once: true });
  } else {
    setTimeout(init, 0);
  }
})();
