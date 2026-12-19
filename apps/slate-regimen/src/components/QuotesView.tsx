import React, { useEffect, useMemo, useRef, useState } from 'react';
import './regimenWorkspaces.css';

type Quote = { quoteId: string; text: string; author: string; attributionStatus: string; sourceUrl?: string | null; license?: string; categories: string[]; tags: string[]; userOwned?: boolean; favorite?: boolean; hidden?: boolean };
type QuoteSettings = { enabled: boolean; modes: { hourly: boolean; activity: boolean }; hourly: { activeStart: string; activeEnd: string }; activity: { leadMinutes: number }; channels: { slate: boolean; windows: boolean; slack: boolean }; quietHours: { enabled: boolean; start: string | null; end: string | null }; timezone: string; missedPolicy: string; revision: number };
type Projection = { occurrences?: Array<{ occurrenceId: string; mode: string; title: string; notes: string; start: string; quoteId: string; quote?: Quote }>; settings?: QuoteSettings };
type SlackStatus = { configured?: boolean; status?: string; channel?: string };
const fallbackSettings: QuoteSettings = { enabled: true, modes: { hourly: true, activity: true }, hourly: { activeStart: '08:00', activeEnd: '20:00' }, activity: { leadMinutes: 0 }, channels: { slate: true, windows: true, slack: true }, quietHours: { enabled: false, start: null, end: null }, timezone: 'system', missedPolicy: 'skip', revision: 1 };

