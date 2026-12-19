import { CalendarEvent, CategoryType, ViewMode } from '../types';

export const SLATE_CALENDAR_APP_ID = 'slateCalendar';

export type SlateCalendarEvent = {
  id: string;
  date: string;
  start: string;
  end: string;
  title: string;
  type: 'meeting' | 'deadline' | 'personal' | 'reminder' | 'focus' | 'system' | 'sport';
  status: 'queued' | 'complete' | 'canceled';
  source: 'slate-calendar' | 'slate-widget' | 'slate-timeline' | 'local' | string;
  category?: string;
  description?: string;
  location?: string;
  priority?: string;
  completed?: boolean;
  deleted?: boolean;
  readOnly?: boolean;
  sourceType?: string;
  sourceRecordId?: string;
  scheduleId?: string;
  scheduleRevision?: string;
};

export type SlateCalendarSelection = {
  selectedDate?: string;
  date?: string;
  view?: ViewMode | string;
  selectedEventId?: string | null;
  eventId?: string | null;
};

export type SlateCalendarPacket = {
  type?: string;
  sourceAppId?: string;
  targetAppId?: string | null;
  appId?: string;
  payload?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
};

const VALID_VIEW_MODES = new Set(['month', 'week', 'day', 'agenda', 'year']);

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function formatSlateDate(date: Date | string | undefined): string {
  if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
  const parsed = date instanceof Date ? date : new Date(date || Date.now());
  if (Number.isNaN(parsed.getTime())) return formatSlateDate(new Date());
  return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}`;
}

function normalizeTime(value: string | undefined, fallback: string): string {
  const match = String(value || fallback).match(/^(\d{1,2}):(\d{2})/);
  if (!match) return fallback;
  return `${pad(Math.max(0, Math.min(23, Number(match[1]) || 0)))}:${pad(Math.max(0, Math.min(59, Number(match[2]) || 0)))}`;
}

function categoryToType(category: CategoryType | string): SlateCalendarEvent['type'] {
  if (category === 'meeting') return 'meeting';
  if (category === 'deadline') return 'deadline';
  if (category === 'personal') return 'personal';
  if (category === 'health') return 'reminder';
  if (category === 'work') return 'focus';
  if (category === 'sport') return 'sport';
  return 'system';
}

function typeToCategory(type: string | undefined): CategoryType {
  if (type === 'meeting') return 'meeting';
  if (type === 'deadline') return 'deadline';
  if (type === 'personal') return 'personal';
  if (type === 'reminder') return 'health';
  if (type === 'focus') return 'work';
  if (type === 'sport') return 'sport';
  return 'other';
}

function normalizePriority(value: string | undefined): CalendarEvent['priority'] {
  if (value === 'low' || value === 'medium' || value === 'high') return value;
  return 'medium';
}

export function toSlateCalendarEvent(event: CalendarEvent): SlateCalendarEvent {
  const completed = event.completed === true;
  return {
    id: event.id,
    date: formatSlateDate(event.startDate),
    start: event.isAllDay ? '00:00' : normalizeTime(event.startTime, '12:00'),
    end: event.isAllDay ? '23:59' : normalizeTime(event.endTime, '13:00'),
    title: event.title || 'Slate event',
    type: categoryToType(event.category),
    status: completed ? 'complete' : 'queued',
    source: 'slate-calendar',
    category: event.category,
    description: event.description || undefined,
    location: event.location || undefined,
    priority: event.priority || undefined,
    completed,
    readOnly: event.readOnly,
    sourceType: event.sourceType,
    sourceRecordId: event.sourceRecordId,
    scheduleId: event.scheduleId,
    scheduleRevision: event.scheduleRevision,
  };
}

export function fromRegimenOccurrence(occurrence: any): CalendarEvent {
  const start = String(occurrence?.start || `${occurrence?.date || formatSlateDate(new Date())}T00:00:00`);
  const end = String(occurrence?.end || `${occurrence?.date || formatSlateDate(new Date())}T23:59:59`);
  const startDate = formatSlateDate(start);
  const endDate = formatSlateDate(end);
  const startTime = occurrence?.allDay ? '00:00' : normalizeTime(start.slice(11), '00:00');
  const endTime = occurrence?.allDay ? '23:59' : normalizeTime(end.slice(11), '23:59');
  return {
    id: String(occurrence?.occurrenceId),
    title: occurrence?.title || 'Regimen occurrence',
    description: 'Read-only Slate Regimen schedule occurrence',
    startDate,
    startTime,
    endDate,
    endTime,
    isAllDay: occurrence?.allDay === true,
    category: occurrence?.sourceType === 'regimen-money' ? 'other' : occurrence?.sourceType === 'regimen-preset' ? 'work' : 'health',
    completed: occurrence?.completed === true,
    readOnly: true,
    sourceType: occurrence?.sourceType,
    sourceRecordId: occurrence?.sourceRecordId,
    scheduleId: occurrence?.scheduleId,
    scheduleRevision: occurrence?.scheduleRevision,
    notificationPolicy: occurrence?.notificationPolicy,
    activationId: occurrence?.activationId,
    presetId: occurrence?.presetId,
  };
}

export function fromSlateCalendarEvent(event: any): CalendarEvent {
  const date = formatSlateDate(event.date || event.startDate);
  const start = normalizeTime(event.start || event.startTime, '12:00');
  const end = normalizeTime(event.end || event.endTime, '13:00');
  const isAllDay = event.isAllDay === true || (start === '00:00' && (end === '23:59' || end === '24:00'));
  const categoryVal: CategoryType = (event.category as CategoryType) || typeToCategory(event.type);
  return {
    id: event.id,
    title: event.title || 'Slate event',
    description: event.description || '',
    location: event.location || '',
    startDate: date,
    startTime: start,
    endDate: formatSlateDate(event.endDate || date),
    endTime: end,
    isAllDay,
    category: categoryVal,
    priority: normalizePriority(event.priority),
    completed: event.completed === true || event.status === 'complete',
    color: undefined,
    readOnly: event.readOnly === true,
    sourceType: event.sourceType,
    sourceRecordId: event.sourceRecordId,
    scheduleId: event.scheduleId,
    scheduleRevision: event.scheduleRevision,
  };
}

export function postSlateCalendarPacket(type: string, payload: Record<string, unknown> = {}) {
  if (typeof window === 'undefined' || window.parent === window) return;
  window.parent.postMessage({
    id: `calendar-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    version: 'slate-app-bridge-1',
    type,
    appId: SLATE_CALENDAR_APP_ID,
    sourceAppId: SLATE_CALENDAR_APP_ID,
    payload,
    timestamp: Date.now(),
    metadata: {
      calendarSync: true,
    },
  }, '*');
}

