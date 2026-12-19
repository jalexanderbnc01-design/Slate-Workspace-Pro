import { CalendarEvent, RecurrenceType } from '../types';

// Phase 06 — maps server read-model Google events
// (GET /api/calendar/read-model/events?provider=google-calendar) into the
// CalendarEvent shape used by every Chronos view. All records are read-only
// projections of the orchestrator store; identity is the stable
// `gcal-<calendarId>-<eventId>` sourceRecordId.

export interface GoogleCalendarInfo {
  id: string;
  summary: string;
  description?: string;
  backgroundColor?: string;
  foregroundColor?: string;
  timeZone?: string;
  accessRole?: string;
  primary?: boolean;
  selected?: boolean;
  hidden?: boolean;
}

export interface ReadModelGoogleEvent {
  eventId: string;
  sourceRecordId?: string;
  title?: string;
  description?: string;
  start?: string;
  end?: string;
  allDay?: boolean;
  timezone?: string;
  location?: string;
  attendees?: Array<{ email?: string | null; displayName?: string | null; responseStatus?: string | null }>;
  organizer?: { email?: string | null; displayName?: string | null } | null;
  recurrence?: string[];
  visibility?: string;
  availability?: string;
  colorId?: string;
  statusDetail?: string;
  htmlLink?: string;
  calendarId?: string;
  calendarSummary?: string;
  calendarColor?: string;
  calendarAccessRole?: string;
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function splitIso(date: Date): { date: string; time: string } {
  return {
    date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    time: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  };
}

function recurrenceFromRules(rules?: string[]): RecurrenceType {
  const rrule = (rules || []).find((r) => typeof r === 'string' && r.startsWith('RRULE:'));
  if (!rrule) return 'none';
  const freq = /FREQ=(DAILY|WEEKLY|MONTHLY|YEARLY)/i.exec(rrule)?.[1]?.toUpperCase();
  switch (freq) {
    case 'DAILY': return 'daily';
    case 'WEEKLY': return 'weekly';
    case 'MONTHLY': return 'monthly';
    case 'YEARLY': return 'yearly';
    default: return 'none';
  }
}

export function fromReadModelGoogleEvent(e: ReadModelGoogleEvent): CalendarEvent | null {
  if (!e || !e.start) return null;
  const isAllDay = Boolean(e.allDay) || !e.start.includes('T');
  let startDate: string;
  let startTime = '00:00';
  let endDate: string;
  let endTime = '23:59';
  if (isAllDay) {
    startDate = e.start.slice(0, 10);
    endDate = (e.end || e.start).slice(0, 10);
  } else {
    const s = new Date(e.start);
    const en = e.end ? new Date(e.end) : s;
    if (isNaN(s.getTime())) return null;
    const sParts = splitIso(s);
    startDate = sParts.date;
    startTime = sParts.time;
    endDate = isNaN(en.getTime()) ? sParts.date : splitIso(en).date;
    endTime = isNaN(en.getTime()) ? sParts.time : splitIso(en).time;
  }
  return {
    id: e.sourceRecordId || e.eventId,
    title: e.title || '(No title)',
    description: e.description || undefined,
    location: e.location || undefined,
    startDate,
    startTime,
    endDate,
    endTime,
    isAllDay,
    category: 'other',
    recurrence: recurrenceFromRules(e.recurrence as string[] | undefined),
    readOnly: true,
    sourceType: 'google-calendar',
    sourceRecordId: e.sourceRecordId || e.eventId,
    color: e.calendarColor || undefined,
    googleCalendarId: e.calendarId || undefined,
    googleCalendarSummary: e.calendarSummary || undefined,
    googleEventId: e.eventId,
    googleAttendees: e.attendees || undefined,
    googleOrganizer: e.organizer || undefined,
    googleStatus: e.statusDetail || undefined,
    googleHtmlLink: e.htmlLink || undefined,
    googleVisibility: e.visibility || undefined,
    googleAvailability: e.availability || undefined,
  };
}

// Phase 07 — Google Tasks projection. A task with a due date renders as a
// distinct read-only all-day marker on that date. It is NOT converted into a
// calendar event: no artificial times, no availability consumption, and
// tasks without due dates are never displayed here.
export interface GoogleTaskRecord {
  id: string;
  title?: string;
  notes?: string;
  due?: string | null;
  status?: string;
  completed?: string | null;
  parent?: string | null;
  taskListId?: string;
  taskListTitle?: string;
  deleted?: boolean;
  hidden?: boolean;
  slate?: Record<string, unknown>;
}

export function fromGoogleTask(t: GoogleTaskRecord): CalendarEvent | null {
  if (!t || !t.due || t.deleted) return null;
  const due = String(t.due).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(due)) return null;
  return {
    id: t.id,
    title: '☑ ' + (t.title || '(untitled)'),
    description: t.notes || undefined,
    startDate: due,
    startTime: '00:00',
    endDate: due,
    endTime: '23:59',
    isAllDay: true,
    category: 'other',
    readOnly: true,
    completed: t.status === 'completed',
    sourceType: 'google-task',
    sourceRecordId: t.id,
    color: '#0ea5e9',
    googleTask: true,
    googleTaskListId: t.taskListId,
    googleTaskListTitle: t.taskListTitle,
    googleTaskId: t.id,
    googleTaskCompleted: t.status === 'completed',
  };
}
