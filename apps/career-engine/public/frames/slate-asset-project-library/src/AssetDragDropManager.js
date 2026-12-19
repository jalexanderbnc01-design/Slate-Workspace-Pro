import { today, uid, esc, mediaBytes, MEDIA_MAX_FILE, MEDIA_MAX_TOTAL } from './utils.js';

export const DRAG_TYPES = {
  ASSET: 'application/x-asset-vault-asset',
  TAB: 'application/x-asset-vault-tab',
  WIDGET: 'application/x-asset-vault-widget',
  EXTERNAL: 'Files'
};

export const ALLOWED_OPERATIONS = {
  COPY: 'copy',
  MOVE: 'move',
  LINK: 'link'
};

export const EXTENSION_DOMAIN_MAP = {
  // Media
  png: 'Media', jpg: 'Media', jpeg: 'Media', webp: 'Media', gif: 'Media', svg: 'Media',
  mp4: 'Media', mov: 'Media', mp3: 'Media', wav: 'Media', ogg: 'Media',
  // Architectural & CAD
  dwg: 'Architectural', dxf: 'Architectural', rvt: 'Architectural', ifc: 'Architectural',
  skp: 'Architectural', step: 'Architectural', stp: 'Architectural', iges: 'Architectural',
  // 3D & Physical
  stl: 'Physical', obj: 'Physical', glb: 'Physical', gltf: 'Physical', fbx: 'Physical',
  // Software
  js: 'Software', ts: 'Software', py: 'Software', rs: 'Software', go: 'Software',
  java: 'Software', cpp: 'Software', c: 'Software', html: 'Software', css: 'Software',
  json: 'Software', yml: 'Software', yaml: 'Software', sh: 'Software',
  // Data
  csv: 'Data', parquet: 'Data', sql: 'Data', db: 'Data', sqlite: 'Data', tsv: 'Data',
  // Knowledge & Documents
  pdf: 'Knowledge', doc: 'Knowledge', docx: 'Knowledge', md: 'Knowledge', txt: 'Knowledge',
  rtf: 'Knowledge', epub: 'Knowledge',
  // Design
  fig: 'Design', sketch: 'Design', psd: 'Design', ai: 'Design', xd: 'Design',
  // Business & Financial
  xlsx: 'Business', xls: 'Business', pptx: 'Business',
  // Packages
  zip: 'Digital', tar: 'Digital', gz: 'Digital'
};

export class AssetDragDropManager {
  constructor() {
    this.currentDrag = null; // { type, payload, sourceEl, previewEl }
    this.selectedAssetIds = new Set();
    this.lastSelectedId = null;
    this.undoStack = [];
    this.redoStack = [];
    this.dragGhost = null;
    this.autoScrollInterval = null;
  }

  // -------------------------------------------------------------
  // Multi-Selection Management
  // -------------------------------------------------------------
  select(id, options = {}) {
    let toggle = false;
    let range = false;
    let allItems = [];

    if (typeof options === 'boolean') {
      toggle = true;
      range = Boolean(arguments[2]);
      allItems = Array.isArray(arguments[3]) ? arguments[3] : [];
    } else if (typeof options === 'object' && options !== null) {
      toggle = Boolean(options.toggle);
      range = Boolean(options.range);
      allItems = Array.isArray(options.allItems) ? options.allItems : [];
    }

    const getId = (x) => (typeof x === 'string' ? x : x?.id);

    if (range && this.lastSelectedId && allItems.length) {
      const idxA = allItems.findIndex((x) => getId(x) === this.lastSelectedId);
      const idxB = allItems.findIndex((x) => getId(x) === id);
      if (idxA >= 0 && idxB >= 0) {
        const start = Math.min(idxA, idxB);
        const end = Math.max(idxA, idxB);
        for (let i = start; i <= end; i++) {
          const itemAid = getId(allItems[i]);
          if (itemAid) this.selectedAssetIds.add(itemAid);
        }
        return new Set(this.selectedAssetIds);
      }
    }

    if (toggle) {
      if (this.selectedAssetIds.has(id)) {
        this.selectedAssetIds.delete(id);
      } else {
        this.selectedAssetIds.add(id);
      }
    } else {
      this.selectedAssetIds.clear();
      if (id) this.selectedAssetIds.add(id);
    }

    this.lastSelectedId = id;
    return new Set(this.selectedAssetIds);
  }

