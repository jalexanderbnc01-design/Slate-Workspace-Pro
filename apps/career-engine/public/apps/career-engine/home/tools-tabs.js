/* Outer panel tabs for the Home tools panel (#panel-r-menu).
 * The original #toolsFrame stays where it is; switching tabs only hides its wrapper,
 * so the frame is never moved, reloaded or copied. */
(() => {
  if (window.__SWP_TOOL_TABS__) return;
  const panel = document.querySelector('#panel-r-menu .tools-content');
  const interview = panel && panel.querySelector('.tools-embed');
  if (!interview) return;

  const style = document.createElement('style');
  style.textContent = '#panel-r-menu .tools-content{flex-direction:column;gap:0}'
    + '#panel-r-menu [data-swp-tool-tabs]{display:flex;flex:0 0 auto;gap:4px;padding:6px 8px;border-bottom:1px solid #2a2a2a;overflow-x:auto}'
    + '#panel-r-menu [data-swp-tool-tabs] button{background:none;border:0;border-radius:6px;padding:4px 10px;color:#71717a;font:600 11px/1.4 sans-serif;white-space:nowrap;cursor:pointer}'
    + '#panel-r-menu [data-swp-tool-tabs] button[aria-selected="true"]{background:#262626;color:#f4f4f5}'
    + '#panel-r-menu [data-swp-tool-pane][hidden]{display:none!important}';
  document.head.appendChild(style);

  const strip = document.createElement('div');
  strip.setAttribute('role', 'tablist');
  strip.setAttribute('aria-label', 'Tools panel');
  strip.dataset.swpToolTabs = '';
  panel.insertBefore(strip, panel.firstChild);

  const panes = new Map();
  const select = (id) => {
    if (!panes.has(id)) return;
    panes.forEach(({ button, pane }, key) => {
      button.setAttribute('aria-selected', String(key === id));
      pane.hidden = key !== id;
    });
  };
  const add = (id, label, pane) => {
    if (panes.has(id)) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('role', 'tab');
    button.textContent = label;
    button.addEventListener('click', () => select(id));
    pane.dataset.swpToolPane = id;
    pane.hidden = panes.size > 0;
    if (!pane.isConnected) panel.appendChild(pane);
    strip.appendChild(button);
    panes.set(id, { button, pane });
    if (panes.size === 1) select(id);
  };
  const remove = (id) => {
    const entry = panes.get(id);
    if (!entry || id === 'interview-tools') return;
    const wasSelected = !entry.pane.hidden;
    entry.button.remove();
    entry.pane.remove();
    panes.delete(id);
    if (wasSelected) select('interview-tools');
  };

  add('interview-tools', 'Interview Tools', interview);
  window.__SWP_TOOL_TABS__ = { add, remove, select };
})();
