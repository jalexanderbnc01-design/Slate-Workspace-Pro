/* Media preview: the existing Universal Preview app in a reusable panel.
 * Preview opens as a right-side split by default; Float restores the compact
 * overlay. The same frame is reused in both modes, so this is not a new app.
 * Persists only non-secret layout & active file descriptor metadata under
 * slate.workspace.preview.*; binary bytes and auth state stay in memory/backend. */
(function () {
  'use strict';
  const SMALL = 'right:16px;bottom:44px;width:560px;height:420px;';
  const LARGE = 'left:16px;right:16px;top:60px;bottom:44px;';
  const BASE = 'position:fixed;z-index:9000;flex-direction:column;background:#14171b;border:1px solid #34383e;border-radius:10px;overflow:hidden;box-shadow:0 12px 40px rgba(0,0,0,.5);';
  const CONTROL = 'background:#1b1f24;color:#e6e8eb;border:1px solid #34383e;border-radius:6px;padding:4px 10px;cursor:pointer;font:inherit;';
  const SPLIT_WIDTH = 420;
  const MIN_SPLIT_WIDTH = 300;
  const SPLIT_WIDTH_KEY = 'slate.workspace.preview.splitWidth';
  const PREVIEW_STATE_KEY = 'slate.workspace.preview.state_v1';

  function isApprovedOrigin(origin) {
    if (!origin || origin === 'null') return window.location.protocol === 'file:';
    if (origin === window.location.origin) return true;
    if (/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(origin)) return true;
    if (/^https:\/\/[a-z0-9-]+\.run\.app$/i.test(origin)) return true;
    return false;
  }

  function descriptorKey(desc) {
    if (!desc || typeof desc !== 'object') return '';
    return [
      desc.sourceType || (desc.isRemote ? 'remote' : 'local'),
      desc.accountId || '',
      desc.providerFileId || desc.id || desc.localPath || desc.name || ''
    ].join('|');
  }

  function sanitizeDescriptor(desc) {
    if (!desc || typeof desc !== 'object') return null;
    return {
      id: String(desc.id || desc.providerFileId || desc.name || 'file'),
      providerFileId: desc.providerFileId ? String(desc.providerFileId) : undefined,
      name: String(desc.name || 'Untitled'),
      mimeType: String(desc.mimeType || 'application/octet-stream'),
      sizeBytes: typeof desc.sizeBytes === 'number' && Number.isFinite(desc.sizeBytes) ? desc.sizeBytes : undefined,
      sizeLabel: typeof desc.sizeLabel === 'string' ? desc.sizeLabel : undefined,
      modifiedAt: typeof desc.modifiedAt === 'number' && Number.isFinite(desc.modifiedAt) ? desc.modifiedAt : undefined,
      sourceType: String(desc.sourceType || (desc.isRemote ? 'google-drive' : 'local')),
      isRemote: Boolean(desc.isRemote),
      accountId: desc.accountId ? String(desc.accountId) : null,
      permissions: desc.permissions && typeof desc.permissions === 'object'
        ? {
            canOpen: desc.permissions.canOpen !== false,
            canPreview: desc.permissions.canPreview !== false,
            canDownload: desc.permissions.canDownload !== false,
            canEdit: Boolean(desc.permissions.canEdit)
          }
        : undefined,
      remoteStatus: typeof desc.remoteStatus === 'string' ? desc.remoteStatus : undefined,
      remoteStatusMessage: typeof desc.remoteStatusMessage === 'string' ? desc.remoteStatusMessage : undefined,
      webViewLink: typeof desc.webViewLink === 'string' ? desc.webViewLink : undefined,
      localPath: typeof desc.localPath === 'string' ? desc.localPath : undefined,
      owner: typeof desc.owner === 'string' ? desc.owner : undefined
    };
  }

  function loadStoredState() {
    try {
      const raw = localStorage.getItem(PREVIEW_STATE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  const stored = loadStoredState();
  const opener = document.createElement('button');
  opener.id = 'swpMediaPreview';
  opener.type = 'button';
  opener.textContent = 'Preview';
  opener.title = 'Open a compact media preview';
  opener.style.cssText = CONTROL;

  let panel = null;
  let frame = null;
  let frameReady = false;
  let dockBtn = null;
  let sizeBtn = null;
  let large = Boolean(stored.large);
  let split = stored.mode === 'float' ? false : true;
  let splitHost = null;
  let splitHostRight = null;
  let splitCenter = null;
  let splitCenterPaddingRight = null;
  let activeDescriptor = sanitizeDescriptor(stored.activeDescriptor);
  let activeRendererId = typeof stored.rendererId === 'string' ? stored.rendererId : undefined;
  let pendingDispatch = null;
  let lastAppliedKey = '';
  const cachedFilesByKey = new Map();
  const pendingProxyRequests = new Map();

  let splitWidth = (() => {
    try {
      const n = Number(localStorage.getItem(SPLIT_WIDTH_KEY));
      return Number.isFinite(n) && n >= MIN_SPLIT_WIDTH ? n : SPLIT_WIDTH;
    } catch {
      return SPLIT_WIDTH;
    }
  })();

  function saveStoredState(isOpenOverride) {
    try {
      const openFlag = typeof isOpenOverride === 'boolean'
        ? isOpenOverride
        : Boolean(panel && panel.style.display !== 'none');
      localStorage.setItem(
        PREVIEW_STATE_KEY,
        JSON.stringify({
          isOpen: openFlag,
          mode: split ? 'split' : 'float',
          large: Boolean(large),
          activeDescriptor: sanitizeDescriptor(activeDescriptor),
          rendererId: activeRendererId
        })
      );
    } catch {
      /* optional persistence */
    }
  }

  function control(text, label, action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    if (label) b.setAttribute('aria-label', label);
    b.style.cssText = CONTROL;
    b.addEventListener('click', action);
    return b;
  }

  function place() {
    panel.style.cssText = BASE + (large ? LARGE : SMALL) + 'display:flex;';
    if (sizeBtn) sizeBtn.textContent = large ? 'Shrink' : 'Expand';
    if (dockBtn) dockBtn.textContent = 'Dock right';
  }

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
    const resizer = panel.querySelector('[data-swp-preview-resizer]');
    if (resizer) resizer.hidden = false;
    split = true;
    if (dockBtn) dockBtn.textContent = 'Float';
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
    if (!panel) return;
    if (split) floatPanel();
    panel.style.display = 'none';
    saveStoredState(false);
    if (opener.isConnected) opener.focus();
  }

  function isPanelVisible() {
    return Boolean(panel && panel.style.display !== 'none');
  }

  function ensureOpen(preferFloat) {
    if (!panel) build();
    if (preferFloat) {
      floatPanel();
    } else if (!split && stored.mode === 'float') {
      floatPanel();
    } else if (!placeSplit()) {
      place();
    }
    saveStoredState(true);
  }

  function postToPreviewFrame(descriptor, fileObj, rendererId) {
    if (!descriptor) return;
    const payload = {
      type: 'SLATE_PREVIEW_OPEN_DESCRIPTOR',
      requestId: 'prev-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      descriptor: {
        ...sanitizeDescriptor(descriptor),
        file: fileObj instanceof File ? fileObj : undefined
      },
      rendererId: rendererId || undefined,
      options: {
        quickPreview: true,
        rendererId: rendererId || undefined
      }
    };
    if (!frame || !frame.contentWindow || !frameReady) {
      pendingDispatch = payload;
      return;
    }
    try {
      const targetOrigin = window.location.origin && window.location.origin !== 'null' ? window.location.origin : '*';
      frame.contentWindow.postMessage(payload, targetOrigin);
    } catch {
      frame.contentWindow.postMessage(payload, '*');
    }
  }

  function flushPendingDispatch() {
    if (!pendingDispatch || !frame || !frame.contentWindow || !frameReady) return;
    const payload = pendingDispatch;
    pendingDispatch = null;
    window.setTimeout(() => {
      try {
        const targetOrigin = window.location.origin && window.location.origin !== 'null' ? window.location.origin : '*';
        frame.contentWindow.postMessage(payload, targetOrigin);
      } catch {
        frame.contentWindow.postMessage(payload, '*');
      }
    }, 60);
  }

  function findSlateWorkspaceFrames() {
    const frames = [];
    document.querySelectorAll('iframe').forEach((f) => {
      const src = f.getAttribute('src') || f.src || '';
      if (src.includes('/frames/slate-workspace/')) frames.push(f);
      try {
        const nested = f.contentDocument?.querySelectorAll('iframe');
        nested?.forEach((nf) => {
          const nsrc = nf.getAttribute('src') || nf.src || '';
          if (nsrc.includes('/frames/slate-workspace/')) frames.push(nf);
        });
      } catch {
        /* ignore nested error */
      }
    });
    return frames;
  }

  async function ensureSlateWorkspaceWindow() {
    let frames = findSlateWorkspaceFrames();
    if (!frames.length && window.__SWP_SHELL__?.ensureFrameForApp) {
      window.__SWP_SHELL__.ensureFrameForApp({
        id: 'workspace-drive',
        label: 'Google Drive',
        kind: 'framed',
        src: '/frames/slate-workspace/index.html',
        contextCategory: 'general'
      });
      frames = findSlateWorkspaceFrames();
    }
    const target = frames[0];
    if (!target) return null;
    if (target.contentDocument?.readyState === 'complete' && target.contentDocument?.body?.childElementCount) {
      return target.contentWindow;
    }
    await new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        resolve();
      };
      target.addEventListener('load', () => window.setTimeout(finish, 250), { once: true });
      window.setTimeout(finish, 2500);
    });
    return target.contentWindow || null;
  }

  async function requestRemoteProxyPreview(descriptor) {
    const clean = sanitizeDescriptor(descriptor);
    if (!clean || !clean.isRemote) return null;
    const workspaceWin = await ensureSlateWorkspaceWindow();
    if (!workspaceWin) {
      return {
        descriptor: {
          ...clean,
          remoteStatus: navigator.onLine ? 'offline' : 'offline',
          remoteStatusMessage: 'Google Workspace host frame is unavailable to proxy remote content.'
        }
      };
    }

    const requestId = 'ws-prev-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
    return await new Promise((resolve) => {
      const timer = window.setTimeout(() => {
        pendingProxyRequests.delete(requestId);
        resolve({
          descriptor: {
            ...clean,
            remoteStatus: navigator.onLine ? 'offline' : 'offline',
            remoteStatusMessage: 'Timed out waiting for authorized Google Workspace preview response.'
          }
        });
      }, 6500);

      pendingProxyRequests.set(requestId, (result) => {
        window.clearTimeout(timer);
        pendingProxyRequests.delete(requestId);
        resolve(result);
      });

      const targetOrigin = window.location.origin && window.location.origin !== 'null' ? window.location.origin : '*';
      try {
        workspaceWin.postMessage({ type: 'SLATE_WORKSPACE_FETCH_PREVIEW', requestId, descriptor: clean }, targetOrigin);
      } catch {
        workspaceWin.postMessage({ type: 'SLATE_WORKSPACE_FETCH_PREVIEW', requestId, descriptor: clean }, '*');
      }
    });
  }

  async function requestRemoteDownload(descriptor) {
    const clean = sanitizeDescriptor(descriptor);
    if (!clean) return;
    if (clean.permissions?.canDownload === false) return;
    if (!clean.isRemote) {
      const cached = cachedFilesByKey.get(descriptorKey(clean));
      if (cached instanceof File) {
        const url = URL.createObjectURL(cached);
        const a = document.createElement('a');
        a.href = url;
        a.download = clean.name;
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      }
      return;
    }
    const workspaceWin = await ensureSlateWorkspaceWindow();
    if (!workspaceWin) return;
    const requestId = 'ws-dl-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
    const targetOrigin = window.location.origin && window.location.origin !== 'null' ? window.location.origin : '*';
    try {
      workspaceWin.postMessage({ type: 'SLATE_WORKSPACE_DOWNLOAD_REMOTE', requestId, descriptor: clean }, targetOrigin);
    } catch {
      workspaceWin.postMessage({ type: 'SLATE_WORKSPACE_DOWNLOAD_REMOTE', requestId, descriptor: clean }, '*');
    }
  }

  async function loadDescriptorIntoPreview(rawDescriptor, explicitFile, options) {
    const clean = sanitizeDescriptor(rawDescriptor);
    if (!clean) return;
    const key = descriptorKey(clean);
    if (explicitFile instanceof File) {
      cachedFilesByKey.set(key, explicitFile);
    }
    const cachedFile = explicitFile instanceof File ? explicitFile : cachedFilesByKey.get(key);
    activeDescriptor = clean;
    activeRendererId = options?.rendererId;
    lastAppliedKey = key;
    saveStoredState(true);

    // Push immediate descriptor/bytes first (shows instant preview or metadata status card)
    postToPreviewFrame(clean, cachedFile, options?.rendererId);

    // If remote and we don't yet have fetched proxy bytes (or explicit revalidate requested), query Google Workspace proxy
    if (clean.isRemote && (!cachedFile || options?.revalidate)) {
      const result = await requestRemoteProxyPreview(clean);
      if (result?.descriptor) {
        const updatedKey = descriptorKey(result.descriptor);
        if (result.file instanceof File) {
          cachedFilesByKey.set(updatedKey, result.file);
        }
        // Only apply if user has not already selected a newer file
        if (lastAppliedKey === key) {
          activeDescriptor = sanitizeDescriptor(result.descriptor);
          saveStoredState(isPanelVisible());
          postToPreviewFrame(activeDescriptor, result.file || cachedFilesByKey.get(updatedKey), options?.rendererId);
        }
      }
    } else if (!clean.isRemote && !cachedFile && clean.localPath && /^\/(?:api|apps)\//.test(clean.localPath)) {
      try {
        const res = await fetch(clean.localPath);
        if (res.ok) {
          const blob = await res.blob();
          const fetchedFile = new File([blob], clean.name, {
            type: clean.mimeType && clean.mimeType !== 'application/octet-stream' ? clean.mimeType : (blob.type || 'application/octet-stream'),
            lastModified: clean.modifiedAt || Date.now()
          });
          cachedFilesByKey.set(key, fetchedFile);
          if (lastAppliedKey === key) {
            postToPreviewFrame(clean, fetchedFile, options?.rendererId);
          }
        }
      } catch {
        /* local file missing after reload; keep metadata state cleanly */
      }
    }
  }

  function selectFile(rawDescriptor, fileObj) {
    const clean = sanitizeDescriptor(rawDescriptor);
    if (!clean) return;
    const key = descriptorKey(clean);
    if (fileObj instanceof File) {
      cachedFilesByKey.set(key, fileObj);
    }
    activeDescriptor = clean;
    saveStoredState(isPanelVisible());
    if (isPanelVisible()) {
      void loadDescriptorIntoPreview(clean, fileObj);
    }
  }

  function openPreview(rawDescriptor, fileObj, options) {
    ensureOpen(Boolean(options?.preferFloat));
    if (rawDescriptor) {
      void loadDescriptorIntoPreview(rawDescriptor, fileObj, options);
    }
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

    sizeBtn = control(large ? 'Shrink' : 'Expand', '', () => {
      if (split) {
        floatPanel();
      }
      large = !large;
      sizeBtn.textContent = large ? 'Shrink' : 'Expand';
      place();
      saveStoredState(true);
    });

    dockBtn = control('Dock right', 'Dock preview on the right', () => {
      if (split) {
        floatPanel();
      } else if (placeSplit()) {
        dockBtn.textContent = 'Float';
      }
      saveStoredState(true);
    });

    bar.append(title, dockBtn, sizeBtn, control('✕', 'Close preview', close));
    frame = document.createElement('iframe');
    frame.title = 'Media preview';
    frame.src = '/frames/universal-preview/index.html?mode=quick';
    frame.style.cssText = 'flex:1;border:0;width:100%;';
    frame.addEventListener('load', () => {
      frameReady = true;
      flushPendingDispatch();
    });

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
    if (stored.mode === 'float') floatPanel();
    else if (!placeSplit()) place();
    saveStoredState(true);
    if (activeDescriptor) {
      void loadDescriptorIntoPreview(activeDescriptor, cachedFilesByKey.get(descriptorKey(activeDescriptor)));
    }
  });

  window.addEventListener('message', (event) => {
    if (!event.data || typeof event.data !== 'object') return;
    if (!isApprovedOrigin(event.origin)) return;
    const msg = event.data;

    if (msg.type === 'SLATE_WORKSPACE_PREVIEW_RESULT' && msg.requestId && pendingProxyRequests.has(msg.requestId)) {
      pendingProxyRequests.get(msg.requestId)({ descriptor: msg.descriptor, file: msg.file });
      return;
    }

    if (msg.type === 'SLATE_FILE_SELECTED' && msg.descriptor) {
      selectFile(msg.descriptor, msg.descriptor.file || msg.file);
      return;
    }

    if (msg.type === 'SLATE_FILE_OPEN_PREVIEW' && msg.descriptor) {
      openPreview(msg.descriptor, msg.descriptor.file || msg.file, { rendererId: msg.rendererId, revalidate: true });
      return;
    }

    if (msg.type === 'SLATE_PREVIEW_CLOSE_QUICK') {
      close();
      return;
    }

    if (msg.type === 'SLATE_PREVIEW_ACTIVE_CHANGED' && msg.descriptor) {
      // Only update stored descriptor from quick preview frame (not overwriting if another frame sent it)
      if (!frame || event.source === frame.contentWindow) {
        activeDescriptor = sanitizeDescriptor(msg.descriptor) || activeDescriptor;
        activeRendererId = typeof msg.rendererId === 'string' ? msg.rendererId : activeRendererId;
        saveStoredState(isPanelVisible());
      }
      return;
    }

    if (msg.type === 'SLATE_PREVIEW_REQUEST_DOWNLOAD' && msg.descriptor) {
      void requestRemoteDownload(msg.descriptor);
      return;
    }

    if (msg.type === 'SLATE_PREVIEW_PROMOTE_FULL_WORKSPACE') {
      const desc = sanitizeDescriptor(msg.descriptor) || activeDescriptor;
      const key = descriptorKey(desc);
      const cachedFile = desc ? cachedFilesByKey.get(key) : undefined;
      close();
      if (window.__SWP_SHELL__?.openFullUniversalPreview) {
        window.__SWP_SHELL__.openFullUniversalPreview(desc, cachedFile, msg.rendererId || activeRendererId);
      }
    }
  });

  window.__SWP_PREVIEW_HOST__ = {
    selectFile,
    openPreview,
    close,
    isOpen: isPanelVisible,
    getActiveDescriptor: () => activeDescriptor ? { ...activeDescriptor } : null,
    getCachedFile: (desc) => cachedFilesByKey.get(descriptorKey(desc)) || null
  };

  function restoreSavedSession() {
    if (!stored.isOpen) return;
    ensureOpen(stored.mode === 'float');
    if (activeDescriptor) {
      const desc = activeDescriptor.isRemote
        ? { ...activeDescriptor, remoteStatus: undefined, remoteStatusMessage: undefined }
        : activeDescriptor;
      void loadDescriptorIntoPreview(desc, undefined, { revalidate: true, rendererId: activeRendererId });
    }
  }

  function mount() {
    // Beside the other top-bar controls, which the shell draws after load.
    const anchor = document.getElementById('swpContextManage');
    if (!anchor) return false;
    anchor.parentElement.insertBefore(opener, anchor.nextSibling);
    restoreSavedSession();
    return true;
  }

  const wait = () => {
    if (mount()) return;
    const observer = new MutationObserver(() => {
      if (mount()) observer.disconnect();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  };
  if (document.body) wait();
  else document.addEventListener('DOMContentLoaded', wait);
})();
