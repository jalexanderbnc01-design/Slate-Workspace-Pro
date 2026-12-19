import React, { useEffect, useState } from 'react';
import { FolderPlus, ShieldCheck, X } from 'lucide-react';

// NEW DOSSIER — user-facing creation form for the SQLite dossier store
// (/api/signal-profiles POST). The browser never touches SQLite directly;
// this panel only speaks to the existing service routes. Visual language is
// the approved Signal dossier screen: same modal overlay as the Personnel
// Status viewer, same persona-field form grid as the identity form.
export const CreateDossierPanel: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onCreated: (dossier: { profile: { id: string; kind: string; mode: string; displayName: string } }) => void;
}> = ({ isOpen, onClose, onCreated }) => {
  const [displayName, setDisplayName] = useState<string>('');
  const [kind, setKind] = useState<string>('person');
  const [mode, setMode] = useState<string>('personal');
  const [handle, setHandle] = useState<string>('');
  const [roleTitle, setRoleTitle] = useState<string>('');
  const [status, setStatus] = useState<string>('active');
  const [nodeLocation, setNodeLocation] = useState<string>('');
  const [bio, setBio] = useState<string>('');
  const [tagsInput, setTagsInput] = useState<string>('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [requestError, setRequestError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const KIND_OPTIONS = ['person', 'company', 'client', 'vendor', 'project'];
  const MODE_OPTIONS = ['personal', 'business'];
  const STATUS_OPTIONS = ['active', 'standby', 'transmitting', 'offline'];

  useEffect(() => {
    if (isOpen) {
      setDisplayName('');
      setKind('person');
      setMode('personal');
      setHandle('');
      setRoleTitle('');
      setStatus('active');
      setNodeLocation('');
      setBio('');
      setTagsInput('');
      setFieldErrors({});
      setRequestError(null);
      setSubmitting(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (!displayName.trim()) errors.displayName = 'DISPLAY NAME is required';
    if (!KIND_OPTIONS.includes(kind)) errors.kind = 'TYPE must be one of the listed kinds';
    if (!MODE_OPTIONS.includes(mode)) errors.mode = 'MODE must be personal or business';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setRequestError(null);
    if (!validate()) return; // inline validation only; no request on invalid input
    setSubmitting(true);
    try {
      const tags = tagsInput.split(',').map((t) => t.trim().toUpperCase()).filter(Boolean);
      const res = await fetch('/api/signal-profiles', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          displayName: displayName.trim(),
          kind,
          mode,
          handle: handle.trim() || undefined,
          roleTitle: roleTitle.trim() || undefined,
          status,
          nodeLocation: nodeLocation.trim() || undefined,
          bio: bio.trim() || undefined,
          tags: tags.length ? tags : undefined,
          source: 'signalCreateDossier',
        }),
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.ok) {
        setRequestError(payload?.error ? `${payload.error}${payload.detail ? ` — ${payload.detail}` : ''}` : `Request failed (${res.status})`);
        return;
      }
      onCreated(payload.dossier);
      onClose();
    } catch (_) {
      setRequestError('Dossier store unreachable — check the Slate host and retry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#0A0A0B]/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 z-50 overflow-y-auto font-mono selection:bg-[#a8f22a] selection:text-[#0A0A0B]">
      <div className="bg-[#0F0F12] border border-[#2A2A2E] max-w-xl w-full p-4 sm:p-5 shadow-[0_0_25px_rgba(0,0,0,0.5)] text-[#D1D1D1] relative my-auto rounded-[8px] animate-fadeIn">
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-[#2A2A2E] pb-2.5 mb-3">
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1.5 bg-[#1A1A1E] border border-[#a8f22a]/50 px-2.5 py-1 rounded-[4px]">
              <FolderPlus className="w-3.5 h-3.5 text-[#a8f22a]" />
              <span className="text-[10px] font-bold text-[#a8f22a] uppercase tracking-widest">NEW DOSSIER</span>
            </div>
            <span className="text-[10px] text-[#6A6A72] hidden sm:inline">// SQLITE_STORE_WRITE</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-[#6A6A72] hover:text-white hover:bg-[#1A1A1E] transition rounded-[4px]"
            title="Close without creating"
            aria-label="Close new dossier form"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="persona-identityForm">
            <div className="persona-field sm:col-span-2">
              <label htmlFor="newDossierDisplayName">Display name *</label>
              <input
                id="newDossierDisplayName"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Person, company or node name"
                aria-invalid={Boolean(fieldErrors.displayName)}
                className={fieldErrors.displayName ? 'border-amber-500' : undefined}
              />
              {fieldErrors.displayName && <span className="text-[10px] text-amber-400">{fieldErrors.displayName}</span>}
            </div>

            <div className="persona-field">
              <label htmlFor="newDossierKind">Profile type *</label>
              <select
                id="newDossierKind"
                value={kind}
                onChange={(e) => setKind(e.target.value)}
                className="bg-[#0b1118] border border-[#26303c] rounded-[10px] px-2.5 py-2 text-[12px] text-white outline-none font-mono"
              >
                {KIND_OPTIONS.map((k) => <option key={k} value={k}>{k.toUpperCase()}</option>)}
              </select>
            </div>

            <div className="persona-field">
              <label htmlFor="newDossierMode">Mode *</label>
              <select
                id="newDossierMode"
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                className="bg-[#0b1118] border border-[#26303c] rounded-[10px] px-2.5 py-2 text-[12px] text-white outline-none font-mono"
              >
                {MODE_OPTIONS.map((m) => <option key={m} value={m}>{m.toUpperCase()}</option>)}
              </select>
            </div>

            <div className="persona-field">
              <label htmlFor="newDossierHandle">Handle</label>
              <input id="newDossierHandle" value={handle} onChange={(e) => setHandle(e.target.value)} placeholder="@handle" />
            </div>

            <div className="persona-field">
              <label htmlFor="newDossierRole">Role / title</label>
              <input id="newDossierRole" value={roleTitle} onChange={(e) => setRoleTitle(e.target.value)} placeholder="Operator / role title" />
            </div>

            <div className="persona-field">
              <label htmlFor="newDossierStatus">Status</label>
              <select
                id="newDossierStatus"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="bg-[#0b1118] border border-[#26303c] rounded-[10px] px-2.5 py-2 text-[12px] text-white outline-none font-mono"
              >
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.toUpperCase()}</option>)}
              </select>
            </div>

            <div className="persona-field">
              <label htmlFor="newDossierNode">Node / location</label>
              <input id="newDossierNode" value={nodeLocation} onChange={(e) => setNodeLocation(e.target.value)} placeholder="COLUMBUS_NODE_XX" />
            </div>

            <div className="persona-field sm:col-span-2">
              <label htmlFor="newDossierBio">Bio</label>
              <textarea
                id="newDossierBio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                placeholder="Short operational description"
                className="bg-[#0b1118] border border-[#26303c] rounded-[10px] px-3 py-2 text-[12px] text-[#e6edf3] outline-none font-mono resize-y focus:border-[#a8f22a] focus:shadow-[0_0_0_2px_rgba(168,242,42,0.15)]"
              />
            </div>

            <div className="persona-field sm:col-span-2">
              <label htmlFor="newDossierTags">Tags / specialties (comma separated)</label>
              <input id="newDossierTags" value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} placeholder="BIM_PIPELINE, AI_AGENTS" />
            </div>
          </div>

          {requestError && (
            <div className="mt-3 px-3 py-2 border border-amber-500/50 bg-amber-500/10 rounded-[6px]">
              <div className="flex items-start gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400 mt-0.5 shrink-0" />
                <span className="text-[11px] text-amber-400">{requestError}</span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-[#2A2A2E]">
            <span className="text-[9px] text-[#6A6A72] uppercase tracking-widest">POST /api/signal-profiles</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 bg-[#1A1A1E] border border-[#2A2A2E] text-[10px] text-[#93a2b5] hover:bg-[#2A2A2E] hover:text-white transition rounded-[6px] font-bold"
              >
                CANCEL
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-1.5 bg-gradient-to-r from-[#b7f21b] to-[#84db32] text-[#081005] text-[10px] font-black rounded-[6px] transition hover:brightness-110 disabled:opacity-40 disabled:cursor-wait flex items-center gap-1.5"
              >
                <FolderPlus className="w-3.5 h-3.5" />
                <span>{submitting ? 'CREATING…' : 'CREATE DOSSIER'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
