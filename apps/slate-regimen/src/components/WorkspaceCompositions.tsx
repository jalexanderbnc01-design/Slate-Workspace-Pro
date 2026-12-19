import React, { useMemo, useState } from 'react';
import { Habit, HabitLog, HabitStreak, FeelingCheckIn } from '../types';
import { CATEGORIES } from '../data/initialHabits';
import { DailyContext } from '../hooks/useSlateDailyContext';
import { intervalTouchesDay } from '../core/timelineRange';
import './regimenWorkspaces.css';

const FOCUS_SESSIONS_KEY = 'slate_regimen_focus_sessions_v1';
const hm = (minutes: number) => `${Math.floor(minutes / 60)}h ${String(Math.round(minutes % 60)).padStart(2, '0')}m`;
const pct = (value: number | null | undefined) => (value == null ? '—' : `${Math.round(value)}%`);
const dayShift = (value: string, offset: number) => { const d = new Date(`${value}T00:00:00`); d.setDate(d.getDate() + offset); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const longDate = (value: string) => new Date(`${value}T12:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
const shortDay = (value: string) => new Date(`${value}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });

/* ───────────────────────── Review ───────────────────────── */
interface ReviewProps { habits: Habit[]; logs: Record<string, HabitLog>; selectedDate: string; dailyContext: DailyContext | null; checkIns: FeelingCheckIn[]; onOpenTasks: () => void; }
export const ReviewWorkspace: React.FC<ReviewProps> = ({ habits, logs, selectedDate, dailyContext, checkIns, onOpenTasks }) => {
  const [period, setPeriod] = useState<'day' | 'week'>('day');
  const [section, setSection] = useState<'activity' | 'schedule' | 'history'>('activity');
  const active = habits.filter((habit) => !habit.archived);
  const days = period === 'week' ? Array.from({ length: 7 }, (_, index) => dayShift(selectedDate, index - 6)) : [selectedDate];
  const tasks = dailyContext?.tasks || [];
  const events = (dailyContext?.events || []).filter((event) => intervalTouchesDay(event, selectedDate));
  const completions = active.reduce((sum, habit) => sum + days.filter((day) => logs[`${habit.id}_${day}`]?.completed).length, 0);
  const possible = active.length * days.length;
  const doneToday = active.filter((habit) => logs[`${habit.id}_${selectedDate}`]?.completed).length;
  const doneTasks = tasks.filter((task) => task.done).length;
  const periodCheckIns = checkIns.filter((entry) => days.includes(entry.day)).sort((a, b) => String(b.ts).localeCompare(String(a.ts)));
  const cap = dailyContext?.capacity;

  return <section className="wsPage" aria-label="Review workspace">
    <header className="wsToolbar">
      <div className="wsTitle"><div className="wsEyebrow">Planning · Review</div><h1>Review · {period === 'day' ? longDate(selectedDate) : `${shortDay(days[0])} – ${shortDay(days[6])}`}</h1></div>
      <div className="wsSpacer" />
      <div className="wsSegment" role="group" aria-label="Review period">{(['day', 'week'] as const).map((item) => <button type="button" key={item} aria-pressed={period === item} className={period === item ? 'active' : ''} onClick={() => setPeriod(item)}>{item === 'day' ? 'Day' : 'Last 7 days'}</button>)}</div>
      <button type="button" className="wsButton" onClick={onOpenTasks}>Open tasks</button>
    </header>
    <div className="wsStats" role="list" aria-label="Review metrics">
      <div className="wsStat" role="listitem"><span>Habits today</span><b>{doneToday}/{active.length}</b></div>
      <div className="wsStat" role="listitem"><span>Habit completion · period</span><b>{possible ? pct((completions / possible) * 100) : '—'}</b></div>
      <div className="wsStat" role="listitem"><span>Tasks done today</span><b>{doneTasks}/{tasks.length}</b></div>
      <div className="wsStat" role="listitem"><span>Calendar events</span><b>{events.length}</b></div>
      <div className="wsStat" role="listitem"><span>Workload</span><b>{pct(cap?.workloadUtilizationPercent)}</b></div>
      <div className="wsStat" role="listitem"><span>Scheduled effort</span><b>{hm(cap?.scheduledEffortMinutes || 0)}</b></div>
    </div>
    <div className="wsBody inspectorRight">
      <section className="wsPanel" aria-label="Activity review" style={{ minWidth: 0 }}>
        <div className="wsPanelHead"><div className="wsSegment" role="tablist" aria-label="Review sections">{(['activity', 'schedule', 'history'] as const).map((item) => <button type="button" role="tab" aria-selected={section === item} key={item} className={section === item ? 'active' : ''} onClick={() => setSection(item)}>{item === 'activity' ? 'Activity' : item === 'schedule' ? 'Filtered schedule' : 'History'}</button>)}</div><span>{period === 'day' ? '1 day' : '7 days'}</span></div>
        <div className="wsPanelBody flush" style={{ overflow: 'auto' }}>
          {section === 'activity' && <table className="wsTable">
            <thead><tr><th>Habit</th><th>Category</th>{days.map((day) => <th className="num" key={day}>{period === 'day' ? 'Status' : shortDay(day)}</th>)}<th className="num">Target</th></tr></thead>
            <tbody>
              {active.length ? active.map((habit) => <tr key={habit.id}>
                <td>{habit.name}</td><td className="wsMuted">{habit.category}</td>
                {days.map((day) => { const done = !!logs[`${habit.id}_${day}`]?.completed; return <td className="num" key={day} style={{ color: done ? '#b9c9a6' : '#6f786f' }}>{done ? '✓ done' : '—'}</td>; })}
                <td className="num">{habit.targetValue} {habit.targetUnit}</td>
              </tr>) : <tr><td colSpan={days.length + 3}><div className="wsState">No active habits. Add a habit to review its activity.</div></td></tr>}
              {tasks.length > 0 && <tr><td colSpan={days.length + 3} className="wsMuted" style={{ paddingTop: 14 }}>Tasks for {longDate(selectedDate)}</td></tr>}
              {tasks.map((task) => <tr key={task.id}><td>{task.title}</td><td className="wsMuted">{task.category || 'Task'}</td><td colSpan={days.length} className="num" style={{ color: task.done ? '#b9c9a6' : '#c49a5a' }}>{task.done ? 'Done' : 'Open'}</td><td className="num">{task.time || 'Flexible'}</td></tr>)}
            </tbody>
          </table>}
          {section === 'schedule' && <div className="wsRowList">{events.length ? events.sort((a, b) => a.start.localeCompare(b.start)).map((event) => <div className="wsRow" key={event.id} style={{ gridTemplateColumns: '70px minmax(0,1fr) auto' }}><span className="wsMuted">{event.start.slice(11, 16) || 'All day'}</span><span className="wsRowTitle">{event.title}</span><span className="wsMuted">{event.source === 'google-calendar' ? 'Google' : 'Slate'}</span></div>) : <div className="wsState"><strong>No calendar events</strong>Nothing is scheduled for {longDate(selectedDate)}.</div>}</div>}
          {section === 'history' && <div className="wsRowList">{periodCheckIns.length ? periodCheckIns.map((entry) => <div className="wsRow" key={entry.id} style={{ gridTemplateColumns: '120px minmax(0,1fr) auto' }}><span className="wsMuted">{new Date(`${entry.day}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span><span className="wsRowTitle">{entry.label}</span><span className="wsMuted">mood {entry.metrics?.mood ?? '—'} · energy {entry.metrics?.energy ?? '—'}</span></div>) : <div className="wsState"><strong>No saved check-ins in this period</strong>Check-in responses from this period appear here. A separate review history has not been recorded yet.</div>}</div>}
        </div>
      </section>
      <aside className="wsPanel" aria-label="Review inspector">
        <div className="wsPanelHead"><b>Capacity</b><span>{selectedDate}</span></div>
        <div className="wsPanelBody" style={{ display: 'grid', gap: 12 }}>
          <dl className="wsKV">
            <dt>Target</dt><dd>{hm(cap?.workloadTargetMinutes || 0)}</dd>
            <dt>Tasks and habits</dt><dd>{hm(cap?.scheduledEffortMinutes || 0)}</dd>
            <dt>Calendar</dt><dd>{hm(cap?.occupiedMinutes || 0)}</dd>
            <dt>{(cap?.workloadOvercapacityMinutes || 0) > 0 ? 'Over target' : 'Remaining'}</dt><dd>{hm((cap?.workloadOvercapacityMinutes || 0) > 0 ? cap?.workloadOvercapacityMinutes || 0 : cap?.remainingWorkloadMinutes || 0)}</dd>
          </dl>
          <div className="wsBar" role="progressbar" aria-label="Workload" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, Math.round(cap?.workloadUtilizationPercent || 0))}><i className={(cap?.workloadUtilizationPercent || 0) >= 100 ? 'over' : (cap?.workloadUtilizationPercent || 0) >= 80 ? 'warn' : ''} style={{ width: `${Math.min(100, cap?.workloadUtilizationPercent || 0)}%` }} /></div>
          <span className="wsMuted">{cap?.workloadUtilizationPercent != null ? `${cap.workloadUtilizationPercent}% of workload target` : 'No workload target for this day'}</span>
        </div>
      </aside>
    </div>
  </section>;
};

/* ───────────────────────── Focus ───────────────────────── */
export interface FocusItem { id: string; sourceId: string; sourceType: 'task' | 'habit'; title: string; meta: string; time: string; tone: string }
interface FocusProps {
  selectedDate: string; items: FocusItem[]; selected: FocusItem | null; running: boolean; seconds: number; startedAt: number | null;
  onToggle: () => void; onSelect: (id: string) => void; energy: number | null | undefined; capacity: DailyContext['capacity'] | undefined; habitsLeft: number;
}
export const FocusWorkspace: React.FC<FocusProps> = ({ selectedDate, items, selected, running, seconds, startedAt, onToggle, onSelect, energy, capacity, habitsLeft }) => {
  const sessions = useMemo(() => { try { const prior = JSON.parse(localStorage.getItem(FOCUS_SESSIONS_KEY) || '[]'); return Array.isArray(prior) ? prior.filter((item: any) => item?.date === selectedDate) : []; } catch { return []; } }, [selectedDate, running]);
  const sessionMinutes = sessions.reduce((sum: number, item: any) => sum + (Number(item.durationMinutes) || 0), 0);
  const elapsed = running && startedAt ? Math.max(0, Math.round((Date.now() - startedAt) / 60000)) : 0;
  const clock = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  return <section className="wsPage" aria-label="Focus workspace">
    <header className="wsToolbar">
      <div className="wsTitle"><div className="wsEyebrow">Focus · {longDate(selectedDate)}</div><h1>Focus session</h1></div>
      <span className="wsChip">{items.length} in queue</span>
      <span className="wsChip">{sessions.length} sessions today · {sessionMinutes} min</span>
      <div className="wsSpacer" />
      <button type="button" className={running ? 'wsButton' : 'wsButton primary'} onClick={onToggle} disabled={!running && !selected}>{running ? 'Stop & record' : 'Start focus'}</button>
    </header>
    <div className="wsBody">
      <aside className="wsPanel" aria-label="Priority queue">
        <div className="wsPanelHead"><b>Priority queue</b><span>{items.length}</span></div>
        <div className="wsPanelBody flush">
          {items.length ? <table className="wsTable" aria-label="Priority queue table">
            <thead><tr><th>#</th><th>Item</th><th>Time</th></tr></thead>
            <tbody>{items.map((item, index) => <tr key={item.id} className={selected?.id === item.id ? 'active' : ''} onClick={() => !running && onSelect(item.id)} style={{ cursor: running ? 'default' : 'pointer' }}><td className="num wsMuted">{index + 1}</td><td><div className="wsRowTitle" style={{ maxWidth: 200 }}>{item.title}</div><div className="wsMuted">{item.meta}</div></td><td className="num wsMuted">{item.time}</td></tr>)}</tbody>
          </table> : <div className="wsState"><strong>Nothing to focus on</strong>No open tasks or habits remain for this day.</div>}
        </div>
      </aside>
      <section className="wsPanel" aria-label="Active session" style={{ minWidth: 0 }}>
        <div className="wsPanelHead"><b>{running ? 'Session running' : 'Ready'}</b><span>{running ? `started ${startedAt ? new Date(startedAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : ''}` : 'Select an item, then start'}</span></div>
        <div className="wsPanelBody" style={{ display: 'grid', gap: 18, alignContent: 'center', justifyItems: 'start', padding: 28 }}>
          <div style={{ fontSize: 64, fontWeight: 300, fontVariantNumeric: 'tabular-nums', color: '#f1f3f0', letterSpacing: 1 }} aria-live="off" aria-label={`Timer ${clock}`}>{clock}</div>
          <div style={{ display: 'grid', gap: 4 }}><div className="wsEyebrow">Current item</div><div style={{ fontSize: 18, color: '#f1f3f0' }}>{selected?.title || 'No item selected'}</div><div className="wsMuted">{selected ? `${selected.meta} · ${selected.sourceType === 'habit' ? 'Habit' : 'Task'}` : 'Choose an item from the queue.'}</div></div>
          {running && <div className="wsMuted">{elapsed} min elapsed. The session is recorded when you stop it.</div>}
          {!running && sessions.length > 0 && <div className="wsMuted">Last session: {sessions[0].title} · {sessions[0].durationMinutes} min</div>}
        </div>
      </section>
      <aside className="wsPanel" aria-label="Session information">
        <div className="wsPanelHead"><b>Session information</b><span>{selectedDate}</span></div>
        <div className="wsPanelBody flush">
          <details open><summary>Energy</summary><div>{typeof energy === 'number' ? <><b style={{ fontSize: 22, color: '#f1f3f0' }}>{energy}</b><div className="wsMuted">From today's check-in</div></> : <div className="wsMuted">No energy check-in for this day.</div>}</div></details>
          <details open><summary>Capacity</summary><dl className="wsKV" style={{ padding: '4px 12px 12px' }}>
            <dt>Workload</dt><dd>{pct(capacity?.workloadUtilizationPercent)}</dd>
            <dt>Scheduled</dt><dd>{hm(capacity?.scheduledEffortMinutes || 0)}</dd>
            <dt>Target</dt><dd>{hm(capacity?.workloadTargetMinutes || 0)}</dd>
            <dt>Habits left</dt><dd>{habitsLeft}</dd>
          </dl></details>
          <details open><summary>Sessions today</summary><div>{sessions.length ? sessions.slice(0, 8).map((item: any) => <div className="wsRow" key={item.id} style={{ gridTemplateColumns: 'minmax(0,1fr) auto' }}><span className="wsRowTitle">{item.title}</span><span className="wsMuted">{item.durationMinutes} min</span></div>) : <div className="wsState" style={{ padding: 12 }}>No sessions recorded for this day.</div>}</div></details>
        </div>
      </aside>
    </div>
  </section>;
};

/* ───────────────────────── Habits ───────────────────────── */
interface HabitsProps {
  habits: Habit[]; logs: Record<string, HabitLog>; streaks: Record<string, HabitStreak>; selectedDate: string;
  onToggleComplete: (habit: Habit, completed: boolean, value?: number) => void; onUpdateValue: (habit: Habit, delta: number) => void;
  onOpenAddModal: () => void; onEditHabit: (habit: Habit) => void; onDeleteHabit: (habitId: string) => void; onOpenDetail: (habit: Habit) => void;
}
export const HabitsWorkspace: React.FC<HabitsProps> = ({ habits, logs, streaks, selectedDate, onToggleComplete, onUpdateValue, onOpenAddModal, onEditHabit, onDeleteHabit, onOpenDetail }) => {
  const [view, setView] = useState<'daily' | 'weekly' | 'library'>('daily');
  const [category, setCategory] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const active = habits.filter((habit) => !habit.archived);
  const visible = active.filter((habit) => category === 'all' || (habit.category || 'general') === category);
  const categories: string[] = Array.from(new Set(active.map((habit) => String(habit.category || 'general'))));
  const done = (habit: Habit, day: string) => !!logs[`${habit.id}_${day}`]?.completed;
  const weekDays = Array.from({ length: 7 }, (_, index) => dayShift(selectedDate, index - 6));
  const selected = active.find((habit) => habit.id === selectedId) || visible[0] || null;
  const doneToday = active.filter((habit) => done(habit, selectedDate)).length;
  const categoryLabel = (id: string) => CATEGORIES.find((item) => item.id === id)?.label || id;

  return <section className="wsPage" aria-label="Habits workspace">
    <header className="wsToolbar">
      <div className="wsTitle"><div className="wsEyebrow">Habits · {longDate(selectedDate)}</div><h1>Habits</h1></div>
      <span className="wsChip">{doneToday} of {active.length} complete today</span>
      <div className="wsSpacer" />
      <div className="wsSegment" role="tablist" aria-label="Habit views">{(['daily', 'weekly', 'library'] as const).map((item) => <button type="button" role="tab" aria-selected={view === item} key={item} className={view === item ? 'active' : ''} onClick={() => setView(item)}>{item === 'daily' ? 'Daily' : item === 'weekly' ? 'Weekly' : 'Library'}</button>)}</div>
      <button type="button" className="wsButton primary" onClick={onOpenAddModal}>New habit</button>
    </header>
    <div className="wsBody">
      <aside className="wsPanel" aria-label="Category navigation">
        <div className="wsPanelHead"><b>Categories</b><span>{categories.length}</span></div>
        <div className="wsPanelBody flush">
          <div className="wsRowList">
            <button type="button" className={`wsRow ${category === 'all' ? 'active' : ''}`} onClick={() => setCategory('all')}><span className="wsRowTitle">All habits</span><span className="wsMuted">{active.length}</span></button>
            {categories.map((item) => { const items = active.filter((habit) => (habit.category || 'general') === item); const count = items.filter((habit) => done(habit, selectedDate)).length; return <button type="button" key={item} className={`wsRow ${category === item ? 'active' : ''}`} onClick={() => setCategory(item)} style={{ gridTemplateColumns: 'minmax(0,1fr) auto' }}><span className="wsRowTitle">{categoryLabel(item)}</span><span className="wsMuted">{count}/{items.length}</span></button>; })}
          </div>
        </div>
      </aside>

      <section className="wsPanel" aria-label="Habit tracking" style={{ minWidth: 0 }}>
        <div className="wsPanelHead"><b>{view === 'daily' ? 'Daily tracking' : view === 'weekly' ? 'Last 7 days' : 'Habit library'}</b><span>{view === 'weekly' ? `${weekDays[0]} – ${weekDays[6]}` : `${visible.length} shown`}</span></div>
        <div className="wsPanelBody flush" style={{ overflow: 'auto' }}>
          {!active.length && <div className="wsState" style={{ padding: 24 }}><strong>No habits yet</strong>Create a habit to start tracking.</div>}
          {active.length > 0 && view === 'daily' && <table className="wsTable" aria-label="Daily habit tracking">
            <thead><tr><th>Habit</th><th>Category</th><th>Time</th><th className="num">Progress</th><th className="num">Streak</th><th>Done</th><th /></tr></thead>
            <tbody>{visible.map((habit) => { const log = logs[`${habit.id}_${selectedDate}`]; const value = log?.value || 0; const isDone = !!log?.completed; return <tr key={habit.id} className={selected?.id === habit.id ? 'active' : ''} onClick={() => setSelectedId(habit.id)} style={{ cursor: 'pointer' }}>
              <td>{habit.name}</td><td className="wsMuted">{categoryLabel(habit.category || 'general')}</td><td className="wsMuted">{habit.timeOfDay || 'anytime'}</td>
              <td className="num">{value} / {habit.targetValue} {habit.targetUnit}</td><td className="num">{streaks[habit.id]?.currentStreak || 0}</td>
              <td><button type="button" className="wsButton" aria-label={`${isDone ? 'Undo' : 'Complete'} ${habit.name}`} onClick={(event) => { event.stopPropagation(); onToggleComplete(habit, !isDone); }}>{isDone ? '✓ Done' : 'Mark done'}</button></td>
              <td><button type="button" className="wsButton ghost" aria-label={`Increase ${habit.name}`} onClick={(event) => { event.stopPropagation(); onUpdateValue(habit, 1); }}>+1</button></td>
            </tr>; })}</tbody>
          </table>}
          {active.length > 0 && view === 'weekly' && <table className="wsTable" aria-label="Habit completion by day">
            <thead><tr><th>Habit</th>{weekDays.map((day) => <th className="num" key={day}>{shortDay(day)}</th>)}</tr></thead>
            <tbody>{visible.map((habit) => <tr key={habit.id} className={selected?.id === habit.id ? 'active' : ''} onClick={() => setSelectedId(habit.id)} style={{ cursor: 'pointer' }}><td>{habit.name}</td>{weekDays.map((day) => <td className="num" key={day} aria-label={`${habit.name} ${day} ${done(habit, day) ? 'complete' : 'not complete'}`} style={{ color: done(habit, day) ? '#b9c9a6' : '#444d46' }}>{done(habit, day) ? '■' : '□'}</td>)}</tr>)}</tbody>
          </table>}
          {active.length > 0 && view === 'library' && <table className="wsTable" aria-label="Habit library">
            <thead><tr><th>Name</th><th>Category</th><th>Target</th><th className="num">Streak</th><th /></tr></thead>
            <tbody>{visible.map((habit) => <tr key={habit.id} className={selected?.id === habit.id ? 'active' : ''} onClick={() => setSelectedId(habit.id)} style={{ cursor: 'pointer' }}><td>{habit.name}</td><td className="wsMuted">{categoryLabel(habit.category || 'general')}</td><td>{habit.targetValue} {habit.targetUnit}</td><td className="num">{streaks[habit.id]?.currentStreak || 0}</td><td><button type="button" className="wsButton ghost" onClick={(event) => { event.stopPropagation(); onOpenDetail(habit); }}>Open</button></td></tr>)}</tbody>
          </table>}
        </div>
      </section>

      <aside className="wsPanel" aria-label="Habit inspector">
        <div className="wsPanelHead"><b>Inspector</b><span>{selected ? categoryLabel(selected.category || 'general') : ''}</span></div>
        <div className="wsPanelBody flush">
          {selected ? <>
            <details open><summary>Habit</summary><dl className="wsKV" style={{ padding: '4px 12px 12px' }}>
              <dt>Name</dt><dd>{selected.name}</dd>
              <dt>Target</dt><dd>{selected.targetValue} {selected.targetUnit}</dd>
              <dt>Time</dt><dd>{selected.timeOfDay || 'anytime'}</dd>
              <dt>Streak</dt><dd>{streaks[selected.id]?.currentStreak || 0} days</dd>
              <dt>Today</dt><dd>{done(selected, selectedDate) ? 'Complete' : 'Not yet'}</dd>
            </dl></details>
            <details open><summary>Last 7 days</summary><div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, padding: '4px 12px 12px' }}>{weekDays.map((day) => <div key={day} title={day} style={{ height: 22, borderRadius: 4, background: done(selected, day) ? '#8c9a7e' : '#232925' }} aria-label={`${shortDay(day)} ${done(selected, day) ? 'complete' : 'not complete'}`} />)}</div></details>
            {selected.description && <details><summary>Notes</summary><div className="wsMuted" style={{ padding: '4px 12px 12px', lineHeight: 1.5 }}>{selected.description}</div></details>}
            <details open><summary>Actions</summary><div style={{ display: 'grid', gap: 8, padding: '4px 12px 12px' }}>
              <button type="button" className="wsButton primary" onClick={() => onToggleComplete(selected, !done(selected, selectedDate))}>{done(selected, selectedDate) ? 'Undo today' : 'Complete today'}</button>
              <button type="button" className="wsButton" onClick={() => onEditHabit(selected)}>Edit habit</button>
              <button type="button" className="wsButton" onClick={() => onDeleteHabit(selected.id)}>Delete habit</button>
            </div></details>
          </> : <div className="wsState"><strong>No habit selected</strong>Choose a habit to inspect it.</div>}
        </div>
      </aside>
    </div>
  </section>;
};
