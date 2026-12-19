/**
 * WorkspaceFileRegistryPanel.tsx
 * Phase 3 §10 — Google File Registry controls inside the existing APIs &
 * Services Hub. Consumes ONLY the canonical Slate backend registry/transfer
 * endpoints (no direct Google fetches — the backend remains the single
 * authentication and execution authority).
 *
 * Capabilities: search, account filtering, folder navigation (parentId),
 * offset pagination (no silent truncation), metadata inspection, collections,
 * tags, favorites, transfer progress + cancellation, Google Picker launcher.
 */

import React, { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, FolderOpen, Star, HardDrive } from 'lucide-react';
import { WorkspaceGooglePicker } from './WorkspaceGooglePicker';

interface RegistryFile {
  slateAssetId: string;
  providerFileId: string;
  name: string | null;
  mimeType: string | null;
  accountId: string | null;
  size: number | null;
  modifiedTime: string | null;
  parentId: string | null;
  revisionId: string | null;
  trashed: boolean;
  shared: boolean;
  tags?: string[];
}

interface Collection {
  collectionId: string;
  name: string;
  itemCount?: number;
  description?: string | null;
}

interface Transfer {
  transferId: string;
  kind: string;
  name: string;
  status: string;
  bytesDone: number;
  bytesTotal: number;
  progressPct: number | null;
  error: string | null;
}

const BACKEND = '';
const PAGE_SIZE = 50;
const ACTIVE_STATUSES = ['INITIALIZING', 'RESUMING', 'IN_PROGRESS', 'INTERRUPTED'];

function fmtBytes(n: number | null | undefined): string {
  if (!n && n !== 0) return '—';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let v = n; let u = 0;
  while (v >= 1024 && u < units.length - 1) { v /= 1024; u += 1; }
  return `${v.toFixed(v >= 10 || u === 0 ? 0 : 1)} ${units[u]}`;
}

