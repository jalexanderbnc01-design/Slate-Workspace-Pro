/* Widget Library: XELIME's panels as widgets inside the XELIME tab.
   The original element is never moved or copied. It is positioned where it already lives by an inline
   style that is removed on close; the title bar and resize grip are separate elements beside it. */
(() => {
  const SAVED = 'workspace_pro_widgets_v1';
  const APP = 'xcms';
  const CARDS = [['Timeline', 'schedule'], ['Career Files', 'files'], ['Attention', 'mail'], ['Capabilities', 'caps'], ['Building', 'task'],
    ['Quick Action', 'quick'], ['Health', 'healthrun'], ['Promotion', 'promo'], ['AI Providers', 'ai']];
  // One section showing one sub-tab at a time, so these six share one widget.
  const VIEWS = ['Career Overview', 'Career Paths', 'Job Opportunities', 'Skills Matrix', 'Portfolio Manager', 'Freelance & XELIME'];
  const PROFILE = 'Active Draftsman Profile';
  const SYSTEM_WIDGETS = new Map([['Notes', 'notes']]);
  const NAMES = [...CARDS.map(([name]) => name), ...VIEWS, PROFILE, ...SYSTEM_WIDGETS.keys()];
  const slotOf = (name) => VIEWS.includes(name) ? 'career' : name;

  const frame = () => document.querySelector('iframe[title="XELIME System Workspace"]');
  const section = () => {
    const host = frame()?.parentElement?.parentElement;
    return host && [...host.children].find((c) => c.textContent.includes('XELIME Career Management System'));
  };
  const subTab = (name) => [...(section()?.querySelectorAll('button') || [])].find((b) => b.textContent.trim() === name);
  const target = (name) => {
    if (VIEWS.includes(name)) return section() || null;
    if (name === PROFILE) return document.querySelector('#profile-editor-card');
    if (name === 'Notes') {
      const heading = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')]
        .find((element) => element.textContent.trim().toLowerCase() === 'workspace notes notepad');
      const card = heading?.closest('div.bg-slate-900.border.border-slate-800.rounded') || null;
      if (card) card.dataset.swpWidgetTarget = 'Notes';
      return card;
    }
    return frame()?.contentDocument?.querySelector('.dashboard > article.' + CARDS.find(([n]) => n === name)[1]) || null;
  };
  const shown = (element) => {
    if (!element?.isConnected || !element.getClientRects().length) return false;
    const host = element.ownerDocument === document ? null : frame();
    return !host || host.getClientRects().length > 0;
  };

  const read = () => {
    try { const data = JSON.parse(localStorage.getItem(SAVED)); return data && typeof data === 'object' ? data : {}; } catch { return {}; }
  };
  let saved = read();
  const persist = () => { try { localStorage.setItem(SAVED, JSON.stringify(saved)); } catch { /* storage full or blocked: keep working */ } };

  const open = {};
  let z = 1000;

  const make = (doc, tag, props, css) => {
    const element = Object.assign(doc.createElement(tag), props);
    element.style.cssText = css;
    return element;
  };

  function release(widget) {
    restoreNotesHost(widget);
    if (widget.element) {
      if (widget.style === null) widget.element.removeAttribute('style');
      else widget.element.setAttribute('style', widget.style);
    }
    widget.bar?.remove();
    widget.grip?.remove();
    widget.element = widget.bar = widget.grip = null;
  }

  function hideNotesHost(widget) {
    if (widget.name !== 'Notes' || !widget.element) return;
    const host = widget.element.closest('main.ce-body');
    if (!host) return;
    if (!widget.notesHost) {
      widget.notesHost = host;
      widget.notesHostStyle = host.getAttribute('style');
    }
    host.style.visibility = 'hidden';
    widget.element.style.visibility = 'visible';
  }

  function restoreNotesHost(widget) {
    if (!widget.notesHost) return;
    if (widget.notesHostStyle === null) widget.notesHost.removeAttribute('style');
    else widget.notesHost.setAttribute('style', widget.notesHostStyle);
    widget.notesHost = null;
    widget.notesHostStyle = null;
  }

  function place(widget) {
    const { element, bar, grip } = widget;
    const view = element.ownerDocument.defaultView;
    const entry = saved[widget.slot];
    // Kept on screen even if the window has shrunk since it was saved.
    const x = Math.max(0, Math.min(entry.x, view.innerWidth - 80));
    // In Workspace Pro's own page a widget stays below the tabs, so navigation is never covered.
    const nav = view === window ? element.parentElement?.closest('section')?.getBoundingClientRect().top || 0 : 0;
    const y = Math.max(nav + 26, Math.min(entry.y, view.innerHeight - 40));
    Object.assign(element.style, {
      position: 'fixed', left: x + 'px', top: y + 'px', width: entry.w + 'px', height: entry.h + 'px',
      margin: '0', overflow: 'auto', boxSizing: 'border-box', zIndex: widget.z
    });
    Object.assign(bar.style, { left: x + 'px', top: (y - 26) + 'px', width: entry.w + 'px', zIndex: widget.z });
    Object.assign(grip.style, { left: (x + entry.w - 14) + 'px', top: (y + entry.h - 14) + 'px', zIndex: widget.z + 1, display: entry.pin ? 'none' : 'block' });
    bar.style.cursor = entry.pin ? 'default' : 'move';
  }

  function front(widget) {
    widget.z = z += 2;
    if (widget.element) place(widget);
  }

  function drag(widget, handle, apply) {
    handle.addEventListener('pointerdown', (event) => {
      if (event.target.closest('button') || saved[widget.slot].pin) return;
      event.preventDefault();
      front(widget);
      const entry = saved[widget.slot];
      const box = widget.element.getBoundingClientRect();
      const start = { px: event.clientX, py: event.clientY, x: box.left, y: box.top, w: entry.w, h: entry.h };
      handle.setPointerCapture(event.pointerId);
      const move = (e) => { apply(entry, start, e.clientX - start.px, e.clientY - start.py); place(widget); };
      const up = () => {
        handle.removeEventListener('pointermove', move);
        handle.removeEventListener('pointerup', up);
        persist();
      };
      handle.addEventListener('pointermove', move);
      handle.addEventListener('pointerup', up);
    });
  }

  function attach(widget, element) {
    const doc = element.ownerDocument;
    const view = doc.defaultView;
    const rect = element.getBoundingClientRect();
    widget.element = element;
    widget.style = element.getAttribute('style');
    if (!Number.isFinite(saved[widget.slot].w)) {
      const card = doc !== document;
      const w = card ? rect.width : Math.min(900, view.innerWidth - 48);
      const h = card ? rect.height : Math.min(560, view.innerHeight - 120);
      Object.assign(saved[widget.slot], {
        x: card ? rect.left : 24, y: card ? Math.min(rect.top, view.innerHeight - h - 8) : 90, w: Math.round(w), h: Math.round(h)
      });
      persist();
    }
    // Only the wrapper: a solid backing so the panel stays readable over what is underneath.
    element.style.backgroundColor = '#12151a';
    element.style.boxShadow = '0 12px 40px rgba(0,0,0,.55)';
    hideNotesHost(widget);

    const bar = make(doc, 'div', { className: 'swp-widget-bar' },
      'position:fixed;height:26px;display:flex;align-items:center;gap:6px;padding:0 6px;box-sizing:border-box;background:#1f242b;color:#e6e8eb;border:1px solid #3a414a;border-radius:8px 8px 0 0;font:12px system-ui,sans-serif;touch-action:none;user-select:none;');
    bar.dataset.widgetBar = widget.name;
    const small = 'border:0;background:transparent;color:inherit;font:12px system-ui,sans-serif;cursor:pointer;padding:2px 6px;';
    const pin = make(doc, 'button', { type: 'button', textContent: saved[widget.slot].pin ? 'Pinned' : 'Pin' }, small);
    pin.setAttribute('aria-label', 'Pin');
    pin.setAttribute('aria-pressed', String(!!saved[widget.slot].pin));
    pin.addEventListener('click', () => {
      const entry = saved[widget.slot];
      entry.pin = !entry.pin;
      pin.textContent = entry.pin ? 'Pinned' : 'Pin';
      pin.setAttribute('aria-pressed', String(entry.pin));
      persist();
      place(widget);
    });
    const close = make(doc, 'button', { type: 'button', textContent: '✕' }, small);
    close.setAttribute('aria-label', 'Close');
    close.addEventListener('click', () => closeWidget(widget.slot));
    bar.append(make(doc, 'span', { textContent: widget.name }, 'flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;'), pin, close);

    const grip = make(doc, 'div', { className: 'swp-widget-grip', title: 'Resize' },
      'position:fixed;width:14px;height:14px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 50%,#8b95a1 50%);');
    widget.bar = bar;
    widget.grip = grip;
    drag(widget, bar, (entry, start, dx, dy) => { entry.x = Math.round(start.x + dx); entry.y = Math.round(start.y + dy); });
    drag(widget, grip, (entry, start, dx, dy) => { entry.w = Math.max(220, Math.round(start.w + dx)); entry.h = Math.max(120, Math.round(start.h + dy)); });
    doc.body.append(bar, grip);
    place(widget);
  }

  // Keeps each wrapper with its panel: React and the XELIME page replace or hide panels as they navigate.
  function sync() {
    Object.values(open).forEach((widget) => {
      const element = target(widget.name);
      if (widget.element && widget.element !== element) release(widget);
      if (!element) return;
      if (!widget.element) {
        if (VIEWS.includes(widget.name)) subTab(widget.name)?.click();
        if (!shown(element)) return;
        attach(widget, element);
      }
      hideNotesHost(widget);
      const visible = shown(widget.element);
      widget.bar.style.display = visible ? 'flex' : 'none';
      widget.grip.style.display = visible && !saved[widget.slot].pin ? 'block' : 'none';
    });
    // The user may pick another career sub-tab inside the widget; the widget takes that name.
    const career = open.career;
    if (career?.element) {
      // The sub-tabs carry no selected attribute: the chosen one is the one styled unlike all the others.
      const tabs = VIEWS.map((name) => [name, subTab(name)?.className]);
      const current = tabs.find(([, style]) => style && tabs.filter(([, other]) => other === style).length === 1)?.[0];
      if (current && current !== career.name) rename(career, current);
    }
    drawStates();
  }

  function rename(widget, name) {
    widget.name = name;
    if (widget.bar) {
      widget.bar.dataset.widgetBar = name;
      widget.bar.firstChild.textContent = name;
    }
    saved[widget.slot].name = name;
    persist();
  }

  let timer = null;
  const watch = () => {
    const needed = Object.keys(open).length > 0 || panel?.isConnected && !panel.hidden;
    if (needed && !timer) timer = setInterval(sync, 250);
    if (!needed && timer) { clearInterval(timer); timer = null; }
  };

  function openWidget(name) {
    const slot = slotOf(name);
    saved[slot] = { ...saved[slot], open: true, name };
    persist();
    const systemAppId = SYSTEM_WIDGETS.get(name);
    let widget = open[slot];
    const currentAppId = window.__SWP_SHELL__?.getStatus?.().activeAppId;
    if (!widget) {
      widget = open[slot] = {
        slot,
        name,
        z: z += 2,
        restoreAppId: systemAppId && currentAppId !== systemAppId ? currentAppId : 'general-knowledge'
      };
    }
    if (systemAppId) {
      if (currentAppId !== systemAppId) {
        window.__SWP_SHELL__?.activateApp?.(systemAppId, { scrollIntoView: true });
      }
    } else {
      window.__SWP_SHELL__?.activateApp?.(APP, { scrollIntoView: true });
    }
    if (widget.element) {
      if (widget.name !== name) {
        rename(widget, name);
        subTab(name)?.click();
      }
      front(widget);
    }
    watch();
    sync();
  }

  function closeWidget(slot) {
    const widget = open[slot];
    if (!widget) return;
    const restoreAppId = widget.name === 'Notes' ? widget.restoreAppId : null;
    release(widget);
    delete open[slot];
    saved[slot] = { ...saved[slot], open: false };
    persist();
    watch();
    drawStates();
    if (restoreAppId && window.__SWP_SHELL__?.getStatus?.().activeAppId === 'notes') {
      window.__SWP_SHELL__?.activateApp?.(restoreAppId, { scrollIntoView: true });
    }
  }

  let panel = null;
  const isActive = (name) => open[slotOf(name)]?.name === name;
  function stateOf(name) {
    // Unavailable only once the XELIME view is on screen and still has no such panel.
    const missing = SYSTEM_WIDGETS.has(name)
      ? false
      : shown(frame()) && frame().contentDocument?.readyState === 'complete' && (VIEWS.includes(name) ? !subTab(name) : !target(name));
    if (missing) return 'Unavailable';
    return isActive(name) ? 'Active' : 'Inactive';
  }
  function drawStates() {
    if (!panel || panel.hidden) return;
    NAMES.forEach((name) => {
      const row = panel.querySelector(`[data-widget="${name}"]`);
      const state = stateOf(name);
      const label = row.querySelector('[data-state]');
      const button = row.querySelector('button');
      if (label.textContent !== state) label.textContent = state;
      const text = state === 'Active' ? 'Focus' : 'Open';
      if (button.textContent !== text) button.textContent = text;
      button.disabled = state === 'Unavailable';
    });
  }

  function library() {
    if (panel?.isConnected) {
      panel.hidden = !panel.hidden;
    } else {
      panel = make(document, 'div', { id: 'swpWidgetLibrary' },
        'position:fixed;top:96px;right:16px;width:340px;max-height:calc(100vh - 120px);overflow:auto;z-index:100000;background:#171b20;color:#e6e8eb;border:1px solid #3a414a;border-radius:10px;box-shadow:0 18px 50px rgba(0,0,0,.6);font:13px system-ui,sans-serif;padding:10px;');
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-label', 'Widget Library');
      const head = make(document, 'div', {}, 'display:flex;align-items:center;gap:8px;margin-bottom:8px;');
      const close = make(document, 'button', { type: 'button', textContent: '✕' }, 'border:0;background:transparent;color:inherit;cursor:pointer;');
      close.setAttribute('aria-label', 'Close library');
      close.addEventListener('click', () => { panel.hidden = true; watch(); });
      head.append(make(document, 'strong', { textContent: 'Widget Library' }, 'flex:1;'), close);
      panel.append(head, make(document, 'div', { textContent: 'XELIME System panels and workspace actions.' }, 'color:#9aa3ae;font-size:11px;margin-bottom:6px;'));
      NAMES.forEach((name) => {
        const row = make(document, 'div', {}, 'display:flex;align-items:center;gap:8px;padding:5px 0;border-top:1px solid #262c34;');
        row.dataset.widget = name;
        const state = make(document, 'span', { textContent: 'Inactive' }, 'font-size:11px;color:#9aa3ae;');
        state.dataset.state = '';
        const button = make(document, 'button', { type: 'button', textContent: 'Open' }, 'min-width:56px;padding:3px 10px;border:1px solid #3a414a;border-radius:6px;background:#222830;color:inherit;cursor:pointer;');
        // The library gets out of the way of the widget it just opened.
        button.addEventListener('click', () => { panel.hidden = true; openWidget(name); });
        row.append(make(document, 'span', { textContent: name }, 'flex:1;'), state, button);
        panel.append(row);
      });
      document.body.append(panel);
    }
    watch();
    drawStates();
  }

  // Beside the Left Panel control. The header is redrawn by the app, so the button is put back if lost.
  function mountButton() {
    if (document.getElementById('swpWidgetLibraryButton')) return;
    const anchor = [...document.querySelectorAll('header button')].find((b) => b.textContent.trim() === 'Left Panel');
    if (!anchor) return;
    const button = Object.assign(document.createElement('button'), { id: 'swpWidgetLibraryButton', type: 'button', textContent: 'Widget Library' });
    button.className = anchor.className;
    button.addEventListener('click', library);
    anchor.parentElement.insertBefore(button, anchor);
  }

  function start() {
    mountButton();
    new MutationObserver(mountButton).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('swp-workspace-app-activated', (event) => {
      if (event.detail?.appId === 'notes' && !isActive('Notes')) openWidget('Notes');
    });
    Object.entries(saved).forEach(([slot, entry]) => {
      if (entry?.open && NAMES.includes(entry.name) && slotOf(entry.name) === slot) open[slot] = { slot, name: entry.name, z: z += 2 };
    });
    watch();
    if (window.__SWP_SHELL__?.getStatus?.().activeAppId === 'notes' && !isActive('Notes')) {
      window.setTimeout(() => openWidget('Notes'), 0);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
