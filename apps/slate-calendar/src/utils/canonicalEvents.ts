import { CalendarEvent, CategoryType } from '../types';

// Phase 08 — Canonical scheduling client.
// The Calendar Orchestrator (/api/calendar/events) is the single authority for
// local calendar events. localStorage remains only an offline cache plus UI
// preferences; every write goes through the canonical API first.

export const CANONICAL_APP_SOURCE = 'slate-calendar-app';
const EVENTS_API = '/api/calendar/events';
const MIGRATION_API = '/api/calendar/migration';
const SCHEDULING_STREAM_URL = '/api/scheduling/stream';
export const LOCAL_EVENTS_CACHE_KEY = 'ai_studio_calendar_events_v1';
export const MIGRATION_FLAG_KEY = 'slate_calendar_canonical_migration_v1';

export interface CanonicalRecord {
  id: string;
  title?: string;
  description?: string;
  location?: string;
  start?: string;
  end?: string;
  allDay?: boolean;
  completed?: boolean;
  timezone?: string;
  type?: string;
  category?: string;
  source?: string;
  priority?: number;
  recurrence?: string;
  reminders?: Array<{ method?: string; minutes?: number }>;
  status?: string;
  syncTarget?: string;
  syncState?: string;
  metadata?: { app?: Record<string, any> } & Record<string, any>;
  createdAt?: number;
  updatedAt?: number;
  [key: string]: any;
}

function categoryToType(category: CategoryType | string | undefined): string {
  const map: Record<string, string> = {
    work: 'focus',
    health: 'reminder',
    meeting: 'meeting',
    deadline: 'deadline',
    personal: 'personal',
    sport: 'sport',
  };
  return map[String(category || '').toLowerCase()] || 'system';
}

function typeToCategory(type: string | undefined): CategoryType {
  const map: Record<string, CategoryType> = {
    focus: 'work',
    reminder: 'health',
    meeting: 'meeting',
    deadline: 'deadline',
    personal: 'personal',
    sport: 'sport',
  };
  return map[String(type || '').toLowerCase()] || 'other';
}

function priorityToNumber(priority: CalendarEvent['priority'] | string | undefined): number {
  const p = String(priority || '').toLowerCase();
  return p === 'high' ? 8 : p === 'low' ? 3 : 5;
}

function numberToPriority(value: unknown): CalendarEvent['priority'] {
  const n = Number(value);
  if (n >= 7) return 'high';
  if (n > 0 && n <= 4) return 'low';
  return 'medium';
}

function recurrenceToCanonical(recurrence: string | undefined): string {
  const r = String(recurrence || 'none').toLowerCase();
  if (!r || r === 'none') return 'none';
  const freq = { daily: 'DAILY', weekly: 'WEEKLY', monthly: 'MONTHLY', yearly: 'YEARLY' }[r];
  return freq ? `RRULE:FREQ=${freq}` : r;
}

function recurrenceToApp(recurrence: unknown): CalendarEvent['recurrence'] {
  const r = String(recurrence || 'none');
  if (!r || r === 'none') return 'none';
  const m = r.match(/FREQ=(DAILY|WEEKLY|MONTHLY|YEARLY)/i);
  return m ? (m[1].toLowerCase() as CalendarEvent['recurrence']) : 'none';
}

function appMetaOf(event: CalendarEvent): Record<string, any> {
  return {
    category: event.category || 'other',
    isAllDay: event.isAllDay === true,
    startDate: event.startDate || null,
    startTime: event.isAllDay ? '00:00' : (event.startTime || '00:00'),
    endDate: event.endDate || event.startDate || null,
    endTime: event.isAllDay ? '23:59' : (event.endTime || '23:59'),
    priority: event.priority || null,
    recurrence: event.recurrence || 'none',
    reminderMinutes: Number.isFinite(Number(event.reminderMinutes)) ? Number(event.reminderMinutes) : null,
    color: event.color || null,
    completed: event.completed === true,
    readOnly: event.readOnly === true,
    sourceType: event.sourceType || null,
    sourceRecordId: event.sourceRecordId || null,
    scheduleId: event.scheduleId || null,
    scheduleRevision: event.scheduleRevision || null,
    notificationPolicy: event.notificationPolicy || null,
    activationId: event.activationId || null,
    presetId: event.presetId || null,
  };
}

