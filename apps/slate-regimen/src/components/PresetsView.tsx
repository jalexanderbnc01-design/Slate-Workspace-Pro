import React, { useEffect, useMemo, useRef, useState } from 'react';
import './regimenWorkspaces.css';

type Preset = {
  id: string; name: string; description?: string; activeDays: string[]; blocks: Array<{ id: string; start: string; end: string; title: string; category?: string; color?: string; timerProfile?: string; notes?: string }>;
  notificationDefaults?: { enabled: boolean; channels: { slate: boolean; windows: boolean; slack: boolean }; reminderMinutesBefore: number; notifyAtStart: boolean; notifyAtEnd: boolean };
  userOwned?: boolean;
};
type Activation = { activationId: string; presetId: string; state: string; startDate: string; notificationPreferences?: Preset['notificationDefaults'] };

const emptyPolicy = { enabled: false, channels: { slate: true, windows: true, slack: false }, reminderMinutesBefore: 5, notifyAtStart: true, notifyAtEnd: false };
const DAYS = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'] as const;
const toMinutes = (value: string) => { const [h, m] = (value || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };

export const PresetsView: React.FC = () => {
  const [presets, setPresets] = useState<Preset[]>([]);
  const [activations, setActivations] = useState<Activation[]>([]);
  const [selected, setSelected] = useState<Preset | null>(null);
  const [draft, setDraft] = useState<any>(null);
  const [preview, setPreview] = useState<any>(null);
  const [message, setMessage] = useState('');
  const [loadError, setLoadError] = useState('');
  const [loading, setLoading] = useState(true);
  const [policy, setPolicy] = useState<any>(emptyPolicy);
  const [selectedBlock, setSelectedBlock] = useState<number>(0);
  const fileRef = useRef<HTMLInputElement>(null);
  const toDraft = (preset: Preset) => ({ ...preset, activeDays: [...preset.activeDays], blocks: preset.blocks.map((block: any) => ({ ...block })), notificationDefaults: { ...emptyPolicy, ...(preset.notificationDefaults || {}), channels: { ...emptyPolicy.channels, ...(preset.notificationDefaults?.channels || {}) } } });
  const refresh = async () => {
    const response = await fetch('/api/regimen/presets');
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Preset library unavailable');
    const nextPresets: Preset[] = data.presets || [];
    const nextSelected = nextPresets.find((preset) => preset.id === selected?.id) || nextPresets[0] || null;
    setPresets(nextPresets);
    setActivations(data.activations || []);
    setSelected(nextSelected);
    setDraft(nextSelected ? toDraft(nextSelected) : null);
    setPolicy(nextSelected ? { ...emptyPolicy, ...(nextSelected.notificationDefaults || {}), channels: { ...emptyPolicy.channels, ...(nextSelected.notificationDefaults?.channels || {}) } } : emptyPolicy);
  };
  useEffect(() => { setLoading(true); refresh().then(() => setLoadError('')).catch((error) => setLoadError(error.message)).finally(() => setLoading(false)); }, []);
  const active = useMemo(() => activations.find((item) => item.state === 'active'), [activations]);
  const choose = (preset: Preset) => { setSelected(preset); setDraft(toDraft(preset)); setPreview(null); setSelectedBlock(0); setPolicy({ ...emptyPolicy, ...(preset.notificationDefaults || {}), channels: { ...emptyPolicy.channels, ...(preset.notificationDefaults?.channels || {}) } }); };
  const runPreview = async () => { if (!selected) return; const response = await fetch(`/api/regimen/presets/${encodeURIComponent(selected.id)}/preview`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) }); const data = await response.json(); setPreview(data); setMessage(data.conflicts?.length ? `${data.conflicts.length} calendar conflict(s) found.` : 'Preview is non-destructive.'); };
  const apply = async (conflictResolution?: string) => { if (!selected) return; const response = await fetch(`/api/regimen/presets/${encodeURIComponent(selected.id)}/apply`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ notificationPreferences: policy, conflictResolution }) }); const data = await response.json(); if (response.status === 409) { setPreview(data); setMessage('Choose how to handle the highlighted conflicts.'); return; } if (!response.ok) throw new Error(data.error || 'Apply failed'); setMessage(data.idempotent ? 'Already active; no duplicate activation created.' : 'Preset activated.'); await refresh(); window.parent?.postMessage?.({ type: 'SLATE_REGIMEN_PRESETS_CHANGED', payload: data }, '*'); };
  const importFile = async (event: React.ChangeEvent<HTMLInputElement>) => { const file = event.target.files?.[0]; if (!file) return; try { const data = JSON.parse(await file.text()); const response = await fetch('/api/regimen/presets/import', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }); const result = await response.json(); if (!response.ok) throw new Error(result.error || 'Import failed'); setMessage('Preset imported.'); await refresh(); } catch (error: any) { setMessage(error.message); } finally { event.target.value = ''; } };
  const exportSelected = () => { if (!selected) return; const blob = new Blob([JSON.stringify(selected, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = `${selected.id}.json`; link.click(); URL.revokeObjectURL(url); };
  const saveAsNew = async () => { if (!selected || !draft) return; const { id: _id, userOwned: _owned, ...copy } = draft; const response = await fetch('/api/regimen/presets', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...copy, name: `${draft.name || selected.name} · Copy`, notificationDefaults: policy }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error || 'Save failed'); setMessage('Saved as a new user preset.'); await refresh(); };
  const removeSelected = async () => {
    if (!selected) return;
    if (!selected.userOwned) { setMessage('The built-in preset is read-only. Save a copy to remove or edit it.'); return; }
    const relatedActivations = activations.filter((item) => item.presetId === selected.id && ['active', 'paused'].includes(item.state));
    const prompt = relatedActivations.length
      ? `Remove “${selected.name}” and cancel its ${relatedActivations.length} active activation${relatedActivations.length === 1 ? '' : 's'}? Completion history will be preserved.`
      : `Remove “${selected.name}”? This deletes the preset definition but keeps completion history.`;
    if (!window.confirm(prompt)) return;
    const response = await fetch(`/api/regimen/presets/${encodeURIComponent(selected.id)}`, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cancelActivations: relatedActivations.length > 0 }) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Remove failed');
    setMessage(relatedActivations.length ? 'Preset removed and its activation cancelled.' : 'Preset removed.');
    setPreview(null);
    await refresh();
    window.parent?.postMessage?.({ type: 'SLATE_REGIMEN_PRESETS_CHANGED', payload: data }, '*');
  };
  const updateBlock = (index: number, patch: Record<string, unknown>) => setDraft((current: any) => current ? ({ ...current, blocks: current.blocks.map((block: any, itemIndex: number) => itemIndex === index ? { ...block, ...patch } : block) }) : current);
  const updateActivation = async (action: 'pause' | 'resume') => { if (!active) return; const response = await fetch(`/api/regimen/activations/${encodeURIComponent(active.activationId)}/${action}`, { method: 'POST' }); const data = await response.json(); if (!response.ok) throw new Error(data.error || `${action} failed`); setMessage(`Activation ${action}d.`); await refresh(); window.parent?.postMessage?.({ type: 'SLATE_REGIMEN_PRESETS_CHANGED', payload: data }, '*'); };
  const fail = (error: unknown) => setMessage(error instanceof Error ? error.message : 'Request failed');
  const blocks: any[] = draft?.blocks || [];
  const focusBlock = blocks[selectedBlock] as any | undefined;

  return <section className="wsPage regimenPresetsSurface" aria-label="Regimen schedule presets">
    <header className="wsToolbar">
      <div className="wsTitle"><div className="wsEyebrow">Regimen · Library</div><h1>Schedule presets</h1></div>
      {active && <span className="wsChip">Active: {presets.find((item) => item.id === active.presetId)?.name || active.presetId} · {active.state}</span>}
      <div className="wsSpacer" />
      <button type="button" className="wsButton" onClick={() => fileRef.current?.click()}>Import JSON</button>
      <input ref={fileRef} hidden type="file" accept="application/json,.json" onChange={importFile} />
    </header>
    {message && <div role="status" className="wsStatus">{message}</div>}
    {loadError && <div role="alert" className="wsStatus error">Presets could not be loaded: {loadError}</div>}
    <div className="wsBody">
      <aside className="wsPanel" aria-label="Preset library">
        <div className="wsPanelHead"><b>Presets</b><span>{presets.length}</span></div>
        <div className="wsPanelBody flush">
          {loading && <div className="wsState"><strong>Loading presets</strong></div>}
          {!loading && !presets.length && <div className="wsState"><strong>No presets</strong>Import a preset JSON file to begin.</div>}
          <div className="wsRowList">{presets.map((preset) => <button key={preset.id} type="button" className={`wsRow ${selected?.id === preset.id ? 'active' : ''}`} onClick={() => choose(preset)} aria-pressed={selected?.id === preset.id}><span className="wsRowTitle">{preset.name}</span><span className="wsMuted">{preset.userOwned ? 'user' : 'built-in'} · {preset.blocks.length}</span></button>)}</div>
        </div>
      </aside>

      {selected && draft ? <section className="wsPanel" aria-label="Preset editor" style={{ minWidth: 0 }}>
        <div className="wsPanelHead"><b>{draft.name}</b><span>{draft.activeDays.join(' · ') || 'No active days'} · {blocks.length} blocks{selected.userOwned ? '' : ' · read-only'}</span></div>
        <div className="wsPanelBody" style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
          <div>
            <div className="wsEyebrow" style={{ marginBottom: 6 }}>Schedule preview · 00:00 – 24:00</div>
            <div className="wsTimeline" style={{ position: 'relative', height: 44, background: '#0d0f0e', border: '1px solid #2d3430', borderRadius: 8 }} aria-label="Visual schedule preview">
              {[0, 6, 12, 18, 24].map((hour) => <span key={hour} style={{ position: 'absolute', left: `${(hour / 24) * 100}%`, top: 0, bottom: 0, borderLeft: '1px solid #232925' }}><small style={{ position: 'absolute', top: 2, left: 4, color: '#6f786f', fontSize: 10 }}>{String(hour).padStart(2, '0')}</small></span>)}
              {blocks.map((block: any, index: number) => { const start = toMinutes(block.start); const end = Math.max(start + 5, toMinutes(block.end)); return <button type="button" key={block.id} onClick={() => setSelectedBlock(index)} title={`${block.title} ${block.start}–${block.end}`} aria-label={`Select block ${block.title}`} style={{ position: 'absolute', top: 18, height: 20, left: `${(start / 1440) * 100}%`, width: `${((end - start) / 1440) * 100}%`, background: index === selectedBlock ? '#8c9a7e' : '#3c4a3f', border: 0, borderRadius: 4, padding: 0, cursor: 'pointer' }} />; })}
            </div>
          </div>
          <div style={{ overflowX: 'auto', border: '1px solid #2a302c', borderRadius: 8 }}>
            <table className="wsTable">
              <thead><tr><th>Block</th><th>Start</th><th>End</th><th>Category</th><th>Timer</th></tr></thead>
              <tbody>{blocks.map((block: any, index: number) => <tr key={block.id} className={index === selectedBlock ? 'active' : ''} onClick={() => setSelectedBlock(index)}>
                <td><input className="wsInput" aria-label={`${block.id} title`} value={block.title || ''} disabled={!selected.userOwned} onChange={(event) => updateBlock(index, { title: event.target.value })} style={{ width: '100%' }} /></td>
                <td><input className="wsInput" aria-label={`${block.id} start`} type="time" value={block.start} disabled={!selected.userOwned} onChange={(event) => updateBlock(index, { start: event.target.value })} /></td>
                <td><input className="wsInput" aria-label={`${block.id} end`} type="time" value={block.end} disabled={!selected.userOwned} onChange={(event) => updateBlock(index, { end: event.target.value })} /></td>
                <td><input className="wsInput" aria-label={`${block.id} category`} placeholder="category" value={block.category || ''} disabled={!selected.userOwned} onChange={(event) => updateBlock(index, { category: event.target.value })} style={{ width: '100%' }} /></td>
                <td><input className="wsInput" aria-label={`${block.id} timer profile`} placeholder="timer profile" value={block.timerProfile || ''} disabled={!selected.userOwned} onChange={(event) => updateBlock(index, { timerProfile: event.target.value })} style={{ width: '100%' }} /></td>
              </tr>)}</tbody>
            </table>
          </div>
          {!blocks.length && <div className="wsState"><strong>No schedule blocks</strong>This preset has no blocks yet.</div>}
          {preview && <div style={{ border: '1px solid #2d3430', borderRadius: 8, padding: 12 }}><div className="wsEyebrow">Preview · {preview.occurrences?.length || 0} occurrences</div>{preview.conflicts?.length ? <div style={{ display: 'grid', gap: 8, marginTop: 8 }}><span>{preview.conflicts.length} conflict(s) with existing calendar events.</span><div className="wsChips"><button type="button" className="wsButton" onClick={() => apply('keep-existing').catch(fail)}>Keep existing</button><button type="button" className="wsButton" onClick={() => apply('skip').catch(fail)}>Skip conflicting blocks</button><button type="button" className="wsButton" onClick={() => apply('shift').catch(fail)}>Shift blocks</button><button type="button" className="wsButton ghost" onClick={() => setPreview(null)}>Cancel</button></div></div> : <div className="wsMuted" style={{ marginTop: 6 }}>No conflicts. Nothing is written until you press Apply.</div>}</div>}
        </div>
      </section> : <section className="wsPanel"><div className="wsState" style={{ padding: 24 }}><strong>Select a preset</strong>Choose a preset from the library to preview its schedule.</div></section>}

      {selected && draft && <aside className="wsPanel" aria-label="Preset properties">
        <div className="wsPanelHead"><b>Properties</b><span>{selected.userOwned ? 'Editable' : 'Read-only'}</span></div>
        <div className="wsPanelBody flush">
          <details open><summary>Preset</summary><div style={{ display: 'grid', gap: 8 }}>
            <input className="wsInput" aria-label="Preset name" value={draft.name || ''} disabled={!selected.userOwned} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
            <textarea className="wsTextarea" aria-label="Preset description" value={draft.description || ''} disabled={!selected.userOwned} onChange={(event) => setDraft({ ...draft, description: event.target.value })} />
            <div className="wsChips" role="group" aria-label="Active days">{DAYS.map((day) => <label key={day} className="wsChip" style={{ cursor: selected.userOwned ? 'pointer' : 'default' }}><input type="checkbox" checked={draft.activeDays.includes(day)} disabled={!selected.userOwned} onChange={(event) => setDraft({ ...draft, activeDays: event.target.checked ? [...draft.activeDays, day] : draft.activeDays.filter((value: string) => value !== day) })} /> {day}</label>)}</div>
          </div></details>
          {focusBlock && <details open><summary>Selected block</summary><dl className="wsKV"><dt>Title</dt><dd>{focusBlock.title || '—'}</dd><dt>Time</dt><dd>{focusBlock.start} – {focusBlock.end}</dd><dt>Category</dt><dd>{focusBlock.category || '—'}</dd><dt>Timer</dt><dd>{focusBlock.timerProfile || '—'}</dd><dt>Notes</dt><dd>{focusBlock.notes || '—'}</dd></dl>{selected.userOwned && <textarea className="wsTextarea" style={{ marginTop: 8 }} aria-label="Block notes" placeholder="Notes" value={focusBlock.notes || ''} onChange={(event) => updateBlock(selectedBlock, { notes: event.target.value })} />}</details>}
          <details open><summary>Notifications</summary><div style={{ display: 'grid', gap: 8 }}>
            <label><input type="checkbox" checked={policy.enabled} onChange={(event) => setPolicy({ ...policy, enabled: event.target.checked })} /> Enable reminders</label>
            <div className="wsChips">{(['slate', 'windows', 'slack'] as const).map((channel) => <label key={channel} className="wsChip"><input type="checkbox" checked={policy.channels[channel]} onChange={(event) => setPolicy({ ...policy, channels: { ...policy.channels, [channel]: event.target.checked } })} /> {channel}</label>)}</div>
            <label className="wsMuted">Minutes before<input className="wsInput" type="number" min="0" max="1440" style={{ display: 'block', width: '100%', marginTop: 4 }} value={policy.reminderMinutesBefore} onChange={(event) => setPolicy({ ...policy, reminderMinutesBefore: Number(event.target.value) })} /></label>
            <label><input type="checkbox" checked={policy.notifyAtStart} onChange={(event) => setPolicy({ ...policy, notifyAtStart: event.target.checked })} /> At start</label>
            <label><input type="checkbox" checked={policy.notifyAtEnd} onChange={(event) => setPolicy({ ...policy, notifyAtEnd: event.target.checked })} /> At end</label>
          </div></details>
          <details open><summary>Actions</summary><div style={{ display: 'grid', gap: 8 }}>
            <button type="button" className="wsButton" onClick={() => runPreview().catch(fail)}>Preview</button>
            <button type="button" className="wsButton primary" onClick={() => apply().catch(fail)}>Apply preset</button>
            <button type="button" className="wsButton" onClick={() => saveAsNew().catch(fail)}>Save as new</button>
            <button type="button" className="wsButton" onClick={exportSelected}>Export JSON</button>
            <button type="button" className="wsButton" onClick={() => removeSelected().catch(fail)} disabled={!selected.userOwned} title={selected.userOwned ? 'Remove this user preset' : 'The built-in preset is read-only'}>Remove preset</button>
            {active && <button type="button" className="wsButton" onClick={() => updateActivation(active.state === 'active' ? 'pause' : 'resume').catch(fail)}>{active.state === 'active' ? 'Pause activation' : 'Resume activation'}</button>}
          </div></details>
          <details><summary>Edit fields</summary><div style={{ padding: '4px 12px 12px', fontSize: 11, color: '#7d877d' }}>Changes in the name, days and blocks are saved with Save as new. Apply uses the notification settings shown here.</div></details>
        </div>
      </aside>}
    </div>
  </section>;
};
