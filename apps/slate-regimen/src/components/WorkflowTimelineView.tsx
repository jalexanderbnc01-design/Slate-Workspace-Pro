import React, { useEffect, useMemo, useState } from 'react';
import { DailyContext } from '../hooks/useSlateDailyContext';
import { Habit, HabitLog } from '../types';
import { getSlateBusinessReadModel, SlateBusinessReadModel } from '../business/businessReadModel';
import { projectSlateRegimenActivities } from '../core/SlateRegimenActivityProjection';
import { timelinePosition, visibleTimelineGeometry } from '../core/timelineRange';

type TimelineScale = 'day' | 'week' | 'month' | 'quarter' | 'year';
type GroupBy = 'workflow' | 'type' | 'status' | 'category' | 'client';
type TimelineKind = 'project' | 'task' | 'habit' | 'calendar' | 'automation';

export interface TimelineRow {
  id: string;
  title: string;
  kind: TimelineKind;
  group: string;
  start: string;
  end: string;
  status: string;
  progress: number | null;
  locked: boolean;
  meta: string;
  priority?: string;
  estimateMinutes?: number;
  source: string;
  milestone?: boolean;
  allDay?: boolean;
  /** Calendar events marked transparent (free) do not occupy time. Unset for non-calendar rows. */
  availability?: 'busy' | 'free';
}

export interface WorkflowTimelineViewProps {
  selectedDate: string;
  dailyContext: DailyContext | null;
  habits: Habit[];
  logs: Record<string, HabitLog>;
  onOpenTasks: () => void;
  onOpenPlanner: () => void;
  selectedId: string | null;
  onSelectId: (id: string | null) => void;
  onSelectedChange: (row: TimelineRow | null) => void;
}

export const buildTimelineRows = (dailyContext: DailyContext | null, habits: Habit[], logs: Record<string, HabitLog>, selectedDate: string, projects: SlateBusinessReadModel['projects']): TimelineRow[] => {
    const result: TimelineRow[] = [];
    projectSlateRegimenActivities(dailyContext, habits, logs, selectedDate).forEach((activity) => {
      const kind: TimelineKind = activity.sourceType === 'calendar' ? 'calendar' : activity.sourceType === 'task' ? 'task' : activity.sourceType === 'automation' ? 'automation' : 'habit';
      const start = activity.start || selectedDate;
      const end = activity.end || start;
      const group = activity.sourceType === 'automation' ? 'Automations' : activity.sourceType === 'preset' ? 'Schedule Presets' : activity.sourceType === 'money' ? 'Money' : activity.sourceType === 'focus' ? 'Focus Sessions' : kind === 'calendar' ? 'Calendar' : kind === 'task' ? 'Tasks' : 'Habits';
      const availability = kind === 'calendar' ? (activity.metadata?.transparency === 'transparent' ? 'free' : 'busy') as 'busy' | 'free' : undefined;
      result.push({ id: activity.activityId, title: activity.title, kind, group, availability, start, end, status: activity.status, progress: activity.completed ? 100 : activity.status === 'in-progress' ? 50 : 0, locked: activity.readOnly, milestone: false, meta: `${activity.durationMinutes} min · ${activity.category} · ${activity.sourceType}`, priority: activity.priority || undefined, estimateMinutes: activity.durationMinutes, source: activity.sourceType, allDay: activity.durationMinutes >= 23 * 60 });
    });
    projects.filter((project) => validDate(project.dueDate)).forEach((project) => {
      result.push({ id: `project-${project.id}`, title: project.name, kind: 'project', group: 'Business', start: project.dueDate, end: project.dueDate, status: project.status.toLowerCase(), progress: project.progress, locked: false, milestone: true, meta: `${project.owner} · ${project.source}`, priority: project.priority, source: project.source });
    });
    return result;
};

