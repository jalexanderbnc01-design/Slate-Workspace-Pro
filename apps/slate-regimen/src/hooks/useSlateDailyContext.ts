import { useCallback, useEffect, useRef, useState } from 'react';
import { CapacityResult, computeCapacity } from '../core/capacityCalculator';

/** Dispatched on window after a planning proposal is applied, so every consumer re-reads the day. */
export const PLAN_APPLIED_EVENT = 'slate:regimen-plan-applied';

export interface DailyContextEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  calendar: string;
  location?: string;
  source: 'slate-calendar' | 'google-calendar';
  allDay?: boolean;
  metadata?: Record<string, unknown>;
  syncState?: string | null;
}

export interface DailyContextTask {
  id: string;
  title: string;
  priority: 'Must' | 'Should' | 'Nice';
  category: string;
  dueDate: string | null;
  time: string;
  estimateMinutes: number;
  done: boolean;
  source: 'slate-tasks' | 'google-tasks';
  projectId?: string | null;
  big1?: boolean;
  notificationPolicy?: Record<string, unknown> | null;
  businessArea?: string | null;
  revision?: string | null;
}

export interface DailyContextHabit {
  id: string;
  title: string;
  category: string;
  targetUnit: string;
  targetValue: number;
  completed: boolean;
  estimateMinutes: number;
  source: 'habit-tracker';
  sourceType?: string;
  scheduleId?: string;
  scheduleRevision?: string;
  sourceRecordId?: string;
}

export interface DailyContextRegimenOccurrence {
  occurrenceId: string;
  scheduleId: string;
  sourceRecordId: string;
  sourceId: string;
  sourceAppId: string;
  sourceType: string;
  title: string;
  date: string;
  start: string;
  end: string;
  allDay: boolean;
  category: string;
  completed: boolean;
  readOnly: true;
  revision: string;
  scheduleRevision: string;
  completionRevision: string | null;
  metadata?: Record<string, unknown>;
}

export interface DailyContextAutomation {
  id: string;
  title: string;
  status: string | null;
  enabled: boolean;
  nextRunAt: string | null;
  schedule: unknown;
  lastRunAt: string | null;
}

export interface DailyContext {
  date: string;
  events: DailyContextEvent[];
  tasks: DailyContextTask[];
  inboxTasks?: DailyContextTask[];
  habits: DailyContextHabit[];
  regimenOccurrences?: DailyContextRegimenOccurrence[];
  automations?: DailyContextAutomation[];
  checkIn: { mood: number | null; energy: number | null; stress: number | null; focus: number | null } | null;
  capacity: {
    calendarMinutes: number;
    taskMinutes: number;
    habitMinutes: number;
    plannedMinutes: number;
    availableMinutes: number;
    /** Compatibility figure (planned / available). Do not present as workload or scheduling utilization. */
    utilizationPercent: number;
    workStart?: string;
    workEnd?: string;
    bufferMinutes?: number;
    // Canonical split (CapacityResult). Workload = tasks + habits against the daily target.
    // Scheduling = calendar occupancy of the work window. Keep them labelled separately.
    schedulingWindowMinutes?: number;
    occupiedMinutes?: number;
    schedulingUtilizationPercent?: number | null;
    workloadTargetMinutes?: number;
    scheduledEffortMinutes?: number;
    workloadUtilizationPercent?: number | null;
    workloadOvercapacityMinutes?: number;
    remainingWorkloadMinutes?: number;
    remainingSchedulingMinutes?: number;
  };
  weekCapacity?: Array<{
    date: string;
    calendarMinutes: number;
    taskMinutes: number;
    habitMinutes: number;
    plannedMinutes: number;
    availableMinutes: number;
    utilizationPercent: number;
    bufferMinutes?: number;
    workloadTargetMinutes?: number;
    scheduledEffortMinutes?: number;
    workloadUtilizationPercent?: number | null;
    workloadOvercapacityMinutes?: number;
  }>;
  monthCapacity?: Array<{
    date: string;
    eventCount: number;
    taskCount: number;
    habitCount: number;
    calendarMinutes: number;
    taskMinutes: number;
    habitMinutes: number;
    plannedMinutes: number;
    availableMinutes: number;
    utilizationPercent: number;
    bufferMinutes?: number;
    workloadTargetMinutes?: number;
    scheduledEffortMinutes?: number;
    workloadUtilizationPercent?: number | null;
    workloadOvercapacityMinutes?: number;
  }>;
}

