/**
 * WorkspaceGooglePicker.tsx
 * Phase 3 §5 — official Google Picker integration for Slate Workspace.
 *
 * Token model (never changes): the ONLY material that reaches this component is a
 * short-lived ACCESS-ONLY OAuth token scoped `drive.file` issued by the canonical
 * backend (`POST /api/google/picker/session`). Refresh tokens, client secrets and
 * other account credentials never reach the frontend. Picked files are registered
 * through the canonical backend registry (`/api/google/fs/inspect/:fileId?sync=1`).
 *
 * Configuration: the Picker widget requires a browser-restricted Google Cloud API
 * key. When `developerKey` is null the component shows exact configuration
 * instructions instead of failing silently.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { X, RefreshCw, Settings2, User, FolderOpen } from 'lucide-react';

interface PickerAccount {
  id: string;
  email: string | null;
  name?: string | null;
}

interface PickerSession {
  oauthToken: string;
  appId: string | null;
  developerKey: string | null;
  accountId: string | null;
  accountEmail: string | null;
  tokenType: string;
}

interface PickedResult {
  providerFileId: string;
  name: string | null;
  mimeType: string | null;
  slateAssetId: string | null;
  error?: string;
}

interface WorkspaceGooglePickerProps {
  onClose: () => void;
  /** Optional collection to auto-assign picked files to. */
  addToCollectionId?: string | null;
  /** Called after successful registration of picked files. */
  onPicked?: (results: PickedResult[]) => void;
}

type PickerState =
  | { phase: 'loading-session' }
  | { phase: 'config-required' }
  | { phase: 'loading-widget' }
  | { phase: 'ready' }
  | { phase: 'widget-error'; message: string }
  | { phase: 'registering'; picked: any[] }
  | { phase: 'done'; results: PickedResult[] };

declare global {
  interface Window {
    gapi?: any;
  }
}

function loadGapi(): Promise<void> {
  if (window.gapi?.picker) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[src*="apis.google.com/js/api.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('Failed to load apis.google.com/js/api.js')));
      if (window.gapi) resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://apis.google.com/js/api.js';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load apis.google.com/js/api.js (offline or blocked by the environment).'));
    document.head.appendChild(script);
  });
}