export function extractSlateCalendarPacket(data: unknown): SlateCalendarPacket | null {
  if (!data || typeof data !== 'object') return null;
  const packet = data as any;
  if (!packet.type) return null;
  if (packet.sourceAppId === SLATE_CALENDAR_APP_ID) return null;
  if (
    packet.type === 'SLATE_CALENDAR_EVENTS_SYNC' ||
    packet.type === 'SLATE_OPEN_CALENDAR_WITH_SPORTS' ||
    packet.type === 'SLATE_CALENDAR_EVENT_UPSERT' ||
    packet.type === 'SLATE_CALENDAR_EVENT_DELETE' ||
    packet.type === 'SLATE_CALENDAR_SELECTION_SYNC' ||
    packet.type === 'SLATE_REGIMEN_CALENDAR_PROJECTIONS_SYNC' ||
    packet.type === 'SLATE_APP_STATE_SYNC'
  ) {
    const rawEvents = packet.events || packet.payload?.events;
    const rawSelection = packet.selection || packet.payload?.selection;
    return {
      type: packet.type === 'SLATE_OPEN_CALENDAR_WITH_SPORTS' ? 'SLATE_CALENDAR_EVENTS_SYNC' : packet.type,
      sourceAppId: packet.sourceAppId || 'slate-host',
      payload: {
        events: rawEvents,
        selection: rawSelection,
        ...(packet.payload || {}),
      },
    };
  }
  return null;
}

export function normalizeSlateView(value: unknown): ViewMode | null {
  const view = String(value || '').toLowerCase();
  return VALID_VIEW_MODES.has(view) ? (view as ViewMode) : null;
}
