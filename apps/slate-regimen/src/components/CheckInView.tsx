import React, { useMemo, useState } from 'react';
import { CheckInType, FeelingCheckIn } from '../types';
import { CHECK_IN_CONFIGS } from '../data/checkInConfigs';
import { CheckInModal } from './CheckInModal';
import './regimenWorkspaces.css';

interface Props { checkIns: FeelingCheckIn[]; selectedDate: string; onSave: (entry: FeelingCheckIn) => void; }
const METRICS = ['mood', 'energy', 'stress', 'focus'] as const;
const timeOf = (ts: string) => { const d = new Date(ts); return Number.isNaN(d.getTime()) ? '—' : d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); };

export const CheckInView: React.FC<Props> = ({ checkIns, selectedDate, onSave }) => {
  const [activeType, setActiveType] = useState<CheckInType | null>(null);
  const [focusCategory, setFocusCategory] = useState<CheckInType | null>(null);
  const [selectedEntry, setSelectedEntry] = useState<string | null>(null);
  const dayEntries = useMemo(() => checkIns.filter((entry) => entry.day === selectedDate).sort((a, b) => String(b.ts).localeCompare(String(a.ts))), [checkIns, selectedDate]);
  const latest = dayEntries[0];
  const history = useMemo(() => [...checkIns].sort((a, b) => String(b.ts).localeCompare(String(a.ts))).slice(0, 60), [checkIns]);
  const detail = history.find((entry) => entry.id === selectedEntry) || latest || null;
  const category = CHECK_IN_CONFIGS.find((config) => config.type === focusCategory) || CHECK_IN_CONFIGS[0];
  const lastOfType = (type: CheckInType) => checkIns.filter((entry) => entry.type === type).sort((a, b) => String(b.ts).localeCompare(String(a.ts)))[0];

  const saveQuickMetric = (metric: 'mood' | 'energy' | 'stress' | 'focus', value: number) => {
    const metrics = { ...(latest?.metrics || {}), [metric]: value };
    onSave({ id: `checkin-${Date.now()}`, ts: new Date().toISOString(), day: selectedDate, period: 'quick', type: 'quick', label: 'Quick Check-In', icon: '•', metrics, answers: {}, skipped: [], feelings: [], contexts: [], recommendation: { title: 'Quick check-in saved', text: 'Your current state was saved to Slate Regimen.' } });
  };

  return <section className="wsPage checkInSurface" aria-label="Check-In workspace">
    <header className="wsToolbar">
      <div className="wsTitle"><div className="wsEyebrow">Regimen · Check-In</div><h1>Check-in</h1></div>
      <span className="wsChip">{selectedDate}</span>
      <span className="wsChip">{dayEntries.length} responses today</span>
      <div className="wsSpacer" />
      <button type="button" className="wsButton primary" onClick={() => setActiveType(category.type)}>Start {category.label}</button>
    </header>
    <div className="wsStats" role="list" aria-label="Today's metrics">
      {METRICS.map((metric) => <div className="wsStat" role="listitem" key={metric}><span>{metric}</span><b>{latest?.metrics?.[metric] ?? '—'}</b></div>)}
      <div className="wsStat" role="listitem"><span>Day mode</span><b style={{ fontSize: 15 }}>{latest?.dayMode || latest?.recommendation?.mode || '—'}</b></div>
    </div>
    <div className="wsBody">
      <aside className="wsPanel" aria-label="Assessment categories">
        <div className="wsPanelHead"><b>Assessments</b><span>{CHECK_IN_CONFIGS.length}</span></div>
        <div className="wsPanelBody flush">
          <div className="wsRowList">{CHECK_IN_CONFIGS.map((config) => { const last = lastOfType(config.type); return <button type="button" key={config.type} className={`wsRow ${category.type === config.type ? 'active' : ''}`} onClick={() => setFocusCategory(config.type)} aria-pressed={category.type === config.type}><span className="wsRowTitle">{config.icon} {config.label}</span><span className="wsMuted">{last ? new Date(last.ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Never'}</span></button>; })}</div>
        </div>
      </aside>

      <section className="wsPanel" aria-label="Check-in controls and history" style={{ minWidth: 0 }}>
        <div className="wsPanelHead"><b>Quick check-in</b><span>Saves a single metric for {selectedDate}</span></div>
        <div className="wsPanelBody" style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
          <div style={{ display: 'grid', gap: 8 }}>
            {METRICS.map((metric) => <div key={metric} style={{ display: 'grid', gridTemplateColumns: '90px minmax(0,1fr)', alignItems: 'center', gap: 10 }}>
              <span style={{ textTransform: 'capitalize', color: '#b9c3b5' }}>{metric}</span>
              <div role="group" aria-label={`${metric} rating`} className="wsSegment" style={{ width: 'fit-content' }}>{[1, 2, 3, 4, 5].map((value) => <button type="button" key={value} aria-pressed={latest?.metrics?.[metric] === value} className={latest?.metrics?.[metric] === value ? 'active' : ''} onClick={() => saveQuickMetric(metric, value)}>{value}</button>)}</div>
            </div>)}
          </div>
          <div>
            <div className="wsEyebrow" style={{ marginBottom: 6 }}>Response history</div>
            {history.length ? <div style={{ border: '1px solid #2a302c', borderRadius: 8, overflow: 'auto', maxHeight: 360 }}>
              <table className="wsTable">
                <thead><tr><th>Time</th><th>Assessment</th><th>Mood</th><th>Energy</th><th>Stress</th><th>Focus</th><th>Mode</th></tr></thead>
                <tbody>{history.map((entry) => <tr key={entry.id} className={detail?.id === entry.id ? 'active' : ''} onClick={() => setSelectedEntry(entry.id)} style={{ cursor: 'pointer' }}>
                  <td>{new Date(entry.ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} {timeOf(entry.ts)}</td>
                  <td>{entry.label}</td>
                  <td className="num">{entry.metrics?.mood ?? '—'}</td>
                  <td className="num">{entry.metrics?.energy ?? '—'}</td>
                  <td className="num">{entry.metrics?.stress ?? '—'}</td>
                  <td className="num">{entry.metrics?.focus ?? '—'}</td>
                  <td>{entry.dayMode || entry.recommendation?.mode || '—'}</td>
                </tr>)}</tbody>
              </table>
            </div> : <div className="wsState" style={{ padding: 16 }}><strong>No responses yet</strong>Completed check-ins appear here with their metrics.</div>}
          </div>
        </div>
      </section>

      <aside className="wsPanel" aria-label="Response detail">
        <div className="wsPanelHead"><b>{detail ? 'Response detail' : 'Response'}</b><span>{detail ? timeOf(detail.ts) : ''}</span></div>
        <div className="wsPanelBody flush">
          {detail ? <>
            <details open><summary>Summary</summary><dl className="wsKV">
              <dt>Assessment</dt><dd>{detail.label}</dd>
              <dt>Date</dt><dd>{detail.day}</dd>
              <dt>Mode</dt><dd>{detail.dayMode || detail.recommendation?.mode || '—'}</dd>
              {METRICS.map((metric) => <React.Fragment key={metric}><dt style={{ textTransform: 'capitalize' }}>{metric}</dt><dd>{detail.metrics?.[metric] ?? '—'}</dd></React.Fragment>)}
            </dl></details>
            <details open><summary>Recommendation</summary><div style={{ display: 'grid', gap: 6, color: '#c8d0c4', lineHeight: 1.5 }}><b>{detail.recommendation?.title || '—'}</b><span>{detail.recommendation?.text || 'No recommendation recorded.'}</span></div></details>
            {detail.feelings?.length ? <details><summary>Feelings</summary><div className="wsChips" style={{ padding: '4px 12px 12px' }}>{detail.feelings.map((item) => <span key={item} className="wsChip">{item}</span>)}</div></details> : null}
          </> : <div className="wsState"><strong>No response selected</strong>Select a row in the history to see its detail.</div>}
          <details><summary>Assessment</summary><div style={{ display: 'grid', gap: 6, padding: '4px 12px 12px' }}><b>{category.icon} {category.label}</b><span className="wsMuted">{category.description}</span></div></details>
        </div>
      </aside>
    </div>
    {activeType && <CheckInModal type={activeType} existing={checkIns} day={selectedDate} onClose={() => setActiveType(null)} onSave={(entry) => { onSave(entry); }} />}
  </section>;
};