  selectAll(allItems = []) {
    this.selectedAssetIds.clear();
    for (const item of allItems) {
      const id = typeof item === 'string' ? item : item?.id;
      if (id) this.selectedAssetIds.add(id);
    }
    return new Set(this.selectedAssetIds);
  }

  clearSelection() {
    this.selectedAssetIds.clear();
    this.lastSelectedId = null;
  }

  isSelected(id) {
    return this.selectedAssetIds.has(id);
  }

  getSelectedIds() {
    return Array.from(this.selectedAssetIds);
  }

  // -------------------------------------------------------------
  // Drag Ghost & Previews
  // -------------------------------------------------------------
  createDragGhost(label, count = 1) {
    this.removeDragGhost();
    const ghost = document.createElement('div');
    ghost.className = 'drag-ghost-preview';
    ghost.style.position = 'fixed';
    ghost.style.top = '-9999px';
    ghost.style.left = '-9999px';
    ghost.style.zIndex = '99999';
    ghost.style.pointerEvents = 'none';

    ghost.innerHTML = `
      <div class="drag-ghost-card">
        <span class="drag-ghost-icon">${count > 1 ? '▥' : '◇'}</span>
        <span class="drag-ghost-label">${esc(label)}</span>
        ${count > 1 ? `<span class="drag-ghost-badge">${count} items</span>` : ''}
      </div>
    `;

    document.body.appendChild(ghost);
    this.dragGhost = ghost;
    return ghost;
  }

  removeDragGhost() {
    if (this.dragGhost && this.dragGhost.parentNode) {
      this.dragGhost.parentNode.removeChild(this.dragGhost);
    }
    this.dragGhost = null;
  }

  // -------------------------------------------------------------
  // External File Extraction & Classification
  // -------------------------------------------------------------
  extractFileMetadata(file, relativePath = '', existingAssets = []) {
    return AssetDragDropManager.extractFileMetadata(file, relativePath, existingAssets);
  }

  static extractFileMetadata(file, relativePath = '', existingAssets = []) {
    const name = file.name || 'Unnamed file';
    const parts = name.split('.');
    const ext = parts.length > 1 ? '.' + parts.pop().toLowerCase() : '';
    const cleanExt = ext.replace(/^\./, '');
    const size = file.size || 0;
    const mime = file.type || 'application/octet-stream';
    const lastModified = file.lastModified ? new Date(file.lastModified).toISOString().slice(0, 10) : today();
    const suggestedDomain = EXTENSION_DOMAIN_MAP[cleanExt] || 'Digital';

    const sizeFormatted = size < 1024 * 1024
      ? `${(size / 1024).toFixed(1)} KB`
      : `${(size / (1024 * 1024)).toFixed(2)} MB`;

    const isDuplicate = (existingAssets || []).some(
      (a) => a.name.toLowerCase() === name.toLowerCase()
    );

    let fullPath = relativePath;
    if (fullPath && !fullPath.endsWith(name)) {
      fullPath = `${fullPath}/${name}`;
    }
    if (!fullPath) {
      fullPath = file.webkitRelativePath || name;
    }

    return {
      file,
      rawFile: file,
      name,
      extension: ext,
      cleanExt,
      size,
      sizeFormatted,
      mimeType: mime,
      mime,
      lastModified,
      relativePath: fullPath,
      suggestedDomain,
      suggestedCategory: suggestedDomain,
      isDuplicate,
      isImage: mime.startsWith('image/'),
      isCsv: cleanExt === 'csv' || mime === 'text/csv',
      isJson: cleanExt === 'json' || mime === 'application/json',
      isOverQuota: size > MEDIA_MAX_FILE
    };
  }

