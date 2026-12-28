(function () {
  'use strict';

  if (window.__strategyBuilderMultiViewReady) return;
  window.__strategyBuilderMultiViewReady = true;

  if (new URLSearchParams(window.location.search).get('embeddedView') === '1') return;

  const button = document.getElementById('btnToolbarMultiView');
  if (!button) return;
  const appWindow = document.getElementById('appWindow');

  const root = document.createElement('section');
  root.id = 'strategyMultiView';
  root.hidden = true;
  root.setAttribute('aria-label', 'Strategy Builder multi-view workspace');
  appWindow?.append(root);

  const STORAGE_KEY = 'slate.strategy-builder.v4.layouts';
  const PLAN_STORAGE_KEY = 'ardublock_plan_engine_v2';
  const FULL_UI = 'Original Strategy Builder';
  const TYPES = [FULL_UI, 'Plan Canvas', 'KPI Scorecards', 'Task List', 'Rule Inspector', 'Timeline', 'Burn Rate', 'Notes'];
  const TYPE_LABELS = new Map(TYPES.map((type) => [type, type]));
  const PRESETS = [
    ['1', '▣ Single'],
    ['2', '▯▯ Side by side'],
    ['vertical', '⬒ Stacked'],
    ['3', 'Ⅲ Three views'],
    ['three', '◧ Large + two'],
    ['4', '⊞ Quad'],
    ['six', '▦ Six'],
    ['mixed', 'Plan / tasks / KPI / rules'],
  ];
  const MAX_PANES = 6;
  const MAX_DEPTH = 9;
  const MIN_PANE_PX_X = 180;
  const MIN_PANE_PX_Y = 110;
  const COLLAPSED_BAR_PX = 34;

  let sequence = 0;
  let layout;
  let history = [];
  let future = [];
  let focusedId = null;
  let maximizedId = null;
  let editing = false;
  let managerOpen = false;
  let dragId = null;
  let saveError = '';
  let lastNotice = '';
  let noticeTimer = null;
  let lastStateSignature = '';
  let snapshotCache = null;
  let timer = null;
  let contextRevision = 0;
  let groupSelections = new Map();

  // Persistent DOM registry so mounted iframes & note textareas survive layout mutations.
  const panelRecords = new Map(); // panelId -> { box, head, tools, body, handle, typeSelect, linkSelect, contextSelect, collapseBtn, maxBtn, closeBtn, splitXBtn, splitYBtn, frame, noteArea, data, renderedSignature }
  let toolbarEl = null;
  let stageEl = null;
  let managerEl = null;
  let statusEl = null;

  const clone = (value) => JSON.parse(JSON.stringify(value));
  const nextId = () => 'sb-vp-' + Date.now().toString(36) + '-' + (++sequence);
  const leaf = (type = FULL_UI) => ({ id: nextId(), type, link: 'global', context: 'current', collapsed: false, note: '' });
  const split = (axis, a, b, ratio = 0.5) => ({ axis, a, b, ratio });
  const leaves = (node = layout.tree) => (node.axis ? [...leaves(node.a), ...leaves(node.b)] : [node]);
  const getLeaf = (key) => leaves().find((item) => item.id === key);

  const balancedLine = (items, axis = 'x') => {
    if (items.length === 1) return items[0];
    const cut = Math.ceil(items.length / 2);
    return split(axis, balancedLine(items.slice(0, cut), axis), balancedLine(items.slice(cut), axis), cut / items.length);
  };

  // True geometric presets (2x2 Quad, 2x3 Six, distinct Mixed views).
  // Enforces single-instance lock for FULL_UI: only the first slot receives FULL_UI unless derived.
  const presetTree = (key) => {
    if (key === '1') return leaf(FULL_UI);
    if (key === '2') return split('x', leaf(FULL_UI), leaf('Task List'), 0.55);
    if (key === 'vertical') return split('y', leaf(FULL_UI), leaf('Task List'), 0.6);
    if (key === '3') return balancedLine([leaf(FULL_UI), leaf('Task List'), leaf('KPI Scorecards')], 'x');
    if (key === 'three') return split('x', leaf(FULL_UI), split('y', leaf('Task List'), leaf('KPI Scorecards'), 0.5), 0.58);
    if (key === '4') {
      return split('y',
        split('x', leaf(FULL_UI), leaf('Task List'), 0.5),
        split('x', leaf('KPI Scorecards'), leaf('Timeline'), 0.5),
        0.5);
    }
    if (key === 'six') {
      const top = split('x', leaf(FULL_UI), split('x', leaf('Task List'), leaf('KPI Scorecards'), 0.5), 1 / 3);
      const bottom = split('x', leaf('Rule Inspector'), split('x', leaf('Timeline'), leaf('Burn Rate'), 0.5), 1 / 3);
      return split('y', top, bottom, 0.52);
    }
    // mixed: Plan / tasks / KPI / rules
    return split('y',
      split('x', leaf(FULL_UI), leaf('Task List'), 0.56),
      split('x', leaf('KPI Scorecards'), leaf('Rule Inspector'), 0.5),
      0.56);
  };

  function defaults() {
    return {
      version: 3,
      tree: leaf(FULL_UI),
      name: '▣ Single',
      settings: { gap: 5, locked: false, autosave: true },
    };
  }
  layout = defaults();

  function showNotice(msg) {
    lastNotice = msg || '';
    if (noticeTimer) clearTimeout(noticeTimer);
    updateStatus();
    if (msg) {
      noticeTimer = setTimeout(() => {
        lastNotice = '';
        updateStatus();
      }, 4000);
    }
  }

  function hasOtherFullUi(excludeId) {
    return leaves().some((item) => item.id !== excludeId && item.type === FULL_UI);
  }

  function normalize(raw) {
    const migrateLegacy = Number(raw?.version) < 3;
    const seenIds = new Set();
    let seenFullUi = false;
    let leafCount = 0;

    const walk = (node, depth = 0) => {
      if (!node || typeof node !== 'object' || depth > MAX_DEPTH || leafCount >= MAX_PANES) {
        return null;
      }
      if (node.axis === 'x' || node.axis === 'y') {
        const a = walk(node.a, depth + 1);
        const b = walk(node.b, depth + 1);
        if (!a) return b;
        if (!b) return a;
        const parsedRatio = Number(node.ratio);
        const safeRatio = Number.isFinite(parsedRatio) ? Math.max(0.1, Math.min(0.9, parsedRatio)) : 0.5;
        return split(node.axis, a, b, safeRatio);
      }
      leafCount += 1;
      let requestedType = TYPE_LABELS.has(node.type) ? node.type : FULL_UI;
      if (migrateLegacy && !TYPE_LABELS.has(node.type)) requestedType = FULL_UI;
      // Enforce single-instance FULL_UI on restore so duplicate editable iframes never sneak back in.
      if (requestedType === FULL_UI) {
        if (seenFullUi) requestedType = leafCount === 2 ? 'Task List' : leafCount === 3 ? 'KPI Scorecards' : 'Rule Inspector';
        else seenFullUi = true;
      }
      const item = leaf(requestedType);
      if (typeof node.id === 'string' && /^sb-vp-[\w-]{1,80}$/.test(node.id) && !seenIds.has(node.id)) {
        item.id = node.id;
      }
      seenIds.add(item.id);
      item.link = ['global', 'independent', 'A', 'B', 'C', 'D'].includes(node.link) ? node.link : 'global';
      item.context = ['current', 'snapshot', 'tasks'].includes(node.context) ? node.context : 'current';
      item.collapsed = Boolean(node.collapsed);
      item.note = String(node.note || '').slice(0, 10000);
      return item;
    };

    const tree = walk(raw?.tree) || leaf(FULL_UI);
    return {
      version: 3,
      tree,
      name: String(raw?.name || 'Custom layout').slice(0, 80),
      settings: {
        gap: [0, 4, 5, 8, 12].includes(Number(raw?.settings?.gap)) ? Number(raw.settings.gap) : 5,
        locked: Boolean(raw?.settings?.locked),
        autosave: raw?.settings?.autosave !== false,
      },
    };
  }

  function readStored() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!raw?.current?.tree) return;
      layout = normalize(raw.current);
      saveError = '';
    } catch (_) {
      layout = defaults();
      saveError = 'Saved layout could not be read; using default Single view.';
    }
  }

  function persist() {
    if (!layout.settings.autosave) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ current: layout }));
      saveError = '';
    } catch (err) {
      saveError = 'Layout save failed (storage unavailable or full).';
    }
    updateStatus();
  }

  function checkpoint() {
    history.push(clone(layout));
    if (history.length > 35) history.shift();
    future = [];
  }

  function change(fn) {
    checkpoint();
    fn();
    const all = leaves();
    if (!all.length) layout.tree = leaf(FULL_UI);
    if (!getLeaf(focusedId)) focusedId = leaves()[0].id;
    if (maximizedId && !getLeaf(maximizedId)) maximizedId = null;
    reconcileLayout();
    persist();
  }

  function replace(node, key, value) {
    if (!node.axis) return node.id === key ? value : node;
    node.a = replace(node.a, key, value);
    node.b = replace(node.b, key, value);
    return node;
  }

  function removeLeaf(node, key) {
    if (!node.axis) return node.id === key ? null : node;
    const a = removeLeaf(node.a, key);
    const b = removeLeaf(node.b, key);
    if (!a) return b;
    if (!b) return a;
    return { ...node, a, b };
  }

  function pickCompanionType() {
    const used = new Set(leaves().map((item) => item.type));
    const candidates = ['Task List', 'KPI Scorecards', 'Rule Inspector', 'Timeline', 'Burn Rate', 'Notes', 'Plan Canvas'];
    return candidates.find((type) => !used.has(type)) || 'Notes';
  }

  function addSplit(key, axis) {
    if (layout.settings.locked) return;
    if (leaves().length >= MAX_PANES) {
      showNotice(`Maximum ${MAX_PANES} panes reached.`);
      return;
    }
    const current = getLeaf(key);
    if (!current) return;
    const nextType = hasOtherFullUi('') ? pickCompanionType() : FULL_UI;
    change(() => {
      const next = leaf(nextType);
      layout.tree = replace(layout.tree, key, split(axis, current, next, 0.5));
      focusedId = next.id;
      layout.name = 'Custom layout';
    });
  }

  function swap(aKey, bKey) {
    if (layout.settings.locked || aKey === bKey) return;
    const a = getLeaf(aKey);
    const b = getLeaf(bKey);
    if (!a || !b) return;
    change(() => {
      const walk = (node) => {
        if (!node.axis) return node.id === aKey ? b : node.id === bKey ? a : node;
        node.a = walk(node.a);
        node.b = walk(node.b);
        return node;
      };
      layout.tree = walk(layout.tree);
    });
  }

  // Reuse existing mounted FULL_UI leaf when switching presets so its iframe NEVER reloads.
  function applyPreset(key) {
    if (layout.settings.locked) return;
    const existingFull = leaves().find((item) => item.type === FULL_UI);
    change(() => {
      const nextTree = presetTree(key);
      if (existingFull) {
        const assign = (node) => {
          if (!node.axis) {
            if (node.type === FULL_UI) {
              node.id = existingFull.id;
              node.collapsed = false;
              node.link = existingFull.link;
              node.context = existingFull.context;
            }
            return node;
          }
          node.a = assign(node.a);
          node.b = assign(node.b);
          return node;
        };
        layout.tree = assign(nextTree);
      } else {
        layout.tree = nextTree;
      }
      layout.name = PRESETS.find((entry) => entry[0] === key)?.[1] || 'Custom layout';
      focusedId = existingFull ? existingFull.id : leaves()[0].id;
      maximizedId = null;
    });
  }

  function safeReview() {
    try { return typeof runReview === 'function' && typeof appState !== 'undefined' ? runReview(appState) : null; } catch (_) { return null; }
  }
  function currentStateRef(panel) {
    if (panel?.context === 'snapshot' && snapshotCache) return snapshotCache;
    return typeof appState !== 'undefined' ? appState : null;
  }
  function currentTasks(panel) {
    const s = currentStateRef(panel);
    return s && Array.isArray(s.tasks) ? s.tasks : [];
  }
  function currentRules() {
    try { return typeof RULES !== 'undefined' && Array.isArray(RULES) ? RULES : []; } catch (_) { return []; }
  }
  function enabledRules(panel) {
    const s = currentStateRef(panel);
    return s && Array.isArray(s.enabledRuleIds) ? s.enabledRuleIds : [];
  }

  function computeStateSignature() {
    try {
      if (typeof appState === 'undefined' || !appState) return 'none';
      const p = appState.plan || {};
      const t = Array.isArray(appState.tasks) ? appState.tasks : [];
      const r = Array.isArray(appState.enabledRuleIds) ? appState.enabledRuleIds : [];
      return `${p.goal || ''}|${p.budget || ''}|${p.spent || ''}|${p.deadline || ''}|${t.length}|${t.map((x) => `${x.id}:${x.status}:${x.due}`).join(',')}|${r.join(',')}`;
    } catch (_) {
      return 'err';
    }
  }

  function captureSnapshot() {
    try {
      if (typeof appState === 'undefined' || !appState) return;
      snapshotCache = clone(appState);
      snapshotCache.__capturedAt = new Date().toLocaleTimeString();
    } catch (_) {
      snapshotCache = null;
    }
  }

  function publishSelection(originPanel, itemType, itemId) {
    if (!originPanel || originPanel.link === 'independent') return;
    contextRevision += 1;
    groupSelections.set(originPanel.link, { itemType, itemId, revision: contextRevision, originId: originPanel.id });
    leaves().forEach((target) => {
      if (target.id === originPanel.id) return;
      if (target.link === originPanel.link) {
        const rec = panelRecords.get(target.id);
        if (rec && target.type !== FULL_UI && target.type !== 'Notes') {
          rec.renderedSignature = '';
          renderBody(rec, target);
        }
      }
    });
  }

  const text = (value) => (value == null || value === '' ? '—' : String(value));
  const el = (tag, className, value) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  };
  const buttonEl = (label, fn, title = label) => {
    const b = el('button', '', label);
    b.type = 'button';
    b.title = title;
    b.onclick = fn;
    return b;
  };
  const selectEl = (items, value, fn, label) => {
    const s = document.createElement('select');
    s.setAttribute('aria-label', label);
    items.forEach(([v, t]) => {
      const o = document.createElement('option');
      o.value = v;
      o.textContent = t;
      s.append(o);
    });
    s.value = value;
    s.onchange = () => fn(s.value);
    return s;
  };

  function renderPlanCanvas(body, panel) {
    const state = currentStateRef(panel);
    const plan = state?.plan || {};
    body.append(
      el('h3', '', panel.context === 'snapshot' ? `Strategy Builder snapshot (${state?.__capturedAt || 'saved'})` : 'Strategy Builder plan summary'),
      el('p', '', 'The canonical Strategy Builder editor remains the single source of truth. This pane summarizes its active plan without creating a second session.'),
      el('div', 'sbmv-cardgrid')
    );
    const grid = body.lastChild;
    [
      ['Goal', plan.goal || 'Untitled plan'],
      ['Tasks', text(plan.totalTasks ?? (state?.tasks?.length ?? 0))],
      ['Budget', plan.budget == null ? '—' : '$' + Number(plan.budget).toLocaleString()],
      ['Deadline', plan.deadline ? new Date(plan.deadline).toLocaleDateString() : '—'],
    ].forEach(([k, v]) => {
      const c = el('div', 'sbmv-card');
      c.append(el('small', '', k), el('strong', '', v));
      grid.append(c);
    });
    const fullPane = leaves().find((item) => item.type === FULL_UI);
    if (fullPane) {
      body.append(buttonEl('Focus original editor', () => focus(fullPane), 'Focus the canonical Strategy Builder canvas pane'));
    } else {
      body.append(buttonEl('Open original canvas', () => close(), 'Return to the original Strategy Builder canvas'));
    }
  }

  function ensureOriginalFrame(rec, panel) {
    rec.body.classList.add('sbmv-full-ui-body');
    if (rec.frame && rec.frame.isConnected) return rec.frame;
    if (rec.frame && !rec.frame.isConnected) {
      rec.body.replaceChildren(rec.frame);
      return rec.frame;
    }
    const frame = document.createElement('iframe');
    frame.className = 'sbmv-original-frame';
    frame.title = 'Original Strategy Builder interface';
    frame.src = '/frames/arduplan/arduplan.html?embeddedView=1&sbmvPanel=' + encodeURIComponent(panel.id);
    frame.addEventListener('error', () => {
      rec.body.replaceChildren(el('p', '', 'The original Strategy Builder view could not be loaded.'));
    });
    rec.frame = frame;
    rec.body.replaceChildren(frame);
    return frame;
  }

  function renderKpis(body, panel) {
    const state = currentStateRef(panel);
    const review = panel.context === 'snapshot' && state ? (typeof runReview === 'function' ? runReview(state) : null) : safeReview();
    const metrics = review?.metrics || {};
    const values = [
      ['Tasks done', metrics.tasksDone ?? state?.status?.tasksDone ?? '—', 'current task status'],
      ['Progress', metrics.progressPct == null ? '—' : Math.round(metrics.progressPct) + '%', 'plan completion'],
      ['Days left', metrics.daysLeft ?? '—', 'schedule runway'],
      ['Buffer', metrics.bufferRemaining == null ? '—' : metrics.bufferRemaining + 'd', 'contingency reserve'],
      ['Budget left', metrics.budgetRemaining == null ? '—' : '$' + Number(metrics.budgetRemaining).toLocaleString(), 'remaining budget'],
      ['Unit cost', metrics.unitCostActual == null ? '—' : '$' + Number(metrics.unitCostActual).toFixed(2), 'actual burn rate'],
    ];
    body.append(el('h3', '', panel.context === 'snapshot' ? 'Snapshot scorecards' : 'Live plan scorecards'), el('div', 'sbmv-cardgrid'));
    const grid = body.lastChild;
    values.forEach(([k, v, note]) => {
      const c = el('div', 'sbmv-card');
      c.append(el('small', '', k), el('strong', '', text(v)), el('small', '', note));
      grid.append(c);
    });
  }

  function renderTasks(body, panel) {
    const tasks = currentTasks(panel);
    const sel = groupSelections.get(panel.link);
    body.append(
      el('h3', '', panel.context === 'snapshot' ? 'Work package snapshot' : 'Work package task list'),
      el('p', '', `${tasks.length} task(s) from the active Strategy Builder state${panel.link !== 'independent' ? ` · Link: ${panel.link}` : ''}.`)
    );
    const table = document.createElement('table');
    const head = document.createElement('thead');
    const row = document.createElement('tr');
    ['ID', 'Task', 'Stage', 'Status', 'Due'].forEach((x) => row.append(el('th', '', x)));
    head.append(row);
    table.append(head);
    const tb = document.createElement('tbody');
    tasks.slice(0, 100).forEach((task) => {
      const tr = document.createElement('tr');
      if (sel && sel.itemType === 'task' && sel.itemId === String(task.id) && panel.link !== 'independent') {
        tr.classList.add('sbmv-row-selected');
      }
      tr.onclick = () => publishSelection(panel, 'task', String(task.id));
      [task.id, task.name, task.stage, task.status, task.due].forEach((x) => tr.append(el('td', '', text(x))));
      tb.append(tr);
    });
    table.append(tb);
    body.append(table);
  }

  function renderRules(body, panel) {
    const active = new Set(enabledRules(panel));
    const rules = currentRules();
    const sel = groupSelections.get(panel.link);
    body.append(el('h3', '', 'Rule inspector'), el('p', '', `${rules.length} rules registered · ${active.size} enabled`));
    rules.forEach((rule) => {
      const card = el('div', 'sbmv-card');
      if (sel && sel.itemType === 'rule' && sel.itemId === String(rule.id) && panel.link !== 'independent') {
        card.classList.add('sbmv-row-selected');
      }
      card.style.cursor = 'pointer';
      card.onclick = () => publishSelection(panel, 'rule', String(rule.id));
      card.append(
        el('strong', '', (active.has(rule.id) ? '● ' : '○ ') + text(rule.name)),
        el('small', '', text(rule.category || 'Strategy rule')),
        el('small', '', text(rule.testLabel || rule.desc || 'Rule evaluation is owned by the original canvas.'))
      );
      body.append(card);
    });
  }

  function renderTimeline(body, panel) {
    const tasks = currentTasks(panel).slice().sort((a, b) => String(a.due || '').localeCompare(String(b.due || '')));
    const sel = groupSelections.get(panel.link);
    body.append(el('h3', '', 'Plan timeline'));
    tasks.slice(0, 40).forEach((task) => {
      const row = el('div', 'sbmv-bar');
      if (sel && sel.itemType === 'task' && sel.itemId === String(task.id) && panel.link !== 'independent') {
        row.classList.add('sbmv-row-selected');
      }
      row.onclick = () => publishSelection(panel, 'task', String(task.id));
      const pct = task.status === 'Done' ? 100 : task.status === 'In Progress' ? 55 : task.status === 'Blocked' ? 25 : 10;
      row.append(el('span', '', text(task.due || 'No date')), el('i'));
      row.lastChild.style.width = pct + '%';
      row.append(el('span', '', text(task.name || task.id)));
      body.append(row);
    });
  }

  function renderBurn(body, panel) {
    const state = currentStateRef(panel);
    const review = panel.context === 'snapshot' && state ? (typeof runReview === 'function' ? runReview(state) : null) : safeReview();
    const metrics = review?.metrics || {};
    const spent = Number(metrics.spent ?? state?.plan?.spent ?? 0) || 0;
    const budget = Number(metrics.budget ?? state?.plan?.budget ?? 0) || 0;
    body.append(el('h3', '', 'Budget and burn-rate view'), el('p', '', 'Uses the same plan and review state as the original ArduPlan canvas.'));
    [
      ['Spent', spent, budget || 1, '#c97979'],
      ['Committed', Number(state?.plan?.committedCosts ?? 0) || 0, budget || 1, '#d6aa6c'],
      ['Remaining', Math.max(0, budget - spent), budget || 1, '#7898c9'],
    ].forEach(([name, value, max, color]) => {
      const row = el('div', 'sbmv-bar');
      row.append(el('span', '', name), el('i'));
      row.children[1].style.width = Math.min(100, (value / max) * 100) + '%';
      row.children[1].style.background = color;
      row.append(el('span', '', '$' + Math.round(value).toLocaleString()));
      body.append(row);
    });
  }

  function ensureNoteArea(rec, panel) {
    if (rec.noteArea && rec.noteArea.isConnected) {
      // Preserve caret and focus while the user is typing.
      if (document.activeElement !== rec.noteArea && rec.noteArea.value !== (panel.note || '')) {
        rec.noteArea.value = panel.note || '';
      }
      return;
    }
    const area = document.createElement('textarea');
    area.className = 'sbmv-note';
    area.placeholder = 'Notes for this Strategy Builder viewport…';
    area.value = panel.note || '';
    area.oninput = () => {
      panel.note = area.value.slice(0, 10000);
      persist();
    };
    rec.noteArea = area;
    rec.body.replaceChildren(area);
  }

  function renderBody(rec, panel) {
    if (panel.collapsed) return;
    if (panel.type === FULL_UI) {
      ensureOriginalFrame(rec, panel);
      rec.renderedSignature = 'FULL_UI';
      return;
    }
    rec.body.classList.remove('sbmv-full-ui-body');
    if (panel.type === 'Notes') {
      ensureNoteArea(rec, panel);
      rec.renderedSignature = 'NOTES';
      return;
    }
    const sig = `${panel.type}|${panel.context}|${panel.link}|${lastStateSignature}|${groupSelections.get(panel.link)?.revision || 0}`;
    if (rec.renderedSignature === sig) return;
    rec.renderedSignature = sig;
    const prevScroll = rec.body.scrollTop;
    rec.body.replaceChildren();
    if (panel.type === 'Plan Canvas') renderPlanCanvas(rec.body, panel);
    else if (panel.type === 'KPI Scorecards') renderKpis(rec.body, panel);
    else if (panel.type === 'Task List') renderTasks(rec.body, panel);
    else if (panel.type === 'Rule Inspector') renderRules(rec.body, panel);
    else if (panel.type === 'Timeline') renderTimeline(rec.body, panel);
    else if (panel.type === 'Burn Rate') renderBurn(rec.body, panel);
    rec.body.scrollTop = prevScroll;
  }

  function updateStatus() {
    if (!statusEl) return;
    const count = leaves().length;
    const base = `${count} viewport${count === 1 ? '' : 's'} · ${layout.name} · ${layout.settings.locked ? 'Layout locked' : editing ? 'Edit mode' : 'Navigation mode'}`;
    if (saveError) statusEl.textContent = `${base} · ${saveError}`;
    else if (lastNotice) statusEl.textContent = `${base} · ${lastNotice}`;
    else statusEl.textContent = `${base} · ${layout.settings.autosave ? 'Saved locally' : 'Autosave off'}`;
  }

  function focus(panel) {
    if (!panel) return;
    focusedId = panel.id;
    panelRecords.forEach((rec, key) => rec.box.classList.toggle('focused', key === focusedId));
  }

  function ensureToolbar() {
    if (!toolbarEl) {
      toolbarEl = el('div', 'sbmv-toolbar');
      root.prepend(toolbarEl);
    }
    toolbarEl.replaceChildren();
    const left = el('div', 'sbmv-actions');
    left.append(el('strong', '', 'STRATEGY BUILDER / MULTI-VIEW'));
    const presetSel = selectEl([['', 'Choose preset…'], ...PRESETS], '', (value) => value && applyPreset(value), 'Layout preset');
    presetSel.disabled = layout.settings.locked;
    left.append(presetSel);
    const edit = buttonEl(editing ? 'Done editing' : 'Edit layout', () => {
      if (!layout.settings.locked) {
        editing = !editing;
        reconcileLayout();
      }
    });
    edit.disabled = layout.settings.locked;
    left.append(edit);
    const add = buttonEl('+ Viewport', () => addSplit(focusedId || leaves()[0].id, 'x'));
    add.disabled = layout.settings.locked || leaves().length >= MAX_PANES;
    left.append(add);
    const undo = buttonEl('↶', () => {
      if (!history.length) return;
      future.push(clone(layout));
      layout = history.pop();
      reconcileLayout();
      persist();
    }, 'Undo layout change');
    undo.disabled = !history.length;
    left.append(undo);
    const redo = buttonEl('↷', () => {
      if (!future.length) return;
      history.push(clone(layout));
      layout = future.pop();
      reconcileLayout();
      persist();
    }, 'Redo layout change');
    redo.disabled = !future.length;
    left.append(redo);

    const right = el('div', 'sbmv-actions');
    right.append(
      buttonEl('⚙ Layout manager', () => {
        managerOpen = !managerOpen;
        reconcileLayout();
      }),
      buttonEl(layout.settings.locked ? 'Unlock' : 'Lock', () => change(() => {
        layout.settings.locked = !layout.settings.locked;
        if (layout.settings.locked) editing = false;
      }), 'Lock or unlock the layout'),
      buttonEl('Close', close, 'Return to the original Strategy Builder canvas')
    );
    toolbarEl.append(left, right);
  }

  function ensurePanelRecord(panel) {
    let rec = panelRecords.get(panel.id);
    if (!rec) {
      const box = el('article', 'sbmv-panel');
      box.dataset.panelId = panel.id;
      const head = el('div', 'sbmv-panelhead');
      const handle = el('span', 'sbmv-handle', '');
      handle.title = 'Drag to swap viewports in edit mode';
      const typeSelect = selectEl(TYPES.map((type) => [type, type]), panel.type, (value) => {
        const cur = rec.data;
        if (value === FULL_UI && hasOtherFullUi(cur.id)) {
          const existing = leaves().find((item) => item.type === FULL_UI);
          typeSelect.value = cur.type;
          focus(existing);
          showNotice('Original Strategy Builder editor is already open; focused existing pane.');
          return;
        }
        change(() => {
          cur.type = value;
          rec.renderedSignature = '';
        });
      }, 'Viewport type');
      const source = buttonEl('Source', () => {
        managerOpen = true;
        reconcileLayout();
        showNotice('Source: single canonical Strategy Builder state (no duplicate session).');
      }, 'Show this viewport source');
      const linkSelect = selectEl(
        [['global', 'Global'], ['independent', 'Independent'], ['A', 'Group A'], ['B', 'Group B'], ['C', 'Group C'], ['D', 'Group D']],
        panel.link,
        (value) => change(() => {
          rec.data.link = value;
          rec.renderedSignature = '';
        }),
        'Viewport context link'
      );
      const collapseBtn = buttonEl('–', () => change(() => {
        rec.data.collapsed = !rec.data.collapsed;
      }), 'Collapse or restore viewport');
      const maxBtn = buttonEl('□', () => {
        maximizedId = maximizedId === rec.data.id ? null : rec.data.id;
        reconcileLayout();
      }, 'Maximize or restore viewport');
      const closeBtn = buttonEl('×', () => {
        if (!layout.settings.locked && leaves().length > 1) {
          change(() => {
            layout.tree = removeLeaf(layout.tree, rec.data.id);
          });
        }
      }, 'Close viewport');
      head.append(handle, typeSelect, source, linkSelect, collapseBtn, maxBtn, closeBtn);

      const tools = el('div', 'sbmv-paneltools');
      const contextSelect = selectEl(
        [['current', 'Current plan'], ['snapshot', 'Plan snapshot'], ['tasks', 'Work packages']],
        panel.context,
        (value) => {
          if (value === 'snapshot') captureSnapshot();
          change(() => {
            rec.data.context = value;
            rec.renderedSignature = '';
          });
        },
        'Viewport data context'
      );
      const splitXBtn = buttonEl('+ ↔', () => addSplit(rec.data.id, 'x'), 'Split side by side');
      const splitYBtn = buttonEl('+ ↕', () => addSplit(rec.data.id, 'y'), 'Split stacked');
      tools.append(contextSelect, splitXBtn, splitYBtn);

      const body = el('div', 'sbmv-body');
      box.append(head, tools, body);

      box.onclick = () => focus(rec.data);
      handle.ondragstart = (event) => {
        dragId = rec.data.id;
        event.dataTransfer.setData('text/plain', rec.data.id);
      };
      handle.ondragend = () => {
        dragId = null;
        root.querySelectorAll('.drop').forEach((x) => x.classList.remove('drop'));
      };
      box.ondragover = (event) => {
        if (dragId && dragId !== rec.data.id && editing) {
          event.preventDefault();
          box.classList.add('drop');
        }
      };
      box.ondragleave = () => box.classList.remove('drop');
      box.ondrop = (event) => {
        event.preventDefault();
        box.classList.remove('drop');
        if (dragId && editing) swap(dragId, rec.data.id);
        dragId = null;
      };

      rec = { box, head, tools, body, handle, typeSelect, linkSelect, contextSelect, collapseBtn, maxBtn, closeBtn, splitXBtn, splitYBtn, frame: null, noteArea: null, data: panel, renderedSignature: '' };
      panelRecords.set(panel.id, rec);
    }

    rec.data = panel;
    const allLeaves = leaves();
    const idx = allLeaves.findIndex((x) => x.id === panel.id);
    rec.handle.textContent = '⠿ ' + String(idx + 1).padStart(2, '0');
    rec.handle.draggable = editing && !layout.settings.locked;
    rec.typeSelect.value = panel.type;
    rec.linkSelect.value = panel.link;
    rec.contextSelect.value = panel.context;
    rec.collapseBtn.textContent = panel.collapsed ? '+' : '–';
    rec.collapseBtn.title = panel.collapsed ? 'Restore viewport' : 'Collapse viewport';
    rec.maxBtn.textContent = maximizedId === panel.id ? '❐' : '□';
    rec.maxBtn.title = maximizedId === panel.id ? 'Restore split layout' : 'Maximize viewport';
    rec.closeBtn.disabled = layout.settings.locked || allLeaves.length === 1;
    rec.splitXBtn.hidden = !(editing && !layout.settings.locked);
    rec.splitYBtn.hidden = !(editing && !layout.settings.locked);
    rec.box.classList.toggle('is-collapsed', Boolean(panel.collapsed));
    rec.tools.hidden = Boolean(panel.collapsed);
    rec.body.hidden = Boolean(panel.collapsed);
    renderBody(rec, panel);
    return rec.box;
  }

  // Non-destructive layout placement using absolute rects inside stageEl so iframes NEVER reparent/reload.
  function computeRects(node, rect, outPanels, outGrips) {
    if (!node.axis) {
      outPanels.set(node.id, rect);
      return;
    }
    const gap = Math.max(5, layout.settings.gap);
    const horizontal = node.axis === 'x';
    const total = horizontal ? rect.w : rect.h;
    const usable = Math.max(0, total - gap);
    const aCollapsed = !node.a.axis && node.a.collapsed;
    const bCollapsed = !node.b.axis && node.b.collapsed;

    let sizeA;
    if (aCollapsed && !bCollapsed) sizeA = Math.min(COLLAPSED_BAR_PX, usable);
    else if (bCollapsed && !aCollapsed) sizeA = Math.max(0, usable - COLLAPSED_BAR_PX);
    else {
      const minPx = horizontal ? MIN_PANE_PX_X : MIN_PANE_PX_Y;
      const rawA = Math.round(usable * node.ratio);
      if (usable >= minPx * 2) sizeA = Math.max(minPx, Math.min(usable - minPx, rawA));
      else sizeA = Math.round(usable * 0.5);
    }
    const sizeB = Math.max(0, usable - sizeA);

    if (horizontal) {
      computeRects(node.a, { x: rect.x, y: rect.y, w: sizeA, h: rect.h }, outPanels, outGrips);
      outGrips.push({ node, x: rect.x + sizeA, y: rect.y, w: gap, h: rect.h, wrapSize: Math.max(1, usable) });
      computeRects(node.b, { x: rect.x + sizeA + gap, y: rect.y, w: sizeB, h: rect.h }, outPanels, outGrips);
    } else {
      computeRects(node.a, { x: rect.x, y: rect.y, w: rect.w, h: sizeA }, outPanels, outGrips);
      outGrips.push({ node, x: rect.x, y: rect.y + sizeA, w: rect.w, h: gap, wrapSize: Math.max(1, usable) });
      computeRects(node.b, { x: rect.x, y: rect.y + sizeA + gap, w: rect.w, h: sizeB }, outPanels, outGrips);
    }
  }

  let gripEls = [];
  function syncGeometry() {
    if (!stageEl || root.hidden) return;
    const W = stageEl.clientWidth;
    const H = stageEl.clientHeight;
    if (W <= 0 || H <= 0) return;

    const activeRoot = maximizedId && getLeaf(maximizedId) ? getLeaf(maximizedId) : layout.tree;
    const panelRects = new Map();
    const gripDefs = [];
    computeRects(activeRoot, { x: 0, y: 0, w: W, h: H }, panelRects, gripDefs);

    const activeIds = new Set(panelRects.keys());
    panelRecords.forEach((rec, id) => {
      if (!activeIds.has(id)) {
        rec.box.hidden = true;
      } else {
        const r = panelRects.get(id);
        rec.box.hidden = false;
        rec.box.style.left = r.x + 'px';
        rec.box.style.top = r.y + 'px';
        rec.box.style.width = r.w + 'px';
        rec.box.style.height = r.h + 'px';
      }
    });

    // Rebuild lightweight separator grips only (panels stay mounted untouched).
    gripEls.forEach((g) => g.remove());
    gripEls = [];
    gripDefs.forEach((def) => {
      const { node, x, y, w, h, wrapSize } = def;
      const horizontal = node.axis === 'x';
      const grip = el('div', 'sbmv-grip-abs ' + (horizontal ? 'horizontal' : 'vertical'));
      grip.tabIndex = layout.settings.locked ? -1 : 0;
      grip.setAttribute('role', 'separator');
      grip.setAttribute('aria-label', horizontal ? 'Resize panels horizontally' : 'Resize panels vertically');
      grip.setAttribute('aria-orientation', horizontal ? 'vertical' : 'horizontal');
      grip.setAttribute('aria-valuemin', '10');
      grip.setAttribute('aria-valuemax', '90');
      grip.setAttribute('aria-valuenow', String(Math.round(node.ratio * 100)));
      grip.style.left = x + 'px';
      grip.style.top = y + 'px';
      grip.style.width = w + 'px';
      grip.style.height = h + 'px';

      let start = null;
      grip.onpointerdown = (event) => {
        if (layout.settings.locked || event.button !== 0) return;
        event.preventDefault();
        checkpoint();
        start = { pos: horizontal ? event.clientX : event.clientY, ratio: node.ratio, size: wrapSize };
        stageEl.classList.add('is-resizing');
        grip.setPointerCapture(event.pointerId);
      };
      grip.onpointermove = (event) => {
        if (!start) return;
        const delta = (horizontal ? event.clientX : event.clientY) - start.pos;
        const minPx = horizontal ? MIN_PANE_PX_X : MIN_PANE_PX_Y;
        const minRatio = start.size >= minPx * 2 ? minPx / start.size : 0.2;
        node.ratio = Math.max(minRatio, Math.min(1 - minRatio, start.ratio + delta / start.size));
        grip.setAttribute('aria-valuenow', String(Math.round(node.ratio * 100)));
        syncGeometry();
      };
      const end = () => {
        if (!start) return;
        start = null;
        stageEl.classList.remove('is-resizing');
        persist();
        ensureToolbar();
      };
      grip.onpointerup = end;
      grip.onpointercancel = end;
      grip.onkeydown = (event) => {
        if (layout.settings.locked || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
        event.preventDefault();
        checkpoint();
        const step = ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -0.04 : 0.04;
        node.ratio = Math.max(0.1, Math.min(0.9, node.ratio + step));
        syncGeometry();
        persist();
        ensureToolbar();
      };
      stageEl.append(grip);
      gripEls.push(grip);
    });
  }

  function buildManager() {
    if (!managerEl) {
      managerEl = el('aside', 'sbmv-manager');
      managerEl.setAttribute('aria-label', 'Strategy Builder multi-view layout controls');
      root.append(managerEl);
    }
    managerEl.hidden = !managerOpen;
    if (!managerOpen) return;
    managerEl.replaceChildren();
    const head = el('div', 'sbmv-managerhead');
    head.append(el('h2', '', 'MULTI-VIEW / LAYOUT'), buttonEl('×', () => { managerOpen = false; reconcileLayout(); }, 'Close layout manager'));
    managerEl.append(head, el('p', '', 'One canonical Strategy Builder editor paired with live derived views. Layout changes preserve mounted frames and never duplicate plan sessions.'));

    const section = el('div', 'sbmv-mansection');
    section.append(el('h3', '', 'Viewports'));
    leaves().forEach((panel, index) => {
      const row = el('div', 'sbmv-manrow');
      row.append(
        el('strong', '', `Panel ${index + 1}${panel.collapsed ? ' (Collapsed)' : ''}`),
        selectEl(TYPES.map((type) => [type, type]), panel.type, (value) => {
          if (value === FULL_UI && hasOtherFullUi(panel.id)) {
            showNotice('Original Strategy Builder editor is already open; focused existing pane.');
            focus(leaves().find((x) => x.type === FULL_UI));
            return;
          }
          change(() => {
            panel.type = value;
            const rec = panelRecords.get(panel.id);
            if (rec) rec.renderedSignature = '';
          });
        }, `Panel ${index + 1} type`),
        buttonEl('Focus', () => {
          panel.collapsed = false;
          focus(panel);
          managerOpen = false;
          reconcileLayout();
        })
      );
      section.append(row);
    });
    managerEl.append(section);

    const settings = el('div', 'sbmv-mansection');
    settings.append(
      el('h3', '', 'Layout settings'),
      selectEl([['5', 'Gap 5'], ['8', 'Gap 8'], ['12', 'Gap 12'], ['0', 'No gap']], String(layout.settings.gap), (value) => change(() => { layout.settings.gap = Number(value); }), 'Viewport gap'),
      buttonEl('Restore default', () => {
        if (!layout.settings.locked) {
          layout = defaults();
          history = [];
          future = [];
          maximizedId = null;
          reconcileLayout();
          persist();
        }
      })
    );
    managerEl.append(settings);
  }

  function reconcileLayout() {
    if (!focusedId || !getLeaf(focusedId)) focusedId = leaves()[0].id;
    lastStateSignature = computeStateSignature();
    ensureToolbar();
    if (!stageEl) {
      stageEl = el('div', 'sbmv-stage sbmv-stage-abs');
      root.append(stageEl);
    }
    stageEl.style.setProperty('--sbmv-gap', layout.settings.gap + 'px');
    stageEl.classList.toggle('editing', editing && !layout.settings.locked);
    stageEl.classList.toggle('locked', layout.settings.locked);

    const liveIds = new Set(leaves().map((item) => item.id));
    // Clean up only truly closed panels.
    panelRecords.forEach((rec, id) => {
      if (!liveIds.has(id)) {
        rec.box.remove();
        panelRecords.delete(id);
      }
    });
    leaves().forEach((panel) => {
      const box = ensurePanelRecord(panel);
      if (box.parentNode !== stageEl) stageEl.append(box);
    });

    buildManager();
    if (!statusEl) {
      statusEl = el('div', 'sbmv-status');
      root.append(statusEl);
    }
    updateStatus();
    focus(getLeaf(focusedId));
    syncGeometry();
  }

  const resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(() => {
    if (!root.hidden) syncGeometry();
  }) : null;

  function open() {
    root.hidden = false;
    appWindow?.classList.add('sbmv-only');
    button.setAttribute('aria-pressed', 'true');
    button.textContent = 'Original Canvas';
    readStored();
    reconcileLayout();
    if (resizeObserver && stageEl) resizeObserver.observe(stageEl);
    if (!timer) {
      timer = setInterval(() => {
        if (root.hidden || document.hidden) return;
        const sig = computeStateSignature();
        if (sig === lastStateSignature) return;
        lastStateSignature = sig;
        leaves().forEach((panel) => {
          const rec = panelRecords.get(panel.id);
          if (rec) renderBody(rec, panel);
        });
      }, 900);
    }
  }

  function close() {
    root.hidden = true;
    appWindow?.classList.remove('sbmv-only');
    managerOpen = false;
    button.setAttribute('aria-pressed', 'false');
    button.textContent = 'Multi-View';
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  window.addEventListener('storage', (event) => {
    if (event.key !== PLAN_STORAGE_KEY || root.hidden) return;
    lastStateSignature = computeStateSignature();
    leaves().forEach((panel) => {
      const rec = panelRecords.get(panel.id);
      if (rec) renderBody(rec, panel);
    });
  });

  button.addEventListener('click', () => (root.hidden ? open() : close()));
  button.title = 'Open the reusable multi-viewport Strategy Builder layout';
  window.__ARDUPLAN_MULTI_VIEW__ = {
    open,
    close,
    getLayout: () => clone(layout),
    applyPreset,
    addSplit,
    isOpen: () => !root.hidden,
  };

  // Multi-View starts cleanly; preserve the single canonical editor on startup unless restored layout has multiple panes.
  const autoOpen = () => {
    if (root.hidden) open();
  };
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', autoOpen, { once: true });
  else autoOpen();
})();