/** App CalendarEvent -> canonical orchestrator create/update payload. */
export function toCanonicalInput(event: CalendarEvent, existing?: CanonicalRecord | null): Record<string, any> {
  const isAllDay = event.isAllDay === true;
  const startDate = String(event.startDate || '').slice(0, 10);
  const endDate = String(event.endDate || event.startDate || '').slice(0, 10);
  const startTime = String(event.startTime || '00:00').slice(0, 5);
  const endTime = String(event.endTime || '23:59').slice(0, 5);
  const priorMeta = existing?.metadata?.app || {};
  const appMeta = { ...priorMeta, ...appMetaOf(event) };
  return {
    id: event.id,
    title: event.title || 'Untitled Event',
    description: event.description || '',
    location: event.location || '',
    start: isAllDay ? startDate : `${startDate}T${startTime}:00`,
    end: isAllDay ? endDate : `${endDate}T${endTime}:00`,
    allDay: isAllDay,
    timezone: existing?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    type: categoryToType(event.category),
    category: String(event.category || 'other').toUpperCase(),
    project: 'Slate Calendar',
    source: CANONICAL_APP_SOURCE,
    fixed: false,
    flexible: true,
    priority: priorityToNumber(event.priority ?? numberToPriority(existing?.priority)),
    attendees: [],
    reminders: Number.isFinite(Number(event.reminderMinutes)) && Number(event.reminderMinutes) > 0
      ? [{ method: 'popup', minutes: Number(event.reminderMinutes) }]
      : [],
    recurrence: recurrenceToCanonical(event.recurrence ?? recurrenceToApp(existing?.recurrence)),
    status: 'CONFIRMED',
    aiManaged: false,
    completed: event.completed === true,
    syncTarget: 'none',
    syncState: 'LOCAL',
    metadata: { ...(existing?.metadata || {}), app: appMeta },
    createdAt: existing?.createdAt,
  };
}

function padDatePart(value: string | undefined): string {
  return String(value || '').slice(0, 10);
}

/** Canonical orchestrator record -> app CalendarEvent. */
export function fromCanonicalEvent(record: CanonicalRecord): CalendarEvent {
  const app = (record.metadata?.app || {}) as Record<string, any>;
  const startIso = String(record.start || '');
  const endIso = String(record.end || record.start || '');
  const isAllDay = record.allDay === true || app.isAllDay === true || (!startIso.includes('T') && app.isAllDay !== false);
  const startDate = app.startDate || padDatePart(startIso) || '';
  const endDate = app.endDate || padDatePart(endIso) || startDate;
  const startTime = isAllDay ? '00:00' : (app.startTime || startIso.slice(11, 16) || '00:00');
  const endTime = isAllDay ? '23:59' : (app.endTime || endIso.slice(11, 16) || '23:59');
  const reminderMinutes = app.reminderMinutes ?? record.reminders?.[0]?.minutes ?? undefined;
  return {
    id: String(record.id),
    title: record.title || 'Untitled Event',
    description: record.description || '',
    location: record.location || '',
    startDate,
    startTime,
    endDate,
    endTime,
    isAllDay,
    category: (app.category as CategoryType) || typeToCategory(record.type),
    priority: (app.priority as CalendarEvent['priority']) || numberToPriority(record.priority),
    recurrence: (app.recurrence as CalendarEvent['recurrence']) || recurrenceToApp(record.recurrence) || 'none',
    reminderMinutes,
    color: app.color || undefined,
    completed: record.completed === true || app.completed === true,
    readOnly: record.source !== CANONICAL_APP_SOURCE,
    sourceType: CANONICAL_APP_SOURCE,
    sourceRecordId: String(record.id),
    scheduleId: app.scheduleId || undefined,
    scheduleRevision: app.scheduleRevision || undefined,
    notificationPolicy: app.notificationPolicy || undefined,
    activationId: app.activationId || undefined,
    presetId: app.presetId || undefined,
    canonicalRecord: record,
  } as CalendarEvent;
}

