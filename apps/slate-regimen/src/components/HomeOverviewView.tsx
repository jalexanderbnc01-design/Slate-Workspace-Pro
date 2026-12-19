import React, { useMemo } from 'react';
import { CalendarDays, Check, CheckCircle2, ClipboardList, Flame, Search } from 'lucide-react';
import { Habit, HabitLog, HabitStreak } from '../types';
import { DailyContext } from '../hooks/useSlateDailyContext';
import { intervalTouchesDay } from '../core/timelineRange';

interface HomeOverviewViewProps {
  habits: Habit[];
  logs: Record<string, HabitLog>;
  streaks: Record<string, HabitStreak>;
  selectedDate: string;
  openTasks: number;
  dailyContext?: DailyContext | null;
  onTaskDone?: (taskId: string, done: boolean) => void;
}

const formatMinutes = (minutes: number) => `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, '0')}m`;

export const HomeOverviewView: React.FC<HomeOverviewViewProps> = ({ habits, logs, streaks, selectedDate, openTasks, dailyContext, onTaskDone }) => {
  const activeHabits = habits.filter((habit) => !habit.archived);
  const completedToday = activeHabits.filter((habit) => logs[`${habit.id}_${selectedDate}`]?.completed).length;
  const tasks = dailyContext?.tasks || [];
  const events = dailyContext?.events || [];
  const capacity = dailyContext?.capacity;
  const daySchedule = events.filter((event) => intervalTouchesDay(event, selectedDate));
  const selectedMonth = new Date(`${selectedDate}T12:00:00`);
  const daysInMonth = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() + 1, 0).getDate();
  const leadingDays = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth(), 1).getDay();
  const categoryCards = useMemo(() => {
    const groups = new Map<string, Habit[]>();
    activeHabits.forEach((habit) => groups.set(habit.category, [...(groups.get(habit.category) || []), habit]));
    return Array.from(groups.entries()).slice(0, 3);
  }, [activeHabits]);
  const monthLabel = selectedMonth.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
  const calendarCells = Array.from({ length: leadingDays + daysInMonth }, (_, index) => index < leadingDays ? null : index - leadingDays + 1);
  const dayHasEvent = (day: number) => events.some((event) => event.start.slice(0, 10) === `${selectedDate.slice(0, 8)}${String(day).padStart(2, '0')}`);
  const completionRate = activeHabits.length ? Math.round(completedToday / activeHabits.length * 100) : 0;

  return (
    <section className="horizonHomeCanvas" aria-label="Slate Regimen home overview">
      <div className="horizonHomeSearch"><Search size={15} aria-hidden="true" /><input aria-label="Search tasks" placeholder="Search tasks" readOnly /></div>
      <div className="horizonHomeGrid">
        <div className="horizonHomeColumn">
          {categoryCards.map(([category, categoryHabits]) => {
            const done = categoryHabits.filter((habit) => logs[`${habit.id}_${selectedDate}`]?.completed).length;
            const progress = categoryHabits.length ? Math.round(done / categoryHabits.length * 100) : 0;
            return <section className="horizonHomeCard horizonProjectCard" key={category}>
              <div className="horizonProjectTitle"><span className="horizonProjectMark">{category.slice(0, 1).toUpperCase()}</span><div><strong>{category}</strong><small>Habit group</small></div><span className="horizonProjectStar">{done ? '✓' : '☆'}</span></div>
              <div className="horizonProjectState">{done ? 'IN PROGRESS' : 'SELECT PROGRESS'} <b>{progress}%</b></div>
              <div className="horizonProjectMeta">Completed today <strong>{done} / {categoryHabits.length}</strong></div>
              <div className="horizonHomeProgress"><i style={{ width: `${progress}%` }} /></div>
              <div className="horizonProjectTags">{categoryHabits.slice(0, 3).map((habit) => <span key={habit.id}>{habit.name}</span>)}</div>
            </section>;
          })}
          {!categoryCards.length && <section className="horizonHomeCard horizonHomeEmpty">NO HABIT DATA AVAILABLE</section>}
        </div>

        <div className="horizonHomeColumn">
          <section className="horizonHomeCard horizonTasksCard">
            <div className="horizonHomeCardHead"><h2>My Tasks <small>({openTasks} open)</small></h2><span>{tasks.length}</span></div>
            <div className="horizonTaskList">{tasks.slice(0, 7).map((task, index) => <div className={`horizonRealTask ${task.done ? 'done' : ''}`} key={task.id}><span>{String(index + 1).padStart(2, '0')}</span><strong>{task.title}</strong><time>{task.time || '—'}</time><button type="button" aria-label={`Toggle ${task.title}`} onClick={() => onTaskDone?.(task.id, !task.done)}>{task.done ? <Check size={12} /> : '○'}</button></div>)}{!tasks.length && <div className="horizonHomeEmpty">No open tasks are due on this day.</div>}</div>
          </section>
          <section className="horizonHomeCard horizonTrackerCard"><div className="horizonHomeCardHead"><h2>Today&apos;s Focus</h2><span>{activeHabits.length - completedToday} open</span></div>{activeHabits.slice(0, 5).map((habit) => { const done = !!logs[`${habit.id}_${selectedDate}`]?.completed; return <div className={`horizonHabitLine ${done ? 'done' : ''}`} key={habit.id}><span>{done ? '✓' : '◔'}</span><strong>{habit.name}</strong><small>{done ? 'Complete' : `${streaks[habit.id]?.currentStreak || 0} day streak`}</small></div>; })}</section>
        </div>

        <div className="horizonHomeColumn">
          <section className="horizonHomeCard horizonCalendarCard"><div className="horizonHomeCardHead"><h2>{monthLabel}</h2><span>‹ &nbsp; ›</span></div><div className="horizonCalendarWeek">{['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((day) => <b key={day}>{day}</b>)}</div><div className="horizonCalendarGrid">{calendarCells.map((day, index) => day === null ? <span key={`blank-${index}`} /> : <span className={day === selectedMonth.getDate() ? 'today' : ''} key={day}>{day}{dayHasEvent(day) && <i />}</span>)}</div></section>
          <section className="horizonHomeCard horizonCapacityCard"><div className="horizonHomeCardHead"><h2>Daily Capacity</h2><span>workload target</span></div><div className="horizonCapacityGrid"><span>Calendar <b>{formatMinutes(capacity?.occupiedMinutes || 0)}</b></span><span>Tasks and habits <b>{formatMinutes(capacity?.scheduledEffortMinutes || 0)}</b></span><span>Target <b>{formatMinutes(capacity?.workloadTargetMinutes || 0)}</b></span><span>{(capacity?.workloadOvercapacityMinutes || 0) > 0 ? 'Over target' : 'Remaining'} <b>{formatMinutes((capacity?.workloadOvercapacityMinutes || 0) > 0 ? capacity?.workloadOvercapacityMinutes || 0 : capacity?.remainingWorkloadMinutes || 0)}</b></span></div><div className="horizonHomeProgress"><i style={{ width: `${Math.min(100, capacity?.workloadUtilizationPercent || 0)}%` }} /></div><small>{capacity?.workloadUtilizationPercent != null ? `${capacity.workloadUtilizationPercent}% of workload target` : 'No workload target for this day'}</small></section>
          <section className="horizonHomeCard horizonScheduleCard"><div className="horizonHomeCardHead"><h2>Schedule</h2><span>{daySchedule.length} events</span></div>{daySchedule.length ? daySchedule.slice(0, 6).map((event) => <div className="horizonScheduleRow" key={event.id}><time>{event.start.slice(11, 16) || 'All day'}</time><strong>{event.title}</strong><small>{event.source}</small></div>) : <div className="horizonHomeEmpty">No calendar events on this day.</div>}</section>
          <section className="horizonHomeCard horizonCheckinCard"><div className="horizonHomeCardHead"><h2>Today at a Glance</h2><CalendarDays size={15} /></div><div className="horizonCheckinGrid">{[['Mood', dailyContext?.checkIn?.mood], ['Energy', dailyContext?.checkIn?.energy], ['Stress', dailyContext?.checkIn?.stress], ['Focus', dailyContext?.checkIn?.focus]].map(([label, value]) => <span key={String(label)}>{label}<b>{value ?? '—'}</b></span>)}</div></section>
        </div>
      </div>
      <div className="horizonHomeFooter"><span><CheckCircle2 size={14} /> {completedToday} of {activeHabits.length} habits complete</span><span><ClipboardList size={14} /> {tasks.length} shared tasks</span><span><Flame size={14} /> {formatMinutes(capacity?.scheduledEffortMinutes || 0)} tasks and habits</span><strong>{completionRate}%</strong></div>
    </section>
  );
};
