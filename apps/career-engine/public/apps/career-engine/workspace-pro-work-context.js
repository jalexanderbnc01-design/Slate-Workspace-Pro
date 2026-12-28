/* Work Context Switcher: choose the active context and say which Slate projects belong to it.
 * Contexts are Business Profiles; the rules live in project-records/records.js (SlateContext). */
(() => {
  const C = window.SlateContext;
  if (!C) return;
  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };
  const field = 'background:#1b1f24;color:#e6e8eb;border:1px solid #34383e;border-radius:6px;padding:5px 8px;font:12px inherit';

  const select = el('select', { id: 'swpContextSelect', title: 'Active work context' });
  const manage = el('button', { id: 'swpContextManage', type: 'button', textContent: 'Contexts' });
  select.style.cssText = manage.style.cssText = field;
  select.setAttribute('aria-label', 'Work context');
  // Apps that follow the context. Everything else says that it does not.
  const FILTERED = ['general-knowledge', 'meetings', 'work-orders', 'construction', 'quality-safety', 'timesheets', 'document-control', 'human-core'];
  const notice = el('span', { id: 'swpContextNotice', textContent: 'Not filtered by context: shows everything', hidden: true });
  notice.style.cssText = 'color:#e5b45a;font-size:11px';
  const bar = el('div', { id: 'swpContextBar' }, notice, select, manage);
  function drawNotice() {
    const tab = document.querySelector('.wp-app-tab[aria-selected="true"]');
    // Contracts & Opportunities follows the context; the employment listings on the same tab do not.
    const opportunities = document.getElementById('workspace-pro-opportunities-host');
    const follows = tab && (FILTERED.includes(tab.dataset.workspaceProApp)
      || (tab.dataset.workspaceProApp === 'jobs' && Boolean(opportunities && opportunities.offsetParent)));
    const hide = !C.active().id || !tab || !tab.offsetParent || follows;
    if (notice.hidden !== hide) notice.hidden = hide;
  }
  bar.style.cssText = 'display:flex;gap:6px;align-items:center';

  function drawSelect() {
    const now = C.active();
    select.replaceChildren(el('option', { value: '', textContent: 'All work' }),
      ...C.list().map((c) => el('option', { value: c.id, textContent: `${c.name} · ${C.TYPES[c.type]}` })));
    if (now.state === 'unavailable') select.append(el('option', { value: now.id, textContent: 'Context unavailable' }));
    select.value = now.id || '';
  }
  function use(id) {
    if (id) localStorage.setItem(C.ACTIVE_KEY, id);
    else localStorage.removeItem(C.ACTIVE_KEY);
    drawSelect();
    drawNotice();
    window.dispatchEvent(new CustomEvent('swp:work-context-changed', { detail: C.active() }));
  }
  select.addEventListener('change', () => use(select.value));

  const dialog = el('dialog', { id: 'swpContextDialog' });
  dialog.style.cssText = 'background:#14171b;color:#e6e8eb;border:1px solid #34383e;border-radius:10px;padding:18px;width:min(520px,92vw);font-size:13px';
  let chosen = '';

  function drawDialog(message = '') {
    const contexts = C.list();
    if (!contexts.some((c) => c.id === chosen)) chosen = C.active().state === 'ok' ? C.active().id : (contexts[0] || {}).id || '';
    const name = el('input', { id: 'swpContextName', placeholder: 'Context name' });
    const type = el('select', { id: 'swpContextType' }, ...Object.entries(C.TYPES).map(([value, textContent]) => el('option', { value, textContent })));
    const add = el('button', { id: 'swpContextAdd', type: 'button', textContent: 'Add context' });
    const which = el('select', { id: 'swpContextWhich' }, ...contexts.map((c) => el('option', { value: c.id, textContent: c.name })));
    which.value = chosen;
    const close = el('button', { id: 'swpContextClose', type: 'button', textContent: 'Close' });
    [name, type, add, which, close].forEach((n) => { n.style.cssText = field; });
    const status = el('p', { textContent: message });
    status.setAttribute('role', 'status');
    // The shell itself makes no server calls, so projects are assigned in a record page, like other project edits.
    const projects = el('iframe', { id: 'swpContextFrame', title: 'Projects in this context', src: `./project-records/contexts.html?context=${encodeURIComponent(chosen)}` });
    projects.style.cssText = 'width:100%;height:220px;border:0';

    add.addEventListener('click', () => {
      const profiles = window.__SWP_PROFILES__;
      if (!name.value.trim() || !profiles) { status.textContent = 'Enter a name for the context.'; return; }
      const made = profiles.createProfile({ displayName: name.value.trim() });
      const saved = made.ok && profiles.updateProfile(made.profile.id, { ...made.profile, typeSpecific: { ...made.profile.typeSpecific, workContextType: type.value } });
      if (!saved || !saved.ok) { status.textContent = made.error || (saved && saved.error) || 'The context could not be saved.'; return; }
      chosen = made.profile.id;
      drawSelect();
      drawDialog('Context added. Tick its projects, then save.');
    });
    which.addEventListener('change', () => { chosen = which.value; drawDialog(); });
    close.addEventListener('click', () => dialog.close());

    const row = (...nodes) => { const d = el('div', {}, ...nodes); d.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin:10px 0'; return d; };
    dialog.replaceChildren(
      el('h2', { textContent: 'Work contexts', style: 'margin:0;font-size:16px' }),
      el('p', { textContent: 'A context limits the project pages to its own projects. It is not a sign-in or a security boundary.', style: 'color:#9ca3af' }),
      row(name, type, add),
      ...(contexts.length ? [row(el('span', { textContent: 'Projects in' }), which), projects] : []),
      ...(contexts.length ? [humanCore()] : []),
      status, row(close));
  }
  // Human Core records carry no context, so they belong to one context or stay in All work only.
  function humanCore() {
    const box = el('input', { type: 'checkbox', id: 'swpContextHumanCore', checked: C.owners()['human-core'] === chosen });
    box.addEventListener('change', () => {
      const next = C.owners();
      if (box.checked) next['human-core'] = chosen;
      else delete next['human-core'];
      localStorage.setItem(C.SOURCES_KEY, JSON.stringify(next));
    });
    const label = el('label', {}, box, ' Human Core records belong to this context');
    label.style.cssText = 'display:block;margin:10px 0';
    return label;
  }
  manage.addEventListener('click', () => { drawDialog(); if (!dialog.open) dialog.showModal(); });

  // The shell redraws its top bar, so put the switcher back whenever it is missing.
  function mount() {
    if (!dialog.isConnected) document.body.append(dialog);
    if (bar.isConnected) { drawNotice(); return; }
    const anchor = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Session Log');
    if (anchor) { anchor.parentElement.insertBefore(bar, anchor); drawSelect(); drawNotice(); }
  }
  new MutationObserver(mount).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-selected'] });
  mount();
})();
