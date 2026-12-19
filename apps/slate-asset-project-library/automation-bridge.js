(function () {
  'use strict';

  const PREFIX = 'slate-file-ref-';
  const API = '/api/asset-library/automation';
  let latestAssets = new Map();

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const api = async (url, options) => {
    const response = await fetch(url, { cache: 'no-store', headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) }, ...options });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.ok === false) throw new Error(data.error || `Request failed (${response.status})`);
    return data;
  };

  function openDb() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('SlateAssetLibrary', 1);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Asset Library storage is unavailable.'));
    });
  }

  async function hydrateReferences() {
    const payload = await api(`${API}/assets`);
    const db = await openDb();
    const existing = await new Promise((resolve, reject) => {
      const request = db.transaction('assets', 'readonly').objectStore('assets').getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
    const currentById = new Map(existing.map((asset) => [asset.id, asset]));
    let changed = false;
    const transaction = db.transaction('assets', 'readwrite');
    const store = transaction.objectStore('assets');
    for (const entry of payload.assets || []) {
      const current = currentById.get(entry.id);
      const reference = {
        ...(current && current.origin === 'slate-file-reference' ? {
          projectIds: current.projectIds || [], tags: current.tags || [], description: current.description || '',
          favorite: Boolean(current.favorite), status: current.status || 'active', createdAt: current.createdAt,
        } : {}),
        id: entry.id,
        title: entry.title,
        category: 'Image',
        kind: 'Image',
        origin: 'slate-file-reference',
        fileName: entry.fileName,
        relativePath: entry.relativePath,
        sourcePath: entry.sourcePath,
        size: entry.size,
        mime: entry.mime,
        modifiedAt: entry.modifiedAt,
        sourceRevision: entry.revision,
        missing: Boolean(entry.missing),
        thumb: entry.missing ? '' : `${location.origin}${entry.thumbnailUrl}`,
        w: 16,
        h: 9,
        fileUrl: `${location.origin}${entry.fileUrl}`,
        automationManaged: true,
        updatedAt: entry.updatedAt,
      };
      if (!current || current.sourceRevision !== reference.sourceRevision || current.missing !== reference.missing || current.thumb !== reference.thumb) {
        store.put(reference);
        changed = true;
      }
      latestAssets.set(reference.id, reference);
    }
    await new Promise((resolve, reject) => {
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
    db.close();
    return changed;
  }

  function ensureNavigation() {
    if (document.querySelector('[data-slate-asset-settings]')) return;
    const navigation = document.querySelector('#navigation');
    if (!navigation) return;
    const button = document.createElement('button');
    button.className = 'navbtn';
    button.type = 'button';
    button.dataset.slateAssetSettings = 'true';
    button.innerHTML = '<span aria-hidden="true">⚙</span> Settings';
    navigation.appendChild(button);
    document.addEventListener('click', (event) => {
      const target = event.target.closest('[data-slate-asset-settings]');
      if (!target) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      renderSettings().catch((error) => renderSettingsError(error));
    }, true);
  }

  function renderSettingsError(error) {
    const main = document.querySelector('#main');
    if (main) main.innerHTML = `<section class="empty"><div class="emoji">!</div><b>Automation settings unavailable</b><div>${esc(error.message)}</div></section>`;
  }

  async function renderSettings(message = '') {
    const state = await api(API);
    const main = document.querySelector('#main');
    if (!main) return;
    const status = state.status || {};
    main.innerHTML = `
      <section class="pagehead"><div><div class="eyebrow">LIBRARY / SETTINGS</div><h1>Automatic picture sync</h1><p>Read-only File Bridge references. Original pictures stay where they are.</p></div></section>
      <section class="projectsummary" style="align-items:flex-start"><div><h2 style="margin:0 0 8px">Pictures source</h2><p>Startup scan is enabled by default. Use Sync now when you add, move, or delete images.</p></div><span class="status ${status.state === 'READY' ? 'active' : ''}">${esc(status.state || 'NOT_SCANNED')}</span></section>
      <section class="form" style="max-width:780px;background:var(--card);border:1px solid var(--line);border-radius:18px">
        <label><span>Source folder</span><input id="assetAutomationPath" value="${esc(state.config?.sourcePath || '')}" aria-label="Picture source folder"></label>
        <label class="checklabel"><input id="assetAutomationEnabled" type="checkbox" ${state.config?.enabled ? 'checked' : ''}><span>Scan automatically when Slate starts</span></label>
        <div class="notice">${esc(message || status.lastError || 'The source folder is registered as read-only. Slate never moves, copies, or deletes these images.')}</div>
        <div class="kv"><span>Images found</span><span>${Number(status.imageCount || 0)}</span></div>
        <div class="kv"><span>Last sync</span><span>${status.lastSyncAt ? esc(new Date(status.lastSyncAt).toLocaleString()) : 'Not yet scanned'}</span></div>
        <div class="formfoot"><button id="assetAutomationSave" class="btn" type="button">Save settings</button><span class="spacer"></span><button id="assetAutomationSync" class="btn pri" type="button">Sync now</button></div>
      </section>`;
    document.querySelector('#assetAutomationSave').addEventListener('click', async () => {
      try {
        await api(API, { method: 'PUT', body: JSON.stringify({ sourcePath: document.querySelector('#assetAutomationPath').value, enabled: document.querySelector('#assetAutomationEnabled').checked }) });
        await renderSettings('Settings saved.');
      } catch (error) { renderSettingsError(error); }
    });
    document.querySelector('#assetAutomationSync').addEventListener('click', async (event) => {
      event.currentTarget.disabled = true;
      event.currentTarget.textContent = 'Syncing…';
      try {
        await api(`${API}/sync`, { method: 'POST', body: '{}' });
        await hydrateReferences();
        sessionStorage.setItem('slate.asset-library.automation-synced', '1');
        location.reload();
      } catch (error) { renderSettingsError(error); }
    });
  }

  function installReferencePreview() {
    document.addEventListener('click', (event) => {
      const target = event.target.closest('[data-act="item"]');
      const id = target?.dataset?.id || '';
      if (!id.startsWith(PREFIX)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const asset = latestAssets.get(id);
      if (!asset) return;
      const layer = document.querySelector('#layer');
      if (!layer) return;
      layer.innerHTML = `<div class="ov"><div class="panel" role="dialog" aria-modal="true" aria-label="${esc(asset.title)}"><div class="modalhead"><h2>${esc(asset.title)}</h2><button class="xclose" data-asset-reference-close aria-label="Close">×</button></div><div class="detail"><div class="detailvisual">${asset.missing ? '<div class="thumbicon">!</div>' : `<img src="${esc(asset.fileUrl)}" alt="${esc(asset.title)}">`}</div><div class="detailinfo"><div class="row"><span class="status">FILE BRIDGE REFERENCE</span></div><div class="kv"><span>Source path</span><span>${esc(asset.sourcePath)}</span></div><div class="kv"><span>State</span><span>${asset.missing ? 'Source file unavailable' : 'Available'}</span></div><div class="notice">This item is linked to its original Windows file. It is not a copied browser upload.</div></div></div></div></div>`;
      layer.querySelector('[data-asset-reference-close]').addEventListener('click', () => { layer.innerHTML = ''; });
    }, true);
  }

  async function initialize() {
    ensureNavigation();
    installReferencePreview();
    try {
      const changed = await hydrateReferences();
      if (changed && !sessionStorage.getItem('slate.asset-library.automation-synced')) {
        sessionStorage.setItem('slate.asset-library.automation-synced', '1');
        location.reload();
      }
    } catch (error) {
      console.warn('[Slate Asset Library automation]', error.message);
    }
  }

  initialize();
}());
