/* Window actions for eligible tabs: own window, float, or split beside the other tabs. There is one live
 * copy at a time: the copy it moves from is unloaded only after the new one is ready. A tab is eligible
 * only if it can be rebuilt from its address and scroll position, holding nothing unsaved. */
(function () {
  'use strict';
  const ELIGIBLE = {
    'security-diagnostics': { title: 'Security → Diagnostics', src: './project-records/security.html' },
    'settings-connections': { title: 'Settings → Connections', src: './project-records/connections.html' },
    // Its launcher opens Trinity in a new window, as the docked tab's sandbox allows.
    spreadsheets: { title: 'Spreadsheets', src: './project-records/spreadsheets.html', popups: true }
  };
  // Where each eligible tab was, per work context, so a restart can put it back.
  const SAVED = 'workspace_pro_window_arrangement_v1';
  const CONTEXT = 'workspace_pro_active_work_context_v1';
  const SANDBOX = 'allow-scripts allow-same-origin allow-forms allow-modals allow-downloads';
  const VIEWS = ['window', 'float', 'left', 'right', 'top', 'bottom'];
  const STYLE = 'background:#1b1f24;color:#e6e8eb;border:1px solid #34383e;border-radius:6px;padding:4px 10px;cursor:pointer;font:12px system-ui,sans-serif;';
  // The installed desktop app refuses new windows (and may hand the address to another browser).
  const DESKTOP = /\bElectron\//.test(navigator.userAgent);
  const SPLITS = { left: 'Split left', right: 'Split right', top: 'Split above', bottom: 'Split below' };
  const UNBUILT = [['Link work context', 'Each work context keeps its own windows. Pin one to keep it across all of them.']];
  const tabs = {};
  let menu = null, openedFrom = null;

  const el = (tag, props, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };
  const button = (text, action, props) => {
    const b = el('button', { type: 'button', textContent: text, ...props });
    b.style.cssText = STYLE;
    b.addEventListener('click', action);
    return b;
  };
  // Anything unreadable or from another version counts as nothing saved.
  function saved() {
    try {
      const data = JSON.parse(localStorage.getItem(SAVED));
      if (data && data.v === 1 && data.contexts) return data;
    } catch (e) { /* damaged: start again */ }
    return { v: 1, contexts: {} };
  }
  const contextKey = () => localStorage.getItem(CONTEXT) || 'all';
  function remember(id, entry) {
    const data = saved(), key = contextKey();
    const views = data.contexts[key] || (data.contexts[key] = {});
    // A pinned view has one record for every work context.
    const pins = data.pins || (data.pins = {});
    if (entry && pins[id]) pins[id] = entry;
    else if (entry) views[id] = entry;
    else { delete views[id]; delete pins[id]; }
    localStorage.setItem(SAVED, JSON.stringify(data));
  }
  const pinned = (id) => Boolean(saved().pins?.[id]);
  function pin(id, on) {
    const data = saved(), tab = tabs[id], entry = { mode: tab.mode(), at: tab.view().at && tab.view().at(), top: tab.scroll() };
    const pins = data.pins || (data.pins = {});
    if (on) pins[id] = entry;
    else delete pins[id];
    localStorage.setItem(SAVED, JSON.stringify(data));
    if (!on) remember(id, entry);
  }
  const number = (value, fallback) => (Number.isFinite(value) ? value : fallback);
  // Put the scroll position back once the page is tall enough to hold it.
  function restore(win, y, tries) {
    win.scrollTo(0, y);
    if (tries && Math.abs(win.scrollY - y) > 1) setTimeout(() => restore(win, y, tries - 1), 100);
  }

  // One window name per tab, or a second tab would take over the first one's window.
  // A saved place on a monitor that is gone is pulled back onto a screen by the browser.
  function ownWindow(home, id, at) {
    const place = at ? `width=${number(at.w, 1100)},height=${number(at.h, 800)},left=${number(at.x, 0)},top=${number(at.y, 0)}` : 'width=1100,height=800';
    const child = window.open(home, 'swpOwnWindow-' + id, 'popup,' + place);
    return child && {
      mode: 'window',
      win: () => child,
      ready: () => child.location.href === home && child.document.readyState === 'complete',
      closed: () => child.closed,
      show: () => child.focus(),
      focus: () => child.focus(),
      close: () => { if (!child.closed) child.close(); }
    };
  }

  // A float or split view is a panel in this page, so it stays up while other tabs are used.
  function panelView(home, mode, title, dock, from, changed, popups) {
    const split = mode !== 'float';
    const view = el('iframe', { title: title + ', separate view', src: home });
    view.setAttribute('sandbox', popups ? SANDBOX + ' allow-popups allow-popups-to-escape-sandbox' : SANDBOX);
    view.style.cssText = 'flex:1;min-height:0;width:100%;border:0;background:#111215;';
    let small = false, large = false, hidden = false;
    // Position, floating size, and the share of the centre a split takes.
    const within = (value, low, high) => Math.min(Math.max(value, low), Math.max(low, high));
    let at = { x: number(from && from.x, Math.max(0, innerWidth - 580)), y: number(from && from.y, Math.max(0, innerHeight - 470)),
      w: number(from && from.w, 560), h: number(from && from.h, 420), split: within(number(from && from.split, 0.45), 0.2, 0.8), group: Boolean(!split && from && from.group) };
    let centreRect = null;
    const name = el('strong', { textContent: title });
    name.style.cssText = 'flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;';
    const head = el('div', {}, name);
    if (!split) {
      head.append(
        button('–', () => { small = !small; place(); }, { ariaLabel: 'Minimize' }),
        button('▢', () => { large = !large; small = false; place(); }, { ariaLabel: 'Maximize' }));
    }
    const strip = el('span', {});
    strip.style.cssText = 'display:flex;gap:4px;';
    head.prepend(strip);
    head.append(button('Dock', dock));
    head.style.cssText = 'display:flex;gap:8px;align-items:center;padding:4px 8px;background:#1b1f24;color:#e6e8eb;font:12px system-ui,sans-serif;' + (split ? '' : 'cursor:move;touch-action:none;');
    const box = el('div', { id: 'swpFloat' }, head, view);
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', title);
    const base = 'position:fixed;z-index:8500;display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box;background:#14171b;border:1px solid #34383e;';
    box.style.cssText = base + 'left:0;top:0;width:560px;height:420px;visibility:hidden;';
    document.body.append(box);

    // The area the other tabs use; a split takes its space from it.
    const area = () => document.querySelector('main.ce-body > section.flex-1.min-w-0');
    const release = () => ['margin-left', 'margin-right', 'margin-top', 'max-height', 'min-height'].forEach((p) => area().style.removeProperty(p));
    function place() {
      if (split) {
        release();
        const centre = area(), r = centre.getBoundingClientRect();
        const across = mode === 'left' || mode === 'right';
        centreRect = r;
        const size = Math.round((across ? r.width : r.height) * at.split);
        // Its height is fixed by the shell, so a top or bottom split has to cap it; a margin alone would not.
        if (across) centre.style[mode === 'left' ? 'marginLeft' : 'marginRight'] = size + 'px';
        else {
          // The shell also sets a minimum height, which would otherwise win over the cap.
          centre.style.setProperty('min-height', '0', 'important');
          centre.style.setProperty('max-height', r.height - size + 'px', 'important');
          if (mode === 'top') centre.style.marginTop = size + 'px';
        }
        const left = mode === 'right' ? r.right - size : r.left;
        const top = mode === 'bottom' ? r.bottom - size : r.top;
        box.style.cssText = base + `left:${left}px;top:${top}px;width:${across ? size : r.width}px;height:${across ? r.height : size}px;`;
        return;
      }
      view.style.display = small ? 'none' : 'block';
      grip.style.display = small || large ? 'none' : 'block';
      const unseen = hidden ? 'visibility:hidden;' : '';
      if (large) {
        box.style.cssText = base + unseen + 'left:8px;top:8px;right:8px;bottom:8px;border-radius:10px;';
        return;
      }
      const width = Math.min(at.w, innerWidth), height = small ? 36 : Math.min(at.h, innerHeight);
      at = { ...at, x: within(at.x, 0, innerWidth - width), y: within(at.y, 0, innerHeight - height) };
      box.style.cssText = base + unseen + `left:${at.x}px;top:${at.y}px;width:${width}px;height:${height}px;border-radius:10px;box-shadow:0 12px 40px rgba(0,0,0,.5);`;
    }
    if (!split) {
      head.addEventListener('pointerdown', (e) => {
        if (large || e.target.closest('button')) return;
        const from = { x: e.clientX - at.x, y: e.clientY - at.y };
        head.setPointerCapture(e.pointerId);
        head.onpointermove = (m) => { at = { ...at, x: m.clientX - from.x, y: m.clientY - from.y }; place(); };
        head.onpointerup = () => {
          head.onpointermove = null;
          // Dropped near an edge of the window, it sits flush against it.
          const edge = (value, last) => (value < 24 ? 0 : last - value < 24 ? last : value);
          at = { ...at, x: edge(at.x, innerWidth - box.offsetWidth), y: edge(at.y, innerHeight - box.offsetHeight) };
          place();
          changed();
        };
      });
    }
    // Resize: the free corner of a floating view, or the inner edge of a split.
    const grip = el('div', { tabIndex: 0, title: 'Drag or use the arrow keys to resize' });
    grip.dataset.resize = mode;
    grip.setAttribute('role', 'separator');
    grip.setAttribute('aria-label', 'Resize ' + title);
    const edgeStyle = {
      float: 'right:0;bottom:0;width:16px;height:16px;cursor:nwse-resize;background:linear-gradient(135deg,transparent 55%,#8b929c 55%,#8b929c 65%,transparent 65%,transparent 75%,#8b929c 75%,#8b929c 85%,transparent 85%);',
      left: 'right:0;top:0;bottom:0;width:6px;cursor:col-resize;background:#34383e;',
      right: 'left:0;top:0;bottom:0;width:6px;cursor:col-resize;background:#34383e;',
      top: 'left:0;right:0;bottom:0;height:6px;cursor:row-resize;background:#34383e;',
      bottom: 'left:0;right:0;top:0;height:6px;cursor:row-resize;background:#34383e;'
    };
    grip.style.cssText = 'position:absolute;z-index:1;touch-action:none;' + edgeStyle[mode];
    box.append(grip);
    // px and py are where the dragged edge now is, in page coordinates.
    const resizeTo = (px, py) => {
      if (!split) {
        at = { ...at, w: within(px - at.x, 320, innerWidth - at.x), h: within(py - at.y, 200, innerHeight - at.y) };
      } else if (centreRect) {
        const r = centreRect;
        const share = mode === 'left' ? (px - r.left) / r.width : mode === 'right' ? (r.right - px) / r.width
          : mode === 'top' ? (py - r.top) / r.height : (r.bottom - py) / r.height;
        at = { ...at, split: within(share, 0.2, 0.8) };
      }
      place();
    };
    // Where that edge is now.
    const corner = () => {
      const b = box.getBoundingClientRect();
      return { x: mode === 'right' ? b.left : b.right, y: mode === 'bottom' ? b.top : b.bottom };
    };
    grip.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const start = corner(), off = { x: e.clientX - start.x, y: e.clientY - start.y };
      grip.setPointerCapture(e.pointerId);
      grip.onpointermove = (m) => resizeTo(m.clientX - off.x, m.clientY - off.y);
      grip.onpointerup = () => { grip.onpointermove = null; changed(); };
    });
    grip.addEventListener('keydown', (e) => {
      const step = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key];
      if (!step) return;
      e.preventDefault();
      const now = corner();
      resizeTo(now.x + step[0], now.y + step[1]);
      changed();
    });

    let shown = false;
    return {
      mode,
      at: () => at,
      // A tab group shares one place and size, and shows one member at a time.
      grouped: (on) => { at = { ...at, group: on }; },
      state: () => ({ at, small, large }),
      arrange: (members, state, unseen) => {
        if (state) { at = { ...state.at }; small = state.small; large = state.large; }
        hidden = Boolean(unseen);
        name.style.visibility = members.length ? 'hidden' : '';
        strip.replaceChildren(...members);
        place();
      },
      win: () => view.contentWindow,
      ready: () => view.contentWindow.location.href === home && view.contentDocument.readyState === 'complete',
      closed: () => !box.isConnected,
      // The shell's side panels announce their own changes as a resize, so this covers them too.
      show: () => { place(); addEventListener('resize', place); shown = true; },
      focus: () => { small = false; place(); view.focus(); },
      close: () => {
        removeEventListener('resize', place);
        if (split && shown) release();
        box.remove();
      }
    };
  }

  // One per eligible tab, whether or not the tab has been opened yet.
  function control(id) {
    const title = ELIGIBLE[id].title, home = new URL(ELIGIBLE[id].src, location.href).href;
    let current = null, pending = null, timer = null, placeholder = null, top = 0;
    let frame = null, note = null, opener = null;

    const scroll = () => {
      // A window the user already closed has no scroll position left to read.
      if (current) return current.closed() ? top : current.win().scrollY;
      return frame ? frame.contentWindow.scrollY : top;
    };
    const say = (text) => { if (note) note.textContent = text; };
    const keep = () => current && remember(id, { mode: current.mode, at: current.at && current.at(), top });

    // A move still loading is dropped when a newer command arrives.
    function cancel() {
      if (!pending) return;
      clearInterval(pending.wait);
      pending.next.close();
      pending = null;
    }

    function move(mode, from) {
      if (pending && pending.next.mode === mode) return;
      cancel();
      if (current && current.mode === mode) { if (mode === 'float' && current.at().group) regroup(id); current.focus(); return; }
      say('');
      top = from ? number(from.top, 0) : scroll();
      const next = mode === 'window' ? ownWindow(home, id, from && from.screen) : panelView(home, mode, title, dock, from && from.at, keep, ELIGIBLE[id].popups);
      if (!next) {
        say('The browser blocked the new window. The tab is unchanged.');
        return;
      }
      let waited = 0;
      // Polled because a new window's load event is not dependable from here.
      const wait = setInterval(() => {
        const failed = next.closed() || (waited += 100) >= 10000;
        if (!failed && !next.ready()) return;
        clearInterval(wait);
        pending = null;
        if (failed) {
          next.close();
          say('The new view did not load. Nothing was moved.');
          return;
        }
        take(next);
      }, 100);
      pending = { next, wait };
    }

    // Only now that the new copy is ready is the old one unloaded.
    function take(next) {
      clearInterval(timer);
      const moving = current;
      current = next;
      if (moving) moving.close();
      else if (frame) unload();
      // Every split takes its space from the same area, so only one tab is split at a time.
      if (SPLITS[next.mode]) Object.keys(tabs).forEach((other) => { if (other !== id && SPLITS[tabs[other].mode()]) tabs[other].dock(); });
      next.show();
      regroup(next.at && next.at().group ? id : null);
      restore(next.win(), top, 20);
      if (opener) opener.hidden = next.mode === 'window';
      next.focus();
      keep();
      withdraw(id);
      // The page needs a moment to reach the saved position before it is read back.
      let settle = 8;
      timer = setInterval(() => {
        if (next.closed()) return dock();
        if (settle && (settle -= 1)) return undefined;
        const y = next.win().scrollY;
        if (y !== top) { top = y; keep(); }
        return undefined;
      }, 300);
    }

    function unload() {
      frame.src = 'about:blank';
      frame.style.display = 'none';
      placeholder = el('div', { id: 'swpDetached' },
        el('p', { textContent: 'This tab is open in a separate view.' }),
        button('Show window', () => current.focus()), ' ', button('Bring it back', dock));
      placeholder.style.cssText = 'padding:40px;text-align:center;color:#e6e8eb;font:13px system-ui,sans-serif;';
      frame.before(placeholder);
    }

    function dock() {
      cancel();
      remember(id, null);
      withdraw(id);
      if (!current) return;
      clearInterval(timer);
      const y = scroll();
      current.close();
      current = null;
      top = y;
      regroup();
      if (!frame) return;
      opener.hidden = false;
      placeholder.remove();
      placeholder = null;
      const back = frame;
      back.addEventListener('load', () => restore(back.contentWindow, y, 20), { once: true });
      back.src = home;
      back.style.display = 'block';
      back.focus();
    }

    function bind(next) {
      frame = next;
      frame.dataset.swpDetach = 'ready';
      note = el('span', { id: 'swpDetachNote' });
      opener = button('Open in its own window', () => move('window'), { id: 'swpDetach' });
      const more = button('Window ▾', () => {
        const r = more.getBoundingClientRect();
        showMenu(id, r.left, r.bottom + 4);
      }, { id: 'swpWindowMenu' });
      const bar = el('div', {}, opener, more, note);
      bar.style.cssText = 'display:flex;gap:10px;align-items:center;padding:6px 10px;background:#14171b;color:#9ca3af;font:12px system-ui,sans-serif;';
      if (DESKTOP) {
        opener.disabled = true;
        note.textContent = 'A separate window is not available in the desktop app yet.';
      }
      frame.before(bar);
      // The tab was opened while its view is elsewhere: it must not load a second copy.
      if (current) {
        opener.hidden = current.mode === 'window';
        unload();
      }
    }

    // Its own window goes to the monitor after the one it is on. Only a browser that can list them can do this.
    function toMonitor() {
      // Opened first, while the click still counts, or the browser would block the window.
      move('window');
      if (!current && !pending) return;
      window.getScreenDetails().then(({ screens }) => {
        let waited = 0;
        const wait = setInterval(() => {
          waited += 100;
          if (!current || current.mode !== 'window' || pending) {
            if (waited >= 10000 || !pending) clearInterval(wait);
            return;
          }
          clearInterval(wait);
          const child = current.win();
          const here = screens.findIndex((s) => child.screenX >= s.availLeft && child.screenX < s.availLeft + s.availWidth
            && child.screenY >= s.availTop && child.screenY < s.availTop + s.availHeight);
          const next = screens[(here + 1) % screens.length];
          // Size first: a resize straight after a move puts the window back where it was.
          child.resizeTo(Math.min(1100, next.availWidth), Math.min(800, next.availHeight));
          child.moveTo(next.availLeft, next.availTop);
          say('');
          current.focus();
        }, 100);
      }, () => say('Placing windows was not allowed. Drag the window to the other screen yourself.'));
    }

    // A reloaded Workspace Pro would mount a second copy, so the other window does not outlive this one.
    window.addEventListener('pagehide', () => { if (current) current.close(); });
    return { move, toMonitor, dock, bind, keep, scroll, title, view: () => current, mode: () => current && current.mode, busy: () => Boolean(pending) };
  }

  // Floating tabs that asked to share one window. The front one is shown; the others stay loaded behind it.
  let front = null;
  const floating = (id) => tabs[id].mode() === 'float';
  const members = () => Object.keys(tabs).filter((id) => floating(id) && tabs[id].view().at().group);
  function regroup(show) {
    const group = members();
    // Another member may still be loading, as after a restart: wait for it before deciding it is alone.
    if (group.length < 2 && Object.keys(tabs).some((id) => tabs[id].busy())) return;
    if (group.length < 2) {
      Object.keys(tabs).filter(floating).forEach((id) => {
        const view = tabs[id].view();
        if (view.at().group) { view.grouped(false); tabs[id].keep(); }
        view.arrange([]);
      });
      front = null;
      return;
    }
    const was = group.includes(front) ? front : group[0];
    front = group.includes(show) ? show : was;
    // Switching takes the place and size the group had; a newly shown member keeps its own.
    const state = show && show !== was ? tabs[was].view().state() : null;
    group.forEach((id) => {
      const strip = group.map((other) => {
        const b = button(tabs[other].title, () => { regroup(other); tabs[other].view().focus(); });
        b.dataset.groupTab = other;
        b.setAttribute('aria-pressed', String(other === front));
        if (other === front) b.style.borderColor = '#8b929c';
        return b;
      });
      tabs[id].view().arrange(strip, id === front ? state : null, id !== front);
    });
    tabs[front].keep();
  }
  const partner = (id) => Object.keys(tabs).find((other) => other !== id && floating(other));
  function joinGroup(id) {
    const other = partner(id), view = tabs[other].view();
    view.grouped(true);
    tabs[other].keep();
    const place = { ...view.at(), group: true };
    if (!floating(id)) {
      front = other;
      tabs[id].move('float', { at: place, top: tabs[id].scroll() });
      return;
    }
    tabs[id].view().arrange([], { at: place, small: false, large: false });
    front = id;
    regroup(id);
  }
  function leaveGroup(id) {
    const view = tabs[id].view(), at = view.at();
    view.grouped(false);
    // Offset so it does not sit exactly over the ones it left.
    view.arrange([], { at: { ...at, x: at.x > 40 ? at.x - 40 : at.x + 40, y: at.y > 40 ? at.y - 40 : at.y + 40, group: false }, small: false, large: false });
    tabs[id].keep();
    regroup();
  }

  // One saved layout: where each open tab is, and where its own window sits.
  function saveLayout() {
    const data = saved();
    data.layout = {};
    Object.keys(tabs).filter((id) => tabs[id].mode()).forEach((id) => {
      const tab = tabs[id], view = tab.view(), win = tab.mode() === 'window' && view.win();
      data.layout[id] = { mode: tab.mode(), at: view.at && view.at(), top: tab.scroll(),
        screen: win ? { x: win.screenX, y: win.screenY, w: win.innerWidth, h: win.innerHeight } : undefined };
    });
    localStorage.setItem(SAVED, JSON.stringify(data));
  }
  function applyLayout() {
    const layout = saved().layout || {};
    let opened = false;
    Object.keys(tabs).forEach((id) => {
      const entry = layout[id], tab = tabs[id];
      withdraw(id);
      // Docked first, so it opens again at the saved place rather than staying where it is.
      tab.dock();
      if (!entry || !VIEWS.includes(entry.mode)) return;
      // A browser opens one window per click; any further one is offered with its own button.
      if (entry.mode === 'window' && (opened || DESKTOP)) { offer(id, entry); return; }
      opened = opened || entry.mode === 'window';
      tab.move(entry.mode, entry);
    });
  }

  const offers = {};
  function withdraw(id) {
    if (!offers[id]) return;
    offers[id].remove();
    delete offers[id];
  }
  // A browser only opens a window on a click, so a saved separate window is offered instead.
  function offer(id, entry) {
    if (offers[id] || DESKTOP) return;
    const box = el('div', { id: 'swpRestore' },
      el('span', { textContent: `${ELIGIBLE[id].title} was open in its own window.` }),
      button('Reopen', () => tabs[id].move('window', entry)),
      button('Dismiss', () => { remember(id, null); withdraw(id); }));
    box.style.cssText = `position:fixed;right:16px;bottom:${44 + Object.keys(offers).length * 56}px;` + 'z-index:8600;display:flex;gap:10px;align-items:center;padding:10px 12px;background:#14171b;color:#e6e8eb;border:1px solid #34383e;border-radius:8px;font:12px system-ui,sans-serif;';
    offers[id] = box;
    document.body.append(box);
  }

  // Put each tab where this work context left it. A context that never saved anything changes nothing.
  function apply() {
    const data = saved(), views = data.contexts[contextKey()];
    Object.keys(ELIGIBLE).forEach((id) => {
      withdraw(id);
      const pin = data.pins?.[id], tab = tabs[id];
      // A pinned view that is already open is left exactly as it is.
      if (pin && tab.mode()) return;
      if (!views && !pin) return;
      const entry = pin || views[id];
      if (!entry) {
        // Nothing saved for this tab here: dock it without writing over another context's record.
        if (tab.mode()) tab.dock();
      } else if (VIEWS.includes(entry.mode) && entry.mode !== tab.mode()) {
        if (entry.mode === 'window') offer(id, entry);
        else tab.move(entry.mode, entry);
      }
    });
  }

  function closeMenu() {
    if (!menu) return;
    menu.remove();
    menu = null;
  }
  function showMenu(id, x, y) {
    closeMenu();
    openedFrom = document.activeElement;
    const tab = tabs[id];
    menu = el('div', { id: 'swpMenu' });
    menu.setAttribute('role', 'menu');
    const item = (text, action, off, why) => {
      const b = button(text, () => { closeMenu(); action(); }, { disabled: Boolean(off), title: why || '' });
      b.setAttribute('role', 'menuitem');
      b.style.cssText += 'text-align:left;border:0;' + (off ? 'opacity:.45;cursor:default;' : '');
      menu.append(b);
    };
    item('Open in its own window', () => tab.move('window'), !tab || DESKTOP, DESKTOP ? 'Not available in the desktop app yet.' : '');
    item('Float', () => tab.move('float'), !tab);
    Object.entries(SPLITS).forEach(([side, text]) => item(text, () => tab.move(side), !tab));
    item('Bring it back', () => tab.dock(), !tab || !(tab.mode() || tab.busy()));
    const cannot = DESKTOP ? 'Not available in the desktop app yet.'
      : !window.getScreenDetails ? 'This browser cannot place windows on another monitor.'
        : !window.screen.isExtended ? 'Only one monitor is connected.' : '';
    item('Move to monitor', () => tab.toMonitor(), !tab || cannot, cannot);
    const inGroup = tab && floating(id) && members().includes(id);
    if (inGroup) item('Leave tab group', () => leaveGroup(id), false);
    else item('Move to tab group', () => joinGroup(id), !tab || !partner(id), tab && !partner(id) ? 'Float another tab first.' : '');
    const open = tab && tab.mode();
    item(open && pinned(id) ? 'Unpin' : 'Pin across work contexts', () => pin(id, !pinned(id)), !open, open ? '' : 'Open it in a view first.');
    const someOpen = Object.keys(tabs).some((other) => tabs[other].mode());
    item('Save window layout', saveLayout, !someOpen, someOpen ? '' : 'Open a tab in a view first.');
    const layout = Object.keys(saved().layout || {}).length;
    item('Apply saved layout', applyLayout, !layout, layout ? '' : 'No layout saved yet.');
    UNBUILT.forEach(([text, why]) => item(text, () => {}, true, why));
    if (!tab) menu.append(el('small', { textContent: 'This tab cannot be moved: it may hold unsaved work or has not been checked.' }));
    menu.style.cssText = `position:fixed;z-index:9500;left:${x}px;top:${y}px;display:flex;flex-direction:column;width:230px;padding:6px;background:#1b1f24;color:#9ca3af;border:1px solid #34383e;border-radius:8px;font:12px system-ui,sans-serif;`;
    document.body.append(menu);
    const r = menu.getBoundingClientRect();
    menu.style.left = Math.max(0, Math.min(x, innerWidth - r.width)) + 'px';
    menu.style.top = Math.max(0, Math.min(y, innerHeight - r.height)) + 'px';
    const first = menu.querySelector('button:not([disabled])');
    if (first) first.focus();
  }

  document.addEventListener('contextmenu', (e) => {
    const target = e.target.closest && e.target.closest('.wp-app-tab[data-workspace-pro-app]');
    if (!target) return;
    e.preventDefault();
    showMenu(target.dataset.workspaceProApp, e.clientX, e.clientY);
  });
  document.addEventListener('pointerdown', (e) => { if (menu && !menu.contains(e.target)) closeMenu(); });
  document.addEventListener('keydown', (e) => {
    if (!menu) return;
    if (e.key === 'Escape') {
      closeMenu();
      if (openedFrom && openedFrom.isConnected) openedFrom.focus();
      return;
    }
    const items = [...menu.querySelectorAll('button:not([disabled])')];
    const at = items.indexOf(document.activeElement);
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: items.length - 1 }[e.key];
    if (to === undefined || !items.length) return;
    e.preventDefault();
    items[(to + items.length) % items.length].focus();
  });

  Object.keys(ELIGIBLE).forEach((id) => { tabs[id] = control(id); });
  const scan = () => Object.entries(ELIGIBLE).forEach(([id, app]) => {
    const frame = document.querySelector(`iframe[title="${app.title} application"]:not([data-swp-detach])`);
    if (frame) tabs[id].bind(frame);
  });
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  scan();
  window.addEventListener('swp:work-context-changed', apply);
  // A split needs the shell's content area, which is drawn after this script runs.
  let tries = 50;
  const start = setInterval(() => {
    tries -= 1;
    if (!document.querySelector('main.ce-body > section.flex-1.min-w-0') && tries) return;
    clearInterval(start);
    apply();
  }, 200);
})();
