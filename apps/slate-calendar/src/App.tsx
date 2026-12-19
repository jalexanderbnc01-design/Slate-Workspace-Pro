import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  CalendarEvent,
  CategoryType,
  ViewMode,
  DensityMode
} from './types';
import { CATEGORIES, getInitialSeedEvents } from './data/categoriesAndSeed';
import {
  loadSavedEvents,
  saveEvents,
  loadSavedPrefs,
  savePrefs,
  loadGoogleEvents,
  saveGoogleEvents,
  loadHiddenGoogleCalendars,
  saveHiddenGoogleCalendars,
  loadGoogleTasks,
  saveGoogleTasks,
  loadHiddenGoogleTaskLists,
  saveHiddenGoogleTaskLists,
  loadHiddenSources,
  saveHiddenSources
} from './utils/storage';
import {
  fromReadModelGoogleEvent,
  fromGoogleTask,
  GoogleCalendarInfo,
  GoogleTaskRecord,
  ReadModelGoogleEvent
} from './utils/googleEvents';
import {
  getWeekDays,
  getMonthGridDays,
  formatDateISO
} from './utils/dateUtils';
import { expandRecurringEvents } from './utils/eventLayoutUtils';
import {
  extractSlateCalendarPacket,
  formatSlateDate,
  fromSlateCalendarEvent,
  normalizeSlateView,
  postSlateCalendarPacket,
  SlateCalendarEvent,
  SlateCalendarSelection,
  toSlateCalendarEvent,
  fromRegimenOccurrence,
} from './utils/slateBridge';
import {
  CANONICAL_APP_SOURCE,
  createCanonicalEvent,
  deleteCanonicalEvent,
  fetchCanonicalEvents,
  fromCanonicalEvent,
  migrationFlag,
  previewMigration,
  runMigration,
  setMigrationFlag,
  subscribeSchedulingChanges,
  updateCanonicalEvent,
} from './utils/canonicalEvents';

import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { MonthView } from './components/MonthView';
import { WeekView } from './components/WeekView';
import { DayView } from './components/DayView';
import { AgendaView } from './components/AgendaView';
import { YearView } from './components/YearView';

import { EventModal } from './components/EventModal';
import { EventDetailModal } from './components/EventDetailModal';
import { AIQuickAddModal } from './components/AIQuickAddModal';
import { ExportImportModal } from './components/ExportImportModal';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';

import { useEventNotifications } from './hooks/useEventNotifications';
import { NotificationToastContainer } from './components/NotificationToastContainer';
import { NotificationPanel } from './components/NotificationPanel';
import { SchedulingSettingsOverlay } from './components/SchedulingSettingsOverlay';

let globalSetEvents: ((evts: CalendarEvent[]) => void) | null = null;
let globalSetViewMode: ((mode: ViewMode) => void) | null = null;
let globalSetSelectedDate: ((date: Date) => void) | null = null;
let globalEvents: CalendarEvent[] = [];

(window as any).__slateEvents = globalEvents;
(window as any).__slateSetEvents = (evts: CalendarEvent[]) => globalSetEvents?.(evts);
(window as any).__slateSetViewMode = (mode: ViewMode) => globalSetViewMode?.(mode);
(window as any).__slateSetSelectedDate = (d: Date) => globalSetSelectedDate?.(d);

