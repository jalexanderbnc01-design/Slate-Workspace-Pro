import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  CheckCircle2,
  Clock,
  Calendar as CalendarIcon,
  MapPin,
  Tag,
  RefreshCw,
  Lock,
  Cloud,
  Layers
} from 'lucide-react';
import { CategoryType, CalendarEvent } from '../types';
import { GoogleCalendarInfo } from '../utils/googleEvents';
import { CATEGORIES } from '../data/categoriesAndSeed';
import {
  MONTH_NAMES,
  DAY_NAMES_SHORT,
  getMonthGridDays,
  isSameDay,
  formatDateISO,
  formatDisplayTime
} from '../utils/dateUtils';

interface SidebarProps {
  selectedDate: Date;
  currentDate: Date;
  events: CalendarEvent[];
  selectedCategories: CategoryType[];
  onSelectDate: (date: Date) => void;
  onNavigateMonth: (delta: number) => void;
  onToggleCategory: (cat: CategoryType) => void;
  onSelectAllCategories: () => void;
  onSelectEvent: (event: CalendarEvent) => void;
  googleCalendars?: GoogleCalendarInfo[];
  googleEvents?: CalendarEvent[];
  hiddenGoogleCalendars?: string[];
  onToggleGoogleCalendar?: (calendarId: string) => void;
  googleSyncState?: { lastRunAt?: string | null; eventCount?: number } | null;
  onSyncGoogle?: () => void;
  googleTaskLists?: Array<{ id: string; title: string; pendingCount?: number | null; completedCount?: number | null }>;
  googleTasks?: CalendarEvent[];
  hiddenGoogleTaskLists?: string[];
  onToggleGoogleTaskList?: (taskListId: string) => void;
  onSyncGoogleTasks?: () => void;
  hiddenSources?: string[];
  onToggleSource?: (kind: string) => void;
  sourceCounts?: Record<string, number>;
}