export const WorkspaceGooglePicker: React.FC<WorkspaceGooglePickerProps> = ({ onClose, addToCollectionId, onPicked }) => {
  const [accounts, setAccounts] = useState<PickerAccount[]>([]);
  const [accountId, setAccountId] = useState<string>('');
  const [state, setState] = useState<PickerState>({ phase: 'loading-session' });
  const [session, setSession] = useState<PickerSession | null>(null);
  const pickerHostRef = useRef<HTMLDivElement>(null);
  const pickerShownRef = useRef(false);
  const autoStartRef = useRef(false);

  const gp = () => (window as any).google?.picker;

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch('/api/google/accounts');
        const json = await res.json();
        const usable = (json.accounts || []).filter((a: any) => !!a.email && !String(a.email).endsWith('@slate.local'));
        setAccounts(usable);
        const active = usable.find((a: any) => a.id === json.activeAccountId) || usable[0];
        if (active) {
          setAccountId(active.id);
          // Auto-request the session so the modal shows status immediately;
          // the user can still switch accounts and re-open manually.
          if (!autoStartRef.current) {
            autoStartRef.current = true;
            void openPicker(active.id);
          }
        }
      } catch { /* handled by session failure */ }
    })();
  }, []);

  const openPicker = useCallback(async (selectedAccountId: string | null) => {
    setState({ phase: 'loading-session' });
    setSession(null);
    pickerShownRef.current = false;
    try {
      const res = await fetch('/api/google/picker/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountId: selectedAccountId || null }),
      });
      const json = await res.json();
      if (!json.ok) {
        setSession(null);
        setState({ phase: 'widget-error', message: json.error || `Session failed (HTTP ${res.status}).` });
        return;
      }
      const sess = json.session as PickerSession;
      setSession(sess);
      if (!sess.developerKey) {
        setState({ phase: 'config-required' });
        return;
      }
      setState({ phase: 'loading-widget' });
      await loadGapi();
      await new Promise<void>((resolve) => window.gapi.load('picker', { callback: () => resolve() }));
      if (pickerShownRef.current) return;
      pickerShownRef.current = true;
      setState({ phase: 'ready' });
      const P = gp();
      const docsView = new P.DocsView()
        .setIncludeFolders(true)
        .setSelectFolderEnabled(true)
        .setMode(P.DocsViewMode.LIST);
      const builder = new P.PickerBuilder()
        .addView(docsView)
        .addView(P.ViewId.RECENTLY_PICKED)
        .enableFeature(P.Feature.MULTISELECT_ENABLED)
        .setOAuthToken(sess.oauthToken)
        .setDeveloperKey(sess.developerKey)
        .setCallback(async (data: any) => {
          if (data.action === 'picked' && Array.isArray(data.docs) && data.docs.length > 0) {
            await registerPicked(sess, data.docs);
          } else if (data.action === 'cancel') {
            setState({ phase: 'ready' });
          }
        });
      if (sess.appId) builder.setAppId(sess.appId);
      const picker = builder.build();
      picker.setVisible(true);
    } catch (error: any) {
      setState({ phase: 'widget-error', message: error?.message || String(error) });
    }
  }, []);

  const registerPicked = useCallback(async (sess: PickerSession, docs: any[]) => {
    setState({ phase: 'registering', picked: docs });
    const results: PickedResult[] = [];
    for (const doc of docs) {
      try {
        const res = await fetch(`/api/google/fs/inspect/${encodeURIComponent(doc.id)}?sync=1${accountId ? `&accountId=${encodeURIComponent(accountId)}` : ''}`);
        const json = await res.json();
        if (!json.ok) throw new Error(json.error || `HTTP ${res.status}`);
        results.push({
          providerFileId: json.file.providerFileId,
          name: json.file.name,
          mimeType: json.file.mimeType,
          slateAssetId: json.file.slateAssetId,
        });
      } catch (error: any) {
        results.push({ providerFileId: doc.id, name: doc.name || null, mimeType: null, slateAssetId: null, error: error.message || String(error) });
      }
    }
    if (addToCollectionId) {
      const ok = results.filter((r) => r.slateAssetId);
      if (ok.length > 0) {
        try {
          await fetch(`/api/google/registry/collections/${addToCollectionId}/items`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ slateAssetIds: ok.map((r) => r.slateAssetId).join(',') }),
          });
        } catch { /* registration already good; collection add best-effort */ }
      }
    }
    setState({ phase: 'done', results });
    if (onPicked) onPicked(results);
  }, [accountId, addToCollectionId, onPicked]);

  const phase = state.phase;
  const activeEmail = session?.accountEmail || accounts.find((a) => a.id === accountId)?.email || null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" data-testid="google-picker-modal">
      <div className="w-[560px] max-h-[80vh] overflow-y-auto bg-[#1a1c1e] border border-[#444746] rounded-2xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-[#444746]">
          <div className="flex items-center gap-2">
            <FolderOpen className="w-4 h-4 text-[#a8c7fa]" />
            <span className="text-sm font-semibold text-[#e2e2e6]">Google Picker</span>
            {activeEmail && (
              <span className="flex items-center gap-1 text-[10px] text-[#c4c7c5] bg-[#282a2d] rounded-full px-2 py-0.5">
                <User className="w-3 h-3" /> {activeEmail}
              </span>
            )}
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-[#444746] text-[#c4c7c5] hover:text-white cursor-pointer" title="Close">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Account selector (account-aware selection) */}
        {accounts.length > 0 && state.phase !== 'done' && (
          <div className="px-5 py-3 flex items-center gap-2 border-b border-[#2a2c2e]">
            <label className="text-[11px] text-[#9aa0a6] whitespace-nowrap">Account:</label>
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="flex-1 bg-[#0f1112] border border-[#444746] rounded px-2 py-1.5 text-[11px] text-[#e2e2e6] outline-none focus:border-[#a8c7fa]"
            >
              {accounts.map((a) => <option key={a.id} value={a.id}>{a.email || a.name || a.id}</option>)}
            </select>
            <button
              onClick={() => { void openPicker(accountId || null); }}
              disabled={state.phase === 'loading-session' || state.phase === 'loading-widget'}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border border-[#444746] text-[#e2e2e6] cursor-pointer hover:border-[#a8c7fa] ${state.phase.startsWith('loading') ? 'opacity-50' : ''}`}
              data-testid="picker-open-button"
            >
              Open Picker
            </button>
          </div>
        )}

        <div className="px-5 py-4 text-[11px] space-y-3" data-testid="picker-body">
          {state.phase === 'loading-session' && (
            <div className="flex items-center gap-2 text-[#9aa0a6]"><RefreshCw className="w-3.5 h-3.5 animate-spin" /> Requesting picker session from the Slate backend…</div>
          )}

          {state.phase === 'loading-widget' && (
            <div className="flex items-center gap-2 text-[#9aa0a6]"><RefreshCw className="w-3.5 h-3.5 animate-spin" /> Loading Google Picker widget…</div>
          )}

          {phase !== 'loading-session' && phase !== 'done' && session && activeEmail && (
            <div className="text-[#9aa0a6]">
              <Settings2 className="w-3 h-3 inline mr-1" />
              Session ready: short-lived <b>access-only</b> token scoped <span className="font-mono">drive.file</span> — no refresh material reaches this window.
            </div>
          )}

          {state.phase === 'ready' && (
            <div className="text-[#9aa0a6]">
              The Google Picker dialog window is open above this panel. Select files and they will be
              auto-registered into the Slate File Registry for the selected account.
            </div>
          )}

          {phase === 'config-required' && (
            <div data-testid="picker-config-required" className="space-y-2">
              <div className="text-[#fdd663] font-semibold">Google Picker API key not configured</div>
              <div className="text-[#c4c7c5]">
                The backend session is healthy (access-only
                <span className="font-mono"> drive.file</span> token issued{activeEmail ? <> for <b>{activeEmail}</b></> : null}), but no browser API key is set
                (<span className="font-mono">SLATE_GOOGLE_API_KEY</span>). The official Picker widget requires one.
              </div>
              <ol className="list-decimal list-inside space-y-1 text-[#c4c7c5] ml-1">
                <li>Open <span className="font-mono break-all">https://console.cloud.google.com/apis/credentials</span> in the project that owns the Slate OAuth client.</li>
                <li>Confirm the <b>Google Picker API</b> and <b>Google Drive API</b> are enabled (APIs &amp; Services → Library).</li>
                <li>Create an API key (Credentials → Create credentials → API key). This key is public browser data — restrict it:</li>
                <li className="ml-4">Application restriction → HTTP referrers → add <span className="font-mono">http://127.0.0.1:3000/*</span> (the Workspace bridge origin; add <span className="font-mono">http://localhost:3000/*</span> for dev, and your published origin for external environments).</li>
                <li className="ml-4">API restriction → restrict to Google Picker API + Google Drive API.</li>
                <li>Set the key for the canonical host: add <span className="font-mono">SLATE_GOOGLE_API_KEY=YOUR_KEY</span> to <span className="font-mono">E:\slate\.env</span>, then restart the Slate host.</li>
                <li>Reopen this dialog — the Picker widget will load automatically.</li>
              </ol>
              <div className="text-[#9aa0a6]">No refresh token leaves the server at any point; only this drive.file-scoped short-lived access token is used by the widget.</div>
            </div>
          )}

          {phase === 'registering' && (
            <div className="flex items-center gap-2 text-[#9aa0a6]">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Registering {state.picked.length} picked file(s) into the Slate File Registry…
            </div>
          )}

          {phase === 'widget-error' && (
            <div className="space-y-2" data-testid="picker-widget-error">
              <div className="text-[#f2b8b5] font-semibold">Picker could not start</div>
              <div className="text-[#c4c7c5]">{state.message}</div>
              {session && <div className="text-[#9aa0a6]">Check that the API key is valid, the Picker API is enabled, and the window origin is in the key's allowed HTTP referrers.</div>}
            </div>
          )}

          {phase === 'done' && (
            <div className="space-y-2" data-testid="picker-done">
              <div className="text-[#6dd58c] font-semibold">{state.results.filter((r) => r.slateAssetId).length} of {state.results.length} picked file(s) registered.</div>
              {state.results.map((r) => (
                <div key={r.providerFileId} className="px-3 py-1.5 bg-[#0f1112] border border-[#2a2c2e] rounded text-[#c4c7c5]">
                  <div className="truncate">{r.name || r.providerFileId}</div>
                  {r.slateAssetId
                    ? <div className="text-[9px] font-mono text-[#9aa0a6] truncate">{r.slateAssetId} · {r.mimeType || 'unknown type'}</div>
                    : <div className="text-[9px] text-[#f2b8b5]">Registration failed: {r.error}</div>}
                </div>
              ))}
              <button onClick={() => { void openPicker(accountId || null); }} className="px-3 py-1.5 rounded-lg text-[11px] font-semibold border border-[#444746] text-[#e2e2e6] hover:border-[#a8c7fa] cursor-pointer">Pick more…</button>
            </div>
          )}
        </div>

        <div ref={pickerHostRef} data-testid="picker-host" />
      </div>
    </div>
  );
};