const KEYS = [
  'ai_studio_calendar_events_v1',
  'ai_studio_calendar_google_events_v1',
  'slate_todo_list_maker_v1',
  'tm-v1',
  'slate_todo_settings_v1',
  'habit_tracker_habits_v1',
  'habit_tracker_logs_v1',
  'habit_tracker_checkins_v1',
];

const read = <T,>(key: string, fallback: T): T => {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || 'null');
    return (parsed == null ? fallback : parsed) as T;
  } catch {
    return fallback;
  }
};

const dateFor = (date: string | Date) => {
  if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
  const d = date instanceof Date ? date : new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const estimateMinutes = (value: unknown) => {
  const match = String(value || '').match(/(\d+(?:\.\d+)?)\s*(hour|hr|h|minute|min|m)?/i);
  if (!match) return 30;
  const amount = Number(match[1]);
  return String(match[2] || 'min').toLowerCase().startsWith('h') ? Math.round(amount * 60) : Math.round(amount);
};

const clockMinutes = (value: string, fallback: number) => {
  const match = String(value || '').match(/(\d{1,2}):(\d{2})/);
  if (!match) return fallback;
  return Number(match[1]) * 60 + Number(match[2]);
};

const mergedMinutes = (intervals: Array<[number, number]>) => {
  const ordered = intervals.filter(([start, end]) => end > start).sort((a, b) => a[0] - b[0]);
  let total = 0;
  let current: [number, number] | null = null;
  ordered.forEach(([start, end]) => {
    if (!current) { current = [start, end]; return; }
    if (start <= current[1]) current[1] = Math.max(current[1], end);
    else { total += current[1] - current[0]; current = [start, end]; }
  });
  return total + (current ? current[1] - current[0] : 0);
};

/**
 * Capacity for one local day from the canonical authority. Used for the merged
 * event view so calendar, planner and capacity figures come from the same events.
 */
function capacityForDay(date: string, settings: any, events: DailyContextEvent[], tasks: DailyContextTask[], habits: DailyContextHabit[]): CapacityResult {
  const nextDay = (() => { const d = new Date(`${date}T12:00:00`); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); })();
  return computeCapacity({
    rangeStart: date,
    rangeEndExclusive: nextDay,
    workStartTime: settings.workStart || '08:00',
    workEndTime: settings.workEnd || '22:00',
    dailyCapacityHours: (settings.dailyCapacity !== undefined && settings.dailyCapacity !== null) ? Number(settings.dailyCapacity) : 6,
    bufferPerTask: Number(settings.buffer || 0),
    events: events.map((ev) => ({
      id: ev.id,
      start: ev.start,
      end: ev.end,
      allDay: !!ev.allDay,
      availability: (ev.metadata?.transparency === 'transparent' ? 'free' : ev.metadata?.transparency === 'opaque' ? 'busy' : undefined) as 'busy' | 'free' | undefined,
      status: (ev.syncState === 'deleted' ? 'cancelled' : ev.metadata?.status as string | undefined),
    })),
    tasks: tasks.map((t) => ({ id: t.id, estimateMinutes: t.estimateMinutes, dueDate: t.dueDate, done: t.done })),
    habits: habits.map((h) => ({ id: h.id, estimateMinutes: h.estimateMinutes })),
    dataCoverage: 'unknown',
    inputSetLabel: 'committed',
  });
}

