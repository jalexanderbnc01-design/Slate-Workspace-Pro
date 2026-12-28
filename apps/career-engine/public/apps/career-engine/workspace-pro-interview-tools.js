/* Slate Workspace Pro — Interview Tools.
 * One frame (home/interview-tools.html, the original Home srcdoc) owned by the shell.
 * It is never moved in the DOM, which would reload it: it floats over whichever right
 * panel is current and is only shown or hidden. */
(() => {
  if (window.__SWP_INTERVIEW_TOOLS__) return;
  const HOME = 'workspace-pro-home';
  const KEY = 'swp_right_panels_v1';

  const host = document.createElement('div');
  host.id = 'swpInterviewTools';
  host.style.cssText = 'position:fixed;left:0;top:0;width:300px;height:400px;z-index:35;visibility:hidden;background:#0f0f0f';
  const frame = document.createElement('iframe');
  frame.title = 'Interview tools';
  frame.src = './home/interview-tools.html';
  frame.style.cssText = 'display:block;width:100%;height:100%;border:0';
  host.appendChild(frame);
  document.body.appendChild(host);

  // Moved unchanged from the Home page: show only the frame's own tools dock.
  function focusDock() {
    try {
      const d = frame.contentDocument; if (!d || !d.body) return;
      const rd = d.getElementById('rightDock'); if (!rd) return;
      if (!d.getElementById('toolsOnly')) {
        const st = d.createElement('style'); st.id = 'toolsOnly';
        st.textContent = 'html,body{margin:0!important;overflow:hidden!important;height:100%!important}#rightDock{position:static!important;width:100%!important;max-width:none!important;height:100%!important;min-height:0!important;border:0!important;transform:none!important}#workspaceLayout{display:grid!important;grid-template-columns:minmax(0,1fr)!important;grid-template-rows:minmax(0,1fr)!important;padding:0!important;gap:0!important;height:100%!important}#rightDock{grid-row:1!important;grid-column:1!important}';
        d.head.appendChild(st);
      }
      d.querySelectorAll('.doc-float').forEach((x) => x.style.removeProperty('display'));
      let el = rd;
      while (el && el !== d.body) {
        const p = el.parentElement; if (!p) break;
        Array.prototype.forEach.call(p.children, (c) => {
          if (c !== el && !(c.classList && c.classList.contains('doc-float'))) c.style.setProperty('display', 'none', 'important');
        });
        el = p;
      }
    } catch (e) { /* frame still loading */ }
  }
  frame.addEventListener('load', focusDock);
  setInterval(focusDock, 800);

  // A drag that starts on a panel edge must keep its pointer events while it crosses the frame.
  let dragging = false;
  const release = () => { dragging = false; host.style.pointerEvents = ''; };
  const watched = new WeakSet();
  const watchDrags = (doc) => {
    if (watched.has(doc)) return;
    watched.add(doc);
    // Only panel edges: a press on a card must still reach the card.
    doc.addEventListener('pointerdown', (e) => {
      if (!e.target.closest || !e.target.closest('.resizer,[id^="rsSplit"],[data-swp-split]')) return;
      dragging = true; host.style.pointerEvents = 'none';
    }, true);
    doc.addEventListener('pointerup', release, true);
    doc.addEventListener('pointercancel', release, true);
  };
  watchDrags(document);

  const shown = (el) => !!el && el.getClientRects().length > 0;

  const homeFrame = () => {
    const f = document.querySelector('iframe[src*="ui_wireframe_dashboard_in_center"]');
    if (!shown(f) || !f.contentDocument) return null;
    watchDrags(f.contentDocument);
    return f;
  };

  // A rectangle of the Home frame, in shell coordinates; null when one of Home's popovers covers it.
  const homeRect = (f, owner, r) => {
    const doc = f.contentDocument, o = f.getBoundingClientRect();
    const covered = [0.02, 0.2, 0.5].some((y) => [0.08, 0.5, 0.92].some((x) => {
      const at = doc.elementFromPoint(r.left + (r.right - r.left) * x, r.top + (r.bottom - r.top) * y);
      return at && !owner.contains(at);
    }));
    if (covered) return null;
    return { left: o.left + r.left, top: o.top + r.top, right: Math.min(o.left + r.right, o.right), bottom: Math.min(o.top + r.bottom, o.bottom) };
  };

  const homeTarget = () => {
    const f = homeFrame(); if (!f) return null;
    const doc = f.contentDocument;
    const panel = doc.getElementById('panel-r-menu');
    const pane = doc.querySelector('#panel-r-menu [data-swp-tool-pane="interview-tools"]');
    if (!pane || pane.hidden || panel.classList.contains('collapsed') || !shown(pane)) return null;
    return homeRect(f, pane, pane.getBoundingClientRect());
  };

  // Home's layout panel: sections 2 and 3, down to the bottom of the panel.
  const homeCardsTarget = () => {
    const f = homeFrame(); if (!f) return null;
    const doc = f.contentDocument;
    const panel = doc.getElementById('panel-r-side'), second = doc.getElementById('rsSecB'), all = doc.getElementById('rsSections');
    if (!panel || panel.classList.contains('collapsed') || !shown(second)) return null;
    const p = panel.getBoundingClientRect();
    return homeRect(f, panel, { left: p.left + 1, right: p.right, top: second.getBoundingClientRect().top, bottom: all.getBoundingClientRect().bottom });
  };

  // Every other tab gets the same two right panels as Home, as columns beside the app:
  // the application's own right panel where it has one, three sections where it does not,
  // and the tools panel on the far right. Nothing the app drew is moved.
  const saved = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
  const save = () => localStorage.setItem(KEY, JSON.stringify(saved));

  const style = document.createElement('style');
  style.textContent = `
    #swpSidePanel,#swpToolsColumn{order:10;flex:0 0 auto;align-self:flex-start;position:sticky;display:flex;flex-direction:column;box-sizing:border-box;background:#161616;border-left:1px solid #2a2a2a;color:#d4d4d8;overflow:hidden}
    #swpToolsColumn{order:11;width:300px}
    #swpSidePanel{width:240px;padding:12px 16px}
    aside.ce-panel-right[data-swp-docked]{display:block!important;visibility:visible!important;position:fixed!important;z-index:34;margin:0!important;border:0!important;box-sizing:border-box;min-width:0!important;max-width:none!important;overflow:auto!important;background:#161616!important;left:var(--swp-x)!important;top:var(--swp-y)!important;width:var(--swp-w)!important;height:var(--swp-h)!important}
    aside[data-swp-docked] > .ce-panel-header,aside[data-swp-docked] #wp-right-context-panel{display:none!important}
    aside[data-swp-docked] .wp-native-panel-hidden:not(.ce-panel-header):not(#wp-right-context-panel){display:block!important}
    aside[data-swp-docked] > div{padding:6px!important}
    aside[data-swp-docked] .ce-shelf-card{padding:8px}
    aside[data-swp-docked] .ce-shelf-card *{white-space:normal!important;min-width:0}
    aside[data-swp-docked] .ce-shelf-card .flex{flex-wrap:wrap;row-gap:4px}
    #swpSidePanel.swp-closed,#swpToolsColumn.swp-closed{width:36px;padding:8px 4px}
    #swpSidePanel.swp-closed > :not(.swp-head),#swpToolsColumn.swp-closed > :not(.swp-head){display:none}
    .swp-head button{width:100%;height:28px;border:1px solid #1f2937;border-radius:6px;background:#fff;color:#111827;cursor:pointer;font:600 12px/1 sans-serif;padding:0}
    #swpToolsColumn .swp-head button{border:0;border-radius:0;background:#1f1f1f;color:#d4d4d8}
    #swpSidePanel [data-swp-section]{min-height:60px;overflow:auto;padding:6px 0 0;font:600 10px/1 sans-serif;color:#6b7280;letter-spacing:.04em;text-transform:uppercase}
    #swpSidePanel [data-swp-split]{flex:0 0 12px;cursor:row-resize;display:flex;align-items:center;justify-content:center;touch-action:none;user-select:none}
    #swpSidePanel [data-swp-split]::after{content:'';width:48px;height:4px;border-radius:2px;background:#9ca3af}
    #swpToolsColumn [data-swp-tools-tabs]{display:flex;padding:6px 8px;border-bottom:1px solid #2a2a2a}
    #swpToolsColumn [data-swp-tools-tabs] span{border-radius:6px;padding:4px 10px;background:#262626;color:#f4f4f5;font:600 11px/1.4 sans-serif}
    #swpToolsColumn [data-swp-tools-body]{flex:1 1 auto;min-height:0}`;
  document.head.appendChild(style);

  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };

  // A panel with one button that collapses it to a strip and brings it back.
  const panel = (id, key, hideLabel, showLabel, hideText) => {
    const button = el('button', { type: 'button' });
    const root = el('aside', { id }, el('div', { className: 'swp-head' }, button));
    // Until the user chooses, narrow windows start with a strip so the apps keep their width.
    const draw = () => {
      const closed = saved[key] === undefined ? window.innerWidth < 1700 : saved[key];
      root.classList.toggle('swp-closed', closed);
      button.textContent = closed ? '✕' : hideText;
      button.setAttribute('aria-label', closed ? showLabel : hideLabel);
      button.title = button.getAttribute('aria-label');
    };
    button.addEventListener('click', () => { saved[key] = !root.classList.contains('swp-closed'); save(); draw(); });
    window.addEventListener('resize', draw);
    draw();
    return root;
  };

  const side = panel('swpSidePanel', 'sideClosed', 'Hide right', 'Show right panel', 'Hide right');
  const sections = [1, 2, 3].map((n) => {
    const section = el('div', { textContent: `Section ${n}` });
    section.dataset.swpSection = String(n);
    const height = (saved.heights || [])[n - 1];
    section.style.flex = n === 3 ? '1 1 auto' : `0 0 ${height ? `${height}px` : n === 1 ? '40%' : '30%'}`;
    return section;
  });
  sections.forEach((section, i) => {
    side.append(section);
    if (i === 2) return;
    const split = el('div', { title: 'Drag to resize' });
    split.dataset.swpSplit = String(i + 1);
    split.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const startY = e.clientY, start = section.getBoundingClientRect().height;
      split.setPointerCapture(e.pointerId);
      const move = (ev) => { section.style.flex = `0 0 ${Math.max(60, start + ev.clientY - startY)}px`; };
      const end = () => {
        split.removeEventListener('pointermove', move);
        saved.heights = [...(saved.heights || [])];
        saved.heights[i] = Math.round(section.getBoundingClientRect().height);
        save();
      };
      split.addEventListener('pointermove', move);
      split.addEventListener('pointerup', end, { once: true });
    });
    side.append(split);
  });

  const column = panel('swpToolsColumn', 'toolsClosed', 'Hide tools panel', 'Show tools panel', '›');
  const tabs = el('div', {}, el('span', { textContent: 'Interview Tools' }));
  tabs.dataset.swpToolsTabs = '';
  const body = el('div');
  body.dataset.swpToolsBody = '';
  column.append(tabs, body);

  // Columns stay in view while a tall page scrolls.
  const fit = (node, ceBody) => {
    const footer = document.querySelector('footer');
    const bottom = footer && footer.getClientRects().length ? footer.getBoundingClientRect().top : window.innerHeight;
    const top = Math.max(ceBody.getBoundingClientRect().top + (window.scrollY || 0), 0);
    const height = `${Math.max(200, Math.min(window.innerHeight, bottom > top ? bottom : window.innerHeight) - top)}px`;
    if (node.style.height !== height) { node.style.height = height; node.style.top = `${top}px`; }
  };

  const columnsTarget = (app) => {
    const ceBody = document.querySelector('.ce-body');
    // Home draws these two panels itself; a stacked (narrow) layout has no room for columns.
    if (!ceBody || !app || app === HOME || getComputedStyle(ceBody).flexDirection !== 'row') {
      if (side.isConnected || column.isConnected) { side.remove(); column.remove(); window.dispatchEvent(new Event('resize')); }
      return null;
    }
    // The app's own right panel counts only while the user has it open.
    const right = ceBody.querySelector(':scope > aside.ce-panel-right');
    const own = !!right && !right.classList.contains('wp-panel-collapsed') && (right.hasAttribute('data-swp-docked') || shown(right));
    let changed = false;
    if (column.parentNode !== ceBody) { ceBody.append(column); changed = true; }
    if (own && side.isConnected) { side.remove(); changed = true; }
    if (!own && side.parentNode !== ceBody) { ceBody.append(side); changed = true; }
    if (changed) window.dispatchEvent(new Event('resize'));
    fit(column, ceBody);
    if (side.isConnected) fit(side, ceBody);
    if (column.classList.contains('swp-closed') || getComputedStyle(column).visibility === 'hidden') return null;
    const r = body.getBoundingClientRect();
    return { left: r.left, top: r.top, right: r.right, bottom: Math.min(r.bottom, window.innerHeight) };
  };

  // Sections 2 and 3 show the application's real Action Desk. It stays where it is in the
  // page (moving its cards would break its updates) and is only drawn over the sections.
  const cardsTarget = (app) => {
    if (app === HOME) return homeCardsTarget();
    if (!side.isConnected || side.classList.contains('swp-closed') || getComputedStyle(side).visibility === 'hidden') return null;
    const s = side.getBoundingClientRect(), second = sections[1].getBoundingClientRect();
    return { left: s.left + 1, top: second.top, right: s.right, bottom: Math.min(s.bottom, window.innerHeight) };
  };

  const dock = (t) => {
    const aside = document.querySelector('.ce-body > aside.ce-panel-right');
    if (!aside) return;
    if (!t || t.right - t.left < 100 || t.bottom - t.top < 60) {
      if (aside.hasAttribute('data-swp-docked')) {
        aside.removeAttribute('data-swp-docked');
        aside.setAttribute('aria-hidden', String(aside.classList.contains('wp-panel-collapsed')));
      }
      return;
    }
    const vars = { '--swp-x': t.left, '--swp-y': t.top, '--swp-w': t.right - t.left, '--swp-h': t.bottom - t.top };
    Object.entries(vars).forEach(([name, value]) => {
      if (aside.style.getPropertyValue(name) !== `${value}px`) aside.style.setProperty(name, `${value}px`);
    });
    if (!aside.hasAttribute('data-swp-docked')) aside.setAttribute('data-swp-docked', '');
    if (aside.getAttribute('aria-hidden') !== 'false') aside.setAttribute('aria-hidden', 'false');
    aside.style.pointerEvents = dragging ? 'none' : '';
  };

  let last = '';
  const place = () => {
    const app = window.__SWP_SHELL__ && window.__SWP_SHELL__.getStatus().activeAppId;
    const columns = columnsTarget(app);
    dock(app ? cardsTarget(app) : null);
    const t = app === HOME ? homeTarget() : columns;
    const next = t && t.right - t.left > 40 && t.bottom - t.top > 40
      ? `${t.left}|${t.top}|${t.right - t.left}|${t.bottom - t.top}` : '';
    if (next !== last) {
      last = next;
      if (next) {
        const [x, y, w, h] = next.split('|');
        Object.assign(host.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`, visibility: 'visible' });
      } else host.style.visibility = 'hidden';
    }
    requestAnimationFrame(place);
  };
  requestAnimationFrame(place);

  window.__SWP_INTERVIEW_TOOLS__ = { frame };
})();
