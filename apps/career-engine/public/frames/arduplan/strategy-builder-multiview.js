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
  document.getElementById('appWindow')?.append(root);

  const STORAGE_KEY = 'slate.strategy-builder.v4.layouts';
  const FULL_UI = 'Original Strategy Builder';
  const TYPES = [FULL_UI, 'Plan Canvas', 'KPI Scorecards', 'Task List', 'Rule Inspector', 'Timeline', 'Burn Rate', 'Notes'];
  const TYPE_LABELS = new Map(TYPES.map((type) => [type, type]));
  const PRESETS = [
    ['1', '▣ Single'], ['2', '▯▯ Side by side'], ['vertical', '⬒ Stacked'],
    ['3', 'Ⅲ Three views'], ['three', '◧ Large + two'], ['4', '⊞ Quad'],
    ['six', '▦ Six'], ['mixed', 'Plan / tasks / KPI / rules'],
  ];

  let sequence = 0;
  let layout;
  let history = [];
  let future = [];
  let focusedId = null;
  let maximizedId = null;
  let editing = false;
  let managerOpen = false;
  let dragId = null;
  let views = new Map();
  let timer = null;

  const clone = (value) => JSON.parse(JSON.stringify(value));
  const id = () => 'sb-vp-' + Date.now().toString(36) + '-' + (++sequence);
  const leaf = (type = FULL_UI) => ({ id: id(), type, link: 'global', context: 'current', note: '' });
  const split = (axis, a, b, ratio = 0.5) => ({ axis, a, b, ratio });
  const leaves = (node = layout.tree) => node.axis ? [...leaves(node.a), ...leaves(node.b)] : [node];
  const getLeaf = (key) => leaves().find((item) => item.id === key);
  const arranged = (items, axis = 'x') => items.length === 1 ? items[0] : split(axis, arranged(items.slice(0, Math.ceil(items.length / 2)), axis), arranged(items.slice(Math.ceil(items.length / 2)), axis), Math.ceil(items.length / 2) / items.length);
  const presetTree = (key) => {
    const items = Array.from({ length: key === 'six' ? 6 : key === '1' ? 1 : key === '2' || key === 'vertical' ? 2 : key === '3' ? 3 : 4 }, () => leaf());
    if (key === 'mixed' || key === '4') items.forEach((item) => { item.type = FULL_UI; });
    if (key === 'six') items.forEach((item) => { item.type = FULL_UI; });
    if (key === 'vertical') return split('y', items[0], items[1]);
    if (key === 'three') return split('x', items[0], split('y', items[1], items[2]), 0.58);
    return arranged(items, key === 'vertical' ? 'y' : 'x');
  };
  function defaults() { return { version: 2, tree: presetTree('mixed'), name: 'Strategy Builder quad view', settings: { gap: 5, locked: false, autosave: true } }; }
  layout = defaults();

  function readStored() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!raw?.current?.tree) return;
      layout = normalize(raw.current);
    } catch (_) { /* keep defaults */ }
  }
  function normalize(raw) {
    const migrateLegacyPanels = Number(raw.version) !== 2;
    const walk = (node, depth = 0) => {
      if (!node || depth > 9) return leaf();
      if (node.axis === 'x' || node.axis === 'y') return split(node.axis, walk(node.a, depth + 1), walk(node.b, depth + 1), Math.max(.05, Math.min(.95, Number(node.ratio) || .5)));
      const item = leaf(migrateLegacyPanels ? FULL_UI : (TYPE_LABELS.has(node.type) ? node.type : FULL_UI));
      if (typeof node.id === 'string' && /^sb-vp-[\w-]{1,80}$/.test(node.id)) item.id = node.id;
      item.link = ['global', 'independent', 'A', 'B', 'C', 'D'].includes(node.link) ? node.link : 'global';
      item.context = ['current', 'snapshot', 'tasks'].includes(node.context) ? node.context : 'current';
      item.note = String(node.note || '').slice(0, 10000);
      return item;
    };
    return { version: 2, tree: walk(raw.tree), name: String(raw.name || 'Custom layout').slice(0, 80), settings: { gap: [0, 4, 5, 8, 12].includes(Number(raw.settings?.gap)) ? Number(raw.settings.gap) : 5, locked: Boolean(raw.settings?.locked), autosave: raw.settings?.autosave !== false } };
  }
  function persist() {
    if (!layout.settings.autosave) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ current: layout })); } catch (_) { /* local-only fallback */ }
    updateStatus();
  }
  function checkpoint() { history.push(clone(layout)); if (history.length > 35) history.shift(); future = []; }
  function change(fn) { checkpoint(); fn(); if (!getLeaf(focusedId)) focusedId = leaves()[0].id; maximizedId = getLeaf(maximizedId) ? maximizedId : null; buildLayout(); persist(); }
  function replace(node, key, value) { if (!node.axis) return node.id === key ? value : node; node.a = replace(node.a, key, value); node.b = replace(node.b, key, value); return node; }
  function remove(node, key) { if (!node.axis) return node.id === key ? null : node; const a = remove(node.a, key), b = remove(node.b, key); return !a ? b : !b ? a : { ...node, a, b }; }
  function addSplit(key, axis, duplicate = false) {
    if (layout.settings.locked || leaves().length >= 9) return;
    const current = getLeaf(key); if (!current) return;
    change(() => { const next = duplicate ? { ...clone(current), id: id() } : leaf(); layout.tree = replace(layout.tree, key, split(axis, current, next)); focusedId = next.id; layout.name = 'Custom layout'; });
  }
  function swap(aKey, bKey) {
    if (layout.settings.locked || aKey === bKey) return;
    const a = getLeaf(aKey), b = getLeaf(bKey); if (!a || !b) return;
    change(() => { const walk = (node) => { if (!node.axis) return node.id === aKey ? b : node.id === bKey ? a : node; node.a = walk(node.a); node.b = walk(node.b); return node; }; layout.tree = walk(layout.tree); });
  }
  function applyPreset(key) { if (layout.settings.locked) return; change(() => { layout.tree = presetTree(key); layout.name = PRESETS.find((entry) => entry[0] === key)?.[1] || 'Custom layout'; focusedId = leaves()[0].id; }); }

  function safeReview() {
    try { return typeof runReview === 'function' && typeof appState !== 'undefined' ? runReview(appState) : null; } catch (_) { return null; }
  }
  function currentTasks() { try { return typeof appState !== 'undefined' && Array.isArray(appState.tasks) ? appState.tasks : []; } catch (_) { return []; } }
  function currentRules() { try { return typeof RULES !== 'undefined' && Array.isArray(RULES) ? RULES : []; } catch (_) { return []; } }
  function enabledRules() { try { return typeof appState !== 'undefined' && Array.isArray(appState.enabledRuleIds) ? appState.enabledRuleIds : []; } catch (_) { return []; } }
  const text = (value) => value == null ? '—' : String(value);
  const el = (tag, className, value) => { const node = document.createElement(tag); if (className) node.className = className; if (value !== undefined) node.textContent = value; return node; };
  const buttonEl = (label, fn, title = label) => { const b = el('button', '', label); b.type = 'button'; b.title = title; b.onclick = fn; return b; };
  const selectEl = (items, value, fn, label) => { const s = document.createElement('select'); s.setAttribute('aria-label', label); items.forEach(([v, t]) => { const o = document.createElement('option'); o.value = v; o.textContent = t; s.append(o); }); s.value = value; s.onchange = () => fn(s.value); return s; };

  function renderPlanCanvas(body) {
    const state = typeof appState !== 'undefined' ? appState : null;
    const plan = state?.plan || {};
    body.append(el('h3', '', 'Original Strategy Builder canvas'), el('p', '', 'The original ArduPlan canvas remains the source of truth. This viewport shows its active plan without creating a second app session.'), el('div', 'sbmv-cardgrid'));
    const grid = body.lastChild;
    [['Goal', plan.goal || 'Untitled plan'], ['Tasks', text(plan.totalTasks)], ['Budget', plan.budget == null ? '—' : '$' + Number(plan.budget).toLocaleString()], ['Deadline', plan.deadline ? new Date(plan.deadline).toLocaleDateString() : '—']].forEach(([k, v]) => { const c = el('div', 'sbmv-card'); c.append(el('small', '', k), el('strong', '', v)); grid.append(c); });
    body.append(buttonEl('Open original canvas', () => close(), 'Return to the original Strategy Builder canvas'));
  }
  function renderOriginalStrategyBuilder(body, panel) {
    body.classList.add('sbmv-full-ui-body');
    const frame = document.createElement('iframe');
    frame.className = 'sbmv-original-frame';
    frame.title = 'Original Strategy Builder interface';
    frame.src = '/frames/arduplan/arduplan.html?embeddedView=1&sbmvPanel=' + encodeURIComponent(panel.id);
    frame.addEventListener('error', () => {
      body.replaceChildren(el('p', '', 'The original Strategy Builder view could not be loaded.'));
    });
    body.append(frame);
  }
  function renderKpis(body) {
    const review = safeReview(), metrics = review?.metrics || {};
    const values = [['Tasks done', metrics.tasksDone ?? (typeof appState !== 'undefined' ? appState.status?.tasksDone : '—'), 'current task status'], ['Progress', metrics.progressPct == null ? '—' : Math.round(metrics.progressPct) + '%', 'plan completion'], ['Days left', metrics.daysLeft ?? '—', 'schedule runway'], ['Buffer', metrics.bufferRemaining == null ? '—' : metrics.bufferRemaining + 'd', 'contingency reserve'], ['Budget left', metrics.budgetRemaining == null ? '—' : '$' + Number(metrics.budgetRemaining).toLocaleString(), 'remaining budget'], ['Unit cost', metrics.unitCostActual == null ? '—' : '$' + Number(metrics.unitCostActual).toFixed(2), 'actual burn rate']];
    body.append(el('h3', '', 'Live plan scorecards'), el('div', 'sbmv-cardgrid'));
    const grid = body.lastChild; values.forEach(([k, v, note]) => { const c = el('div', 'sbmv-card'); c.append(el('small', '', k), el('strong', '', text(v)), el('small', '', note)); grid.append(c); });
  }
  function renderTasks(body) {
    const tasks = currentTasks(); body.append(el('h3', '', 'Work package task list'), el('p', '', tasks.length + ' task(s) from the current Strategy Builder state.'));
    const table = document.createElement('table'); const head = document.createElement('thead'); const row = document.createElement('tr'); ['ID', 'Task', 'Stage', 'Status', 'Due'].forEach((x) => row.append(el('th', '', x))); head.append(row); table.append(head);
    const tb = document.createElement('tbody'); tasks.slice(0, 100).forEach((task) => { const tr = document.createElement('tr'); [task.id, task.name, task.stage, task.status, task.due].forEach((x) => tr.append(el('td', '', text(x)))); tb.append(tr); }); table.append(tb); body.append(table);
  }
  function renderRules(body) {
    const active = new Set(enabledRules()), rules = currentRules(); body.append(el('h3', '', 'Rule inspector'), el('p', '', rules.length + ' rules registered · ' + active.size + ' enabled'));
    rules.forEach((rule) => { const row = el('div', 'sbmv-card'); row.append(el('strong', '', (active.has(rule.id) ? '● ' : '○ ') + text(rule.name)), el('small', '', text(rule.category || 'Strategy rule')), el('small', '', text(rule.testLabel || rule.desc || 'Rule evaluation is owned by the original canvas.'))); body.append(row); });
  }
  function renderTimeline(body) {
    const tasks = currentTasks().slice().sort((a, b) => String(a.due || '').localeCompare(String(b.due || ''))); body.append(el('h3', '', 'Plan timeline'));
    tasks.slice(0, 40).forEach((task) => { const row = el('div', 'sbmv-bar'); const pct = task.status === 'Done' ? 100 : task.status === 'In Progress' ? 55 : task.status === 'Blocked' ? 25 : 10; row.append(el('span', '', text(task.due || 'No date')), el('i')); row.lastChild.style.width = pct + '%'; row.append(el('span', '', text(task.name || task.id))); body.append(row); });
  }
  function renderBurn(body) {
    const review = safeReview(), metrics = review?.metrics || {}, spent = Number(metrics.spent ?? (typeof appState !== 'undefined' ? appState.plan?.spent : 0)) || 0, budget = Number(metrics.budget ?? (typeof appState !== 'undefined' ? appState.plan?.budget : 0)) || 0;
    body.append(el('h3', '', 'Budget and burn-rate view'), el('p', '', 'Uses the same plan and review state as the original ArduPlan canvas.'));
    [['Spent', spent, budget || 1, '#c97979'], ['Committed', Number(typeof appState !== 'undefined' ? appState.plan?.committedCosts : 0) || 0, budget || 1, '#d6aa6c'], ['Remaining', Math.max(0, budget - spent), budget || 1, '#7898c9']].forEach(([name, value, max, color]) => { const row = el('div', 'sbmv-bar'); row.append(el('span', '', name), el('i')); row.children[1].style.width = Math.min(100, value / max * 100) + '%'; row.children[1].style.background = color; row.append(el('span', '', '$' + Math.round(value).toLocaleString())); body.append(row); });
  }
  function renderNotes(body, panel) {
    const area = document.createElement('textarea'); area.className = 'sbmv-note'; area.placeholder = 'Notes for this Strategy Builder viewport…'; area.value = panel.note || ''; area.oninput = () => { panel.note = area.value.slice(0, 10000); persist(); }; body.append(area);
  }
  function renderBody(body, panel) {
    if (panel.type === FULL_UI && body.querySelector('.sbmv-original-frame')) return;
    body.replaceChildren();
    if (panel.type === FULL_UI) renderOriginalStrategyBuilder(body, panel);
    else if (panel.type === 'Plan Canvas') renderPlanCanvas(body);
    else if (panel.type === 'KPI Scorecards') renderKpis(body);
    else if (panel.type === 'Task List') renderTasks(body);
    else if (panel.type === 'Rule Inspector') renderRules(body);
    else if (panel.type === 'Timeline') renderTimeline(body);
    else if (panel.type === 'Burn Rate') renderBurn(body);
    else renderNotes(body, panel);
  }

  function updateStatus() {
    const line = root.querySelector('.sbmv-status');
    if (line) line.textContent = `${leaves().length} viewport${leaves().length === 1 ? '' : 's'} · ${layout.name} · ${layout.settings.locked ? 'Layout locked' : editing ? 'Edit mode' : 'Navigation mode'} · Saved locally`;
  }
  function focus(panel) { focusedId = panel.id; views.forEach((view, key) => view.panel.classList.toggle('focused', key === focusedId)); }
  function buildToolbar() {
    let bar = root.querySelector('.sbmv-toolbar'); if (!bar) { bar = el('div', 'sbmv-toolbar'); root.prepend(bar); }
    bar.replaceChildren();
    const left = el('div', 'sbmv-actions'); left.append(el('strong', '', 'STRATEGY BUILDER / MULTI-VIEW'));
    left.append(selectEl([['', 'Choose preset…'], ...PRESETS], '', (value) => value && applyPreset(value), 'Layout preset'));
    const edit = buttonEl(editing ? 'Done editing' : 'Edit layout', () => { if (!layout.settings.locked) { editing = !editing; buildLayout(); } }); edit.disabled = layout.settings.locked; left.append(edit);
    const add = buttonEl('+ Viewport', () => addSplit(focusedId || leaves()[0].id, 'x')); add.disabled = layout.settings.locked || leaves().length >= 9; left.append(add);
    const undo = buttonEl('↶', () => { if (!history.length) return; future.push(clone(layout)); layout = history.pop(); buildLayout(); persist(); }, 'Undo layout change'); undo.disabled = !history.length; left.append(undo);
    const redo = buttonEl('↷', () => { if (!future.length) return; history.push(clone(layout)); layout = future.pop(); buildLayout(); persist(); }, 'Redo layout change'); redo.disabled = !future.length; left.append(redo);
    const right = el('div', 'sbmv-actions'); right.append(buttonEl('⚙ Layout manager', () => { managerOpen = !managerOpen; buildLayout(); }), buttonEl(layout.settings.locked ? 'Unlock' : 'Lock', () => change(() => { layout.settings.locked = !layout.settings.locked; if (layout.settings.locked) editing = false; }), 'Lock or unlock the layout'), buttonEl('Close', close, 'Return to the original Strategy Builder canvas')); bar.append(left, right);
  }
  function buildPanel(panel) {
    const box = el('article', 'sbmv-panel'); box.dataset.panelId = panel.id; box.onclick = () => focus(panel);
    const head = el('div', 'sbmv-panelhead');
    const handle = el('span', 'sbmv-handle', '⠿ ' + String(leaves().findIndex((x) => x.id === panel.id) + 1).padStart(2, '0')); handle.title = 'Drag to swap viewports in edit mode'; handle.draggable = editing && !layout.settings.locked;
    handle.ondragstart = (event) => { dragId = panel.id; event.dataTransfer.setData('text/plain', panel.id); };
    handle.ondragend = () => { dragId = null; root.querySelectorAll('.drop').forEach((x) => x.classList.remove('drop')); };
    box.ondragover = (event) => { if (dragId && dragId !== panel.id && editing) { event.preventDefault(); box.classList.add('drop'); } };
    box.ondragleave = () => box.classList.remove('drop'); box.ondrop = (event) => { event.preventDefault(); box.classList.remove('drop'); if (dragId && editing) swap(dragId, panel.id); dragId = null; };
    const typeSelect = selectEl(TYPES.map((type) => [type, type]), panel.type, (value) => change(() => { panel.type = value; }), 'Viewport type');
    const source = buttonEl('Source', () => { managerOpen = true; buildLayout(); const line = root.querySelector('.sbmv-status'); if (line) line.textContent = 'Source: current Strategy Builder state · no duplicate session created'; }, 'Show this viewport source');
    const link = selectEl([['global', 'Global'], ['independent', 'Independent'], ['A', 'Group A'], ['B', 'Group B'], ['C', 'Group C'], ['D', 'Group D']], panel.link, (value) => change(() => { panel.link = value; }), 'Viewport context link');
    const more = buttonEl('···', () => { focus(panel); managerOpen = true; buildLayout(); }, 'Viewport settings');
    const maximize = buttonEl(maximizedId === panel.id ? '❐' : '□', () => { maximizedId = maximizedId === panel.id ? null : panel.id; buildLayout(); }, 'Maximize or restore viewport');
    const closeBtn = buttonEl('×', () => { if (!layout.settings.locked && leaves().length > 1) change(() => { layout.tree = remove(layout.tree, panel.id); }); }, 'Close viewport'); closeBtn.disabled = layout.settings.locked || leaves().length === 1;
    head.append(handle, typeSelect, source, link, more, maximize, closeBtn);
    const tools = el('div', 'sbmv-paneltools'); tools.append(selectEl([['current', 'Current plan'], ['snapshot', 'Plan snapshot'], ['tasks', 'Work packages']], panel.context, (value) => change(() => { panel.context = value; }), 'Viewport data context'));
    if (editing && !layout.settings.locked) { tools.append(buttonEl('+ ↔', () => addSplit(panel.id, 'x'), 'Split side by side'), buttonEl('+ ↕', () => addSplit(panel.id, 'y'), 'Split stacked')); }
    const body = el('div', 'sbmv-body'); renderBody(body, panel); box.append(head, tools, body); views.set(panel.id, { panel: box, body, data: panel }); return box;
  }
  function buildNode(node) {
    if (!node.axis) return buildPanel(node);
    const wrap = el('div', 'sbmv-split ' + (node.axis === 'x' ? 'horizontal' : 'vertical')); const a = buildNode(node.a), b = buildNode(node.b), grip = el('div', 'sbmv-grip');
    grip.tabIndex = layout.settings.locked ? -1 : 0; grip.setAttribute('role', 'separator'); grip.setAttribute('aria-label', 'Resize viewports'); grip.setAttribute('aria-orientation', node.axis === 'x' ? 'vertical' : 'horizontal');
    const apply = () => { wrap.style.setProperty('--ratio', node.ratio); grip.setAttribute('aria-valuenow', Math.round(node.ratio * 100)); }; apply();
    wrap.append(a, grip, b); let start = null;
    grip.onpointerdown = (event) => { if (layout.settings.locked || event.button !== 0) return; event.preventDefault(); checkpoint(); start = { position: node.axis === 'x' ? event.clientX : event.clientY, ratio: node.ratio, size: Math.max(1, node.axis === 'x' ? wrap.clientWidth : wrap.clientHeight) }; grip.setPointerCapture(event.pointerId); };
    grip.onpointermove = (event) => { if (!start) return; const delta = (node.axis === 'x' ? event.clientX : event.clientY) - start.position; node.ratio = Math.max(.05, Math.min(.95, start.ratio + delta / start.size)); apply(); };
    const end = () => { if (!start) return; start = null; persist(); buildToolbar(); }; grip.onpointerup = end; grip.onpointercancel = end;
    grip.onkeydown = (event) => { if (layout.settings.locked || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return; event.preventDefault(); checkpoint(); node.ratio = Math.max(.05, Math.min(.95, node.ratio + (['ArrowLeft', 'ArrowUp'].includes(event.key) ? -.03 : .03))); apply(); persist(); buildToolbar(); };
    return wrap;
  }
  function buildManager(manager) {
    manager.replaceChildren(); const head = el('div', 'sbmv-managerhead'); head.append(el('h2', '', 'MULTI-VIEW / LAYOUT'), buttonEl('×', () => { managerOpen = false; buildLayout(); }, 'Close layout manager')); manager.append(head, el('p', '', 'Reuse the original Strategy Builder state in multiple viewports. Layout changes are local to this browser and do not create duplicate application sessions.'));
    const section = el('div', 'sbmv-mansection'); section.append(el('h3', '', 'Viewports')); leaves().forEach((panel, index) => { const row = el('div', 'sbmv-manrow'); row.append(el('strong', '', 'Panel ' + (index + 1)), selectEl(TYPES.map((type) => [type, type]), panel.type, (value) => change(() => { panel.type = value; }), 'Panel ' + (index + 1) + ' type'), buttonEl('Focus', () => { focus(panel); managerOpen = false; buildLayout(); })); section.append(row); }); manager.append(section);
    const settings = el('div', 'sbmv-mansection'); settings.append(el('h3', '', 'Layout settings'), selectEl([['5', 'Gap 5'], ['8', 'Gap 8'], ['12', 'Gap 12'], ['0', 'No gap']], String(layout.settings.gap), (value) => change(() => { layout.settings.gap = Number(value); }), 'Viewport gap'), buttonEl('Restore default', () => { if (!layout.settings.locked) { layout = defaults(); history = []; future = []; buildLayout(); persist(); } })); manager.append(settings);
  }
  function buildLayout() {
    if (!focusedId || !getLeaf(focusedId)) focusedId = leaves()[0].id; views.clear(); root.replaceChildren(); buildToolbar(); const stage = el('div', 'sbmv-stage'); stage.style.setProperty('--sbmv-gap', layout.settings.gap + 'px'); stage.classList.toggle('editing', editing && !layout.settings.locked); stage.classList.toggle('locked', layout.settings.locked); stage.append(buildNode(maximizedId && getLeaf(maximizedId) ? getLeaf(maximizedId) : layout.tree)); root.append(stage);
    const manager = el('aside', 'sbmv-manager'); manager.hidden = !managerOpen; manager.setAttribute('aria-label', 'Strategy Builder multi-view layout controls'); if (managerOpen) buildManager(manager); root.append(manager); root.append(el('div', 'sbmv-status')); updateStatus(); focus(getLeaf(focusedId));
  }
  function change(fn) { checkpoint(); fn(); buildLayout(); persist(); }
  function open() { root.hidden = false; appWindow?.classList.add('sbmv-only'); button.setAttribute('aria-pressed', 'true'); button.textContent = 'Original Canvas'; readStored(); buildLayout(); if (!timer) timer = setInterval(() => { if (!root.hidden) views.forEach((view) => renderBody(view.body, view.data)); }, 1400); }
  function close() { root.hidden = true; appWindow?.classList.remove('sbmv-only'); managerOpen = false; button.setAttribute('aria-pressed', 'false'); button.textContent = 'Multi-View'; if (timer) { clearInterval(timer); timer = null; } }
  button.addEventListener('click', () => root.hidden ? open() : close());
  button.title = 'Open the reusable multi-viewport Strategy Builder layout';
  window.__ARDUPLAN_MULTI_VIEW__ = { open, close, getLayout: () => clone(layout), applyPreset, addSplit };

  // Multi-View is the primary Strategy Builder surface. The original canvas
  // remains the source mounted inside its viewports, but is not shown as a
  // second standalone screen on startup.
  const autoOpen = () => { if (root.hidden) open(); };
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', autoOpen, { once: true });
  else autoOpen();
})();
