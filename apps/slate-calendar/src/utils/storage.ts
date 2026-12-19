import { CalendarEvent, ViewMode, DensityMode } from '../types';

const STORAGE_KEY_EVENTS = 'ai_studio_calendar_events_v1';
const STORAGE_KEY_PREFS = 'ai_studio_calendar_prefs_v1';
const STORAGE_KEY_GOOGLE_EVENTS = 'ai_studio_calendar_google_events_v1';
const STORAGE_KEY_GOOGLE_HIDDEN = 'slate_calendar_hidden_google_v1';

export interface ViewPrefs {
  viewMode: ViewMode;
  densityMode: DensityMode;
  darkTheme: boolean;
}

export function loadSavedEvents(): CalendarEvent[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_EVENTS);
    // An empty store is a valid real-data state. Do not silently create demo
    // events in production or overwrite a malformed user-owned value.
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error('Failed to load events from storage:', e);
    return [];
  }
}

export function saveEvents(events: CalendarEvent[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_EVENTS, JSON.stringify(events));
  } catch (e) {
    console.error('Failed to save events to storage:', e);
  }
}

export function loadSavedPrefs(): ViewPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PREFS);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Failed to load prefs from storage:', e);
  }
  return {
    viewMode: 'month',
    densityMode: 'standard',
    darkTheme: true,
  };
}

export function savePrefs(prefs: ViewPrefs): void {
  try {
    localStorage.setItem(STORAGE_KEY_PREFS, JSON.stringify(prefs));
  } catch (e) {
    console.error('Failed to save prefs to storage:', e);
  }
}

// Phase 06 — Google Calendar projection cache. This is a display cache of the
// server-authoritative orchestrator read-model; it is refreshed from
// /api/calendar/read-model/events on every app load and is never treated as
// the source of truth for writes.
export function loadGoogleEvents(): CalendarEvent[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_GOOGLE_EVENTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error('Failed to load Google events from storage:', e);
    return [];
  }
}

export function saveGoogleEvents(events: CalendarEvent[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_GOOGLE_EVENTS, JSON.stringify(events));
  } catch (e) {
    console.error('Failed to save Google events to storage:', e);
  }
}

export function loadHiddenGoogleCalendars(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_GOOGLE_HIDDEN);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch (e) {
    return [];
  }
}

export function saveHiddenGoogleCalendars(ids: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_GOOGLE_HIDDEN, JSON.stringify(ids));
  } catch (e) {
    console.error('Failed to save hidden Google calendars:', e);
  }
}

const STORAGE_KEY_GOOGLE_TASKS = 'ai_studio_calendar_google_tasks_v1';
const STORAGE_KEY_GOOGLE_TASKS_HIDDEN = 'slate_calendar_hidden_google_tasks_v1';

export function loadGoogleTasks(): CalendarEvent[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_GOOGLE_TASKS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

export function saveGoogleTasks(events: CalendarEvent[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_GOOGLE_TASKS, JSON.stringify(events));
  } catch (e) {
    console.error('Failed to save Google tasks to storage:', e);
  }
}

export function loadHiddenGoogleTaskLists(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_GOOGLE_TASKS_HIDDEN);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch (e) {
    return [];
  }
}

export function saveHiddenGoogleTaskLists(ids: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_GOOGLE_TASKS_HIDDEN, JSON.stringify(ids));
  } catch (e) {
    console.error('Failed to save hidden Google task lists:', e);
  }
}

// Phase 09 — record-source visibility preferences (display only; conflict
// detection participation is unaffected).
const STORAGE_KEY_HIDDEN_SOURCES = 'slate_calendar_hidden_sources_v1';

export function loadHiddenSources(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_HIDDEN_SOURCES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch (e) {
    return [];
  }
}

export function saveHiddenSources(ids: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_HIDDEN_SOURCES, JSON.stringify(ids));
  } catch (e) {
    console.error('Failed to save hidden sources:', e);
  }
}