const parseDate = (value: string) => new Date(`${value.slice(0, 10)}T12:00:00`);
const dateKey = (value: Date) => [value.getFullYear(), String(value.getMonth() + 1).padStart(2, '0'), String(value.getDate()).padStart(2, '0')].join('-');
const addDays = (value: string, amount: number) => { const date = parseDate(value); date.setDate(date.getDate() + amount); return dateKey(date); };
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const formatDay = (value: string) => parseDate(value).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });
const validDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value);
const formatMinutes = (value?: number) => value == null ? '—' : `${Math.floor(value / 60)}h ${value % 60}m`;

export const WorkflowTimelineView: React.FC<WorkflowTimelineViewProps> = ({ selectedDate, dailyContext, habits, logs, onOpenTasks, onOpenPlanner, selectedId, onSelectId, onSelectedChange }) => {
  const [scale, setScale] = useState<TimelineScale>('week');
  const [groupBy, setGroupBy] = useState<GroupBy>('workflow');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const business = useMemo(() => getSlateBusinessReadModel(dailyContext), [dailyContext]);

  const rows = useMemo<TimelineRow[]>(() => buildTimelineRows(dailyContext, habits, logs, selectedDate, business.projects), [business.projects, dailyContext, habits, logs, selectedDate]);

  const span = scale === 'day' ? 1 : scale === 'week' ? 7 : scale === 'month' ? 30 : scale === 'quarter' ? 90 : 365;
  const rangeStart = scale === 'day' ? selectedDate : addDays(selectedDate, scale === 'week' ? -2 : scale === 'month' ? -14 : scale === 'quarter' ? -45 : -182);
  const rangeEnd = addDays(rangeStart, span);
  const range = { start: rangeStart, endExclusive: rangeEnd };
  const days = Array.from({ length: scale === 'year' ? 12 : Math.min(span, 31) }, (_, index) => addDays(rangeStart, scale === 'year' ? Math.round(index * span / 12) : index));
  const geometryById = useMemo(() => new Map(rows.map((row) => [row.id, visibleTimelineGeometry(row, range)] as const)), [rangeEnd, rangeStart, rows]);
  const visibleRows = useMemo(() => rows.filter((row) => geometryById.get(row.id)), [geometryById, rows]);
  const groups = useMemo(() => {
    const map = new Map<string, TimelineRow[]>();
    visibleRows.forEach((row) => {
      const key = groupBy === 'type' ? row.kind : groupBy === 'status' ? row.status : groupBy === 'category' ? row.meta.split(' · ').pop() || 'Uncategorized' : groupBy === 'client' ? (row.kind === 'project' ? row.meta.split(' · ')[0] : 'Unassigned') : row.group;
      map.set(key, [...(map.get(key) || []), row]);
    });
    return [...map.entries()];
  }, [groupBy, visibleRows]);

  const selected = visibleRows.find((row) => row.id === selectedId) || null;
  useEffect(() => { onSelectedChange(selected); }, [onSelectedChange, selected]);
  const taskRows = visibleRows.filter((row) => row.kind === 'task');
  const todayPosition = timelinePosition(selectedDate, range);
  const title = scale === 'day' ? formatDay(selectedDate) : `${parseDate(rangeStart).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${parseDate(rangeEnd).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
  const capacity = dailyContext?.capacity;

  return <section className="workflowTimeline" aria-label="Workflow timeline">
    <header className="workflowTimelineHeader"><div><div className="taskHubEyebrow">WORKFLOW TIMELINE</div><h2>{title}</h2><p>Real Slate activity shown as sequence, duration, and status. Fixed Calendar entries remain locked.</p></div><div className="workflowTimelineControls"><label>Scale <select value={scale} onChange={(event) => setScale(event.target.value as TimelineScale)}>{(['day', 'week', 'month', 'quarter', 'year'] as TimelineScale[]).map((item) => <option value={item} key={item}>{item[0].toUpperCase() + item.slice(1)}</option>)}</select></label><label>Group by <select value={groupBy} onChange={(event) => setGroupBy(event.target.value as GroupBy)}>{(['workflow', 'type', 'status', 'category', 'client'] as GroupBy[]).map((item) => <option value={item} key={item}>{item[0].toUpperCase() + item.slice(1)}</option>)}</select></label></div></header>
    <section className="workflowPlannerSummary" aria-label="Planner capacity"><div><span className="taskHubEyebrow">PLANNER CAPACITY</span><strong>{capacity ? (capacity.workloadUtilizationPercent == null ? 'No workload target set' : `${capacity.workloadUtilizationPercent}% of workload target`) : 'PLANNER DATA UNAVAILABLE'}</strong></div><dl><div><dt>Calendar</dt><dd>{formatMinutes(capacity?.calendarMinutes)}</dd></div><div><dt>Tasks</dt><dd>{formatMinutes(capacity?.taskMinutes)}</dd></div><div><dt>Habits</dt><dd>{formatMinutes(capacity?.habitMinutes)}</dd></div><div><dt>Target</dt><dd>{formatMinutes(capacity?.workloadTargetMinutes ?? capacity?.availableMinutes)}</dd></div><div><dt>Remaining</dt><dd>{formatMinutes(capacity?.remainingWorkloadMinutes)}</dd></div></dl><button type="button" onClick={onOpenPlanner}>Open Planner</button></section>
    <div className="workflowTimelineFrame"><div className="workflowTimelineNameHeader">WORKFLOW</div><div className="workflowTimelineAxis"><div className="workflowTimelineMonth">{parseDate(rangeStart).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</div><div className="workflowTimelineDays">{days.map((day) => <span key={day}>{formatDay(day)}</span>)}</div></div>
      <div className="workflowTimelineNames">{groups.length ? groups.map(([group, groupRows]) => <React.Fragment key={group}><button type="button" className="workflowGroupRow" onClick={() => setCollapsed((current) => ({ ...current, [group]: !current[group] }))}><span>{collapsed[group] ? '▸' : '▾'}</span><b>{group}</b><small>{groupRows.length} items</small></button>{!collapsed[group] && groupRows.map((row) => <button type="button" className={`workflowNameRow ${selectedId === row.id ? 'selected' : ''}`} onClick={() => onSelectId(row.id)} key={row.id}><span className={`workflowType workflowType-${row.kind}`}>{row.kind === 'project' ? '▰' : row.kind === 'calendar' ? '◷' : row.kind === 'automation' ? '⚙' : row.kind === 'habit' ? '◆' : '☷'}</span><b>{row.title}</b><small>{row.status}</small></button>)}</React.Fragment>) : <div className="workflowTimelineEmpty">NO REAL TIMELINE DATA</div>}</div>
      <div className="workflowTimelineCanvas">{todayPosition >= 0 && todayPosition <= 100 && <div className="workflowTodayLine" style={{ left: `${todayPosition}%` }}><b>TODAY</b></div>}{groups.map(([group, groupRows]) => <div className="workflowCanvasGroup" key={group}><div className="workflowGroupSpacer" />{!collapsed[group] && groupRows.map((row) => { const geometry = geometryById.get(row.id); return geometry && <div className="workflowCanvasRow" key={row.id}><button type="button" className={`workflowBar workflowBar-${row.kind} ${geometry.point ? 'workflowBar-point' : ''} ${row.allDay ? 'workflowBar-allDay' : ''} ${row.priority ? `workflowPriority-${row.priority.toLowerCase()}` : ''} ${selectedId === row.id ? 'selected' : ''}`} onClick={() => onSelectId(row.id)} style={{ left: `${geometry.leftPercent}%`, width: `${geometry.widthPercent}%`, minWidth: 6 }} title={`${row.title} · ${row.meta}`}><i style={{ width: `${row.progress == null ? 0 : clamp(row.progress, 0, 100)}%` }} /><span>{row.title}</span>{row.locked && <em>LOCKED</em>}</button>{row.milestone && <span className={`workflowMilestone workflowMilestone-${row.kind}`} style={{ left: `${geometry.endPercent}%` }} title={`${row.title} milestone`} aria-label={`${row.title} milestone`} />}</div>; })}</div>)}</div>
    </div>{!taskRows.length && <div className="workflowTimelineHint workflowTaskEmpty">TASKS · NO REAL TASK DATA FOR SELECTED DATE</div>}
  </section>;
};