export function isAppOwned(record: CanonicalRecord | null | undefined): boolean {
  return record?.source === CANONICAL_APP_SOURCE;
}

// ─── Canonical API ────────────────────────────────────────────────────────────

async function apiFetch(path: string, init?: RequestInit): Promise<any> {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    ...init,
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(json?.error || `HTTP ${res.status}`);
  return json;
}

/** All canonical events except Google projection (served separately) and
 *  Regimen task blocks (served via schedule projections). */
export async function fetchCanonicalEvents(): Promise<CanonicalRecord[]> {
  const json = await apiFetch(`${EVENTS_API}?limit=2000`);
  const list: CanonicalRecord[] = Array.isArray(json?.events) ? json.events : [];
  return list.filter((e) => e && e.source !== 'google-calendar' && e.source !== 'slate-regimen');
}

export async function createCanonicalEvent(event: CalendarEvent): Promise<CanonicalRecord> {
  const json = await apiFetch(EVENTS_API, { method: 'POST', body: JSON.stringify(toCanonicalInput(event)) });
  return json?.event || json;
}

export async function updateCanonicalEvent(event: CalendarEvent, existing?: CanonicalRecord | null): Promise<CanonicalRecord> {
  const json = await apiFetch(`${EVENTS_API}/${encodeURIComponent(event.id)}`, {
    method: 'PATCH',
    body: JSON.stringify(toCanonicalInput(event, existing)),
  });
  return json?.event || json;
}

export async function deleteCanonicalEvent(id: string): Promise<void> {
  await apiFetch(`${EVENTS_API}/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

// ─── Migration (one-time localStorage -> canonical import) ────────────────────

export interface MigrationPreview {
  ok: boolean;
  total: number;
  valid: number;
  invalid: number;
  counts: Record<string, number>;
  potentialDuplicates: Array<{ kind: string; signature?: string; eventIds?: string[]; scope?: string; existingSource?: string }>;
}

export async function previewMigration(events: CalendarEvent[]): Promise<MigrationPreview | null> {
  try {
    return await apiFetch(`${MIGRATION_API}/preview`, { method: 'POST', body: JSON.stringify({ events }) });
  } catch (_) {
    return null;
  }
}

export async function runMigration(events: CalendarEvent[]): Promise<{ applied: boolean; appliedCount?: number; skippedCount?: number; backup?: string | null } | null> {
  try {
    return await apiFetch(`${MIGRATION_API}/import`, {
      method: 'POST',
      body: JSON.stringify({ events, confirm: true, reason: 'chronos-localstorage-migration' }),
    });
  } catch (_) {
    return null;
  }
}

export function migrationFlag(): { at: number; count: number } | null {
  try {
    const raw = localStorage.getItem(MIGRATION_FLAG_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

export function setMigrationFlag(count: number): void {
  try {
    localStorage.setItem(MIGRATION_FLAG_KEY, JSON.stringify({ at: Date.now(), count }));
  } catch (_) {}
}

// ─── Change stream ────────────────────────────────────────────────────────────

/** Subscribe to canonical scheduling changes. Returns an unsubscribe fn. */
export function subscribeSchedulingChanges(onChange: (payload: any) => void): () => void {
  if (typeof window === 'undefined' || typeof EventSource === 'undefined') return () => {};
  let source: EventSource | null = null;
  try {
    source = new EventSource(SCHEDULING_STREAM_URL);
    source.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data || '{}');
        if (payload && payload.type === 'slate-scheduling-change') onChange(payload);
      } catch (_) {}
    };
  } catch (_) {
    source = null;
  }
  return () => {
    try { source?.close(); } catch (_) {}
  };
}