  static async extractFilesFromDrop(dataTransfer, existingAssets = []) {
    const results = [];
    const items = dataTransfer.items;

    if (items && items.length && items[0].webkitGetAsEntry) {
      // Modern FileSystem Entry API for folder extraction
      const queue = [];
      for (let i = 0; i < items.length; i++) {
        const entry = items[i].webkitGetAsEntry();
        if (entry) queue.push({ entry, path: '' });
      }

      while (queue.length > 0) {
        const { entry, path } = queue.shift();
        if (entry.isFile) {
          const file = await new Promise((res, rej) => entry.file(res, rej)).catch(() => null);
          if (file) {
            results.push(AssetDragDropManager.extractFileMetadata(file, path + file.name, existingAssets));
          }
        } else if (entry.isDirectory) {
          const dirReader = entry.createReader();
          const entries = await new Promise((res) => {
            dirReader.readEntries((ents) => res(ents || []), () => res([]));
          });
          for (const child of entries) {
            queue.push({ entry: child, path: `${path}${entry.name}/` });
          }
        }
      }
    } else if (dataTransfer.files && dataTransfer.files.length) {
      for (let i = 0; i < dataTransfer.files.length; i++) {
        results.push(AssetDragDropManager.extractFileMetadata(dataTransfer.files[i], '', existingAssets));
      }
    }

    return results;
  }

  // -------------------------------------------------------------
  // Undo & Redo System
  // -------------------------------------------------------------
  pushUndo(action) {
    if (!action || typeof action.undo !== 'function' || typeof action.redo !== 'function') return;
    this.undoStack.push({
      id: 'ACT-' + uid().slice(0, 8),
      time: new Date().toISOString(),
      ...action
    });
    if (this.undoStack.length > 30) this.undoStack.shift();
    this.redoStack = []; // Clear redo when a new operation occurs
  }

  async undo(db, onSave, onNotice, onRender) {
    if (!this.undoStack.length) return false;
    const action = this.undoStack.pop();
    try {
      await action.undo(db);
      this.redoStack.push(action);
      if (typeof onSave === 'function') onSave(`Undo: ${action.description || action.type}`);
      if (typeof onNotice === 'function') onNotice(`Reverted: ${action.description || 'action'}`, 'ok');
      if (typeof onRender === 'function') onRender();
      return true;
    } catch (err) {
      console.error('Failed to undo action:', err);
      throw err;
    }
  }

  async redo(db, onSave, onNotice, onRender) {
    if (!this.redoStack.length) return false;
    const action = this.redoStack.pop();
    try {
      await action.redo(db);
      this.undoStack.push(action);
      if (typeof onSave === 'function') onSave(`Redo: ${action.description || action.type}`);
      if (typeof onNotice === 'function') onNotice(`Reapplied: ${action.description || 'action'}`, 'ok');
      if (typeof onRender === 'function') onRender();
      return true;
    } catch (err) {
      console.error('Failed to redo action:', err);
      throw err;
    }
  }

  canUndo() {
    return this.undoStack.length > 0;
  }

  canRedo() {
    return this.redoStack.length > 0;
  }

  // -------------------------------------------------------------
  // Drag Life Cycle
  // -------------------------------------------------------------
  startDrag(type, payload, sourceEl, previewLabel, count = 1) {
    this.currentDrag = {
      type,
      payload,
      sourceEl,
      startedAt: Date.now()
    };

    if (sourceEl) {
      sourceEl.classList.add('drag-in-progress');
    }
    document.body.classList.add('global-drag-active');
    this.createDragGhost(previewLabel || 'Dragging', count);
  }

  endDrag() {
    if (this.currentDrag?.sourceEl) {
      this.currentDrag.sourceEl.classList.remove('drag-in-progress');
    }
    this.currentDrag = null;
    document.body.classList.remove('global-drag-active');
    this.removeDragGhost();
    this.stopAutoScroll();

    // Clean up any lingering drag-over classes
    document.querySelectorAll('.drop-target-active, .drop-target-valid, .drop-target-invalid').forEach((el) => {
      el.classList.remove('drop-target-active', 'drop-target-valid', 'drop-target-invalid');
    });
  }

  isDragging(type = null) {
    if (!this.currentDrag) return false;
    return type ? this.currentDrag.type === type : true;
  }

  getPayload() {
    return this.currentDrag?.payload || null;
  }

  // -------------------------------------------------------------
  // Auto-scrolling on viewport edges
  // -------------------------------------------------------------
  handleAutoScroll(e, container) {
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const threshold = 40;
    const speed = 12;

    if (e.clientY < rect.top + threshold) {
      container.scrollTop -= speed;
    } else if (e.clientY > rect.bottom - threshold) {
      container.scrollTop += speed;
    }
  }

  stopAutoScroll() {
    if (this.autoScrollInterval) {
      clearInterval(this.autoScrollInterval);
      this.autoScrollInterval = null;
    }
  }
}

export const dragDropManager = new AssetDragDropManager();