export const WorkspaceFileRegistryPanel: React.FC = () => {
  const [query, setQuery] = useState('');
  const [accountFilter, setAccountFilter] = useState<string>('');
  const [accounts, setAccounts] = useState<{ id: string; email: string | null }[]>([]);
  const [folderFilter, setFolderFilter] = useState<{ parentId: string; name?: string } | null>(null);
  const [offset, setOffset] = useState(0);
  const [files, setFiles] = useState<RegistryFile[]>([]);
  const [total, setTotal] = useState(0);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [activeCollection, setActiveCollection] = useState<string>('');
  const [favorites, setFavorites] = useState<RegistryFile[]>([]);
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [newCollection, setNewCollection] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [detailTags, setDetailTags] = useState<{ file: RegistryFile; tagInput: string } | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const refresh = useCallback(async () => {
    setBusy(true);
    try {
      const params = new URLSearchParams();
      params.set('limit', String(PAGE_SIZE));
      params.set('offset', String(offset));
      params.set('order', 'modified');
      if (query) params.set('query', query);
      if (accountFilter) params.set('accountId', accountFilter);
      if (folderFilter) params.set('parentId', folderFilter.parentId);
      if (activeCollection) params.set('collectionId', activeCollection);
      const [filesRes, colsRes, favRes, txRes] = await Promise.all([
        fetch(`${BACKEND}/api/google/registry/search?${params.toString()}`),
        fetch(`${BACKEND}/api/google/registry/collections`),
        fetch(`${BACKEND}/api/google/registry/favorites`),
        fetch(`${BACKEND}/api/google/fs/transfers`),
      ]);
      const filesJson = await filesRes.json();
      setFiles(filesJson.files || []);
      setTotal(filesJson.total || 0);
      const colsJson = await colsRes.json();
      setCollections(colsJson.collections || []);
      const favJson = await favRes.json();
      setFavorites(favJson.favorites || []);
      const txJson = await txRes.json();
      setTransfers(txJson.transfers || []);
      setFeedback(null);
    } catch (error: any) {
      setFeedback(`Registry unavailable: ${error.message || error}`);
    } finally {
      setBusy(false);
    }
  }, [query, accountFilter, folderFilter, offset, activeCollection]);

  useEffect(() => { void refresh(); }, [refresh]);

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch('/api/google/accounts');
        const json = await res.json();
        setAccounts((json.accounts || []).filter((a: any) => !!a.email && !String(a.email).endsWith('@slate.local')));
      } catch { /* filter simply stays unpopulated */ }
    })();
  }, []);

  // Live transfer progress while anything is in flight.
  useEffect(() => {
    const active = transfers.some((t) => ACTIVE_STATUSES.includes(t.status));
    if (!active) return undefined;
    const iv = setInterval(() => { void refresh(); }, 2000);
    return () => clearInterval(iv);
  }, [transfers, refresh]);

  const createCollection = async () => {
    if (!newCollection.trim()) return;
    setBusy(true);
    try {
      const r = await fetch(`${BACKEND}/api/google/registry/collections`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newCollection.trim() }),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      setNewCollection('');
      await refresh();
    } catch (error: any) {
      setFeedback(`Create failed: ${error.message || error}`);
    } finally { setBusy(false); }
  };

  const deleteCollection = async (collectionId: string) => {
    setBusy(true);
    try {
      const r = await fetch(`${BACKEND}/api/google/registry/collections/${collectionId}`, { method: 'DELETE' });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      if (activeCollection === collectionId) setActiveCollection('');
      await refresh();
    } catch (error: any) {
      setFeedback(`Delete failed: ${error.message || error}`);
    } finally { setBusy(false); }
  };

  const removeCollectionItem = async (collectionId: string, slateAssetId: string) => {
    setBusy(true);
    try {
      const r = await fetch(`${BACKEND}/api/google/registry/collections/${collectionId}/items/${slateAssetId}`, { method: 'DELETE' });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      await refresh();
    } catch (error: any) {
      setFeedback(`Remove failed: ${error.message || error}`);
    } finally { setBusy(false); }
  };

  const toggleFavorite = async (file: RegistryFile, current: boolean) => {
    setBusy(true);
    try {
      const r = await fetch(`${BACKEND}/api/google/registry/favorites`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slateAssetId: file.slateAssetId, favorite: !current }),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      await refresh();
    } catch (error: any) {
      setFeedback(`Favorite failed: ${error.message || error}`);
    } finally { setBusy(false); }
  };

  const addTag = async (f: RegistryFile, tag: string) => {
    setBusy(true);
    try {
      const tags = Array.from(new Set([...(f.tags || []), tag.trim()].filter(Boolean)));
      const r = await fetch(`${BACKEND}/api/google/registry/tags`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slateAssetId: f.slateAssetId, tags }),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      setDetailTags(null);
      await refresh();
    } catch (error: any) {
      setFeedback(`Tag failed: ${error.message || error}`);
    } finally { setBusy(false); }
  };

  const removeTag = async (f: RegistryFile, tag: string) => {
    setBusy(true);
    try {
      const tags = (f.tags || []).filter((t) => t !== tag);
      const r = await fetch(`${BACKEND}/api/google/registry/tags`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slateAssetId: f.slateAssetId, tags }),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      await refresh();
    } catch (error: any) {
      setFeedback(`Tag removal failed: ${error.message || error}`);
    } finally { setBusy(false); }
  };

  const addToCollection = async (collectionId: string, slateAssetIds: string) => {
    if (!collectionId || !slateAssetIds) return;
    setBusy(true);
    try {
      const r = await fetch(`${BACKEND}/api/google/registry/collections/${collectionId}/items`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slateAssetIds }),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      setDetailTags(null);
      await refresh();
    } catch (error: any) {
      setFeedback(`Add failed: ${error.message || error}`);
    } finally { setBusy(false); }
  };

  const cancelTransfer = async (transferId: string) => {
    setBusy(true);
    try {
      const r = await fetch(`${BACKEND}/api/google/fs/transfers/${transferId}/cancel`, { method: 'POST' });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      await refresh();
    } catch (error: any) {
      setFeedback(`Cancel failed: ${error.message || error}`);
    } finally { setBusy(false); }
  };

  const favIds = new Set(favorites.map((f) => f.slateAssetId));
  const activeTransfers = transfers.filter((t) => ACTIVE_STATUSES.includes(t.status));
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.floor(offset / PAGE_SIZE) + 1;

  const inputCls = 'bg-[#0f1112] border border-[#444746] rounded px-2 py-1.5 text-[11px] text-[#e2e2e6] placeholder-[#9aa0a6] outline-none focus:border-[#a8c7fa]';

  return (
    <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4" data-testid="file-registry-panel">
      {/* Search + account filter + registry pagination (§9) */}
      <div className="flex items-center gap-2 flex-wrap">
        <input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOffset(0); }}
          placeholder="Search registry (name or MIME)…"
          className={`flex-1 min-w-[180px] bg-[#1a1c1e] border border-[#444746] rounded-lg px-3 py-2 text-xs text-[#e2e2e6] placeholder-[#9aa0a6] outline-none focus:border-[#a8c7fa]`}
          data-testid="registry-search-input"
        />
        <select
          value={accountFilter}
          onChange={(e) => { setAccountFilter(e.target.value); setOffset(0); }}
          className={`${inputCls} max-w-[220px]`}
          data-testid="registry-account-filter"
          title="Filter by connected account"
        >
          <option value="">All accounts</option>
          {accounts.map((a) => <option key={a.id} value={a.id}>{a.email}</option>)}
        </select>
        {folderFilter && (
          <span className="flex items-center gap-1 text-[10px] text-[#a8c7fa] bg-[#1e2a3a] px-2 py-1 rounded" data-testid="registry-folder-filter">
            <FolderOpen className="w-3 h-3" /> {folderFilter.name || folderFilter.parentId.slice(0, 10)}…
            <button onClick={() => { setFolderFilter(null); setOffset(0); }} className="text-[#c4c7c5] hover:text-white cursor-pointer">✕</button>
          </span>
        )}
        {activeCollection && (
          <span className="flex items-center gap-1 text-[10px] text-[#6dd58c] bg-[#1e3a2a] px-2 py-1 rounded" data-testid="registry-collection-filter">
            collection: {collections.find((c) => c.collectionId === activeCollection)?.name || activeCollection}
            <button onClick={() => { setActiveCollection(''); setOffset(0); }} className="text-[#c4c7c5] hover:text-white cursor-pointer">✕</button>
          </span>
        )}
        <button
          onClick={() => { setPickerOpen(true); }}
          disabled={busy}
          className="px-3 py-2 rounded-lg text-xs font-semibold border border-[#444746] hover:border-[#a8c7fa] text-[#e2e2e6] cursor-pointer flex items-center gap-1.5"
          data-testid="registry-picker-button"
          title="Select Drive files with the official Google Picker and register them"
        >
          <HardDrive className="w-3.5 h-3.5" /> Pick files…
        </button>
        <button
          onClick={() => { void refresh(); }}
          disabled={busy}
          className={`px-3 py-2 rounded-lg text-xs font-semibold border border-[#444746] ${busy ? 'opacity-50' : 'hover:border-[#a8c7fa]'} text-[#e2e2e6] cursor-pointer`}
        >
          {busy ? '…' : 'Search'}
        </button>
        <span data-testid="registry-count" className="text-[11px] text-[#9aa0a6] whitespace-nowrap">{total} registered</span>
      </div>
      {feedback && <div className="text-[11px] text-[#fdd663]">{feedback}</div>}

      {/* Transfers (§6) */}
      <section className="bg-[#1a1c1e] border border-[#444746] rounded-xl">
        <div className="px-4 py-2.5 text-xs font-semibold text-[#e2e2e6] border-b border-[#444746]">
          Transfers {activeTransfers.length > 0 && <span className="text-[#a8c7fa]">({activeTransfers.length} active)</span>}
        </div>
        {transfers.length === 0 && <div className="px-4 py-3 text-[11px] text-[#9aa0a6]">No transfer jobs in this session.</div>}
        {transfers.slice(0, 8).map((t) => (
          <div key={t.transferId} className="px-4 py-2 border-b border-[#2a2c2e] last:border-b-0 text-[11px] text-[#c4c7c5] space-y-1">
            <div className="flex items-center gap-3">
              <span className={`px-1.5 rounded text-[9px] font-bold ${t.status === 'COMPLETED' ? 'bg-[#1e3a2a] text-[#6dd58c]' : t.status === 'IN_PROGRESS' ? 'bg-[#1e2a3a] text-[#a8c7fa]' : t.status === 'FAILED' || t.status === 'CANCELLED' ? 'bg-[#3a1e22] text-[#f2b8b5]' : 'bg-[#4b3a1e] text-[#fdd663]'}`}>{t.status}</span>
              <span className="font-semibold">{t.kind}</span>
              <span className="flex-1 truncate">{t.name}</span>
              <span>{fmtBytes(t.bytesDone)}{t.bytesTotal ? ` / ${fmtBytes(t.bytesTotal)}` : ''}</span>
              {ACTIVE_STATUSES.includes(t.status) && (
                <button onClick={() => { void cancelTransfer(t.transferId); }} className="px-2 py-0.5 rounded border border-[#444746] hover:border-[#93000a] hover:text-[#f2b8b5] cursor-pointer">Cancel</button>
              )}
            </div>
            {t.progressPct !== null && ACTIVE_STATUSES.includes(t.status) && (
              <div className="h-1 rounded bg-[#282a2d] overflow-hidden" data-testid="transfer-progress">
                <div className="h-full bg-[#a8c7fa] transition-all" style={{ width: `${Math.max(2, Math.min(100, t.progressPct))}%` }} />
              </div>
            )}
            {t.error && <div className="text-[9px] text-[#f2b8b5]">{t.error}</div>}
          </div>
        ))}
      </section>

      {/* Collections (§8) */}
      <section className="bg-[#1a1c1e] border border-[#444746] rounded-xl">
        <div className="px-4 py-2.5 text-xs font-semibold text-[#e2e2e6] border-b border-[#444746]">
          Collections (virtual — no duplication)
        </div>
        <div className="px-4 py-2 flex gap-2 items-center">
          <input
            value={newCollection}
            onChange={(e) => setNewCollection(e.target.value)}
            placeholder="New collection name…"
            className={`flex-1 ${inputCls}`}
          />
          <button onClick={() => { void createCollection(); }} disabled={busy || !newCollection.trim()} className={`px-3 py-1.5 rounded text-[11px] font-semibold border border-[#444746] ${busy || !newCollection.trim() ? 'opacity-40' : 'hover:border-[#a8c7fa]'} text-[#e2e2e6] cursor-pointer`}>Create</button>
        </div>
        {collections.map((c) => (
          <div key={c.collectionId} className="px-4 py-1.5 text-[11px] text-[#c4c7c5] flex items-center gap-2 border-b border-[#2a2c2e] last:border-b-0">
            <button
              onClick={() => { setActiveCollection(activeCollection === c.collectionId ? '' : c.collectionId); setOffset(0); }}
              title="Filter registry by this collection"
              className={`cursor-pointer font-semibold ${activeCollection === c.collectionId ? 'text-[#6dd58c]' : 'hover:text-[#a8c7fa]'}`}
            >
              {c.name}
            </button>
            <span className="text-[#9aa0a6]">{c.itemCount ?? 0} items</span>
            <span className="text-[#9aa0a6] font-mono text-[10px] truncate flex-1">{c.collectionId}</span>
            <button onClick={() => { void deleteCollection(c.collectionId); }} title="Delete collection (membership only — Drive files untouched)" className="text-[#9aa0a6] hover:text-[#f2b8b5] cursor-pointer">✕</button>
          </div>
        ))}
      </section>

      {/* Files (§8/§9) with pagination */}
      <section className="bg-[#1a1c1e] border border-[#444746] rounded-xl">
        <div className="px-4 py-2.5 text-xs font-semibold text-[#e2e2e6] border-b border-[#444746] flex items-center justify-between">
          <span>Registered files {favorites.length > 0 && <span className="text-[#fdd663]">· {favorites.length} favorites</span>}</span>
          <span className="flex items-center gap-2 text-[10px] text-[#9aa0a6] font-normal" data-testid="registry-pagination">
            <button
              onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
              disabled={offset === 0 || busy}
              className={`p-1 rounded hover:text-white cursor-pointer ${offset === 0 ? 'opacity-30' : ''}`}
              title="Previous page"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            page {currentPage} / {totalPages}
            <button
              onClick={() => setOffset(offset + PAGE_SIZE < total ? offset + PAGE_SIZE : offset)}
              disabled={offset + PAGE_SIZE >= total || busy}
              className={`p-1 rounded hover:text-white cursor-pointer ${offset + PAGE_SIZE >= total ? 'opacity-30' : ''}`}
              title="Next page"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </span>
        </div>
        {files.length === 0 && <div className="px-4 py-3 text-[11px] text-[#9aa0a6]">Nothing registered for this filter — browse a Drive folder, or use "Pick files…" to register files via the Google Picker.</div>}
        {files.map((f) => (
          <div key={f.slateAssetId} className="border-b border-[#2a2c2e] last:border-b-0">
            <button
              onClick={() => { setExpanded(expanded === f.slateAssetId ? null : f.slateAssetId); setDetailTags(expanded === f.slateAssetId ? null : { file: f, tagInput: '' }); }}
              className="w-full px-4 py-2 text-left text-[11px] text-[#c4c7c5] flex items-center gap-3 hover:bg-[#282a2d]/50 cursor-pointer"
            >
              <span
                onClick={(e) => { e.stopPropagation(); void toggleFavorite(f, favIds.has(f.slateAssetId)); }}
                className={`cursor-pointer ${favIds.has(f.slateAssetId) ? 'text-[#fdd663]' : 'text-[#9aa0a6] hover:text-[#fdd663]'}`}
                title={favIds.has(f.slateAssetId) ? 'Remove favorite' : 'Add favorite'}
              >
                {favIds.has(f.slateAssetId) ? <Star className="w-3.5 h-3.5 fill-current" /> : <Star className="w-3.5 h-3.5" />}
              </span>
              <span className="flex-1 truncate">{f.name || f.providerFileId}{f.trashed && <span className="text-[#f2b8b5] text-[9px] ml-1">TRASHED</span>}</span>
              {(f.tags || []).map((tg) => <span key={tg} onClick={(e) => { e.stopPropagation(); void removeTag(f, tg); }} title="Remove tag" className="px-1.5 rounded bg-[#2a2c2e] text-[10px] text-[#a8c7fa] hover:bg-[#3a2020] cursor-pointer">{tg} ✕</span>)}
              <span className="text-[#9aa0a6] font-mono text-[10px]">{fmtBytes(f.size)}</span>
            </button>
            {expanded === f.slateAssetId && detailTags && detailTags.file.slateAssetId === f.slateAssetId && (
              <div className="px-8 py-2 bg-[#0f1112] space-y-2" data-testid="registry-file-detail">
                {/* Metadata inspection (§3 contract fields) */}
                <dl className="grid grid-cols-[90px_1fr] gap-x-2 gap-y-0.5 text-[10px] text-[#9aa0a6]">
                  <dt>Asset ID</dt><dd className="font-mono break-all text-[#c4c7c5]">{f.slateAssetId}</dd>
                  <dt>Drive ID</dt><dd className="font-mono break-all text-[#c4c7c5]">{f.providerFileId}</dd>
                  <dt>Type</dt><dd className="font-mono break-all text-[#c4c7c5]">{f.mimeType || '—'}</dd>
                  <dt>Account</dt><dd className="font-mono break-all text-[#c4c7c5]">{f.accountId || '—'}</dd>
                  <dt>Modified</dt><dd className="text-[#c4c7c5]">{f.modifiedTime || '—'}</dd>
                  <dt>Size</dt><dd className="text-[#c4c7c5]">{fmtBytes(f.size)}{f.shared ? ' · shared' : ''}</dd>
                </dl>
                {f.parentId && (
                  <button
                    onClick={() => { setFolderFilter({ parentId: f.parentId! }); setOffset(0); }}
                    className="text-[10px] text-[#a8c7fa] hover:underline cursor-pointer flex items-center gap-1"
                    data-testid="show-in-folder"
                  >
                    <FolderOpen className="w-3 h-3" /> Show files in parent folder
                  </button>
                )}
                <div className="flex gap-2 items-center">
                  <input
                    value={detailTags.tagInput}
                    onChange={(e) => setDetailTags({ ...detailTags, tagInput: e.target.value })}
                    placeholder="Add tag…"
                    className={`flex-1 ${inputCls}`}
                  />
                  <button onClick={() => { void addTag(f, detailTags.tagInput); }} className="px-2 py-1 rounded text-[11px] border border-[#444746] hover:border-[#a8c7fa] text-[#e2e2e6] cursor-pointer">Tag</button>
                </div>
                <select
                  onChange={(e) => { void addToCollection(e.target.value, f.slateAssetId); }}
                  defaultValue=""
                  className={`${inputCls} w-full`}
                >
                  <option value="">Add to collection…</option>
                  {collections.map((c) => <option key={c.collectionId} value={c.collectionId}>{c.name}</option>)}
                </select>
              </div>
            )}
          </div>
        ))}
      </section>

      <div className="text-[10px] text-[#9aa0a6]">
        Registry metadata lives in Slate; Google Drive remains the content authority. Account-isolated, no credentials in this panel.
      </div>

      {/* Google Picker modal used from the Drive header and this panel alike */}
      {pickerOpen && (
        <WorkspaceGooglePicker
          onClose={() => setPickerOpen(false)}
          addToCollectionId={activeCollection || null}
          onPicked={() => { void refresh(); }}
        />
      )}
    </div>
  );
};