export const Sidebar: React.FC<SidebarProps> = ({
  selectedDate,
  currentDate,
  events,
  selectedCategories,
  onSelectDate,
  onNavigateMonth,
  onToggleCategory,
  onSelectAllCategories,
  onSelectEvent,
  googleCalendars = [],
  googleEvents = [],
  hiddenGoogleCalendars = [],
  onToggleGoogleCalendar,
  googleSyncState,
  onSyncGoogle,
  googleTaskLists = [],
  googleTasks = [],
  hiddenGoogleTaskLists = [],
  onToggleGoogleTaskList,
  onSyncGoogleTasks,
  hiddenSources = [],
  onToggleSource,
  sourceCounts = {},
}) => {
  const miniGridDays = getMonthGridDays(currentDate.getFullYear(), currentDate.getMonth());
  const selectedDateISO = formatDateISO(selectedDate);

  // Filter events for selected date
  const dayEvents = events.filter((e) => e.startDate === selectedDateISO);

  // Counts by category
  const categoryCounts = Object.keys(CATEGORIES).reduce((acc, catKey) => {
    acc[catKey as CategoryType] = events.filter((e) => e.category === catKey).length;
    return acc;
  }, {} as Record<CategoryType, number>);

  const allSelected = Object.keys(CATEGORIES).length === selectedCategories.length;

  // Per-calendar event counts for the Google section.
  const googleCounts = googleEvents.reduce((acc, e) => {
    const id = e.googleCalendarId || '';
    if (id) acc[id] = (acc[id] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  const visibleGoogleCalendars = googleCalendars.filter((c) => !c.hidden);
  const googleTaskCounts = googleTasks.reduce((acc, t) => {
    const id = t.googleTaskListId || '';
    if (id) acc[id] = (acc[id] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <aside className="w-full lg:w-72 flex-shrink-0 border-r border-slate-200 dark:border-[#1F1F1F] bg-slate-50/50 dark:bg-[#0E0E0E] p-4 space-y-6 overflow-y-auto">
      {/* Mini Calendar Widget */}
      <div className="bg-white dark:bg-[#0E0E0E] p-3.5 rounded-2xl border border-slate-200/80 dark:border-[#1F1F1F]">
        <div className="flex items-center justify-between mb-3 px-1">
          <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500 dark:text-[#555]">
            {MONTH_NAMES[currentDate.getMonth()]} {currentDate.getFullYear()}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => onNavigateMonth(-1)}
              className="p-1 hover:bg-slate-100 dark:hover:bg-[#1A1A1A] text-slate-500 dark:text-[#555] hover:text-slate-900 dark:hover:text-white rounded-lg transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onNavigateMonth(1)}
              className="p-1 hover:bg-slate-100 dark:hover:bg-[#1A1A1A] text-slate-500 dark:text-[#555] hover:text-slate-900 dark:hover:text-white rounded-lg transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Mini Grid Headers */}
        <div className="grid grid-cols-7 text-center mb-1 text-[10px] font-medium text-slate-400 dark:text-[#444]">
          {DAY_NAMES_SHORT.map((day) => (
            <div key={day} className="py-1">
              {day.charAt(0)}
            </div>
          ))}
        </div>

        {/* Mini Grid Cells */}
        <div className="grid grid-cols-7 text-center gap-1">
          {miniGridDays.map((dayObj, index) => {
            const isSelected = isSameDay(dayObj.date, selectedDate);
            const hasEvents = events.some((e) => e.startDate === dayObj.isoString);

            return (
              <button
                key={index}
                onClick={() => onSelectDate(dayObj.date)}
                className={`h-7 w-full text-xs font-medium rounded-lg flex items-center justify-center relative transition-all ${
                  !dayObj.isCurrentMonth
                    ? 'text-slate-300 dark:text-[#222]'
                    : isSelected
                    ? 'bg-indigo-600 text-white font-bold shadow-[0_0_12px_rgba(79,70,229,0.5)]'
                    : dayObj.isToday
                    ? 'border border-indigo-500 text-indigo-600 dark:text-indigo-400 font-bold'
                    : 'text-slate-700 dark:text-white hover:bg-slate-100 dark:hover:bg-[#1F1F1F]'
                }`}
              >
                <span>{dayObj.date.getDate()}</span>
                {hasEvents && !isSelected && (
                  <span className="absolute bottom-0.5 w-1 h-1 bg-indigo-500 rounded-full shadow-[0_0_6px_rgba(99,102,241,0.8)]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Categories Filter Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500 dark:text-[#555]">
            <Filter className="w-3 h-3 text-slate-400 dark:text-[#555]" />
            <span>Calendars</span>
          </div>
          <button
            onClick={onSelectAllCategories}
            className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            {allSelected ? 'Clear All' : 'Select All'}
          </button>
        </div>

        <div className="space-y-1.5">
          {(Object.keys(CATEGORIES) as CategoryType[]).map((catKey) => {
            const cat = CATEGORIES[catKey];
            const isChecked = selectedCategories.includes(catKey);
            const count = categoryCounts[catKey] || 0;

            return (
              <label
                key={catKey}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-xl hover:bg-white dark:hover:bg-[#141414] text-xs font-medium cursor-pointer group transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => onToggleCategory(catKey)}
                    className="rounded border-slate-300 dark:border-[#333] text-indigo-600 focus:ring-indigo-500/20"
                  />
                  <span className={`w-2 h-2 rounded-full ${cat.dotClass} shadow-[0_0_8px_rgba(99,102,241,0.5)]`} />
                  <span className="text-slate-700 dark:text-[#AAA] group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                    {cat.name}
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-slate-400 dark:text-[#555] bg-slate-200/60 dark:bg-[#1A1A1A] px-1.5 py-0.5 rounded-md">
                  {count}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Google Calendars — live projection of the orchestrator read-model */}
      {visibleGoogleCalendars.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500 dark:text-[#555]">
              <Cloud className="w-3 h-3 text-slate-400 dark:text-[#555]" />
              <span>Google Calendars</span>
            </div>
            {onSyncGoogle && (
              <button
                onClick={onSyncGoogle}
                title="Sync Google Calendar now"
                className="p-1 hover:bg-slate-100 dark:hover:bg-[#1A1A1A] text-slate-400 dark:text-[#555] hover:text-indigo-500 rounded-lg transition-colors"
              >
                <RefreshCw className="w-3 h-3" />
              </button>
            )}
          </div>
          {googleSyncState?.lastRunAt && (
            <div className="px-1 text-[10px] text-slate-400 dark:text-[#555]">
              Synced {new Date(googleSyncState.lastRunAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
              {typeof googleSyncState.eventCount === 'number' ? ` · ${googleSyncState.eventCount} events` : ''}
            </div>
          )}
          <div className="space-y-1.5">
            {visibleGoogleCalendars.map((cal) => {
              const isVisible = !hiddenGoogleCalendars.includes(cal.id);
              const count = googleCounts[cal.id] || 0;
              const isReadOnly = cal.accessRole === 'reader' || cal.accessRole === 'freeBusyReader';
              return (
                <label
                  key={cal.id}
                  className="flex items-center justify-between px-2.5 py-1.5 rounded-xl hover:bg-white dark:hover:bg-[#141414] text-xs font-medium cursor-pointer group transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={isVisible}
                      onChange={() => onToggleGoogleCalendar?.(cal.id)}
                      className="rounded border-slate-300 dark:border-[#333] text-indigo-600 focus:ring-indigo-500/20"
                    />
                    <span
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ backgroundColor: cal.backgroundColor || '#6366f1' }}
                    />
                    <span className="text-slate-700 dark:text-[#AAA] group-hover:text-slate-900 dark:group-hover:text-white transition-colors truncate">
                      {cal.summary || cal.id}
                    </span>
                    {isReadOnly && <Lock className="w-3 h-3 text-slate-400 dark:text-[#555] flex-shrink-0" />}
                  </div>
                  <span className="text-[10px] font-semibold text-slate-400 dark:text-[#555] bg-slate-200/60 dark:bg-[#1A1A1A] px-1.5 py-0.5 rounded-md flex-shrink-0">
                    {count}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Google Tasks — due-date markers only; tasks without due dates stay in the task workspace */}
      {googleTaskLists.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500 dark:text-[#555]">
              <CheckCircle2 className="w-3 h-3 text-sky-500" />
              <span>Google Tasks</span>
            </div>
            {onSyncGoogleTasks && (
              <button
                onClick={onSyncGoogleTasks}
                title="Sync Google Tasks now"
                className="p-1 hover:bg-slate-100 dark:hover:bg-[#1A1A1A] text-slate-400 dark:text-[#555] hover:text-sky-500 rounded-lg transition-colors"
              >
                <RefreshCw className="w-3 h-3" />
              </button>
            )}
          </div>
          <div className="space-y-1.5">
            {googleTaskLists.map((tl) => {
              const isVisible = !hiddenGoogleTaskLists.includes(tl.id);
              const dueCount = googleTaskCounts[tl.id] || 0;
              return (
                <label
                  key={tl.id}
                  className="flex items-center justify-between px-2.5 py-1.5 rounded-xl hover:bg-white dark:hover:bg-[#141414] text-xs font-medium cursor-pointer group transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={isVisible}
                      onChange={() => onToggleGoogleTaskList?.(tl.id)}
                      className="rounded border-slate-300 dark:border-[#333] text-sky-500 focus:ring-sky-500/20"
                    />
                    <span className="w-2 h-2 rounded-full flex-shrink-0 bg-sky-500" />
                    <span className="text-slate-700 dark:text-[#AAA] group-hover:text-slate-900 dark:group-hover:text-white transition-colors truncate">
                      {tl.title || tl.id}
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold text-slate-400 dark:text-[#555] bg-slate-200/60 dark:bg-[#1A1A1A] px-1.5 py-0.5 rounded-md flex-shrink-0">
                    {dueCount}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Record Sources — Slate-owned, Regimen, and provider feeds.
          Display visibility only; does not affect conflict detection. */}
      <div className="space-y-3">
        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500 dark:text-[#555]">
          <Layers className="w-3 h-3 text-slate-400 dark:text-[#555]" />
          <span>Sources</span>
        </div>
        <div className="space-y-1.5">
          {[
            { kind: 'slate-app', label: 'Slate Events', dot: 'bg-indigo-500' },
            { kind: 'regimen', label: 'Regimen Blocks', dot: 'bg-emerald-500' },
            { kind: 'providers', label: 'Provider Feeds', dot: 'bg-amber-500' },
          ].map(({ kind, label, dot }) => {
            const isVisible = !hiddenSources.includes(kind);
            const count = sourceCounts[kind] || 0;
            return (
              <label
                key={kind}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-xl hover:bg-white dark:hover:bg-[#141414] text-xs font-medium cursor-pointer group transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={isVisible}
                    onChange={() => onToggleSource?.(kind)}
                    className="rounded border-slate-300 dark:border-[#333] text-indigo-600 focus:ring-indigo-500/20"
                  />
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${dot}`} />
                  <span className="text-slate-700 dark:text-[#AAA] group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                    {label}
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-slate-400 dark:text-[#555] bg-slate-200/60 dark:bg-[#1A1A1A] px-1.5 py-0.5 rounded-md">
                  {count}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Selected Date Schedule Preview */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-700 dark:text-[#AAA]">
            {selectedDate.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
          </h3>
          <span className="text-[11px] font-medium text-slate-400 dark:text-[#555]">
            {dayEvents.length} {dayEvents.length === 1 ? 'event' : 'events'}
          </span>
        </div>

        <div className="space-y-2">
          {dayEvents.length === 0 ? (
            <div className="p-4 text-center border border-dashed border-slate-200 dark:border-[#1F1F1F] rounded-2xl bg-white/40 dark:bg-[#141414]/40 text-slate-400 dark:text-[#555] text-xs">
              <CalendarIcon className="w-5 h-5 mx-auto mb-1 opacity-50" />
              <span>No events scheduled</span>
            </div>
          ) : (
            dayEvents.map((event) => {
              const cat = CATEGORIES[event.category] || CATEGORIES.other;
              return (
                <div
                  key={event.id}
                  onClick={() => onSelectEvent(event)}
                  className={`p-3 rounded-xl border ${cat.borderClass} ${cat.bgClass} hover:shadow-xs cursor-pointer transition-all space-y-1.5`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-bold ${cat.textClass} truncate`}>
                      {event.title}
                    </span>
                    {event.completed && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                    <Clock className="w-3 h-3 text-slate-400 dark:text-[#555]" />
                    <span>
                      {event.isAllDay ? 'All Day' : `${formatDisplayTime(event.startTime)} - ${formatDisplayTime(event.endTime)}`}
                    </span>
                  </div>

                  {event.location && (
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-[#666] truncate">
                      <MapPin className="w-3 h-3 text-slate-400 dark:text-[#555] flex-shrink-0" />
                      <span className="truncate">{event.location}</span>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </aside>
  );
};
