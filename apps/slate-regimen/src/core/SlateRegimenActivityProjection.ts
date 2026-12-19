import { DailyContext } from '../hooks/useSlateDailyContext';
import { Habit, HabitLog } from '../types';
import { wallClockInZone } from './timelineRange';

export type RegimenActivitySource = 'calendar' | 'task' | 'habit' | 'preset' | 'money' | 'focus' | 'automation';

export interface SlateRegimenActivity {
  activityId: string;
  sourceType: RegimenActivitySource;
  sourceRecordId: string;
  sourceRevision: string | null;
  title: string;
  category: string;
  priority: string | null;
  start: string;
  end: string;
  durationMinutes: number;
  completed: boolean;
  status: 'fixed' | 'planned' | 'in-progress' | 'completed' | 'unscheduled';
  projectId: string | null;
  notificationPolicy: Record<string, unknown> | null;
  readOnly: boolean;
  metadata: Record<string, unknown>;
}

const minutesBetween = (start: string, end: string) => Math.max(0, Math.round((Date.parse(end) - Date.parse(start)) / 60000));
const dayStart = (date: string, time = '09:00') => `${date}T${time.length === 5 ? time : '09:00'}:00`;

/**
 * Read-only cross-tab model. It deliberately retains source identifiers rather
 * than creating a parallel Regimen database.
 */
export function projectSlateRegimenActivities(context: DailyContext | null, habits: Habit[], logs: Record<string, HabitLog>, date: string): SlateRegimenActivity[] {
  if (!context) return [];
  const activities: SlateRegimenActivity[] = [];
  const calendarTaskIds = new Set((context.events || []).map((event) => String(event.metadata?.taskId || '')).filter(Boolean));
  (context.events || []).forEach((event) => {
    // The declared zone is authoritative: offset instants are read as that zone's wall-clock.
    const zone = (event as { timezone?: string }).timezone;
    const start = wallClockInZone(event.start, zone);
    const end = wallClockInZone(event.end, zone);
    activities.push({
      activityId: `calendar:${event.id}`, sourceType: 'calendar', sourceRecordId: event.id, sourceRevision: event.syncState || null, title: event.title,
      category: event.calendar, priority: null, start, end, durationMinutes: minutesBetween(start, end), completed: false,
      status: 'fixed', projectId: String(event.metadata?.projectId || '') || null, notificationPolicy: null, readOnly: true, metadata: event.metadata || {},
    });
  });
  // Undated tasks stay in the projection as unscheduled activities (status 'unscheduled')
  // so they remain visible to the Timeline and Planner instead of disappearing.
  (context.inboxTasks || context.tasks || []).filter((task) => !calendarTaskIds.has(task.id)).forEach((task) => {
    const start = dayStart(task.dueDate || date, task.time || '09:00');
    activities.push({ activityId: `task:${task.id}`, sourceType: 'task', sourceRecordId: task.id, sourceRevision: task.revision || null, title: task.title, category: task.category, priority: task.priority, start, end: new Date(Date.parse(start) + Math.max(15, task.estimateMinutes) * 60000).toISOString(), durationMinutes: Math.max(15, task.estimateMinutes), completed: task.done, status: task.done ? 'completed' : task.dueDate ? 'planned' : 'unscheduled', projectId: task.projectId || null, notificationPolicy: task.notificationPolicy || null, readOnly: false, metadata: { businessArea: task.businessArea || null } });
  });
  habits.filter((habit) => !habit.archived).forEach((habit) => {
    const log = logs[`${habit.id}_${date}`]; const target = Math.max(1, habit.targetValue || 1); const completed = !!log?.completed;
    const start = dayStart(date, habit.reminderTime || '09:00'); const durationMinutes = habit.targetUnit === 'hours' ? target * 60 : habit.targetUnit === 'minutes' ? target : 15;
    activities.push({ activityId: `habit:${habit.id}:${date}`, sourceType: 'habit', sourceRecordId: habit.id, sourceRevision: String(log?.completedAt || habit.createdAt || '' ) || null, title: habit.name, category: habit.category, priority: null, start, end: new Date(Date.parse(start) + durationMinutes * 60000).toISOString(), durationMinutes, completed, status: completed ? 'completed' : Number(log?.value || 0) > 0 ? 'in-progress' : 'planned', projectId: null, notificationPolicy: null, readOnly: false, metadata: { targetValue: target, targetUnit: habit.targetUnit } });
  });
  (context.regimenOccurrences || []).filter((occurrence) => occurrence.sourceType !== 'regimen-habit').forEach((occurrence) => activities.push({
    activityId: `occurrence:${occurrence.occurrenceId}`, sourceType: occurrence.sourceType === 'regimen-money' ? 'money' : 'preset', sourceRecordId: occurrence.sourceRecordId, sourceRevision: occurrence.revision, title: occurrence.title, category: occurrence.category, priority: null, start: occurrence.start, end: occurrence.end, durationMinutes: minutesBetween(occurrence.start, occurrence.end), completed: occurrence.completed, status: occurrence.completed ? 'completed' : 'planned', projectId: null, notificationPolicy: (occurrence.metadata?.notificationPolicy as Record<string, unknown>) || null, readOnly: true, metadata: occurrence.metadata || {},
  }));
  // Phase 09 — scheduled automations appear as system-activity markers at their
  // nextRunAt instant. They are 15-minute markers, never calendar occupancy.
  (context.automations || []).filter((a) => a.enabled && a.nextRunAt && String(a.nextRunAt).slice(0, 10) === date).forEach((a) => {
    const start = String(a.nextRunAt);
    activities.push({ activityId: `automation:${a.id}:${date}`, sourceType: 'automation', sourceRecordId: a.id, sourceRevision: a.status || null, title: `⚙ ${a.title}`, category: 'Automation', priority: null, start, end: new Date(Date.parse(start) + 15 * 60000).toISOString(), durationMinutes: 15, completed: false, status: 'planned', projectId: null, notificationPolicy: null, readOnly: true, metadata: { automationStatus: a.status, schedule: a.schedule || null, lastRunAt: a.lastRunAt || null } });
  });
  try {
    const sessions = JSON.parse(localStorage.getItem('slate_regimen_focus_sessions_v1') || '[]');
    (Array.isArray(sessions) ? sessions : []).filter((session) => String(session.date) === date).forEach((session) => activities.push({
      activityId: `focus:${session.id}`, sourceType: 'focus', sourceRecordId: String(session.id), sourceRevision: String(session.endedAt || session.startedAt || ''), title: `Focus · ${session.title || 'Session'}`, category: 'Focus', priority: null, start: session.startedAt, end: session.endedAt || session.startedAt, durationMinutes: Math.max(0, Number(session.durationMinutes || 0)), completed: true, status: 'completed', projectId: null, notificationPolicy: null, readOnly: true, metadata: { sourceId: session.sourceId || null, sourceType: session.sourceType || null },
    }));
  } catch (_) { /* focus history is optional local evidence */ }
  return activities;
}