/** Maps a capacity result to the snapshot shape. Keeps the canonical workload and scheduling fields separate. */
const toCapacitySnapshot = (result: CapacityResult, settings: any): DailyContext['capacity'] => ({
  calendarMinutes: result.calendarMinutes,
  taskMinutes: result.taskMinutes,
  habitMinutes: result.habitMinutes,
  plannedMinutes: result.plannedMinutes,
  availableMinutes: result.availableMinutes,
  utilizationPercent: result.utilizationPercent,
  workStart: settings.workStart || '08:00',
  workEnd: settings.workEnd || '22:00',
  bufferMinutes: result.bufferMinutes,
  schedulingWindowMinutes: result.schedulingWindowMinutes,
  occupiedMinutes: result.occupiedMinutes,
  schedulingUtilizationPercent: result.schedulingUtilizationPercent,
  workloadTargetMinutes: result.workloadTargetMinutes,
  scheduledEffortMinutes: result.scheduledEffortMinutes,
  workloadUtilizationPercent: result.workloadUtilizationPercent,
  workloadOvercapacityMinutes: result.workloadOvercapacityMinutes,
  remainingWorkloadMinutes: result.remainingWorkloadMinutes,
  remainingSchedulingMinutes: result.remainingSchedulingMinutes,
});

function directSnapshot(date: string, includeWeek = true): DailyContext {
  const eventsRaw = [
    ...read<any[]>('ai_studio_calendar_events_v1', []),
    // Phase 06 — Google Calendar projection cache written by the Calendar app.
    ...read<any[]>('ai_studio_calendar_google_events_v1', []),
  ].filter((event, index, all) => all.findIndex((entry) => String(entry.id) === String(event.id)) === index);
  const tasksRaw = read<any[]>('slate_todo_list_maker_v1', []);
  const taskManager = read<any>('tm-v1', null);
  const taskManagerTasks = Array.isArray(taskManager?.tasks) ? taskManager.tasks : [];
  const settings = read<any>('slate_todo_settings_v1', {});
  const habits = read<any[]>('habit_tracker_habits_v1', []).filter((habit) => !habit.archived);
  const logs = read<Record<string, any>>('habit_tracker_logs_v1', {});
  const checkIns = read<any[]>('habit_tracker_checkins_v1', []);
  const events = eventsRaw.filter((event) => (event.startDate || event.date) <= date && (event.endDate || event.startDate || event.date) >= date).map((event) => ({
    id: String(event.id), title: event.title || 'Calendar event', start: event.start || `${event.startDate || date}T${event.startTime || '00:00'}:00`, end: event.end || `${event.endDate || date}T${event.endTime || '23:59'}:00`, calendar: event.googleCalendarSummary || event.category || 'Calendar', location: event.location || '', source: (event.sourceType === 'google-calendar' ? 'google-calendar' : 'slate-calendar') as DailyContextEvent['source'], allDay: !!event.isAllDay, metadata: event.metadata || {}, syncState: event.syncState || null,
  }));
  const normalizeTask = (task: any, dueDate: string | null) => ({ id: String(task.id), title: task.title || 'Untitled task', priority: (String(task.priority || (task.col === 'done' ? 'low' : 'med')).toLowerCase() === 'high' ? 'Must' : String(task.priority || '').toLowerCase() === 'low' ? 'Nice' : 'Should') as DailyContextTask['priority'], category: task.category || task.tags?.[0] || 'General', dueDate, time: task.time || '', estimateMinutes: estimateMinutes(task.estimateMinutes ?? task.estimate), done: task.done === true || task.col === 'done', source: 'slate-tasks' as const, projectId: task.projectId || task.project || null, big1: task.big1 === true, notificationPolicy: task.notificationPolicy && typeof task.notificationPolicy === 'object' ? task.notificationPolicy : null, businessArea: task.businessArea || null, revision: task.updatedAt || task.createdAt || null });
  const tasks = tasksRaw.filter((task) => task.dueDate === date && !task.done).map((task) => normalizeTask(task, task.dueDate));
  const inboxTasks = [...tasks, ...taskManagerTasks.map((task) => normalizeTask(task, task.dueDate || null)).filter((task) => !task.done).filter((task, index, all) => all.findIndex((entry) => entry.id === task.id) === index)];
  const dailyHabits = habits.map((habit) => ({ id: String(habit.id), title: habit.name || 'Untitled habit', category: habit.category || 'personal', targetUnit: habit.targetUnit || 'times', targetValue: Number(habit.targetValue || 1), completed: !!logs[`${habit.id}_${date}`]?.completed, estimateMinutes: ['minutes', 'hours'].includes(habit.targetUnit) ? (habit.targetUnit === 'hours' ? Number(habit.targetValue || 0) * 60 : Number(habit.targetValue || 0)) : 15, source: 'habit-tracker' as const }));
  const latest = checkIns.filter((entry) => entry.day === date).sort((a, b) => String(b.ts).localeCompare(String(a.ts)))[0];
  const checkIn = latest ? { mood: latest.metrics?.mood ?? null, energy: latest.metrics?.energy ?? null, stress: latest.metrics?.stress ?? null, focus: latest.metrics?.focus ?? null } : null;
  // Phase 02 — delegate capacity arithmetic to the canonical authority.
  const dailyCapacityHours = (settings.dailyCapacity !== undefined && settings.dailyCapacity !== null)
    ? Number(settings.dailyCapacity)
    : 6; // COR-010: 0 is valid; only substitute when truly absent
  const capResult = computeCapacity({
    rangeStart: date,
    rangeEndExclusive: (() => { const d = new Date(`${date}T12:00:00`); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); })(),
    workStartTime: settings.workStart || '08:00',
    workEndTime: settings.workEnd || '22:00',
    dailyCapacityHours,
    bufferPerTask: Number(settings.buffer || 0),
    events: events.map((ev) => ({
      id: ev.id,
      start: ev.start,
      end: ev.end,
      allDay: !!ev.allDay,
      availability: (ev.metadata?.transparency === 'transparent' ? 'free' : ev.metadata?.transparency === 'opaque' ? 'busy' : undefined) as 'busy' | 'free' | undefined,
      status: (ev.syncState === 'deleted' ? 'cancelled' : ev.metadata?.status as string | undefined),
    })),
    tasks: tasks.map((t) => ({
      id: t.id,
      estimateMinutes: t.estimateMinutes,
      dueDate: t.dueDate,
      done: t.done,
    })),
    habits: dailyHabits.map((h) => ({
      id: h.id,
      estimateMinutes: h.estimateMinutes,
    })),
    dataCoverage: 'unknown',
    inputSetLabel: 'committed',
  });
  const snapshot: DailyContext = { date, events, tasks, inboxTasks, habits: dailyHabits, regimenOccurrences: [], checkIn, capacity: toCapacitySnapshot(capResult, settings) };
  if (includeWeek) {
    snapshot.weekCapacity = Array.from({ length: 7 }, (_, index) => {
      const day = new Date(`${date}T12:00:00`);
      day.setDate(day.getDate() - 3 + index);
      const dayDate = day.toISOString().slice(0, 10);
      return { date: dayDate, ...directSnapshot(dayDate, false).capacity };
    });
    snapshot.monthCapacity = Array.from({ length: 42 }, (_, index) => {
      const monthStart = new Date(`${date.slice(0, 7)}-01T12:00:00`);
      monthStart.setDate(monthStart.getDate() - monthStart.getDay() + index);
      const monthDate = monthStart.toISOString().slice(0, 10);
      const monthSnapshot = directSnapshot(monthDate, false);
      return { date: monthDate, eventCount: monthSnapshot.events.length, taskCount: monthSnapshot.tasks.length, habitCount: monthSnapshot.habits.length, ...monthSnapshot.capacity };
    });
  }
  return snapshot;
}

