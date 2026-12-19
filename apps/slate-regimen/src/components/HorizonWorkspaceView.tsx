import React, { useEffect, useMemo, useState } from 'react';
import { Check, Search } from 'lucide-react';
import { Habit, HabitLog, HabitStreak, ViewTab, FeelingCheckIn } from '../types';
import { CATEGORIES } from '../data/initialHabits';
import { DailyContext } from '../hooks/useSlateDailyContext';
import { TodayView } from './TodayView';
import { HabitsListView } from './HabitsListView';
import { CheckInView } from './CheckInView';
import { AnalyticsView } from './AnalyticsView';
import { V23TodayPlanner } from './V23TodayPlanner';
import { PlanningWorkspace } from './PlanningWorkspace';
import { DayRingView } from './DayRingView';
import { intervalTouchesDay } from '../core/timelineRange';
import { HabitsWorkspace, FocusWorkspace, ReviewWorkspace } from './WorkspaceCompositions';

// Singular form for a count of one ("1 time", not "1 times").
const UNIT_SINGULAR: Record<string, string> = { times: 'time', minutes: 'minute', hours: 'hour', pages: 'page', glasses: 'glass', reps: 'rep' };
const unitFor = (count: number, unit: string) => (count === 1 ? UNIT_SINGULAR[unit] || unit : unit);

interface HorizonWorkspaceViewProps {
  mode: ViewTab;
  habits: Habit[];
  logs: Record<string, HabitLog>;
  streaks: Record<string, HabitStreak>;
  selectedDate: string;
  dailyContext: DailyContext | null;
  checkIns: FeelingCheckIn[];
  onToggleComplete: (habit: Habit, completed: boolean, value?: number) => void;
  onUpdateValue: (habit: Habit, delta: number) => void;
  onOpenAddModal: () => void;
  onDeleteHabit: (habitId: string) => void;
  onEditHabit: (habit: Habit) => void;
  onToggleArchive: (habit: Habit) => void;
  onReorderHabits: (habits: Habit[]) => void;
  onSaveCheckIn: (entry: FeelingCheckIn) => void;
  onSaveNote: (habit: Habit, note: string) => void;
  onOpenDetail: (habit: Habit) => void;
  onTaskDone: (taskId: string, done: boolean) => void;
  onOpenTasks: () => void;
  onOpenPlanner: () => void;
  onOpenTimeline: () => void;
  onOpenCalendar: () => void;
  onSelectDate: (date: string) => void;
}

