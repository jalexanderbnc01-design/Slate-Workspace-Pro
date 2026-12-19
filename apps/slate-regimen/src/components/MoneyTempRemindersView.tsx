import React, { useMemo, useState } from 'react';
import { Check, RotateCcw, Trash2 } from 'lucide-react';
import {
  isMoneyTempComplete, isMoneyTempDue, isMoneyTempVisible, loadMoneyTempState, removeMoneyTempSeed, resetMoneyTempCompletion, saveMoneyTempState, setMoneyTempEnabled, setMoneyTempMode, toggleMoneyTempCompletion,
  MoneyTempReminder, MoneyTempState,
} from '../lib/moneyTempSeed';

const GROUPS = ['TODAY', 'MONEY', 'CAREER', 'SKILLS', 'BUDGET', 'OPPORTUNITIES', 'WEEKLY REVIEW'] as const;
const dateLabel = (frequency: MoneyTempReminder['frequency']) => frequency === 'daily' ? 'Daily' : frequency === 'weekly' ? 'Weekly · Monday' : 'Monthly · 1st';

export const MoneyTempRemindersView: React.FC = () => {
  const [state, setState] = useState<MoneyTempState>(() => loadMoneyTempState());
  const today = new Date();
  const visible = useMemo(() => state.reminders.filter((item) => isMoneyTempVisible(item, state)).sort((a, b) => Number(isMoneyTempDue(b, today)) - Number(isMoneyTempDue(a, today))), [state, today]);
  const persist = (next: MoneyTempState) => { setState(next); saveMoneyTempState(next); };
  const complete = (item: MoneyTempReminder, value?: number) => persist(toggleMoneyTempCompletion(state, item.id, today, value));
  const grouped = GROUPS.map((group) => ({ group, items: visible.filter((item) => item.category === group) })).filter((entry) => entry.items.length);
  const due = visible.filter((item) => isMoneyTempDue(item, today));

  return <section className="moneyTempView" aria-labelledby="money-temp-title">
    <div className="moneyTempHeader"><div><span className="moneyTempEyebrow">TEMPORARY TEST DATA · LOCAL STORAGE ONLY</span><h1 id="money-temp-title">Money Reminders</h1><p>Test employment-mode reminders without changing normal Slate Regimen records.</p></div><div className="moneyTempControls"><label className="moneyTempToggle"><input type="checkbox" checked={state.enabled} onChange={(event) => persist(setMoneyTempEnabled(state, event.target.checked))} /><span>Enable test reminders</span></label><div className="moneyTempModes" role="group" aria-label="Employment mode"><button type="button" className={state.mode === 'unemployed' ? 'active' : ''} onClick={() => persist(setMoneyTempMode(state, 'unemployed'))}>UNEMPLOYED</button><button type="button" className={state.mode === 'employed' ? 'active' : ''} onClick={() => persist(setMoneyTempMode(state, 'employed'))}>EMPLOYED</button></div></div></div>
    <div className="moneyTempToolbar"><span>{state.enabled ? `${visible.length} visible · ${due.length} due today` : 'Test reminders disabled'}</span><div><button type="button" onClick={() => persist(resetMoneyTempCompletion(state))}><RotateCcw size={14} /> Reset test completion</button><button type="button" className="danger" onClick={() => { removeMoneyTempSeed(); setState(loadMoneyTempState()); }}><Trash2 size={14} /> Remove test seed</button></div></div>
    {!state.enabled && <div className="moneyTempEmpty">Enable temporary test reminders to view the money, career, skills, budget, and weekly review groups.</div>}
    {state.enabled && <div className="moneyTempGroups">{grouped.map(({ group, items }) => <details key={group} open={group === 'TODAY' || items.some((item) => isMoneyTempDue(item, today))}><summary><strong>{group}</strong><span>{items.length} reminders</span></summary><div className="moneyTempList">{items.map((item) => { const completeToday = isMoneyTempComplete(item, today); return <article className={`moneyTempItem ${completeToday ? 'complete' : ''}`} key={item.id}><button type="button" className="moneyTempCheck" aria-label={`${completeToday ? 'Uncomplete' : 'Complete'} ${item.title}`} onClick={() => complete(item)}>{completeToday && <Check size={14} />}</button><div className="moneyTempItemBody"><strong>{item.title}</strong><small>{item.type === 'check-in' ? 'Check-in' : 'Task'} · {dateLabel(item.frequency)} · {item.mode.toUpperCase()}</small>{item.type === 'check-in' && <div className="moneyTempRating" aria-label={`Rate ${item.title}`}>{Array.from({ length: 10 }, (_, index) => <button type="button" key={index + 1} className={item.checkInValue === index + 1 ? 'active' : ''} onClick={() => complete(item, index + 1)}>{index + 1}</button>)}</div>}</div>{isMoneyTempDue(item, today) && <span className="moneyTempDue">DUE</span>}</article>; })}</div></details>)}</div>}
  </section>;
};