export default function App() {
  const suppressSlateBridgeRef = useRef(false);

  // Primary State
  const [events, setEvents] = useState<CalendarEvent[]>(() => loadSavedEvents());
  const [regimenEvents, setRegimenEvents] = useState<CalendarEvent[]>([]);
  // Phase 06 — Google Calendar projection (server-authoritative read-model).
  const [googleEvents, setGoogleEvents] = useState<CalendarEvent[]>(() => loadGoogleEvents());
  const [googleProjectionState, setGoogleProjectionState] = useState<'loading' | 'live' | 'cached' | 'offline'>(() => loadGoogleEvents().length ? 'cached' : 'loading');
  const [googleCalendars, setGoogleCalendars] = useState<GoogleCalendarInfo[]>([]);
  const [hiddenGoogleCalendars, setHiddenGoogleCalendars] = useState<string[]>(() => loadHiddenGoogleCalendars());
  const [googleSyncState, setGoogleSyncState] = useState<{ lastRunAt?: string | null; eventCount?: number } | null>(null);
  // Phase 07 — Google Tasks due-date projection.
  const [googleTasks, setGoogleTasks] = useState<CalendarEvent[]>(() => loadGoogleTasks());
  const [googleTaskProjectionState, setGoogleTaskProjectionState] = useState<'loading' | 'live' | 'cached' | 'offline'>(() => loadGoogleTasks().length ? 'cached' : 'loading');
  const [googleTaskLists, setGoogleTaskLists] = useState<Array<{ id: string; title: string; pendingCount?: number | null; completedCount?: number | null }>>([]);
  const [hiddenGoogleTaskLists, setHiddenGoogleTaskLists] = useState<string[]>(() => loadHiddenGoogleTaskLists());
  // Phase 09 — record-source visibility (display only; conflicts unaffected).
  const [hiddenSources, setHiddenSources] = useState<string[]>(() => loadHiddenSources());
  console.log('[APP RENDER] current events count:', events.length);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [currentDate, setCurrentDate] = useState<Date>(new Date());

  const savedPrefs = loadSavedPrefs();
  const [viewMode, setViewMode] = useState<ViewMode>(savedPrefs.viewMode);
  const [densityMode, setDensityMode] = useState<DensityMode>(savedPrefs.densityMode);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(savedPrefs.darkTheme);

  globalSetEvents = setEvents;
  globalSetViewMode = setViewMode;
  globalSetSelectedDate = setSelectedDate;
  (window as any).__slateSetEvents = setEvents;
  (window as any).__slateSetViewMode = setViewMode;
  (window as any).__slateSetSelectedDate = setSelectedDate;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<CategoryType[]>(
    () => Object.keys(CATEGORIES) as CategoryType[]
  );

  // Modal States
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [eventToEdit, setEventToEdit] = useState<CalendarEvent | null>(null);
  const [initialDateForModal, setInitialDateForModal] = useState<Date | undefined>(undefined);
  const [initialTimeForModal, setInitialTimeForModal] = useState<string | undefined>(undefined);

  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedEventDetail, setSelectedEventDetail] = useState<CalendarEvent | null>(null);
  const [canonicalDataState, setCanonicalDataState] = useState<'loading' | 'live' | 'cached' | 'offline'>(() => loadSavedEvents().length ? 'cached' : 'loading');

  const [isAIQuickAddOpen, setIsAIQuickAddOpen] = useState(false);
  const [isExportImportOpen, setIsExportImportOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [isNotificationPanelOpen, setIsNotificationPanelOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  // Phase 08 — ids of locally-created events whose canonical write failed
  // (offline). They stay visible from the localStorage cache until the server
  // confirms them, then they are dropped from this set.
  const unsyncedIdsRef = useRef<Set<string>>(new Set());

  // Notifications Hook
  const notificationManager = useEventNotifications(events, (evt) => {
    setSelectedEventDetail(evt);
    setIsDetailModalOpen(true);
  });

  const withSlateSuppressed = useCallback((apply: () => void) => {
    suppressSlateBridgeRef.current = true;
    apply();
    window.setTimeout(() => {
      suppressSlateBridgeRef.current = false;
    }, 0);
  }, []);

  const applySlateSelection = useCallback((selection?: SlateCalendarSelection | null) => {
    if (!selection) return;
    withSlateSuppressed(() => {
      const selectedDateValue = selection.selectedDate || selection.date;
      if (selectedDateValue) {
        const nextDate = new Date(`${formatSlateDate(selectedDateValue)}T12:00:00`);
        if (!Number.isNaN(nextDate.getTime())) {
          setSelectedDate(nextDate);
          setCurrentDate(nextDate);
        }
      }
      const slateView = normalizeSlateView(selection.view);
      if (slateView) setViewMode(slateView);
      const selectedEventId = selection.selectedEventId || selection.eventId || null;
      if (selectedEventId) {
        setEvents((currentEvents) => {
          const match = currentEvents.find((event) => event.id === selectedEventId) || null;
          setSelectedEventDetail(match);
          if (match) setIsDetailModalOpen(true);
          return currentEvents;
        });
      }
    });
  }, [withSlateSuppressed]);

  const applySlateEvents = useCallback((slateEvents?: SlateCalendarEvent[]) => {
    console.log('[CALENDAR APP] applySlateEvents received count:', (slateEvents || []).length);
    if (!Array.isArray(slateEvents) || slateEvents.length === 0) return;
    // Phase 08 — skip canonical mirror entries pushed by the shell widget;
    // the app already loads them authoritatively from the orchestrator API.
    const incomingEvents = slateEvents
      .filter((event) => !event.deleted && event.sourceType !== 'calendar-orchestrator')
      .map(fromSlateCalendarEvent);
    console.log('[CALENDAR BRIDGE] converted incomingEvents:', incomingEvents);

    withSlateSuppressed(() => {
      setEvents((prev) => {
        console.log('[CALENDAR BRIDGE] prev events count:', prev.length);
        const next = [...prev];
        incomingEvents.forEach((incoming) => {
          const index = next.findIndex((e) => e.id === incoming.id);
          if (index >= 0) {
            next[index] = incoming;
          } else {
            next.push(incoming);
          }
        });
        console.log('[CALENDAR BRIDGE] next events count:', next.length, 'sport count:', next.filter(e => e.category === 'sport').length);
        return next;
      });

      // Auto-enable 'sport' category in filter if sports events arrive
      if (incomingEvents.some((e) => e.category === 'sport')) {
        setSelectedCategories((prevCats) => (prevCats.includes('sport') ? prevCats : [...prevCats, 'sport']));
      }
    });
  }, [withSlateSuppressed]);

  const applyRegimenProjections = useCallback((occurrences?: any[]) => {
    if (!Array.isArray(occurrences)) return;
    setRegimenEvents(occurrences.map(fromRegimenOccurrence).filter((event) => event.id));
  }, []);

  const upsertSlateEvent = useCallback((slateEvent?: SlateCalendarEvent) => {
    if (!slateEvent || slateEvent.deleted || slateEvent.sourceType === 'calendar-orchestrator') return;
    const nextEvent = fromSlateCalendarEvent(slateEvent);
    withSlateSuppressed(() => {
      setEvents((prev) => {
        const index = prev.findIndex((event) => event.id === nextEvent.id);
        if (index >= 0) {
          const next = [...prev];
          next[index] = nextEvent;
          return next;
        }
        return [...prev, nextEvent];
      });
      if (nextEvent.category === 'sport') {
        setSelectedCategories((prevCats) => (prevCats.includes('sport') ? prevCats : [...prevCats, 'sport']));
      }
    });
  }, [withSlateSuppressed]);

  const deleteSlateEvent = useCallback((eventId?: string | null) => {
    if (!eventId) return;
    withSlateSuppressed(() => {
      setEvents((prev) => prev.filter((event) => event.id !== eventId));
      setSelectedEventDetail((prev) => (prev?.id === eventId ? null : prev));
    });
  }, [withSlateSuppressed]);

  const postSelectionToSlate = useCallback((overrides: Partial<SlateCalendarSelection> = {}) => {
    if (suppressSlateBridgeRef.current) return;
    postSlateCalendarPacket('SLATE_CALENDAR_SELECTION_SYNC', {
      selection: {
        selectedDate: formatDateISO(selectedDate),
        view: viewMode,
        selectedEventId: selectedEventDetail?.id || null,
        ...overrides,
      },
    });
  }, [selectedDate, viewMode, selectedEventDetail]);

  const applySlateEventsRef = useRef(applySlateEvents);
  const applyRegimenProjectionsRef = useRef(applyRegimenProjections);
  const applySlateSelectionRef = useRef(applySlateSelection);
  const upsertSlateEventRef = useRef(upsertSlateEvent);
  const deleteSlateEventRef = useRef(deleteSlateEvent);

  useEffect(() => {
    applySlateEventsRef.current = applySlateEvents;
    applyRegimenProjectionsRef.current = applyRegimenProjections;
    applySlateSelectionRef.current = applySlateSelection;
    upsertSlateEventRef.current = upsertSlateEvent;
    deleteSlateEventRef.current = deleteSlateEvent;
  });

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      console.log('[CALENDAR APP] Received raw postMessage:', event.data);
      (window as any).__lastReceivedSlatePacket = event.data;
      const packet = extractSlateCalendarPacket(event.data);
      console.log('[CALENDAR APP] Extracted packet:', packet);
      (window as any).__lastExtractedPacket = packet;
      if (!packet) return;
      const payload = packet.payload || {};
      if (packet.type === 'SLATE_APP_STATE_SYNC') {
        const context = payload.context as { calendarSnapshot?: { events?: SlateCalendarEvent[]; selection?: SlateCalendarSelection } } | undefined;
        if (context?.calendarSnapshot?.events) applySlateEventsRef.current(context.calendarSnapshot.events);
        if (context?.calendarSnapshot?.selection) applySlateSelectionRef.current(context.calendarSnapshot.selection);
        return;
      }
      if (packet.type === 'SLATE_REGIMEN_CALENDAR_PROJECTIONS_SYNC') {
        applyRegimenProjectionsRef.current((payload.occurrences || []) as any[]);
        return;
      }
      if (packet.type === 'SLATE_CALENDAR_EVENTS_SYNC') {
        applySlateEventsRef.current((payload.events || []) as SlateCalendarEvent[]);
        applySlateSelectionRef.current((payload.selection || null) as SlateCalendarSelection | null);
      } else if (packet.type === 'SLATE_CALENDAR_EVENT_UPSERT') {
        upsertSlateEventRef.current((payload.event || payload) as SlateCalendarEvent);
      } else if (packet.type === 'SLATE_CALENDAR_EVENT_DELETE') {
        deleteSlateEventRef.current(String(payload.id || payload.eventId || ''));
      } else if (packet.type === 'SLATE_CALENDAR_SELECTION_SYNC') {
        applySlateSelectionRef.current((payload.selection || payload) as SlateCalendarSelection);
      }
    };

    window.addEventListener('message', handleMessage);
    postSlateCalendarPacket('SLATE_APP_READY', { appId: 'slateCalendar', module: 'apps/calendar' });
    postSlateCalendarPacket('SLATE_REGIMEN_CALENDAR_PROJECTIONS_REQUEST', {
      from: formatDateISO(new Date(new Date().getFullYear(), new Date().getMonth() - 3, 1)),
      to: formatDateISO(new Date(new Date().getFullYear(), new Date().getMonth() + 13, 0)),
    });
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  useEffect(() => {
    (window as any).__slateEvents = events;
  }, [events]);

  useEffect(() => {
    postSelectionToSlate();
  }, [postSelectionToSlate]);

  // Sync state to localStorage
  useEffect(() => {
    saveEvents(events);
  }, [events]);

  // Phase 06 — pull the Google Calendar projection from the server read-model.
  // Falls back to the cached projection when the API is unreachable so the
  // calendar still renders offline; fresh data replaces the cache on success.
  const refreshGoogleProjection = useCallback(async () => {
    try {
      const [calRes, evtRes, syncRes] = await Promise.all([
        fetch('/api/calendar/google/calendars').then((r) => r.json()).catch(() => null),
        fetch('/api/calendar/read-model/events?provider=google-calendar&limit=2000').then((r) => r.json()).catch(() => null),
        fetch('/api/calendar/google-sync').then((r) => r.json()).catch(() => null),
      ]);
      if (calRes && Array.isArray(calRes.calendars)) {
        setGoogleCalendars(calRes.calendars.filter((c: any) => c && c.id));
      }
      if (evtRes && evtRes.ok !== false && Array.isArray(evtRes.events)) {
        const mapped = evtRes.events
          .map((e: ReadModelGoogleEvent) => fromReadModelGoogleEvent(e))
          .filter((e: CalendarEvent | null): e is CalendarEvent => Boolean(e));
        setGoogleEvents(mapped);
        saveGoogleEvents(mapped);
        setGoogleProjectionState('live');
      } else {
        setGoogleProjectionState(loadGoogleEvents().length ? 'cached' : 'offline');
      }
      if (syncRes && syncRes.ok) {
        setGoogleSyncState({ lastRunAt: syncRes.lastRunAt || null, eventCount: syncRes.googleEventCount || 0 });
      }
    } catch (err) {
      console.warn('[CALENDAR APP] Google projection refresh failed:', err);
      setGoogleProjectionState(loadGoogleEvents().length ? 'cached' : 'offline');
    }
  }, []);

  useEffect(() => {
    refreshGoogleProjection();
    const timer = window.setInterval(refreshGoogleProjection, 5 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [refreshGoogleProjection]);

  const handleToggleGoogleCalendar = useCallback((calendarId: string) => {
    setHiddenGoogleCalendars((prev) => {
      const next = prev.includes(calendarId) ? prev.filter((id) => id !== calendarId) : [...prev, calendarId];
      saveHiddenGoogleCalendars(next);
      return next;
    });
  }, []);

  // Phase 07 — pull the Google Tasks projection (due-dated tasks only render).
  const refreshGoogleTasks = useCallback(async () => {
    try {
      const [taskRes, listRes] = await Promise.all([
        fetch('/api/google-tasks?limit=1000&includeCompleted=true').then((r) => r.json()).catch(() => null),
        fetch('/api/google-tasks/lists').then((r) => r.json()).catch(() => null),
      ]);
      if (taskRes && taskRes.ok !== false && Array.isArray(taskRes.tasks)) {
        const mapped = taskRes.tasks
          .map((t: GoogleTaskRecord) => fromGoogleTask(t))
          .filter((e: CalendarEvent | null): e is CalendarEvent => Boolean(e));
        setGoogleTasks(mapped);
        saveGoogleTasks(mapped);
        setGoogleTaskProjectionState('live');
      } else {
        setGoogleTaskProjectionState(loadGoogleTasks().length ? 'cached' : 'offline');
      }
      if (listRes && Array.isArray(listRes.lists)) {
        setGoogleTaskLists(listRes.lists.filter((l: any) => l && l.id));
      }
    } catch (err) {
      console.warn('[CALENDAR APP] Google tasks refresh failed:', err);
      setGoogleTaskProjectionState(loadGoogleTasks().length ? 'cached' : 'offline');
    }
  }, []);

  useEffect(() => {
    refreshGoogleTasks();
    const timer = window.setInterval(refreshGoogleTasks, 5 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [refreshGoogleTasks]);

  // Phase 08 — canonical authority bootstrap. One-time migration lifts legacy
  // localStorage events into the orchestrator (idempotent, server-backed-up);
  // afterwards every refresh reads the canonical store. localStorage remains
  // an offline cache for UI resilience only.
  const refreshCanonicalEvents = useCallback(async () => {
    try {
      const records = await fetchCanonicalEvents();
      const mapped = records.map(fromCanonicalEvent);
      const mappedIds = new Set(mapped.map((e) => e.id));
      unsyncedIdsRef.current.forEach((id) => { if (mappedIds.has(id)) unsyncedIdsRef.current.delete(id); });
      const cached = loadSavedEvents();
      const offlineOnly = cached.filter((e) => unsyncedIdsRef.current.has(e.id) && !mappedIds.has(e.id));
      const next = [...mapped, ...offlineOnly];
      setEvents(next);
      saveEvents(next);
      setCanonicalDataState('live');
    } catch (err) {
      console.warn('[CALENDAR APP] Canonical events refresh failed:', err);
      setCanonicalDataState(loadSavedEvents().length ? 'cached' : 'offline');
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!migrationFlag()) {
        const cached = loadSavedEvents();
        if (cached.length) {
          const preview = await previewMigration(cached);
          if (preview && preview.ok !== false) {
            const result = await runMigration(cached);
            if (result) setMigrationFlag(cached.length);
          }
        } else {
          setMigrationFlag(0);
        }
      }
      if (!cancelled) await refreshCanonicalEvents();
    })();
    return () => { cancelled = true; };
  }, [refreshCanonicalEvents]);

  // Phase 08 — cross-window change propagation via the server scheduling
  // stream. Debounced refetches keep every open surface consistent.
  useEffect(() => {
    let debounce: number | null = null;
    const unsub = subscribeSchedulingChanges((payload) => {
      if (debounce) window.clearTimeout(debounce);
      debounce = window.setTimeout(() => {
        const domain = String(payload?.domain || 'calendar');
        if (domain === 'google-tasks') { refreshGoogleTasks(); return; }
        refreshCanonicalEvents();
        refreshGoogleProjection();
      }, 400);
    });
    return unsub;
  }, [refreshCanonicalEvents, refreshGoogleProjection, refreshGoogleTasks]);

  const handleToggleGoogleTaskList = useCallback((taskListId: string) => {
    setHiddenGoogleTaskLists((prev) => {
      const next = prev.includes(taskListId) ? prev.filter((id) => id !== taskListId) : [...prev, taskListId];
      saveHiddenGoogleTaskLists(next);
      return next;
    });
  }, []);

  useEffect(() => {
    savePrefs({
      viewMode,
      densityMode,
      darkTheme: isDarkMode,
    });
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [viewMode, densityMode, isDarkMode]);

  // Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if focus is inside an input or textarea
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT'
      ) {
        return;
      }

      if (e.key === 't' || e.key === 'T') {
        const today = new Date();
        setSelectedDate(today);
        setCurrentDate(today);
      } else if (e.key === 'm' || e.key === 'M') {
        setViewMode('month');
      } else if (e.key === 'w' || e.key === 'W') {
        setViewMode('week');
      } else if (e.key === 'd' || e.key === 'D') {
        setViewMode('day');
      } else if (e.key === 'a' || e.key === 'A') {
        setViewMode('agenda');
      } else if (e.key === 'y' || e.key === 'Y') {
        setViewMode('year');
      } else if (e.key === 'n' || e.key === 'N') {
        setEventToEdit(null);
        setInitialDateForModal(selectedDate);
        setInitialTimeForModal(undefined);
        setIsCreateModalOpen(true);
      } else if (e.key === '?') {
        setIsShortcutsOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedDate]);

  // Navigation Logic
  const handleNavigate = (direction: 'prev' | 'next' | 'today') => {
    if (direction === 'today') {
      const today = new Date();
      setSelectedDate(today);
      setCurrentDate(today);
      return;
    }

    const delta = direction === 'next' ? 1 : -1;

    if (viewMode === 'month' || viewMode === 'year') {
      const newCurr = new Date(currentDate.getFullYear(), currentDate.getMonth() + delta, 1);
      setCurrentDate(newCurr);
      setSelectedDate(newCurr);
    } else if (viewMode === 'week') {
      const newSel = new Date(selectedDate);
      newSel.setDate(selectedDate.getDate() + delta * 7);
      setSelectedDate(newSel);
      setCurrentDate(newSel);
    } else if (viewMode === 'day') {
      const newSel = new Date(selectedDate);
      newSel.setDate(selectedDate.getDate() + delta);
      setSelectedDate(newSel);
      setCurrentDate(newSel);
    }
  };

  const handleNavigateMonth = (delta: number) => {
    const newCurr = new Date(currentDate.getFullYear(), currentDate.getMonth() + delta, 1);
    setCurrentDate(newCurr);
  };

  // Category Filter Handlers
  const handleToggleCategory = (catKey: CategoryType) => {
    setSelectedCategories((prev) =>
      prev.includes(catKey) ? prev.filter((c) => c !== catKey) : [...prev, catKey]
    );
  };

  const handleSelectAllCategories = () => {
    const allCats = Object.keys(CATEGORIES) as CategoryType[];
    if (selectedCategories.length === allCats.length) {
      setSelectedCategories([]);
    } else {
      setSelectedCategories(allCats);
    }
  };

  // CRUD Handlers — Phase 08: writes go to the canonical orchestrator first;
  // localStorage is only an offline cache. Failed writes are tracked in
  // unsyncedIdsRef so refreshCanonicalEvents keeps them visible until the
  // server confirms the record.
  const handleSaveEvent = async (savedEvent: CalendarEvent): Promise<void> => {
    if (savedEvent.readOnly) throw new Error('Google Calendar projection records are read-only.');
    const prior = events.find((e) => e.id === savedEvent.id) || null;
    const priorCanonical = prior?.canonicalRecord || null;
    try {
      const record = priorCanonical
      ? updateCanonicalEvent(savedEvent, priorCanonical)
      : createCanonicalEvent(savedEvent);
      const canonicalEvent = fromCanonicalEvent(await record);
      unsyncedIdsRef.current.delete(savedEvent.id);
      setEvents((prev) => {
        const idx = prev.findIndex((e) => e.id === savedEvent.id);
        if (idx < 0) return [...prev, canonicalEvent];
        const next = [...prev];
        next[idx] = canonicalEvent;
        return next;
      });
      setCanonicalDataState('live');
      if (!suppressSlateBridgeRef.current) {
        postSlateCalendarPacket('SLATE_CALENDAR_EVENT_UPSERT', {
          event: toSlateCalendarEvent(canonicalEvent),
          reason: 'calendar-app-save-event',
        });
      }
    } catch (error) {
      setCanonicalDataState('offline');
      throw error;
    }
  };

  const persistTimedEventChange = async (existing: CalendarEvent, updated: CalendarEvent): Promise<void> => {
    const nextStart = new Date(`${updated.startDate}T${updated.startTime}:00`);
    const nextEnd = new Date(`${updated.endDate}T${updated.endTime}:00`);
    if (!Number.isFinite(nextStart.getTime()) || !Number.isFinite(nextEnd.getTime()) || nextEnd <= nextStart) {
      throw new Error('The event must have a valid start and end time.');
    }
    const conflictResponse = await fetch('/api/calendar/conflicts/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event: {
          id: existing.id,
          title: existing.title,
          start: nextStart.toISOString(),
          end: nextEnd.toISOString(),
          fixed: false,
          flexible: true,
          syncTarget: 'none',
        },
      }),
    });
    const conflictResult = await conflictResponse.json();
    if (!conflictResponse.ok || conflictResult?.ok !== true) throw new Error(conflictResult?.error || 'Unable to check scheduling conflicts.');
    if (conflictResult.hasConflict) {
      const conflictList = (Array.isArray(conflictResult.conflicts) ? conflictResult.conflicts : [])
        .map((conflict: { title: string; start: string }) => `${conflict.title} (${new Date(conflict.start).toLocaleString()})`)
        .join('\n');
      if (!window.confirm(`This change conflicts with:\n${conflictList}\n\nSave the event anyway?`)) return;
    }
    await handleSaveEvent(updated);
  };

  const handleMoveEvent = async (eventId: string, date: Date, hour: number): Promise<void> => {
    const event = displayEvents.find((item) => item.id === eventId);
    if (!event || event.readOnly || (event.sourceType !== CANONICAL_APP_SOURCE && !event.canonicalRecord)) return;
    if (event.isAllDay || event.recurringMasterId) return;

    const oldStart = new Date(`${event.startDate}T${event.startTime}:00`);
    const oldEnd = new Date(`${event.endDate}T${event.endTime}:00`);
    if (!Number.isFinite(oldStart.getTime()) || !Number.isFinite(oldEnd.getTime()) || oldEnd <= oldStart) return;
    const nextStart = new Date(date);
    nextStart.setHours(hour, 0, 0, 0);
    const nextEnd = new Date(nextStart.getTime() + oldEnd.getTime() - oldStart.getTime());
    const movedEvent: CalendarEvent = {
      ...event,
      startDate: formatDateISO(nextStart),
      startTime: `${String(nextStart.getHours()).padStart(2, '0')}:${String(nextStart.getMinutes()).padStart(2, '0')}`,
      endDate: formatDateISO(nextEnd),
      endTime: `${String(nextEnd.getHours()).padStart(2, '0')}:${String(nextEnd.getMinutes()).padStart(2, '0')}`,
    };

    try {
      await persistTimedEventChange(event, movedEvent);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Unable to move this event.');
    }
  };

  const handleResizeEvent = async (eventId: string, deltaMinutes: number): Promise<void> => {
    const event = displayEvents.find((item) => item.id === eventId);
    if (!event || event.readOnly || event.isAllDay || event.recurringMasterId || event.displaySegment) return;
    if (event.sourceType !== CANONICAL_APP_SOURCE && !event.canonicalRecord) return;
    const start = new Date(`${event.startDate}T${event.startTime}:00`);
    const end = new Date(`${event.endDate}T${event.endTime}:00`);
    const nextEnd = new Date(end.getTime() + deltaMinutes * 60000);
    if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || nextEnd.getTime() - start.getTime() < 15 * 60000) return;
    const resizedEvent: CalendarEvent = {
      ...event,
      endDate: formatDateISO(nextEnd),
      endTime: `${String(nextEnd.getHours()).padStart(2, '0')}:${String(nextEnd.getMinutes()).padStart(2, '0')}`,
    };
    try {
      await persistTimedEventChange(event, resizedEvent);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Unable to resize this event.');
    }
  };

  const visibleGoogleEvents = googleEvents.filter((e) => !e.googleCalendarId || !hiddenGoogleCalendars.includes(e.googleCalendarId));
  const visibleGoogleTasks = googleTasks.filter((t) => !t.googleTaskListId || !hiddenGoogleTaskLists.includes(t.googleTaskListId));

  // Phase 09 — record-source visibility. Google calendars/task lists have their
  // own toggles above; this covers Slate-owned, Regimen, and provider feeds.
  // Visibility never affects conflict detection.
  const sourceKindOf = (e: CalendarEvent): string => {
    const rec: any = (e as any).canonicalRecord;
    const src = String(rec?.source || '');
    if (src === CANONICAL_APP_SOURCE || (!rec && !String(e.sourceType || '').startsWith('regimen') && !e.googleCalendarId && !e.googleTaskListId)) return 'slate-app';
    if (src === 'slate-regimen' || String(e.sourceType || '').startsWith('regimen')) return 'regimen';
    return 'providers';
  };
  const sourceVisible = (e: CalendarEvent) => !hiddenSources.includes(sourceKindOf(e));
  const handleToggleSource = (kind: string) => {
    setHiddenSources((prev) => {
      const next = prev.includes(kind) ? prev.filter((k) => k !== kind) : [...prev, kind];
      saveHiddenSources(next);
      return next;
    });
  };

  const mergedDisplayEvents = [
    ...events,
    ...regimenEvents.filter((projected) => !events.some((event) => event.id === projected.id)),
    ...visibleGoogleEvents.filter((g) => !events.some((event) => event.id === g.id) && !regimenEvents.some((event) => event.id === g.id)),
    ...visibleGoogleTasks.filter((t) => !events.some((event) => event.id === t.id) && !regimenEvents.some((event) => event.id === t.id) && !visibleGoogleEvents.some((event) => event.id === t.id)),
  ];
  const displayEvents = mergedDisplayEvents.filter(sourceVisible);
  const sourceCounts = mergedDisplayEvents.reduce((acc, e) => {
    const k = sourceKindOf(e);
    acc[k] = (acc[k] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const handleDeleteEvent = async (eventId: string): Promise<void> => {
    const existing = displayEvents.find((event) => event.id === eventId);
    if (existing?.readOnly) throw new Error('Google Calendar projection records are read-only.');
    const priorCanonical = (existing as any)?.canonicalRecord || null;
    if (priorCanonical || existing?.sourceType === CANONICAL_APP_SOURCE) {
      try {
        await deleteCanonicalEvent(eventId);
      } catch (error) {
        setCanonicalDataState('offline');
        throw error;
      }
    } else {
      throw new Error('This event is not owned by the Calendar Orchestrator.');
    }
    setEvents((prev) => prev.filter((e) => e.id !== eventId));
    setCanonicalDataState('live');
    if (!suppressSlateBridgeRef.current) {
      postSlateCalendarPacket('SLATE_CALENDAR_EVENT_DELETE', {
        id: eventId,
        reason: 'calendar-app-delete-event',
      });
    }
  };

  const handleToggleComplete = (eventId: string) => {
    const existing = displayEvents.find((event) => event.id === eventId);
    if (!existing) return;
    if (existing.readOnly) {
      // Only Regimen occurrences accept completion packets; Google/canonical
      // read-only records have no completion path.
      if (String(existing.sourceType || '').startsWith('regimen')) {
        postSlateCalendarPacket('SLATE_REGIMEN_OCCURRENCE_COMPLETE', {
          occurrenceId: existing.id,
          sourceRecordId: existing.sourceRecordId,
          date: existing.startDate,
          completed: !existing.completed,
        });
        setRegimenEvents((prev) => prev.map((event) => event.id === eventId ? { ...event, completed: !event.completed } : event));
      }
      return;
    }
    const toggledEvent = { ...existing, completed: !existing.completed };
    setEvents((prev) =>
      prev.map((e) => (e.id === eventId ? { ...e, completed: !e.completed } : e))
    );
    if (selectedEventDetail && selectedEventDetail.id === eventId) {
      setSelectedEventDetail((prev) => (prev ? { ...prev, completed: !prev.completed } : null));
    }
    if (existing.canonicalRecord || existing.sourceType === CANONICAL_APP_SOURCE) {
      updateCanonicalEvent(toggledEvent, existing.canonicalRecord || null)
        .then((record: any) => {
          if (record?.id) setEvents((prev) => prev.map((e) => (e.id === eventId ? fromCanonicalEvent(record) : e)));
        })
        .catch((err) => {
          console.warn('[CALENDAR APP] Canonical complete-toggle failed:', err);
          setCanonicalDataState('offline');
        });
    }
    if (!suppressSlateBridgeRef.current) {
      postSlateCalendarPacket('SLATE_CALENDAR_EVENT_UPSERT', {
        event: toSlateCalendarEvent(toggledEvent),
        reason: 'calendar-app-toggle-complete',
      });
    }
  };

  const handleDuplicateEvent = async (evtToDup: CalendarEvent): Promise<void> => {
    if (evtToDup.readOnly) throw new Error('Read-only projection records cannot be duplicated from this view.');
    const duplicated: CalendarEvent = {
      ...evtToDup,
      id: `evt-copy-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: `${evtToDup.title} (Copy)`,
      completed: false,
      readOnly: false,
      sourceType: CANONICAL_APP_SOURCE,
      sourceRecordId: undefined,
      googleCalendarId: undefined,
      googleCalendarSummary: undefined,
      googleEventId: undefined,
      googleAttendees: undefined,
      googleOrganizer: undefined,
      googleStatus: undefined,
      googleHtmlLink: undefined,
      googleVisibility: undefined,
      googleAvailability: undefined,
      googleTask: undefined,
      googleTaskListId: undefined,
      googleTaskListTitle: undefined,
      googleTaskId: undefined,
      googleTaskCompleted: undefined,
      scheduleId: undefined,
      scheduleRevision: undefined,
      notificationPolicy: undefined,
      activationId: undefined,
      presetId: undefined,
      canonicalRecord: undefined,
    };
    const untrustedCopy = duplicated as CalendarEvent & Record<string, unknown>;
    untrustedCopy.syncTarget = 'none';
    ['approvalId', 'approvalGrant', 'approval', 'authorization', 'authorized'].forEach((key) => delete untrustedCopy[key]);
    await handleSaveEvent(duplicated);
    setIsDetailModalOpen(false);
  };

  const handleImportEvents = useCallback((imported: CalendarEvent[]) => {
    setEvents(imported);
    saveEvents(imported);
    if (imported.some((e) => e.category === 'sport')) {
      setSelectedCategories((prev) => (prev.includes('sport') ? prev : [...prev, 'sport']));
    }
    if (!suppressSlateBridgeRef.current) {
      postSlateCalendarPacket('SLATE_CALENDAR_EVENTS_SYNC', {
        events: imported.map(toSlateCalendarEvent),
        reason: 'calendar-app-import-events',
      });
    }
    // Phase 08 — imports are upserted into the canonical store (idempotent).
    runMigration(imported).then(() => refreshCanonicalEvents());
  }, [refreshCanonicalEvents]);

  globalEvents = events;
  (window as any).__slateEvents = events;
  (window as any).__slateImportEvents = handleImportEvents;
  
  globalSetEvents = (evts: CalendarEvent[]) => {
    setEvents(evts);
    saveEvents(evts);
    if (evts.some((e) => e.category === 'sport')) {
      setSelectedCategories((prev) => (prev.includes('sport') ? prev : [...prev, 'sport']));
    }
  };
  globalSetViewMode = setViewMode;
  globalSetSelectedDate = setSelectedDate;

  useEffect(() => {
    globalEvents = events;
    (window as any).__slateEvents = events;
    (window as any).__slateImportEvents = handleImportEvents;
    globalSetEvents = (evts: CalendarEvent[]) => {
      setEvents(evts);
      saveEvents(evts);
      if (evts.some((e) => e.category === 'sport')) {
        setSelectedCategories((prev) => (prev.includes('sport') ? prev : [...prev, 'sport']));
      }
    };
    globalSetViewMode = setViewMode;
    globalSetSelectedDate = setSelectedDate;
  }, [events, handleImportEvents]);

  const handleResetSeedData = () => {
    const seed = getInitialSeedEvents();
    setEvents(seed);
    if (!suppressSlateBridgeRef.current) {
      postSlateCalendarPacket('SLATE_CALENDAR_EVENTS_SYNC', {
        events: seed.map(toSlateCalendarEvent),
        reason: 'calendar-app-reset-seed',
      });
    }
    runMigration(seed).then(() => refreshCanonicalEvents());
  };

  // Open creation modal for specific date/slot
  const handleOpenCreateForDate = (date: Date) => {
    setSelectedDate(date);
    setEventToEdit(null);
    setInitialDateForModal(date);
    setInitialTimeForModal(undefined);
    setIsCreateModalOpen(true);
    postSelectionToSlate({ selectedDate: formatDateISO(date) });
  };

  const handleOpenCreateForTimeSlot = (date: Date, time24: string) => {
    setSelectedDate(date);
    setEventToEdit(null);
    setInitialDateForModal(date);
    setInitialTimeForModal(time24);
    setIsCreateModalOpen(true);
    postSelectionToSlate({ selectedDate: formatDateISO(date) });
  };

  const [activeStackEvents, setActiveStackEvents] = useState<CalendarEvent[] | null>(null);

  const handleSelectEvent = (evt: CalendarEvent, stackEvents?: CalendarEvent[]) => {
    const selectedEvent = displayEvents.find((event) => event.id === (evt.recurringMasterId || evt.id)) || evt;
    setSelectedEventDetail(selectedEvent);
    if (stackEvents && stackEvents.length > 1) {
      setActiveStackEvents(stackEvents);
    }
    setIsDetailModalOpen(true);
    postSelectionToSlate({
      selectedDate: evt.recurrenceOccurrenceDate || selectedEvent.startDate,
      selectedEventId: selectedEvent.id,
    });
  };

  // Grid / Week Calculations
  const monthGridDays = getMonthGridDays(currentDate.getFullYear(), currentDate.getMonth());
  const weekDays = getWeekDays(selectedDate);
  let recurringFrom = formatDateISO(selectedDate);
  let recurringTo = recurringFrom;
  if (viewMode === 'month') {
    recurringFrom = monthGridDays[0].isoString;
    recurringTo = monthGridDays[monthGridDays.length - 1].isoString;
  } else if (viewMode === 'week') {
    recurringFrom = weekDays[0].isoString;
    recurringTo = weekDays[weekDays.length - 1].isoString;
  } else if (viewMode === 'year') {
    recurringFrom = `${currentDate.getFullYear()}-01-01`;
    recurringTo = `${currentDate.getFullYear()}-12-31`;
  } else if (viewMode === 'agenda') {
    const agendaFrom = new Date(selectedDate);
    agendaFrom.setDate(agendaFrom.getDate() - 30);
    const agendaTo = new Date(selectedDate);
    agendaTo.setDate(agendaTo.getDate() + 365);
    recurringFrom = formatDateISO(agendaFrom);
    recurringTo = formatDateISO(agendaTo);
  }
  const filteredEvents = expandRecurringEvents(displayEvents, recurringFrom, recurringTo)
    .filter((event) => selectedCategories.includes(event.category));

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 dark:bg-[#0A0A0A] text-slate-900 dark:text-[#F0F0F0] font-sans transition-colors selection:bg-indigo-600 selection:text-white">
      {/* Top Header Bar */}
      <Header
        currentDate={currentDate}
        viewMode={viewMode}
        densityMode={densityMode}
        searchQuery={searchQuery}
        isDarkMode={isDarkMode}
        notificationPermissionState={notificationManager.permissionState}
        activeNotificationCount={notificationManager.activeToasts.length}
        onViewModeChange={setViewMode}
        onDensityModeChange={setDensityMode}
        onSearchChange={setSearchQuery}
        onNavigate={handleNavigate}
        onOpenCreateModal={() => {
          setEventToEdit(null);
          setInitialDateForModal(selectedDate);
          setInitialTimeForModal(undefined);
          setIsCreateModalOpen(true);
        }}
        onOpenAIQuickAdd={() => setIsAIQuickAddOpen(true)}
        onOpenExportImport={() => setIsExportImportOpen(true)}
        onToggleTheme={() => setIsDarkMode((prev) => !prev)}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
        onOpenNotificationPanel={() => setIsNotificationPanelOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Main Content Area: Sidebar + Calendar View Stage */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden p-3 gap-3">
        {/* Left Control Sidebar */}
        <Sidebar
          selectedDate={selectedDate}
          currentDate={currentDate}
          events={filteredEvents}
          selectedCategories={selectedCategories}
          onSelectDate={(d) => {
            setSelectedDate(d);
            setCurrentDate(d);
          }}
          onNavigateMonth={handleNavigateMonth}
          onToggleCategory={handleToggleCategory}
          onSelectAllCategories={handleSelectAllCategories}
          onSelectEvent={handleSelectEvent}
          googleCalendars={googleCalendars}
          googleEvents={visibleGoogleEvents}
          hiddenGoogleCalendars={hiddenGoogleCalendars}
          onToggleGoogleCalendar={handleToggleGoogleCalendar}
          googleSyncState={googleSyncState}
          onSyncGoogle={() => { refreshGoogleProjection(); fetch('/api/calendar/google-sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }).then(() => window.setTimeout(refreshGoogleProjection, 4000)); }}
          googleTaskLists={googleTaskLists}
          googleTasks={visibleGoogleTasks}
          hiddenGoogleTaskLists={hiddenGoogleTaskLists}
          onToggleGoogleTaskList={handleToggleGoogleTaskList}
          onSyncGoogleTasks={() => { refreshGoogleTasks(); fetch('/api/google-tasks/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }).then(() => window.setTimeout(refreshGoogleTasks, 4000)); }}
          hiddenSources={hiddenSources}
          onToggleSource={handleToggleSource}
          sourceCounts={sourceCounts}
        />

        {/* Calendar View Stage */}
        <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
          {viewMode === 'month' && (
            <MonthView
              gridDays={monthGridDays}
              selectedDate={selectedDate}
              events={filteredEvents}
              densityMode={densityMode}
              onSelectDate={(d) => setSelectedDate(d)}
              onDoubleClickDay={handleOpenCreateForDate}
              onSelectEvent={handleSelectEvent}
              onOpenCreateForDate={handleOpenCreateForDate}
            />
          )}

          {viewMode === 'week' && (
            <WeekView
              weekDays={weekDays}
              selectedDate={selectedDate}
              events={filteredEvents}
              onSelectDate={(d) => setSelectedDate(d)}
              onSelectEvent={handleSelectEvent}
              onOpenCreateForTimeSlot={handleOpenCreateForTimeSlot}
              onMoveEvent={(eventId, date, hour) => { void handleMoveEvent(eventId, date, hour); }}
              onResizeEvent={(eventId, deltaMinutes) => { void handleResizeEvent(eventId, deltaMinutes); }}
            />
          )}

          {viewMode === 'day' && (
            <DayView
              selectedDate={selectedDate}
              events={filteredEvents}
              onSelectEvent={handleSelectEvent}
              onOpenCreateForTimeSlot={handleOpenCreateForTimeSlot}
              onMoveEvent={(eventId, date, hour) => { void handleMoveEvent(eventId, date, hour); }}
              onResizeEvent={(eventId, deltaMinutes) => { void handleResizeEvent(eventId, deltaMinutes); }}
            />
          )}

          {viewMode === 'agenda' && (
            <AgendaView
              events={filteredEvents}
              searchQuery={searchQuery}
              selectedCategories={selectedCategories}
              onSelectEvent={handleSelectEvent}
              onToggleComplete={handleToggleComplete}
              onOpenCreateModal={() => {
                setEventToEdit(null);
                setInitialDateForModal(selectedDate);
                setIsCreateModalOpen(true);
              }}
            />
          )}

          {viewMode === 'year' && (
            <YearView
              year={currentDate.getFullYear()}
              events={filteredEvents}
              onSelectMonth={(monthIdx) => {
                const newCurr = new Date(currentDate.getFullYear(), monthIdx, 1);
                setCurrentDate(newCurr);
                setSelectedDate(newCurr);
                setViewMode('month');
              }}
              onSelectDate={(d) => {
                setSelectedDate(d);
                setCurrentDate(d);
                setViewMode('day');
              }}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <EventModal
        isOpen={isCreateModalOpen}
        eventToEdit={eventToEdit}
        initialDate={initialDateForModal}
        initialTime={initialTimeForModal}
        onClose={() => setIsCreateModalOpen(false)}
        onSave={handleSaveEvent}
        onDelete={handleDeleteEvent}
      />

      <EventDetailModal
        isOpen={isDetailModalOpen}
        event={selectedEventDetail}
        dataState={
          selectedEventDetail?.googleTask
            ? googleTaskProjectionState
            : selectedEventDetail?.googleCalendarId
              ? googleProjectionState
              : canonicalDataState
        }
        onClose={() => {
          setIsDetailModalOpen(false);
          setActiveStackEvents(null);
        }}
        onEdit={(evt) => {
          setEventToEdit(evt);
          setIsCreateModalOpen(true);
        }}
        onDuplicate={handleDuplicateEvent}
        onDelete={handleDeleteEvent}
        onToggleComplete={handleToggleComplete}
        onBackToStack={
          activeStackEvents && activeStackEvents.length > 1
            ? () => {
                setIsDetailModalOpen(false);
              }
            : undefined
        }
        stackCount={activeStackEvents?.length}
      />

      <AIQuickAddModal
        isOpen={isAIQuickAddOpen}
        referenceDate={selectedDate}
        onClose={() => setIsAIQuickAddOpen(false)}
        onAddEvent={handleSaveEvent}
      />

      <ExportImportModal
        isOpen={isExportImportOpen}
        events={events}
        onClose={() => setIsExportImportOpen(false)}
        onImportEvents={handleImportEvents}
        onResetSeedData={handleResetSeedData}
      />

      <KeyboardShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />

      <NotificationPanel
        isOpen={isNotificationPanelOpen}
        onClose={() => setIsNotificationPanelOpen(false)}
        permissionState={notificationManager.permissionState}
        soundEnabled={notificationManager.soundEnabled}
        onRequestPermission={notificationManager.requestPermission}
        onToggleSound={notificationManager.toggleSound}
        onSendTestNotification={notificationManager.sendTestNotification}
        history={notificationManager.history}
      />

      <NotificationToastContainer
        toasts={notificationManager.activeToasts}
        onDismiss={notificationManager.dismissToast}
        onSnooze={notificationManager.snoozeToast}
        onSelectEvent={handleSelectEvent}
      />

      <SchedulingSettingsOverlay
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}