const timeLabels: Record<string, string> = { anytime: 'Any time', morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening' };
const FOCUS_SESSIONS_KEY = 'slate_regimen_focus_sessions_v1';

function isoDateOffset(value: string, offset: number) {
  const date = new Date(`${value}T12:00:00`);
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
}

function TodayHabitsBoard({ habits, logs, streaks, selectedDate, dailyContext, onToggleComplete, onOpenAddModal, onTaskDone, onOpenTasks, onOpenCalendar }: Pick<HorizonWorkspaceViewProps, 'habits' | 'logs' | 'streaks' | 'selectedDate' | 'dailyContext' | 'onToggleComplete' | 'onOpenAddModal' | 'onTaskDone' | 'onOpenTasks' | 'onOpenCalendar'>) {
  const activeHabits = habits.filter((habit) => !habit.archived);
  const completed = activeHabits.filter((habit) => logs[`${habit.id}_${selectedDate}`]?.completed).length;
  const groups = ['morning', 'afternoon', 'evening'] as const;
  const groupLabel: Record<typeof groups[number], string> = { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening' };
  // Only events that touch the selected day (the context list spans a wider window for the Timeline).
  const events = (dailyContext?.events || []).filter((event) => intervalTouchesDay(event, selectedDate));
  const tasks = dailyContext?.tasks || [];
  const checkIn = dailyContext?.checkIn;
  const cap = dailyContext?.capacity;
  // Phase 09 — chronological day schedule: timed events + timed tasks merged
  // and labeled by source. Undated tasks stay in the Tasks card, never here.
  const daySchedule = [
    ...events.map((event) => ({ id: `ev-${event.id}`, time: event.start.slice(11, 16), title: event.title, source: event.source === 'google-calendar' ? 'Google' : 'Slate', kind: 'event' as const })),
    ...tasks.filter((task) => task.time).map((task) => ({ id: `tk-${task.id}`, time: task.time, title: task.title, source: task.source === 'google-tasks' ? 'Google Tasks' : 'Slate Tasks', kind: 'task' as const })),
    // Phase 09 — Automation Manager next-run markers (system activity, not appointments).
    ...(dailyContext?.automations || []).filter((a) => a.enabled && a.nextRunAt && String(a.nextRunAt).slice(0, 10) === selectedDate).map((a) => ({ id: `au-${a.id}`, time: String(a.nextRunAt).slice(11, 16), title: a.title, source: 'Automation', kind: 'automation' as const })),
  ].sort((a, b) => a.time.localeCompare(b.time));
  const openTasks = tasks.filter((task) => !task.done);
  const categoryCounts = ['health', 'fitness', 'mindfulness', 'productivity'].map((category) => { const items = activeHabits.filter((habit) => habit.category === category); const done = items.filter((habit) => logs[`${habit.id}_${selectedDate}`]?.completed).length; return { category, done, total: items.length }; });
  const toggle = (habit: typeof activeHabits[number]) => onToggleComplete(habit, !logs[`${habit.id}_${selectedDate}`]?.completed);
  const pct = (value: number | null | undefined) => (value == null ? '—' : `${Math.round(value)}%`);
  const hm = (minutes: number) => `${Math.floor(minutes / 60)}h ${String(Math.round(minutes % 60)).padStart(2, '0')}m`;
  const target = Math.max(1, cap?.workloadTargetMinutes || 0);
  const effort = cap?.scheduledEffortMinutes ?? (cap ? cap.taskMinutes + cap.habitMinutes : 0);
  const dateTitle = new Date(`${selectedDate}T12:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  return <section className="todayCommand" aria-label="Today workspace">
    <header className="todayCommandHead">
      <div>
        <div className="todayBoardEyebrow">{dateTitle.toUpperCase()}</div>
        <h1>Today</h1>
      </div>
      <dl className="todayKpis" aria-label="Today summary">
        <div><dt>Habits</dt><dd>{completed}<span>/ {activeHabits.length}</span></dd></div>
        <div><dt>Open tasks</dt><dd>{openTasks.length}</dd></div>
        <div><dt>Scheduled</dt><dd>{daySchedule.length}</dd></div>
        <div><dt>Workload</dt><dd>{pct(cap?.workloadUtilizationPercent)}</dd></div>
      </dl>
      <button type="button" className="todayAddHabit" onClick={onOpenAddModal}>+ Add habit</button>
    </header>
    <div className="todayCommandMain">
      <div className="todayCommandRing">
        <DayRingView selectedDate={selectedDate} dailyContext={dailyContext} habits={habits} logs={logs} onToggleComplete={onToggleComplete} onTaskDone={onTaskDone} onOpenTasks={onOpenTasks} onOpenCalendar={onOpenCalendar} />
      </div>
      <aside className="todayCommandSide">
        <section className="todayCard" aria-label="Priorities">
          <header><h2>Priorities</h2><span>{openTasks.length} open</span></header>
          {openTasks.length ? openTasks.slice(0, 6).map((task) => <div className="todayCardRow" key={task.id}>
            <button type="button" onClick={() => onTaskDone(task.id, !task.done)} aria-label={`Mark ${task.title} done`}>{task.done ? '✓' : ''}</button>
            <b>{task.title}</b><small>{task.time || 'Flexible'}</small>
          </div>) : <p className="todayCardEmpty">No open tasks for this day.<button type="button" onClick={onOpenTasks}>Open Tasks</button></p>}
        </section>
        <section className="todayCard" aria-label="Schedule">
          <header><h2>Schedule</h2><span>{daySchedule.length} timed</span></header>
          {daySchedule.length ? daySchedule.slice(0, 8).map((item) => <div className="todayCardRow" key={item.id}>
            <small>{item.time}</small><b>{item.title}</b><small>{item.source}</small>
          </div>) : <p className="todayCardEmpty">Nothing scheduled today.<button type="button" onClick={onOpenCalendar}>Open Calendar</button></p>}
        </section>
        <section className="todayCard" aria-label="Workload">
          <header><h2>Workload</h2><span>{pct(cap?.workloadUtilizationPercent)} of target</span></header>
          <div className="todayWorkloadBar" role="img" aria-label={`Scheduled effort ${hm(effort)} of ${hm(target)} target`}>
            <i className="tasks" style={{ width: `${Math.min(100, ((cap?.taskMinutes || 0) / target) * 100)}%` }} />
            <i className="habits" style={{ width: `${Math.min(100 - ((cap?.taskMinutes || 0) / target) * 100, ((cap?.habitMinutes || 0) / target) * 100)}%` }} />
          </div>
          <div className="todayWorkloadLegend">
            <div><b>{hm(cap?.taskMinutes || 0)}</b>Tasks</div>
            <div><b>{hm(cap?.habitMinutes || 0)}</b>Habits</div>
            <div><b>{pct(cap?.schedulingUtilizationPercent)}</b>Calendar window</div>
          </div>
        </section>
      </aside>
    </div>
    <div className="todayCommandLower">
      <section className="todayCard todayHabitList" aria-label="Today habits">
        <header><h2>Habits</h2><span>{completed} of {activeHabits.length} complete</span></header>
        {groups.map((group) => { const items = activeHabits.filter((habit) => habit.timeOfDay === group || (group === 'morning' && habit.timeOfDay === 'anytime')); if (!items.length) return null; return <div className="habitTimeGroup" key={group}><h3>{groupLabel[group]}</h3>{items.sort((a) => logs[`${a.id}_${selectedDate}`]?.completed ? 1 : -1).map((habit) => { const done = !!logs[`${habit.id}_${selectedDate}`]?.completed; const value = logs[`${habit.id}_${selectedDate}`]?.value || 0; return <div className={`largeHabitRow ${done ? 'completed' : ''}`} key={habit.id}><button type="button" className="largeHabitCheck" onClick={() => toggle(habit)} aria-label={`${done ? 'Undo' : 'Complete'} ${habit.name}`}>{done ? '✓' : ''}</button><div className="largeHabitCopy"><b>{habit.name}</b><small>{habit.category} · {value} / {habit.targetValue} {unitFor(habit.targetValue, habit.targetUnit)} · {streaks[habit.id]?.currentStreak || 0} day streak</small><div className="historyDots" aria-label="Seven day history">{[-6, -5, -4, -3, -2, -1, 0].map((offset) => <i className={logs[`${habit.id}_${isoDateOffset(selectedDate, offset)}`]?.completed ? 'done' : ''} key={offset} />)}</div></div><strong>{value} / {habit.targetValue}</strong></div>; })}</div>; })}
        {!activeHabits.length && <p className="todayCardEmpty">No habits yet. Add your first habit to begin today.</p>}
      </section>
      <section className="todayCard" aria-label="Habit groups and check-in">
        <header><h2>Habit groups</h2><span>{activeHabits.length} active</span></header>
        {categoryCounts.map((item) => <div className="categorySummary" key={item.category}><div><b>{item.category}</b><span>{item.done} / {item.total} complete</span></div><strong>{item.total ? Math.round(item.done / item.total * 100) : 0}%</strong><i><em style={{ width: `${item.total ? item.done / item.total * 100 : 0}%` }} /></i></div>)}
        <header className="todayCardSub"><h2>Check-in</h2><span>Today</span></header>
        <div className="todayWorkloadLegend">{(['mood', 'energy', 'stress', 'focus'] as const).map((metric) => <div key={metric}><b>{checkIn?.[metric] ?? '—'}</b>{metric}</div>)}</div>
      </section>
    </div>
  </section>;
}

export const HorizonWorkspaceView: React.FC<HorizonWorkspaceViewProps> = ({ mode, habits, logs, streaks, selectedDate, dailyContext, checkIns, onToggleComplete, onUpdateValue, onOpenAddModal, onDeleteHabit, onOpenTimeline, onEditHabit, onToggleArchive, onReorderHabits, onSaveCheckIn, onSaveNote, onOpenDetail, onTaskDone, onOpenTasks, onOpenPlanner, onOpenCalendar, onSelectDate }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [timelineScale, setTimelineScale] = useState<'day' | 'week' | 'month'>('week');
  const [focusSeconds, setFocusSeconds] = useState(25 * 60);
  const [focusRunning, setFocusRunning] = useState(false);
  const [focusStartedAt, setFocusStartedAt] = useState<number | null>(null);
  const [focusSourceId, setFocusSourceId] = useState<string | null>(null);
  useEffect(() => { if (!focusRunning) return; const timer = window.setInterval(() => setFocusSeconds((value) => { if (value <= 1) { setFocusRunning(false); return 25 * 60; } return value - 1; }), 1000); return () => window.clearInterval(timer); }, [focusRunning]);
  const activeHabits = habits.filter((habit) => !habit.archived);
  const completedHabits = activeHabits.filter((habit) => logs[`${habit.id}_${selectedDate}`]?.completed).length;
  const completedTasks = (dailyContext?.tasks || []).filter((task) => task.done).length;
  const visibleHabits = useMemo(() => activeHabits.filter((habit) => {
    const haystack = `${habit.name} ${habit.description || ''} ${(habit.tags || []).join(' ')}`.toLowerCase();
    return (!query || haystack.includes(query.toLowerCase())) && (category === 'all' || habit.category === category);
  }), [activeHabits, category, query]);
  const checkIn = dailyContext?.checkIn || checkIns.filter((entry) => entry.day === selectedDate).sort((a, b) => String(b.ts).localeCompare(String(a.ts)))[0]?.metrics;
  const title = mode === 'today' ? 'Today' : mode === 'habits' ? 'Habits' : mode === 'tasks' ? 'Tasks' : 'Home';
  const tasks = dailyContext?.tasks || [];
  const events = dailyContext?.events || [];
  const timeline = [
    ...events.map((event) => ({ id: `event-${event.id}`, time: event.start.slice(11, 16), title: event.title, type: 'Calendar' })),
    ...tasks.map((task) => ({ id: `task-${task.id}`, time: task.time || '—', title: task.title, type: 'Task' })),
    ...activeHabits.filter((habit) => logs[`${habit.id}_${selectedDate}`]?.completed).map((habit) => ({ id: `habit-${habit.id}`, time: 'Done', title: habit.name, type: 'Habit' })),
  ];

  if (mode === 'today') return <TodayHabitsBoard habits={habits} logs={logs} streaks={streaks} selectedDate={selectedDate} dailyContext={dailyContext} onToggleComplete={onToggleComplete} onOpenAddModal={onOpenAddModal} onTaskDone={onTaskDone} onOpenTasks={onOpenTasks} onOpenCalendar={onOpenCalendar} />;

  if (mode === 'home') return <TodayHabitsBoard habits={habits} logs={logs} streaks={streaks} selectedDate={selectedDate} dailyContext={dailyContext} onToggleComplete={onToggleComplete} onOpenAddModal={onOpenAddModal} onTaskDone={onTaskDone} onOpenTasks={onOpenTasks} onOpenCalendar={onOpenCalendar} />;

  if (mode === 'planner' || mode === 'timeline') {
    return (
      <PlanningWorkspace
        mode={mode}
        selectedDate={selectedDate}
        onModeChange={(next) => (next === 'planner' ? onOpenPlanner() : onOpenTimeline())}
        planner={<V23TodayPlanner selectedDate={selectedDate} dailyContext={dailyContext} onTaskDone={onTaskDone} onOpenTasks={onOpenTasks} onSelectDate={onSelectDate} />}
        timelineProps={{ selectedDate, dailyContext, habits, logs, onOpenTasks, onOpenPlanner }}
      />
    );
  }

  if (mode === 'dailyLog') {
    return <div className="horizonDailyLogPort" aria-label="Daily Log workspace"><TodayView habits={habits} logs={logs} streaks={streaks} selectedDate={selectedDate} onToggleComplete={onToggleComplete} onUpdateValue={onUpdateValue} onSaveNote={onSaveNote} onOpenDetail={onOpenDetail} onOpenAddModal={onOpenAddModal} checkIns={checkIns} dailyContext={dailyContext} onTaskDone={onTaskDone} /></div>;
  }

  if (mode === 'habits') {
    return <HabitsWorkspace habits={habits} logs={logs} streaks={streaks} selectedDate={selectedDate} onToggleComplete={onToggleComplete} onUpdateValue={onUpdateValue} onOpenAddModal={onOpenAddModal} onEditHabit={onEditHabit} onDeleteHabit={onDeleteHabit} onOpenDetail={onOpenDetail} />;
  }

  if (mode === 'allHabits') {
    return <div className="horizonAllHabitsPort" aria-label="All Habits workspace"><HabitsListView habits={habits} streaks={streaks} checkIns={checkIns} onOpenAddModal={onOpenAddModal} onEditHabit={onEditHabit} onToggleArchive={onToggleArchive} onDeleteHabit={onDeleteHabit} onOpenDetail={onOpenDetail} onReorderHabits={onReorderHabits} /></div>;
  }

  if (mode === 'checkin') {
    return <div className="horizonCheckInPort" aria-label="Check-In workspace"><CheckInView checkIns={checkIns} selectedDate={selectedDate} onSave={onSaveCheckIn} /></div>;
  }

  if (mode === 'analytics') {
    return <div className="horizonAnalyticsPort" aria-label="Analytics workspace"><AnalyticsView habits={habits} logs={logs} checkIns={checkIns} streaks={streaks} /></div>;
  }

  if (mode === 'focus') {
    const openTasks = tasks.filter((task) => !task.done);
    const focusHabits = activeHabits.filter((habit) => !logs[`${habit.id}_${selectedDate}`]?.completed);
    const nowMinutes = new Date().getHours() * 60 + new Date().getMinutes();
    const taskPriority = (task: typeof openTasks[number]) => task.big1 ? 0 : task.time && (() => { const [hour, minute] = task.time.split(':').map(Number); return nowMinutes >= hour * 60 + minute && nowMinutes <= hour * 60 + minute + task.estimateMinutes; })() ? 1 : task.priority === 'Must' ? 2 : task.priority === 'Should' ? 3 : 4;
    const focusItems = [...openTasks.sort((a, b) => taskPriority(a) - taskPriority(b)).map((task) => ({ id: `task-${task.id}`, sourceId: task.id, sourceType: 'task' as const, title: task.title, meta: `${task.big1 ? 'Big 1 · ' : ''}${task.priority || 'med'} priority · ${task.category || 'Task'}`, time: task.time || 'Flexible', tone: task.priority || 'med' })), ...focusHabits.slice(0, 3).map((habit) => ({ id: `habit-${habit.id}`, sourceId: habit.id, sourceType: 'habit' as const, title: habit.name, meta: `${habit.targetValue} ${habit.targetUnit} · Habit`, time: 'Today', tone: 'low' }))];
    const selectedFocus = focusItems.find((item) => item.id === focusSourceId) || focusItems[0] || null;
    const toggleFocusTimer = () => {
      if (!focusRunning) { setFocusSourceId(selectedFocus?.id || null); setFocusStartedAt(Date.now()); setFocusRunning(true); return; }
      const startedAt = focusStartedAt || Date.now(); const endedAt = Date.now(); const durationMinutes = Math.max(1, Math.round((endedAt - startedAt) / 60000));
      try { const prior = JSON.parse(localStorage.getItem(FOCUS_SESSIONS_KEY) || '[]'); const sessions = Array.isArray(prior) ? prior : []; sessions.unshift({ id: `focus-${endedAt}`, sourceId: selectedFocus?.sourceId || null, sourceType: selectedFocus?.sourceType || null, title: selectedFocus?.title || 'Focus session', startedAt: new Date(startedAt).toISOString(), endedAt: new Date(endedAt).toISOString(), durationMinutes, date: selectedDate }); localStorage.setItem(FOCUS_SESSIONS_KEY, JSON.stringify(sessions.slice(0, 500))); window.parent?.postMessage?.({ type: 'SLATE_REGIMEN_FOCUS_SESSION_RECORDED', sourceAppId: 'habitTracker', payload: { date: selectedDate, durationMinutes } }, '*'); } catch { /* The timer remains usable if local storage is unavailable. */ }
      setFocusRunning(false); setFocusStartedAt(null);
    };
    return <FocusWorkspace selectedDate={selectedDate} items={focusItems} selected={selectedFocus} running={focusRunning} seconds={focusSeconds} startedAt={focusStartedAt} onToggle={toggleFocusTimer} onSelect={(id) => setFocusSourceId(id)} energy={checkIn?.energy} capacity={dailyContext?.capacity} habitsLeft={focusHabits.length} />;
  }

  if (mode === 'review') {
    return <ReviewWorkspace habits={habits} logs={logs} selectedDate={selectedDate} dailyContext={dailyContext} checkIns={checkIns} onOpenTasks={onOpenTasks} />;
  }

  return <section className="taskHub" aria-label="Slate planning dashboard">
    <header className="taskHubHeader"><div><div className="taskHubEyebrow">PLANNING OVERVIEW</div><h2>{title}</h2><p>Real Slate Regimen data connected to Slate daily context.</p></div><button type="button" className="taskHubAdd" onClick={onOpenTasks}>+ New Task</button></header>
    <div className="taskHubStats">
      {[['◆', 'TOTAL HABITS', activeHabits.length, 'blue'], ['✓', 'COMPLETED', completedHabits, 'green'], ['◷', 'OPEN TASKS', Math.max(0, tasks.length - completedTasks), 'amber'], ['▦', 'COMPLETION', `${activeHabits.length ? Math.round(completedHabits / activeHabits.length * 100) : 0}%`, 'purple']].map(([icon, label, value, tone]) => <div className="taskHubStat" key={String(label)}><span className={`taskHubStatIcon ${tone}`}>{icon}</span><span><small>{label}</small><b>{value}</b></span></div>)}
    </div>
    <div className="taskHubBody">
      <aside className="taskHubFilters"><div className="taskHubFilterSection"><div className="taskHubFilterLabel">TIME</div><button type="button" className="taskHubFilter active"><i className="taskHubDot blue" />Today <b>{activeHabits.length}</b></button><button type="button" className="taskHubFilter"><i className="taskHubDot purple" />Morning</button><button type="button" className="taskHubFilter"><i className="taskHubDot amber" />Afternoon</button><button type="button" className="taskHubFilter"><i className="taskHubDot green" />Evening</button></div><div className="taskHubFilterSection"><div className="taskHubFilterLabel">CATEGORIES</div><button type="button" className={`taskHubFilter ${category === 'all' ? 'active' : ''}`} onClick={() => setCategory('all')}><i className="taskHubDot green" />All categories</button>{CATEGORIES.map((item) => <button type="button" className={`taskHubFilter ${category === item.id ? 'active' : ''}`} onClick={() => setCategory(item.id)} key={item.id}><i className="taskHubDot" style={{ background: item.color }} />{item.label}</button>)}</div></aside>
      <div className="taskHubMain"><div className="taskHubToolbar"><label className="taskHubSearch"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search habits..." /></label><select id="taskHubStatus" value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">All categories</option>{CATEGORIES.map((item) => <option value={item.id} key={item.id}>{item.label}</option>)}</select></div>
        <section className="taskHubGroup"><div className="taskHubGroupHead"><strong>DAILY CONTEXT</strong><span>{events.length} calendar · {tasks.length} tasks</span></div>{timeline.length ? timeline.map((item) => <div className="taskHubTask" key={item.id}><span className="taskHubPriorityIcon">{item.type === 'Calendar' ? '◷' : item.type === 'Habit' ? '◆' : '☷'}</span><div className="taskHubTaskTitle"><b>{item.title}</b><small>{item.type}</small></div><div className="taskHubTaskMeta">{item.time}</div><div className="taskHubTaskMeta">{item.type}</div><span /></div>) : <div className="taskHubEmpty">No real calendar, task, or completed-habit entries for this date.</div>}</section>
        <section className="taskHubGroup"><div className="taskHubGroupHead"><strong>HABIT PROGRESS</strong><span>{visibleHabits.length} shown</span></div>{visibleHabits.length ? visibleHabits.map((habit) => { const log = logs[`${habit.id}_${selectedDate}`]; const done = !!log?.completed; const value = log?.value || 0; const percent = Math.min(100, Math.round(value / Math.max(1, habit.targetValue) * 100)); return <div className={`taskHubTask ${done ? 'done' : ''}`} key={habit.id}><button type="button" className={`taskHubCheck ${done ? 'done' : ''}`} onClick={() => onToggleComplete(habit, !done)} aria-label={`${done ? 'Uncomplete' : 'Complete'} ${habit.name}`}>{done && <Check size={12} />}</button><div className="taskHubTaskTitle"><b>{habit.name}</b><small>{habit.category} · {habit.tags?.join(' · ') || timeLabels[habit.timeOfDay]}</small></div><div className="taskHubTaskMeta">{value} / {habit.targetValue} {habit.targetUnit}</div><div className="taskHubTaskMeta">{percent}% · {streaks[habit.id]?.currentStreak || 0} streak</div><button type="button" className="taskHubMore" onClick={() => onUpdateValue(habit, 1)}>+</button></div>; }) : <div className="taskHubEmpty">No real habits match this filter.</div>}</section>
        <div className="v23DataGrid"><section><h3>Today at a Glance</h3><div className="v23Metrics">{[['Mood', checkIn?.mood], ['Energy', checkIn?.energy], ['Stress', checkIn?.stress], ['Focus', checkIn?.focus]].map(([label, value]) => <div key={String(label)}><small>{label}</small><b>{value ?? '—'}</b></div>)}</div></section><section><h3>Daily Capacity</h3><p><b>{dailyContext?.capacity.plannedMinutes ? `${Math.round(dailyContext.capacity.plannedMinutes / 60)}h` : '0h'} planned</b><span>{dailyContext?.capacity.utilizationPercent ?? 0}% utilized</span></p><div className="v23Progress"><i style={{ width: `${dailyContext?.capacity.utilizationPercent ?? 0}%` }} /></div></section></div>
        <div className="v23DataGrid"><section><h3>Upcoming Calendar</h3>{events.length ? events.map((event) => <div className="v23MiniRow" key={event.id}><span>{event.start.slice(11, 16)}</span><b>{event.title}</b></div>) : <p className="taskHubEmpty">No calendar events for this day.</p>}</section><section><h3>Tasks</h3>{tasks.length ? tasks.map((task) => <div className="v23MiniRow" key={task.id}><button type="button" onClick={() => onTaskDone(task.id, !task.done)}>{task.done ? '✓' : '○'}</button><b>{task.title}</b></div>) : <p className="taskHubEmpty">No open tasks are due on this day.</p>}</section></div>
      </div>
    </div>
  </section>;
};
