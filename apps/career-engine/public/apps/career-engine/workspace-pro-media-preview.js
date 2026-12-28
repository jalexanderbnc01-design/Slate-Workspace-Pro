/* Media preview: the existing Universal Preview app in a reusable panel.
 * Preview opens as a right-side split by default; Float restores the compact
 * overlay. The same frame is reused in both modes, so this is not a new app. */
(function () {
  'use strict';
  const SMALL = 'right:16px;bottom:44px;width:560px;height:420px;';
  const LARGE = 'left:16px;right:16px;top:60px;bottom:44px;';
  const BASE = 'position:fixed;z-index:9000;flex-direction:column;background:#14171b;border:1px solid #34383e;border-radius:10px;overflow:hidden;box-shadow:0 12px 40px rgba(0,0,0,.5);';
  const CONTROL = 'background:#1b1f24;color:#e6e8eb;border:1px solid #34383e;border-radius:6px;padding:4px 10px;cursor:pointer;font:inherit;';
  const SPLIT_WIDTH = 420;
  const MIN_SPLIT_WIDTH = 300;
  const SPLIT_WIDTH_KEY = 'slate.workspace.preview.splitWidth';

  const opener = document.createElement('button');
  opener.id = 'swpMediaPreview';
  opener.type = 'button';
  opener.textContent = 'Preview';
  opener.title = 'Open a compact media preview';
  opener.style.cssText = CONTROL;
  let panel = null, large = false, split = false, splitHost = null, splitHostRight = null, splitCenter = null, splitCenterPaddingRight = null;
  let splitWidth = (() => {
    try {
      const stored = Number(localStorage.getItem(SPLIT_WIDTH_KEY));
      return Number.isFinite(stored) && stored >= MIN_SPLIT_WIDTH ? stored : SPLIT_WIDTH;
    } catch { return SPLIT_WIDTH; }
  })();

  function control(text, label, action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    if (label) b.setAttribute('aria-label', label);
    b.style.cssText = CONTROL;
    b.addEventListener('click', action);
    return b;
  }
  function place() { panel.style.cssText = BASE + (large ? LARGE : SMALL) + 'display:flex;'; }
  function placeSplit() {
    const center = document.querySelector('main.ce-body > section.flex-1.min-w-0');
    if (!center) return false;
    if (getComputedStyle(center).position === 'static') center.style.position = 'relative';
    if (panel.parentNode !== center) center.appendChild(panel);
    splitWidth = Math.min(splitWidth, Math.max(MIN_SPLIT_WIDTH, center.clientWidth - 360));
    panel.style.cssText = 'position:absolute;z-index:9000;top:0;right:0;bottom:0;width:' + splitWidth + 'px;display:flex;flex-direction:column;background:#14171b;border:1px solid #34383e;border-radius:10px;overflow:hidden;box-shadow:-8px 0 28px rgba(0,0,0,.35);';
    splitCenter = center;
    splitCenterPaddingRight = center.style.paddingRight;
    center.style.paddingRight = (splitWidth + 8) + 'px';
    splitHost = document.getElementById('workspace-pro-application-host');
    if (splitHost) {
      splitHostRight = splitHost.style.right;
      splitHost.style.right = (splitWidth + 8) + 'px';
    }
    if (panel.querySelector('[data-swp-preview-resizer]')) panel.querySelector('[data-swp-preview-resizer]').hidden = false;
    split = true;
    return true;
  }
  function floatPanel() {
    if (!panel) return;
    if (splitHost && splitHost.isConnected) splitHost.style.right = splitHostRight || '0';
    if (splitCenter && splitCenter.isConnected) splitCenter.style.paddingRight = splitCenterPaddingRight || '';
    splitHost = null;
    splitHostRight = null;
    splitCenter = null;
    splitCenterPaddingRight = null;
    const resizer = panel.querySelector('[data-swp-preview-resizer]');
    if (resizer) resizer.hidden = true;
    document.body.appendChild(panel);
    split = false;
    place();
  }
  function close() {
    if (split) floatPanel();
    panel.style.display = 'none';
    opener.focus();
  }
  function build() {
    panel = document.createElement('div');
    panel.id = 'swpPreviewPanel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Media preview');
    const bar = document.createElement('div');
    bar.style.cssText = 'display:flex;gap:8px;align-items:center;padding:6px 10px;border-bottom:1px solid #34383e;color:#e6e8eb;font:13px system-ui,sans-serif;';
    const title = document.createElement('strong');
    title.textContent = 'Media preview';
    title.style.marginRight = 'auto';
    const size = control('Expand', '', () => {
      if (split) {
        floatPanel();
        dock.textContent = 'Dock right';
      }
      large = !large;
      size.textContent = large ? 'Shrink' : 'Expand';
      place();
    });
    const dock = control('Dock right', 'Dock preview on the right', () => {
      if (split) {
        floatPanel();
        dock.textContent = 'Dock right';
      } else if (placeSplit()) {
        dock.textContent = 'Float';
      }
    });
    bar.append(title, dock, size, control('✕', 'Close preview', close));
    const frame = document.createElement('iframe');
    frame.title = 'Media preview';
    frame.src = '/frames/universal-preview/index.html?mode=quick';
    frame.style.cssText = 'flex:1;border:0;width:100%;';
    const resizer = document.createElement('div');
    resizer.dataset.swpPreviewResizer = 'true';
    resizer.hidden = true;
    resizer.title = 'Drag to resize preview';
    resizer.setAttribute('role', 'separator');
    resizer.setAttribute('aria-label', 'Resize preview panel');
    resizer.setAttribute('aria-orientation', 'vertical');
    resizer.style.cssText = 'position:absolute;z-index:2;left:-4px;top:0;bottom:0;width:8px;cursor:col-resize;background:linear-gradient(90deg,transparent 0 3px,#3a454d 3px 5px,transparent 5px);touch-action:none;';
    resizer.addEventListener('pointerenter', () => { resizer.style.background = 'linear-gradient(90deg,transparent 0 2px,#4ade80 2px 6px,transparent 6px)'; });
    resizer.addEventListener('pointerleave', () => { if (!resizer.dataset.dragging) resizer.style.background = 'linear-gradient(90deg,transparent 0 3px,#3a454d 3px 5px,transparent 5px)'; });
    resizer.addEventListener('pointerdown', (event) => {
      if (!split || !splitCenter) return;
      event.preventDefault();
      resizer.dataset.dragging = 'true';
      resizer.setPointerCapture(event.pointerId);
      const startX = event.clientX;
      const startWidth = panel.getBoundingClientRect().width;
      const move = (moveEvent) => {
        const maxWidth = Math.max(MIN_SPLIT_WIDTH, splitCenter.clientWidth - 360);
        splitWidth = Math.max(MIN_SPLIT_WIDTH, Math.min(maxWidth, startWidth + (startX - moveEvent.clientX)));
        panel.style.width = splitWidth + 'px';
        splitCenter.style.paddingRight = (splitWidth + 8) + 'px';
        if (splitHost?.isConnected) splitHost.style.right = (splitWidth + 8) + 'px';
      };
      const end = () => {
        resizer.dataset.dragging = '';
        resizer.releasePointerCapture?.(event.pointerId);
        resizer.style.background = 'linear-gradient(90deg,transparent 0 3px,#3a454d 3px 5px,transparent 5px)';
        try { localStorage.setItem(SPLIT_WIDTH_KEY, String(Math.round(splitWidth))); } catch { /* layout persistence is optional */ }
        resizer.removeEventListener('pointermove', move);
        resizer.removeEventListener('pointerup', end);
        resizer.removeEventListener('pointercancel', end);
      };
      resizer.addEventListener('pointermove', move);
      resizer.addEventListener('pointerup', end);
      resizer.addEventListener('pointercancel', end);
    });
    panel.append(bar, frame, resizer);
    panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    document.body.appendChild(panel);
  }
  opener.addEventListener('click', () => {
    if (!panel) build();
    else if (panel.style.display !== 'none') return close();
    if (!placeSplit()) place();
  });

  function mount() {
    // Beside the other top-bar controls, which the shell draws after load.
    const anchor = document.getElementById('swpContextManage');
    if (!anchor) return false;
    anchor.parentElement.insertBefore(opener, anchor.nextSibling);
    return true;
  }
  const wait = () => {
    if (mount()) return;
    const observer = new MutationObserver(() => { if (mount()) observer.disconnect(); });
    observer.observe(document.body, { childList: true, subtree: true });
  };
  if (document.body) wait();
  else document.addEventListener('DOMContentLoaded', wait);
})();