export function useSlateDailyContext(selectedDate: string) {
  const [context, setContext] = useState<DailyContext | null>(null);
  // Phase 07 — Google Tasks projection (server-authoritative, read-only).
  const [googleTasks, setGoogleTasks] = useState<DailyContextTask[]>([]);
  // Phase 08 — canonical scheduling read model. The orchestrator is the
  // authority for calendar events; this projection keeps Regimen consistent
  // across windows and in standalone (non-iframe) mode.
  const [canonicalEvents, setCanonicalEvents] = useState<DailyContextEvent[]>([]);
  const canonicalSourceIdsRef = useRef<Set<string>>(new Set());
  // Phase 09 — scheduled automations from Automation Manager (read-only).
  const [automations, setAutomations] = useState<DailyContextAutomation[]>([]);

  useEffect(() => {
    let cancelled = false;
    const day = new Date(`${selectedDate}T12:00:00`);
    if (isNaN(day.getTime())) return;
    const from = new Date(day); from.setDate(from.getDate() - 30);
    const to = new Date(day); to.setDate(to.getDate() + 30);
    const iso = (d: Date) => d.toISOString().slice(0, 10);
    fetch(`/api/google-tasks?dueMin=${iso(from)}&dueMax=${iso(to)}&includeCompleted=true&limit=500`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (cancelled || !j || !Array.isArray(j.tasks)) return;
        const mappedAll: DailyContextTask[] = j.tasks.map((t: any) => ({
          id: String(t.id),
          title: t.title || '(untitled)',
          priority: 'Should' as const,
          category: (t.slate && t.slate.category) || t.taskListTitle || 'Google Tasks',
          dueDate: t.due || null,
          time: '',
          estimateMinutes: Number((t.slate && t.slate.estimateMinutes) || 30),
          done: t.status === 'completed',
          source: 'google-tasks' as const,
          projectId: (t.slate && t.slate.project) || null,
        }));
        // Due today or overdue → scheduled-day tasks; no due date → inbox
        // (unscheduled responsibilities surfaced by Planner, not Today).
        const dayTasks = mappedAll.filter((t) => t.dueDate && t.dueDate <= selectedDate);
        const inboxOnly = mappedAll.filter((t) => !t.dueDate);
        setGoogleTasks([...dayTasks, ...inboxOnly]);
      })
      .catch(() => { if (!cancelled) setGoogleTasks([]); });
    return () => { cancelled = true; };
  }, [selectedDate]);

  // Phase 09 — Automation Manager schedule markers. Read-only; automations are
  // system activity, never personal calendar occupancy.
  const loadAutomations = useCallback(() => {
    fetch('/api/automations?limit=300')
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        const list = Array.isArray(j?.automations) ? j.automations : Array.isArray(j) ? j : [];
        setAutomations(list.map((a: any) => ({
          id: String(a.id || a.automationId || ''),
          title: a.name || a.title || 'Automation',
          status: a.status || null,
          enabled: a.enabled !== false,
          nextRunAt: a.nextRunAt || null,
          schedule: a.schedule || a.trigger || null,
          lastRunAt: a.lastRunAt || a.lastRun || null,
        })).filter((a: DailyContextAutomation) => a.id));
      })
      .catch(() => setAutomations([]));
  }, []);

  // Phase 08 — pull the canonical calendar projection around the selected
  // date and keep it fresh via polling + the scheduling change stream.
  useEffect(() => {
    let cancelled = false;
    const day = new Date(`${selectedDate}T12:00:00`);
    if (isNaN(day.getTime())) return;
    const from = new Date(day); from.setDate(from.getDate() - 45);
    const to = new Date(day); to.setDate(to.getDate() + 45);
    const iso = (d: Date) => d.toISOString().slice(0, 10);
    const load = () => {
      fetch(`/api/calendar/read-model/events?from=${iso(from)}&to=${iso(to)}&limit=1000&includeDeleted=false`)
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => {
          if (cancelled || !j || !Array.isArray(j.events)) return;
          const mapped: DailyContextEvent[] = j.events
            .filter((e: any) => e && e.start && e.end)
            .map((e: any) => ({
              id: String(e.eventId || e.sourceRecordId || e.id),
              title: e.title || 'Calendar event',
              start: e.start,
              end: e.end,
              calendar: e.calendarSummary || e.category || 'Calendar',
              location: e.location || '',
              source: e.provider ? 'google-calendar' : 'slate-calendar',
              allDay: e.allDay === true,
              metadata: e.metadata && typeof e.metadata === 'object' ? e.metadata : {},
              syncState: e.syncState || null,
            }));
          canonicalSourceIdsRef.current = new Set(
            j.events.map((e: any) => String(e.sourceRecordId || '')).filter(Boolean)
          );
          setCanonicalEvents(mapped);
        })
        .catch(() => {});
    };
    load();
    const timer = window.setInterval(load, 60000);
    let stream: EventSource | null = null;
    try {
      stream = new EventSource('/api/scheduling/stream');
      stream.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data || '{}');
          if (payload && payload.type === 'slate-scheduling-change') { load(); loadAutomations(); }
        } catch (_) {}
      };
    } catch (_) { stream = null; }
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      try { stream?.close(); } catch (_) {}
    };
  }, [selectedDate, loadAutomations]);

  useEffect(() => {
    loadAutomations();
    const timer = window.setInterval(loadAutomations, 120000);
    return () => window.clearInterval(timer);
  }, [loadAutomations]);

  const request = useCallback((date = selectedDate) => {
    const payload = { date, selectedDate: date, requestId: `habit-${Date.now()}`, sourceAppId: 'habitTracker' };
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'SLATE_DAILY_CONTEXT_REQUEST', sourceAppId: 'habitTracker', payload }, '*');
    } else {
      setContext(directSnapshot(date));
    }
  }, [selectedDate]);

  const setTaskDone = useCallback((taskId: string, done: boolean) => {
    const packet = { type: 'SLATE_TASK_SET_DONE', sourceAppId: 'habitTracker', payload: { taskId, done } };
    if (window.parent && window.parent !== window) window.parent.postMessage(packet, '*');
  }, []);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const packet = event.data || {};
      const type = String(packet.type || '').toUpperCase();
      if (type === 'SLATE_DAILY_CONTEXT_SYNC') {
        const payload = packet.payload || {};
        if (payload.context && (!payload.date || payload.date === selectedDate)) {
          // Recalculate capacity with the corrected authority so hosted and
          // standalone paths are equivalent (COR-006 / GATE-09 parity).
          const ctx = payload.context as DailyContext;
          const s = (() => { try { return JSON.parse(localStorage.getItem('slate_todo_settings_v1') || '{}') || {}; } catch (_) { return {}; } })();
          const dailyCapacityHours = (s.dailyCapacity !== undefined && s.dailyCapacity !== null) ? Number(s.dailyCapacity) : 6;
          const ctxDate = ctx.date || selectedDate;
          const nextDay = (() => { const d = new Date(`${ctxDate}T12:00:00`); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); })();
          const capResult = computeCapacity({
            rangeStart: ctxDate,
            rangeEndExclusive: nextDay,
            workStartTime: s.workStart || '08:00',
            workEndTime: s.workEnd || '22:00',
            dailyCapacityHours,
            bufferPerTask: Number(s.buffer || 0),
            events: ctx.events.map((ev) => ({
              id: ev.id, start: ev.start, end: ev.end, allDay: !!ev.allDay,
              availability: (ev.metadata?.transparency === 'transparent' ? 'free' : ev.metadata?.transparency === 'opaque' ? 'busy' : undefined) as 'busy' | 'free' | undefined,
              status: (ev.syncState === 'deleted' ? 'cancelled' : ev.metadata?.status as string | undefined),
            })),
            tasks: ctx.tasks.map((t) => ({ id: t.id, estimateMinutes: t.estimateMinutes, dueDate: t.dueDate, done: t.done })),
            habits: ctx.habits.map((h) => ({ id: h.id, estimateMinutes: h.estimateMinutes })),
            dataCoverage: 'unknown',
            inputSetLabel: 'committed',
          });
          setContext({
            ...ctx,
            // Same snapshot mapping as the standalone path, so the canonical workload fields survive the host sync.
            capacity: toCapacitySnapshot(capResult, s),
          });
        }
      } else if (type === 'SLATE_DAILY_CONTEXT_CHANGED') {
        request(selectedDate);
      }
    };
    const onStorage = (event: StorageEvent) => { if (KEYS.includes(event.key || '')) request(selectedDate); };
    window.addEventListener('message', onMessage);
    window.addEventListener('storage', onStorage);
    request(selectedDate);
    return () => {
      window.removeEventListener('message', onMessage);
      window.removeEventListener('storage', onStorage);
    };
  }, [request, selectedDate]);

  // A successful dock approval writes calendar records; re-read the context so the Planner
  // shows them without a page reload.
  useEffect(() => {
    const onPlanApplied = () => request(selectedDate);
    window.addEventListener(PLAN_APPLIED_EVENT, onPlanApplied);
    return () => window.removeEventListener(PLAN_APPLIED_EVENT, onPlanApplied);
  }, [request, selectedDate]);

  // Phase 08 — merge canonical events, deduped by record identity. Legacy
  // localStorage records now owned by the canonical store are replaced by
  // their authoritative versions.
  const mergedEvents = (() => {
    if (!context) return canonicalEvents;
    const byId = new Map<string, DailyContextEvent>(context.events.map((e) => [e.id, e] as [string, DailyContextEvent]));
    canonicalEvents.forEach((c) => { if (!byId.has(c.id)) byId.set(c.id, c); });
    const owned = canonicalSourceIdsRef.current;
    return Array.from(byId.values()).filter((e) => !owned.has(e.id));
  })();

  // Capacity is recomputed from the merged events so the Planner, Timeline and
  // capacity figures count the same calendar records (capacity was previously
  // computed from local records only and ignored the canonical calendar).
  const mergedContext = context
    ? (() => {
        const tasks = [...context.tasks, ...googleTasks.filter((g) => g.dueDate && g.dueDate <= selectedDate && !context.tasks.some((t) => t.id === g.id))];
        const settings = read<any>('slate_todo_settings_v1', {});
        const capResult = capacityForDay(context.date, settings, mergedEvents, tasks, context.habits);
        // Multi-day coverage: week and month cells must count the same server-authoritative
        // calendar events and Google Tasks as the selected day. Slate-local tasks and habit
        // completions are the only local inputs for non-selected days.
        const shiftDay = (date: string, days: number) => { const d = new Date(`${date}T12:00:00`); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10); };
        const dayEntry = (date: string) => {
          const local = directSnapshot(date, false);
          const dayEvents = mergedEvents.filter((e) => String(e.start).slice(0, 10) <= date && String(e.end).slice(0, 10) >= date);
          const dayTasks = [...local.tasks, ...googleTasks.filter((g) => g.dueDate === date && !local.tasks.some((t) => t.id === g.id))];
          const cap = capacityForDay(date, settings, dayEvents, dayTasks, local.habits);
          return { date, eventCount: dayEvents.length, taskCount: dayTasks.filter((t) => !t.done).length, habitCount: local.habits.length, ...toCapacitySnapshot(cap, settings) };
        };
        const weekCapacity = Array.from({ length: 7 }, (_, index) => dayEntry(shiftDay(context.date, -3 + index)));
        const monthStart = new Date(`${context.date.slice(0, 7)}-01T12:00:00`);
        const monthCapacity = Array.from({ length: 42 }, (_, index) => {
          const cell = new Date(monthStart);
          cell.setDate(cell.getDate() - cell.getDay() + index);
          return dayEntry(cell.toISOString().slice(0, 10));
        });
        return {
          ...context,
          events: mergedEvents,
          tasks,
          inboxTasks: [...context.inboxTasks, ...googleTasks.filter((g) => !g.dueDate && !g.done && !context.inboxTasks.some((t) => t.id === g.id))],
          automations,
          capacity: toCapacitySnapshot(capResult, settings),
          weekCapacity,
          monthCapacity,
        };
      })()
    : null;

  return { context: mergedContext, refresh: request, setTaskDone };
}
