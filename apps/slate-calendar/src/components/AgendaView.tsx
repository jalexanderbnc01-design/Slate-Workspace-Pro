import React from 'react';
import {
  CalendarEvent,
  CategoryType
} from '../types';
import { CATEGORIES } from '../data/categoriesAndSeed';
import {
  formatDateISO,
  formatDisplayTime,
  parseDateISO
} from '../utils/dateUtils';
import {
  Clock,
  MapPin,
  CheckCircle2,
  Circle,
  Repeat,
  AlertCircle,
  Calendar as CalendarIcon,
  Search
} from 'lucide-react';

interface AgendaViewProps {
  events: CalendarEvent[];
  searchQuery: string;
  selectedCategories: CategoryType[];
  onSelectEvent: (event: CalendarEvent) => void;
  onToggleComplete: (eventId: string) => void;
  onOpenCreateModal: () => void;
}

export const AgendaView: React.FC<AgendaViewProps> = ({
  events,
  searchQuery,
  selectedCategories,
  onSelectEvent,
  onToggleComplete,
  onOpenCreateModal,
}) => {
  const today = new Date();
  const todayISO = formatDateISO(today);

  // Filter events by search query and category
  const filteredEvents = events.filter((evt) => {
    const matchesCategory = selectedCategories.includes(evt.category);
    if (!matchesCategory) return false;

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      evt.title.toLowerCase().includes(q) ||
      (evt.description && evt.description.toLowerCase().includes(q)) ||
      (evt.location && evt.location.toLowerCase().includes(q)) ||
      evt.category.toLowerCase().includes(q)
    );
  });

  // Group events by startDate
  const groupedEvents: Record<string, CalendarEvent[]> = {};
  filteredEvents
    .sort((a, b) => {
      if (a.startDate !== b.startDate) return a.startDate.localeCompare(b.startDate);
      return (a.startTime || '').localeCompare(b.startTime || '');
    })
    .forEach((evt) => {
      if (!groupedEvents[evt.startDate]) {
        groupedEvents[evt.startDate] = [];
      }
      groupedEvents[evt.startDate].push(evt);
    });

  const sortedDates = Object.keys(groupedEvents);

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-2xl shadow-2xs">
      {/* Header Bar */}
      <div className="p-4 border-b border-slate-200 dark:border-[#1F1F1F] bg-slate-50/80 dark:bg-[#0E0E0E] flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Agenda & Schedule
          </h2>
          <p className="text-xs text-slate-500 dark:text-[#555]">
            {filteredEvents.length} total events matching current view
          </p>
        </div>

        <button
          onClick={onOpenCreateModal}
          className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-[0_0_12px_rgba(79,70,229,0.3)] transition-all"
        >
          + Add Event
        </button>
      </div>

      {/* Agenda Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {sortedDates.length === 0 ? (
          <div className="py-16 text-center text-slate-400 dark:text-[#555] space-y-2">
            <Search className="w-8 h-8 mx-auto opacity-40" />
            <p className="text-sm font-semibold text-slate-700 dark:text-[#AAA]">No events found matching your criteria.</p>
            <p className="text-xs">Try adjusting search query or category filters.</p>
          </div>
        ) : (
          sortedDates.map((dateIso) => {
            const dateObj = parseDateISO(dateIso);
            const isToday = dateIso === todayISO;
            const dayEvts = groupedEvents[dateIso];

            return (
              <div key={dateIso} className="space-y-3">
                {/* Date Group Header */}
                <div className="sticky top-0 z-10 bg-white/95 dark:bg-[#0A0A0A]/95 backdrop-blur-xs py-1.5 border-b border-slate-200 dark:border-[#1F1F1F] flex items-center justify-between">
                  <div className="flex items-baseline gap-2">
                    <span
                      className={`text-sm font-extrabold ${
                        isToday ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {isToday
                        ? 'Today, '
                        : dateObj.toLocaleDateString(undefined, { weekday: 'short' }) + ', '}
                      {dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-400 dark:text-[#555] bg-slate-100 dark:bg-[#1A1A1A] px-2 py-0.5 rounded-md">
                    {dayEvts.length} {dayEvts.length === 1 ? 'event' : 'events'}
                  </span>
                </div>

                {/* Day Events Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {dayEvts.map((evt) => {
                    const cat = CATEGORIES[evt.category] || CATEGORIES.other;

                    return (
                      <div
                        key={evt.id}
                        onClick={() => onSelectEvent(evt)}
                        className={`p-4 rounded-2xl border ${cat.borderClass} bg-white dark:bg-[#141414] hover:shadow-md transition-all cursor-pointer space-y-2.5 relative group`}
                      >
                        {/* Title & Category Badge */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleComplete(evt.recurringMasterId || evt.id);
                              }}
                              className="mt-0.5 text-slate-400 dark:text-[#555] hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                              title="Toggle completed"
                            >
                              {evt.completed ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                              ) : (
                                <Circle className="w-4 h-4" />
                              )}
                            </button>

                            <div>
                              <h3
                                className={`text-sm font-bold text-slate-900 dark:text-[#F0F0F0] ${
                                  evt.completed ? 'line-through text-slate-400 dark:text-[#555]' : ''
                                }`}
                              >
                                {evt.title}
                              </h3>
                              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-[#AAA] mt-0.5">
                                <Clock className="w-3.5 h-3.5 text-slate-400 dark:text-[#555]" />
                                <span>
                                  {evt.isAllDay
                                    ? 'All Day'
                                    : `${formatDisplayTime(evt.startTime)} - ${formatDisplayTime(evt.endTime)}`}
                                </span>
                              </div>
                            </div>
                          </div>

                          <span
                            className={`px-2.5 py-1 text-[10px] font-extrabold uppercase rounded-lg border flex-shrink-0 ${cat.bgClass} ${cat.borderClass} ${cat.textClass}`}
                          >
                            {cat.name}
                          </span>
                        </div>

                        {/* Description */}
                        {evt.description && (
                          <p className="text-xs text-slate-600 dark:text-[#AAA] line-clamp-2 bg-slate-50 dark:bg-[#0E0E0E] p-2 rounded-xl">
                            {evt.description}
                          </p>
                        )}

                        {/* Meta Footer (Location, Recurrence, Priority) */}
                        <div className="flex items-center flex-wrap gap-3 text-xs text-slate-500 dark:text-[#666] pt-1 border-t border-slate-100 dark:border-[#1F1F1F]">
                          {evt.location && (
                            <div className="flex items-center gap-1 truncate max-w-[200px]">
                              <MapPin className="w-3.5 h-3.5 text-slate-400 dark:text-[#555] flex-shrink-0" />
                              <span className="truncate">{evt.location}</span>
                            </div>
                          )}

                          {evt.recurrence && evt.recurrence !== 'none' && (
                            <div className="flex items-center gap-1 text-purple-600 dark:text-purple-400 font-medium capitalize">
                              <Repeat className="w-3.5 h-3.5" />
                              <span>{evt.recurrence}</span>
                            </div>
                          )}

                          {evt.priority === 'high' && (
                            <div className="flex items-center gap-1 text-rose-600 dark:text-rose-400 font-semibold text-[10px] uppercase bg-rose-50 dark:bg-rose-950/40 px-1.5 py-0.5 rounded-md">
                              <AlertCircle className="w-3 h-3" />
                              <span>High Priority</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