export const QuotesView: React.FC = () => {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [settings, setSettings] = useState<QuoteSettings>(fallbackSettings);
  const [history, setHistory] = useState<any[]>([]);
  const [selected, setSelected] = useState<Quote | null>(null);
  const [filter, setFilter] = useState('');
  const [category, setCategory] = useState('');
  const [message, setMessage] = useState('');
  const [loadError, setLoadError] = useState('');
  const [loading, setLoading] = useState(true);
  const [projection, setProjection] = useState<Projection | null>(null);
  const [draftText, setDraftText] = useState('');
  const [draftAuthor, setDraftAuthor] = useState('');
  const [editText, setEditText] = useState('');
  const [editAuthor, setEditAuthor] = useState('');
  const [slackStatus, setSlackStatus] = useState<SlackStatus | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const notificationBridge = () => (window.parent as Window & { slateNotifications?: { send?: (payload: Record<string, unknown>) => Promise<{ ok?: boolean; reason?: string }>; slackStatus?: () => Promise<SlackStatus> } }).slateNotifications;

  const refresh = async () => {
    const [quotesResponse, historyResponse] = await Promise.all([fetch('/api/regimen/quotes', { cache: 'no-store' }), fetch('/api/regimen/quote-history', { cache: 'no-store' })]);
    const data = await quotesResponse.json();
    const historyData = await historyResponse.json();
    if (!quotesResponse.ok) throw new Error(data.error || 'Quote library unavailable');
    const next: Quote[] = data.quotes || [];
    setQuotes(next);
    setSettings({ ...fallbackSettings, ...(data.settings || {}), modes: { ...fallbackSettings.modes, ...(data.settings?.modes || {}) }, channels: { ...fallbackSettings.channels, ...(data.settings?.channels || {}) }, hourly: { ...fallbackSettings.hourly, ...(data.settings?.hourly || {}) }, activity: { ...fallbackSettings.activity, ...(data.settings?.activity || {}) }, quietHours: { ...fallbackSettings.quietHours, ...(data.settings?.quietHours || {}) } });
    setHistory(historyData.history || []);
    setSelected((current) => next.find((item) => item.quoteId === current?.quoteId) || next[0] || null);
    const bridge = notificationBridge();
    if (bridge?.slackStatus) setSlackStatus(await bridge.slackStatus().catch(() => ({ status: 'ERROR' })));
  };
  useEffect(() => { setLoading(true); refresh().then(() => setLoadError('')).catch((error) => setLoadError(error.message)).finally(() => setLoading(false)); }, []);

  const categories = useMemo(() => [...new Set(quotes.flatMap((quote) => quote.categories))].sort(), [quotes]);
  const visible = useMemo(() => quotes.filter((quote) => !quote.hidden && (!category || quote.categories.includes(category)) && (!filter || `${quote.text} ${quote.author} ${quote.categories.join(' ')}`.toLowerCase().includes(filter.toLowerCase()))), [quotes, filter, category]);
  const recentHistory = history.filter((entry) => entry.type !== 'quote-state');

  const saveSettings = async (next: QuoteSettings) => {
    const response = await fetch('/api/regimen/quote-settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(next) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Settings save failed');
    setSettings(data.settings);
    setMessage('Quote schedule settings saved.');
    window.parent?.postMessage?.({ type: 'SLATE_REGIMEN_QUOTES_CHANGED', payload: data }, '*');
  };
  const saveQuote = async () => {
    if (!draftText.trim()) return;
    const response = await fetch('/api/regimen/quotes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: draftText, author: draftAuthor || 'Slate', attributionStatus: draftAuthor ? 'user' : 'original', categories: ['motivation'] }) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Quote save failed');
    setDraftText(''); setDraftAuthor(''); setMessage('Quote saved to your library.'); await refresh();
  };
  const importFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const payload = JSON.parse(await file.text());
      const response = await fetch('/api/regimen/quotes/import', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Import failed');
      setMessage(`${data.quotes?.length || 0} quote(s) imported.`); await refresh();
    } catch (error: any) { setMessage(error.message); } finally { event.target.value = ''; }
  };
  const updateQuote = async (quote: Quote, patch: Record<string, unknown>) => {
    const response = await fetch(`/api/regimen/quotes/${encodeURIComponent(quote.quoteId)}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(patch) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Quote update failed');
    await refresh();
  };
  const beginEdit = (quote: Quote) => { setEditText(quote.text); setEditAuthor(quote.author); };
  const saveEdit = async () => { if (!selected?.userOwned || !editText.trim()) return; await updateQuote(selected, { text: editText.trim(), author: editAuthor.trim() || 'Slate' }); setMessage('Quote updated.'); };
  const exportQuotes = () => {
    const blob = new Blob([JSON.stringify({ quotes: quotes.map(({ quoteId, text, author, attributionStatus, sourceUrl, license, categories, tags }) => ({ quoteId, text, author, attributionStatus, sourceUrl, license, categories, tags })) }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'slate-quotes.json'; anchor.click();
    URL.revokeObjectURL(url); setMessage('Quote library exported.');
  };
  const testSlack = async () => {
    const bridge = notificationBridge();
    if (!bridge?.slackStatus || !bridge.send) { setMessage('Slack testing requires the Electron host.'); return; }
    const status = await bridge.slackStatus().catch((): SlackStatus => ({ status: 'ERROR' }));
    setSlackStatus(status);
    if (!status.configured) { setMessage('Slack is not configured in the Electron credential store.'); return; }
    const quote = selected || quotes[0];
    if (!quote) { setMessage('Select a quote before testing Slack.'); return; }
    const result = await bridge.send({ id: `regimen-quote-test:${Date.now()}`, sourceType: 'regimen-quote', sourceRecordId: quote.quoteId, occurrenceId: `test:${Date.now()}`, title: 'Slate Quote · Test', body: `${quote.text} — ${quote.author}`, notificationEnabled: true, delivery: { windows: false, slack: true }, deliverySlate: false, scheduledAt: new Date().toISOString(), occurrenceStart: new Date().toISOString(), occurrenceEnd: new Date(Date.now() + 60000).toISOString(), reminderKind: 'start', mode: 'test' });
    setMessage(result.ok ? 'Test quote sent to the configured Slack webhook.' : `Slack test failed: ${result.reason || 'delivery failed'}`);
    await refresh();
  };
  const removeQuote = async (quote: Quote) => {
    if (!quote.userOwned || !window.confirm(`Remove “${quote.text}”?`)) return;
    const response = await fetch(`/api/regimen/quotes/${encodeURIComponent(quote.quoteId)}`, { method: 'DELETE' });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Quote removal failed');
    setMessage('Quote removed.'); await refresh();
  };
  const preview = async () => {
    const response = await fetch('/api/regimen/quote-projections?from=' + encodeURIComponent(new Date().toISOString()) + '&to=' + encodeURIComponent(new Date(Date.now() + 48 * 3600000).toISOString()), { cache: 'no-store' });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Quote preview unavailable');
    setProjection(data);
    setMessage(data.occurrences?.length ? 'Next quote occurrence is ready; no notification was sent.' : 'No quote occurrences are enabled in this window.');
  };
  const fail = (error: unknown) => setMessage(error instanceof Error ? error.message : 'Request failed');

  return <section className="wsPage regimenQuotesSurface" aria-label="Regimen quotes">
    <header className="wsToolbar">
      <div className="wsTitle"><div className="wsEyebrow">Regimen · Quotes</div><h1>Quote library</h1></div>
      <span className="wsChip">{visible.length} of {quotes.length} quotes</span>
      <span className="wsChip">{settings.enabled ? 'Active' : 'Paused'}</span>
      <div className="wsSpacer" />
      <button type="button" className="wsButton" onClick={() => fileRef.current?.click()}>Import JSON</button>
      <button type="button" className="wsButton" onClick={exportQuotes} disabled={!quotes.length}>Export JSON</button>
      <input ref={fileRef} hidden type="file" accept="application/json,.json" onChange={importFile} />
    </header>
    {message && <div role="status" className="wsStatus">{message}</div>}
    {loadError && <div role="alert" className="wsStatus error">Quote library could not be loaded: {loadError}</div>}
    <div className="wsBody">
      <aside className="wsPanel" aria-label="Quote navigator">
        <div className="wsPanelHead"><b>Library</b><span>{visible.length}</span></div>
        <div className="wsPanelBody" style={{ display: 'grid', gap: 8 }}>
          <input className="wsInput" aria-label="Search quotes" placeholder="Search quotes" value={filter} onChange={(event) => setFilter(event.target.value)} />
          <select className="wsSelect" aria-label="Filter by category" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">All categories</option>
            {categories.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </div>
        <div className="wsPanelBody flush">
          {loading && <div className="wsState"><strong>Loading quotes</strong>Reading the local quote library.</div>}
          {!loading && !visible.length && <div className="wsState"><strong>{quotes.length ? 'No quotes match' : 'No quotes yet'}</strong>{quotes.length ? 'Clear the search or category filter.' : 'Add a quote below or import a JSON library.'}</div>}
          <div className="wsRowList">
            {visible.map((quote) => <button type="button" key={quote.quoteId} className={`wsRow ${selected?.quoteId === quote.quoteId ? 'active' : ''}`} onClick={() => { setSelected(quote); setEditText(''); setEditAuthor(''); }} aria-pressed={selected?.quoteId === quote.quoteId}>
              <span className="wsRowTitle">{quote.text}</span>
              <span className="wsMuted">{quote.favorite ? '★ ' : ''}{quote.author}</span>
            </button>)}
          </div>
        </div>
      </aside>

      <section className="wsPanel" aria-label="Quote editor" style={{ minWidth: 0 }}>
        <div className="wsPanelHead"><b>{selected ? 'Quote' : 'No quote selected'}</b><span>{selected ? `${selected.attributionStatus} · ${selected.userOwned ? 'your quote' : 'library'}` : ''}</span></div>
        <div className="wsPanelBody" style={{ display: 'grid', gap: 16, alignContent: 'start' }}>
          {selected ? <>
            <blockquote style={{ margin: 0, fontSize: 20, lineHeight: 1.45, color: '#f1f3f0', maxWidth: 760 }}>“{selected.text}”</blockquote>
            <dl className="wsKV" style={{ maxWidth: 560 }}>
              <dt>Author</dt><dd>{selected.author}</dd>
              <dt>Categories</dt><dd>{selected.categories.join(' · ') || 'Uncategorized'}</dd>
              <dt>Tags</dt><dd>{selected.tags.join(' · ') || '—'}</dd>
              <dt>Source</dt><dd>{selected.sourceUrl || selected.attributionStatus}</dd>
            </dl>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="wsButton" onClick={() => updateQuote(selected, { favorite: !selected.favorite }).catch(fail)}>{selected.favorite ? 'Unfavorite' : 'Favorite'}</button>
              <button type="button" className="wsButton" onClick={() => updateQuote(selected, { hidden: true }).catch(fail)}>Hide</button>
              <button type="button" className="wsButton" disabled={!selected.userOwned} onClick={() => beginEdit(selected)}>Edit</button>
              <button type="button" className="wsButton" disabled={!selected.userOwned} onClick={() => removeQuote(selected).catch(fail)}>Remove</button>
            </div>
            {selected.userOwned && <div style={{ display: 'grid', gap: 8, maxWidth: 560 }}>
              <textarea className="wsTextarea" aria-label="Edit quote text" value={editText || selected.text} onChange={(event) => setEditText(event.target.value)} />
              <input className="wsInput" aria-label="Edit quote author" value={editAuthor || selected.author} onChange={(event) => setEditAuthor(event.target.value)} />
              <div><button type="button" className="wsButton primary" onClick={() => saveEdit().catch(fail)}>Save changes</button></div>
            </div>}
          </> : <div className="wsState"><strong>Select a quote</strong>Choose a quote from the library, or add one below.</div>}
          <details open style={{ maxWidth: 560 }}>
            <summary>Add a quote</summary>
            <div style={{ display: 'grid', gap: 8, paddingTop: 8 }}>
              <textarea className="wsTextarea" aria-label="Quote text" placeholder="Write a quote or encouragement" value={draftText} onChange={(event) => setDraftText(event.target.value)} />
              <input className="wsInput" aria-label="Quote author" placeholder="Author (optional)" value={draftAuthor} onChange={(event) => setDraftAuthor(event.target.value)} />
              <div><button type="button" className="wsButton" onClick={() => saveQuote().catch(fail)} disabled={!draftText.trim()}>Save quote</button></div>
            </div>
          </details>
        </div>
      </section>

      <aside className="wsPanel" aria-label="Quote schedule and properties">
        <div className="wsPanelHead"><b>Schedule</b><span>{settings.enabled ? 'On' : 'Off'}</span></div>
        <div className="wsPanelBody flush">
          <details open>
            <summary>Delivery</summary>
            <div style={{ display: 'grid', gap: 8 }}>
              <label><input type="checkbox" checked={settings.enabled} onChange={(event) => saveSettings({ ...settings, enabled: event.target.checked }).catch(fail)} /> Enable quote notifications</label>
              <label><input type="checkbox" checked={settings.modes.hourly} onChange={(event) => saveSettings({ ...settings, modes: { ...settings.modes, hourly: event.target.checked } }).catch(fail)} /> Hourly</label>
              <label><input type="checkbox" checked={settings.modes.activity} onChange={(event) => saveSettings({ ...settings, modes: { ...settings.modes, activity: event.target.checked } }).catch(fail)} /> Activity start</label>
              <div className="wsChips">{(['slate', 'windows', 'slack'] as const).map((channel) => <label key={channel} className="wsChip"><input type="checkbox" checked={settings.channels[channel]} onChange={(event) => saveSettings({ ...settings, channels: { ...settings.channels, [channel]: event.target.checked } }).catch(fail)} /> {channel}</label>)}</div>
            </div>
          </details>
          <details open>
            <summary>Window</summary>
            <div style={{ display: 'grid', gap: 8 }}>
              <label className="wsMuted">Active from<input className="wsInput" type="time" style={{ display: 'block', width: '100%', marginTop: 4 }} value={settings.hourly.activeStart} onChange={(event) => saveSettings({ ...settings, hourly: { ...settings.hourly, activeStart: event.target.value } }).catch(fail)} /></label>
              <label className="wsMuted">Active until<input className="wsInput" type="time" style={{ display: 'block', width: '100%', marginTop: 4 }} value={settings.hourly.activeEnd} onChange={(event) => saveSettings({ ...settings, hourly: { ...settings.hourly, activeEnd: event.target.value } }).catch(fail)} /></label>
              <label className="wsMuted">Activity lead minutes<input className="wsInput" type="number" min="0" max="1440" style={{ display: 'block', width: '100%', marginTop: 4 }} value={settings.activity.leadMinutes} onChange={(event) => saveSettings({ ...settings, activity: { leadMinutes: Number(event.target.value) } }).catch(fail)} /></label>
            </div>
          </details>
          <details open>
            <summary>Slack</summary>
            <div style={{ display: 'grid', gap: 8 }}>
              <div className="wsKV"><dt>Status</dt><dd>{slackStatus?.status || 'Electron host required'}</dd><dt>Channel</dt><dd>{slackStatus?.channel || '—'}</dd></div>
              <div><button type="button" className="wsButton" onClick={() => testSlack().catch(fail)}>Test Slack quote</button></div>
            </div>
          </details>
          <details>
            <summary>Preview</summary>
            <div style={{ display: 'grid', gap: 8 }}>
              <div><button type="button" className="wsButton" onClick={() => preview().catch(fail)}>Preview next 48 hours</button></div>
              {projection && (projection.occurrences?.length ? projection.occurrences.slice(0, 6).map((item) => <div key={item.occurrenceId} className="wsRow" style={{ gridTemplateColumns: 'minmax(0,1fr)' }}><span className="wsRowTitle">{item.title}</span><span className="wsMuted">{item.mode} · {new Date(item.start).toLocaleString()}</span></div>) : <div className="wsState">No occurrences are enabled in this window.</div>)}
            </div>
          </details>
          <details>
            <summary>History</summary>
            <div>{recentHistory.length ? recentHistory.slice(-8).reverse().map((entry) => <div key={entry.historyId} className="wsMuted" style={{ padding: '4px 0' }}>{entry.mode || 'quote'} · {new Date(entry.selectedAt).toLocaleString()}</div>) : <div className="wsState">No quote deliveries recorded yet.</div>}</div>
          </details>
        </div>
      </aside>
    </div>
  </section>;
};
