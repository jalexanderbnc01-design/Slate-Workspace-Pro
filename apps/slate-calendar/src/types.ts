export type CategoryType = 'work' | 'personal' | 'meeting' | 'deadline' | 'health' | 'sport' | 'other';

export interface CategoryInfo {
  id: CategoryType;
  name: string;
  color: string; // Tailwind hex or class reference
  bgClass: string;
  borderClass: string;
  textClass: string;
  dotClass: string;
}

export type RecurrenceType = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';
export type PriorityType = 'low' | 'medium' | 'high';

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  location?: string;
  startDate: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endDate: string; // YYYY-MM-DD
  endTime: string; // HH:MM
  isAllDay: boolean;
  category: CategoryType;
  priority?: PriorityType;
  recurrence?: RecurrenceType;
  reminderMinutes?: number; // e.g., 15 for 15 minutes before
  color?: string; // Optional custom hex color override
  completed?: boolean;
  readOnly?: boolean;
  sourceType?: string;
  sourceRecordId?: string;
  recurringMasterId?: string;
  recurrenceOccurrenceDate?: string;
  displaySegment?: boolean;
  // Google Calendar projection (Phase 06) — read-only, server-authoritative.
  googleCalendarId?: string;
  googleCalendarSummary?: string;
  googleEventId?: string;
  googleAttendees?: Array<{ email?: string | null; displayName?: string | null; responseStatus?: string | null }>;
  googleOrganizer?: { email?: string | null; displayName?: string | null } | null;
  googleStatus?: string;
  googleHtmlLink?: string;
  googleVisibility?: string;
  googleAvailability?: string;
  // Google Tasks projection (Phase 07) — due-date task marker, NOT an event.
  googleTask?: boolean;
  googleTaskListId?: string;
  googleTaskListTitle?: string;
  googleTaskId?: string;
  googleTaskCompleted?: boolean;
  scheduleId?: string;
  scheduleRevision?: string;
  notificationPolicy?: Record<string, unknown>;
  activationId?: string;
  presetId?: string;
  // Phase 08 — raw canonical orchestrator record for round-trip PATCH payloads.
  canonicalRecord?: Record<string, any>;
}

export type ViewMode = 'month' | 'week' | 'day' | 'agenda' | 'year';
export type DensityMode = 'compact' | 'standard' | 'expanded';

export interface FilterState {
  searchQuery: string;
  selectedCategories: CategoryType[];
  showCompleted: boolean;
}

export interface DayInfo {
  date: Date;
  isoString: string; // YYYY-MM-DD
  isCurrentMonth: boolean;
  isToday: boolean;
  isWeekend: boolean;
}
