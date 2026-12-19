import React, { useEffect, useMemo, useState } from 'react';
import { intervalTouchesDay } from '../core/timelineRange';
import { DailyContext } from '../hooks/useSlateDailyContext';
import { Habit, HabitLog } from '../types';

type RingSource = 'habit' | 'task' | 'calendar' | 'preset' | 'money';

interface RingItem {
  id: string;
  sourceId: string;
  sourceType: RingSource;
  title: string;
  start: number;
  end: number;
  progress: number;
  status: string;
  category: string;
  lane: number;
  meta: string;
  locked?: boolean;
}

interface DayRingViewProps {
  selectedDate: string;
  dailyContext: DailyContext | null;
  habits: Habit[];
  logs: Record<string, HabitLog>;
  onToggleComplete: (habit: Habit, completed: boolean, value?: number) => void;
  onTaskDone: (taskId: string, done: boolean) => void;
  onOpenTasks: () => void;
  onOpenCalendar: () => void;
}

const cx = 450;
const cy = 450;
const radii = [326, 270, 214];
const dayMinutes = 24 * 60;

const toMinutes = (value: string) => {
  const match = String(value || '').match(/(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours >= 0 && hours < 24 && minutes >= 0 && minutes < 60 ? hours * 60 + minutes : null;
};

const toTime = (minutes: number) => `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const angle = (minutes: number) => (minutes / dayMinutes) * 360 - 90;

function polar(radius: number, degrees: number) {
  const radians = degrees * Math.PI / 180;
  return { x: cx + radius * Math.cos(radians), y: cy + radius * Math.sin(radians) };
}

function arcPath(radius: number, start: number, end: number) {
  const duration = Math.max(15, end - start);
  const startPoint = polar(radius, angle(start));
  const endPoint = polar(radius, angle(Math.min(dayMinutes - 1, start + duration)));
  return `M ${startPoint.x.toFixed(2)} ${startPoint.y.toFixed(2)} A ${radius} ${radius} 0 ${duration > dayMinutes / 2 ? 1 : 0} 1 ${endPoint.x.toFixed(2)} ${endPoint.y.toFixed(2)}`;
}

function parseEventMinutes(value: string, fallback: number) {
  const date = new Date(value);
  if (!Number.isNaN(date.getTime())) return date.getHours() * 60 + date.getMinutes();
  return toMinutes(value.slice(11, 16)) ?? fallback;
}

// Fixed furniture the activity labels must not cover: the 24 hour numerals and the centre core text.
const RING_OBSTACLES: Array<{ x0: number; x1: number; y0: number; y1: number }> = [
  ...Array.from({ length: 24 }, (_, hour) => { const p = polar(417, angle(hour * 60)); return { x0: p.x - 12, x1: p.x + 12, y0: p.y - 10, y1: p.y + 10 }; }),
  { x0: 345, x1: 555, y0: 400, y1: 505 },
];

export const DayRingView: React.FC<DayRingViewProps> = ({ selectedDate, dailyContext, habits, logs, onToggleComplete, onTaskDone, onOpenTasks, onOpenCalendar }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const items = useMemo<RingItem[]>(() => {
    const result: RingItem[] = [];
    // The context event list spans a wider window for the Timeline; the ring shows only the selected day.
    (dailyContext?.events || []).filter((event) => intervalTouchesDay(event, selectedDate)).forEach((event) => {
      const start = parseEventMinutes(event.start, 0);
      const end = Math.max(start + 15, parseEventMinutes(event.end, Math.min(dayMinutes - 1, start + 60)));
      result.push({ id: `calendar-${event.id}`, sourceId: event.id, sourceType: 'calendar', title: event.title, start, end, progress: 0, status: 'FIXED', category: event.calendar, lane: 0, meta: `${event.location || 'Calendar'} · ${event.source}`, locked: true });
    });
    (dailyContext?.tasks || []).forEach((task) => {
      const start = toMinutes(task.time);
      if (start == null) return;
      result.push({ id: `task-${task.id}`, sourceId: task.id, sourceType: 'task', title: task.title, start, end: Math.min(dayMinutes - 1, start + Math.max(15, task.estimateMinutes)), progress: task.done ? 100 : 0, status: task.done ? 'COMPLETE' : 'PLANNED', category: task.category, lane: 1, meta: `${task.priority} · ${task.estimateMinutes} min · ${task.source}` });
    });
    habits.filter((habit) => !habit.archived && toMinutes(habit.reminderTime || '') != null).forEach((habit) => {
      const start = toMinutes(habit.reminderTime || '') as number;
      const log = logs[`${habit.id}_${selectedDate}`];
      const value = log?.value || 0;
      result.push({ id: `habit-${habit.id}`, sourceId: habit.id, sourceType: 'habit', title: habit.name, start, end: Math.min(dayMinutes - 1, start + 30), progress: clamp(Math.round(value / Math.max(1, habit.targetValue) * 100), 0, 100), status: log?.completed ? 'COMPLETE' : 'PLANNED', category: habit.category, lane: 2, meta: `${value}/${habit.targetValue} ${habit.targetUnit} · ${habit.category}` });
    });
    (dailyContext?.regimenOccurrences || []).filter((occurrence) => occurrence.sourceType !== 'regimen-habit' && !occurrence.allDay).forEach((occurrence) => {
      const start = parseEventMinutes(occurrence.start, 9 * 60);
      const end = Math.max(start + 15, parseEventMinutes(occurrence.end, start + 30));
      const sourceType: RingSource = occurrence.sourceType === 'regimen-money' ? 'money' : 'preset';
      result.push({ id: `occurrence-${occurrence.occurrenceId}`, sourceId: occurrence.occurrenceId, sourceType, title: occurrence.title, start, end, progress: occurrence.completed ? 100 : 0, status: occurrence.completed ? 'COMPLETE' : 'PLANNED', category: occurrence.category, lane: 0, meta: `${sourceType} · ${occurrence.sourceType}`, locked: true });
    });
    return result;
  }, [dailyContext?.events, dailyContext?.tasks, dailyContext?.regimenOccurrences, habits, logs, selectedDate]);

  const selected = items.find((item) => item.id === selectedId) || items[0] || null;

  // Labels are placed at each arc's midpoint. Greedily keep a label only when its
  // approximate box does not overlap one already kept. The selected record always
  // keeps its label. Hidden labels stay available through the item's accessible name.
  const labelVisible = useMemo(() => {
    const kept: Array<{ x0: number; x1: number; y0: number; y1: number }> = [...RING_OBSTACLES];
    const visible = new Map<string, boolean>();
    const ordered = [...items].sort((a, b) => (a.id === selected?.id ? -1 : b.id === selected?.id ? 1 : 0));
    ordered.forEach((item) => {
      const point = polar(radii[item.lane], angle(item.start + (item.end - item.start) / 2));
      const width = Math.min(260, item.title.length * 7.4 + 8);
      const box = { x0: point.x - 4, x1: point.x + width, y0: point.y - 16, y1: point.y + 8 };
      const clash = kept.some((other) => box.x0 < other.x1 && box.x1 > other.x0 && box.y0 < other.y1 && box.y1 > other.y0);
      const show = item.id === selected?.id || !clash;
      if (show) kept.push(box);
      visible.set(item.id, show);
    });
    return visible;
  }, [items, selected?.id]);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const nowPoint = polar(397, angle(currentMinutes));
  const activeCount = items.filter((item) => item.status !== 'COMPLETE').length;
  const scheduled = items.reduce((sum, item) => sum + (item.end - item.start), 0);
  const dateLabel = new Date(`${selectedDate}T12:00:00`).toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();

  const handleComplete = () => {
    if (!selected) return;
    if (selected.sourceType === 'habit') {
      const habit = habits.find((item) => item.id === selected.sourceId);
      if (habit) onToggleComplete(habit, selected.status !== 'COMPLETE');
    } else if (selected.sourceType === 'task') {
      onTaskDone(selected.sourceId, selected.status !== 'COMPLETE');
    }
  };

  return <section className="dayRing" aria-label="Day Ring">
    <header className="dayRingHeader"><div><span className="todayBoardEyebrow">DAY RING</span><h2>24-hour schedule</h2><p>Timed records from your real Slate day.</p></div><span className="dayRingSnap"><i />15 MIN SNAP</span></header>
    <div className="dayRingLayout">
      <div className="dayRingCanvas">
        <svg viewBox="0 0 900 900" role="img" aria-label="24 hour circular schedule">
          <defs><linearGradient id="dayRingSelected" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#8d62ff" /><stop offset="100%" stopColor="#e85d9d" /></linearGradient><linearGradient id="dayRingDone" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#70be7d" /><stop offset="100%" stopColor="#27a77f" /></linearGradient></defs>
          <circle className="dayRingOutline" cx="450" cy="450" r="398" />
          {radii.map((radius) => <circle className="dayRingLane" cx="450" cy="450" r={radius} key={radius} />)}
          {Array.from({ length: 24 }, (_, hour) => { const point = polar(417, angle(hour * 60)); return <text className={hour % 6 === 0 ? 'dayRingHour major' : 'dayRingHour'} x={point.x} y={point.y} key={hour}>{String(hour).padStart(2, '0')}</text>; })}
          {items.map((item) => { const selectedItem = selected?.id === item.id; const path = arcPath(radii[item.lane], item.start, item.end); return <g key={item.id} className={`dayRingItem ${selectedItem ? 'selected' : ''}`} onClick={() => setSelectedId(item.id)} role="button" tabIndex={0} aria-label={`${item.title}, ${toTime(item.start)} to ${toTime(item.end)}`} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') setSelectedId(item.id); }}><path className="dayRingHit" d={path} /><path className="dayRingBase" d={path} /><path className="dayRingProgress" d={path} stroke={item.status === 'COMPLETE' ? 'url(#dayRingDone)' : selectedItem ? 'url(#dayRingSelected)' : item.sourceType === 'calendar' ? '#4d83c7' : item.sourceType === 'preset' ? '#9e71d3' : '#59616d'} pathLength="100" strokeDasharray={`${item.progress} ${100 - item.progress}`} />{labelVisible.get(item.id) && <text className="dayRingTaskTitle" x={polar(radii[item.lane], angle(item.start + (item.end - item.start) / 2)).x} y={polar(radii[item.lane], angle(item.start + (item.end - item.start) / 2)).y}>{item.title}</text>}</g>; })}
          <line className="dayRingNow" x1={polar(188, angle(currentMinutes)).x} y1={polar(188, angle(currentMinutes)).y} x2={nowPoint.x} y2={nowPoint.y} /><circle className="dayRingNowDot" cx={nowPoint.x} cy={nowPoint.y} r="7" />
          <circle className="dayRingCore" cx="450" cy="450" r="105" /><text className="dayRingCoreTime" x="450" y="442">{toTime(currentMinutes)}</text><text className="dayRingCoreDay" x="450" y="469">{dateLabel}</text><text className="dayRingCoreMeta" x="450" y="500">{activeCount} ACTIVE · {Math.round(scheduled / 60 * 10) / 10}H</text>
        </svg>
        {!items.length && <div className="dayRingEmpty">NO TIMED RECORDS FOR THIS DAY</div>}
      </div>
      <aside className="dayRingInspector"><span className="todayBoardEyebrow">SELECTED RECORD</span>{selected ? <><h3>{selected.title}</h3><div className="dayRingTime">{toTime(selected.start)} → {toTime(selected.end)}</div><dl><div><dt>Source</dt><dd>{selected.sourceType}</dd></div><div><dt>Duration</dt><dd>{Math.round((selected.end - selected.start) / 15) * 15} min</dd></div><div><dt>Progress</dt><dd>{selected.progress}%</dd></div><div><dt>Status</dt><dd>{selected.status}</dd></div><div><dt>Category</dt><dd>{selected.category}</dd></div></dl><div className="dayRingActions"><button type="button" onClick={selected.sourceType === 'calendar' || selected.sourceType === 'preset' || selected.sourceType === 'money' ? onOpenCalendar : selected.sourceType === 'task' ? onOpenTasks : handleComplete}>{selected.sourceType === 'calendar' || selected.sourceType === 'preset' || selected.sourceType === 'money' ? 'Open Calendar' : selected.sourceType === 'task' ? 'Open Tasks' : 'Complete'}</button><button type="button" disabled={selected.locked}>Edit</button></div><small className="dayRingAuthority">{selected.locked ? 'Timing is controlled by the source authority.' : 'Timing edits require an existing source authority.'}</small></> : <p>Select a timed record to inspect it.</p>}</aside>
    </div>
  </section>;
};
