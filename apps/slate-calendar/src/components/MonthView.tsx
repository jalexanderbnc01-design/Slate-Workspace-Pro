import React, { useState } from 'react';
import { Plus, Check } from 'lucide-react';
import { CalendarEvent, DensityMode, DayInfo } from '../types';
import { CATEGORIES } from '../data/categoriesAndSeed';
import { DAY_NAMES_SHORT, formatDisplayTime, isSameDay } from '../utils/dateUtils';
import { CalendarEventOverflowPopup } from './CalendarEventOverflowPopup';

interface MonthViewProps {
  gridDays: DayInfo[];
  selectedDate: Date;
  events: CalendarEvent[];
  densityMode: DensityMode;
  onSelectDate: (date: Date) => void;
  onDoubleClickDay: (date: Date) => void;
  onSelectEvent: (event: CalendarEvent, stackEvents?: CalendarEvent[]) => void;
  onOpenCreateForDate: (date: Date) => void;
}

export const MonthView: React.FC<MonthViewProps> = ({
  gridDays,
  selectedDate,
  events,
  densityMode,
  onSelectDate,
  onDoubleClickDay,
  onSelectEvent,
  onOpenCreateForDate,
}) => {
  // Density height classes
  const cellMinHeight = {
    compact: 'min-h-[85px] sm:min-h-[100px]',
    standard: 'min-h-[110px] sm:min-h-[130px]',
    expanded: 'min-h-[135px] sm:min-h-[160px]',
  }[densityMode];

  const maxVisibleEvents = {
    compact: 2,
    standard: 3,
    expanded: 4,
  }[densityMode];

  // Active Overflow Popup State
  const [popupState, setPopupState] = useState<{
    isOpen: boolean;
    title: string;
    dateStr: string;
    events: CalendarEvent[];
    anchorRect?: { top: number; left: number; width: number; height: number } | null;
  }>({
    isOpen: false,
    title: '',
    dateStr: '',
    events: [],
    anchorRect: null,
  });

  (window as any).__slateSetOverflowPopup = (isOpen: boolean, popupEvents: CalendarEvent[]) => {
    console.log('[MONTH VIEW] __slateSetOverflowPopup called:', isOpen, popupEvents.length);
    setPopupState({
      isOpen,
      title: `EVENTS FOR ${selectedDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`,
      dateStr: selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }),
      events: popupEvents,
      anchorRect: null,
    });
  };

  console.log('[MONTH VIEW RENDER]', { gridDaysCount: gridDays.length, firstDay: gridDays[0]?.isoString, eventsCount: events.length, popupState });
  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-2xl shadow-2xs relative">
      {/* Weekday Header Row */}
      <div className="grid grid-cols-7 border-b border-slate-200 dark:border-[#1F1F1F] bg-slate-50/80 dark:bg-[#0E0E0E] text-slate-500 dark:text-[#555] font-semibold text-xs py-2.5 text-center">
        {DAY_NAMES_SHORT.map((dayName, idx) => (
          <div key={dayName} className={idx === 0 || idx === 6 ? 'text-slate-400 dark:text-[#444]' : ''}>
            {dayName}
          </div>
        ))}
      </div>

      {/* Month Grid */}
      <div className="flex-1 grid grid-cols-7 auto-rows-fr divide-x divide-y divide-slate-200 dark:divide-[#1F1F1F] overflow-y-auto border-l border-slate-200 dark:border-[#1F1F1F]">
        {gridDays.map((dayObj) => {
          const isSelected = isSameDay(dayObj.date, selectedDate);
          const dayEvents = events.filter((e) => e.startDate <= dayObj.isoString && e.endDate >= dayObj.isoString);

          const visibleEvents = dayEvents.slice(0, maxVisibleEvents);
          const overflowCount = dayEvents.length - maxVisibleEvents;

          return (
            <div
              key={dayObj.isoString}
              onClick={() => onSelectDate(dayObj.date)}
              onDoubleClick={() => onDoubleClickDay(dayObj.date)}
              className={`p-1.5 flex flex-col justify-between relative group transition-colors cursor-pointer ${cellMinHeight} ${
                !dayObj.isCurrentMonth
                  ? 'bg-slate-50/40 dark:bg-[#0A0A0A] text-slate-400 dark:text-[#222]'
                  : isSelected
                  ? 'bg-indigo-50/50 dark:bg-[#161616]/60'
                  : 'hover:bg-slate-50/80 dark:hover:bg-[#111]'
              }`}
            >
              {dayObj.isToday && (
                <div className="absolute inset-0 border-2 border-indigo-500/50 pointer-events-none rounded-sm" />
              )}

              {/* Day Cell Header */}
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1">
                  <span
                    className={`w-6 h-6 flex items-center justify-center text-xs font-semibold rounded-full transition-all ${
                      dayObj.isToday
                        ? 'bg-indigo-600 text-white font-bold shadow-[0_0_10px_rgba(79,70,229,0.5)]'
                        : isSelected
                        ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 font-bold'
                        : dayObj.isCurrentMonth
                        ? 'text-slate-700 dark:text-[#888]'
                        : 'text-slate-400 dark:text-[#333]'
                    }`}
                  >
                    {dayObj.date.getDate()}
                  </span>
                </div>

                {/* Quick Add Plus button on hover */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenCreateForDate(dayObj.date);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:bg-slate-200 dark:hover:bg-[#222] text-slate-500 dark:text-[#555] hover:text-slate-900 dark:hover:text-white rounded-md transition-all"
                  title="Add event to this date"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Event Cards List */}
              <div className="flex-1 space-y-1 overflow-hidden">
                {visibleEvents.map((event) => {
                  const cat = CATEGORIES[event.category] || CATEGORIES.other;

                  return (
                    <div
                      key={event.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectEvent(event);
                      }}
                      className={`px-2 py-1 rounded-md text-[10px] font-medium border truncate flex items-center justify-between gap-1 transition-all leading-tight ${cat.bgClass} ${cat.borderClass} ${cat.textClass}`}
                      title={`${event.title} (${event.isAllDay ? 'All Day' : formatDisplayTime(event.startTime)})`}
                    >
                      <div className="flex items-center gap-1 min-w-0">
                        <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${cat.dotClass}`} />
                        <span className="truncate">{event.title}</span>
                      </div>
                      {!event.isAllDay && densityMode !== 'compact' && (
                        <span className="text-[9px] opacity-75 flex-shrink-0">
                          {formatDisplayTime(event.startTime)}
                        </span>
                      )}
                      {event.completed && (
                        <Check className="w-3 h-3 text-emerald-500 flex-shrink-0" />
                      )}
                    </div>
                  );
                })}

                {/* Shared Overflow Popup Trigger */}
                {overflowCount > 0 && (
                  <div
                    data-stack-box="true"
                    data-overflow-trigger="true"
                    data-event-count={dayEvents.length}
                    onClick={(e) => {
                      e.stopPropagation();
                      setPopupState({
                        isOpen: true,
                        title: `EVENTS FOR ${dayObj.date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`,
                        dateStr: dayObj.date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }),
                        events: dayEvents,
                        anchorRect: null,
                      });
                    }}
                    className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline px-1 py-0.5 rounded hover:bg-indigo-50 dark:hover:bg-[#1F1F1F] w-max cursor-pointer transition-colors"
                  >
                    +{overflowCount} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Shared Overflow Popup */}
      <CalendarEventOverflowPopup
        isOpen={popupState.isOpen}
        title={popupState.title}
        dateStr={popupState.dateStr}
        events={popupState.events}
        anchorRect={popupState.anchorRect}
        onClose={() => setPopupState((prev) => ({ ...prev, isOpen: false }))}
        onSelectEvent={(evt) => onSelectEvent(evt, popupState.events)}
      />
    </div>
  );
};
