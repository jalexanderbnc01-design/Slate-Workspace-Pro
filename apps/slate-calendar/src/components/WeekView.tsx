import React, { useRef, useEffect, useState } from 'react';
import { CalendarEvent, DayInfo } from '../types';
import { CATEGORIES } from '../data/categoriesAndSeed';
import {
  DAY_NAMES_SHORT,
  formatDisplayTime,
  calculateDurationMinutes,
  isSameDay
} from '../utils/dateUtils';
import { clusterOverlappingEvents, eventsForCalendarDay, getClusterSummary, timeToMinutes } from '../utils/eventLayoutUtils';
import { CalendarEventOverflowPopup } from './CalendarEventOverflowPopup';
import { EventResizeHandle } from './EventResizeHandle';

interface WeekViewProps {
  weekDays: DayInfo[];
  selectedDate: Date;
  events: CalendarEvent[];
  onSelectDate: (date: Date) => void;
  onSelectEvent: (event: CalendarEvent, stackEvents?: CalendarEvent[]) => void;
  onOpenCreateForTimeSlot: (date: Date, time24: string) => void;
  onMoveEvent: (eventId: string, date: Date, hour: number) => void;
  onResizeEvent: (eventId: string, deltaMinutes: number) => void;
}

const HOURS = Array.from({ length: 16 }, (_, i) => i + 7); // 7:00 AM to 10:00 PM (22:00)

export const WeekView: React.FC<WeekViewProps> = ({
  weekDays,
  selectedDate,
  events,
  onSelectDate,
  onSelectEvent,
  onOpenCreateForTimeSlot,
  onMoveEvent,
  onResizeEvent,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [popupState, setPopupState] = useState<{
    isOpen: boolean;
    title: string;
    subtitle?: string;
    dateStr?: string;
    events: CalendarEvent[];
    anchorRect?: { top: number; left: number; width: number; height: number } | null;
  }>({
    isOpen: false,
    title: '',
    events: [],
  });

  // Auto-scroll timeline on mount to earliest event or current time
  useEffect(() => {
    if (containerRef.current) {
      const now = new Date();
      const currentHour = now.getHours();
      const targetHour = currentHour >= 7 && currentHour <= 22 ? currentHour - 1 : 8;
      const scrollPx = Math.max(0, (targetHour - 7) * 56);
      containerRef.current.scrollTop = scrollPx;
    }
  }, []);

  const now = new Date();
  const currentHour = now.getHours();
  const currentMinute = now.getMinutes();

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-2xl overflow-hidden shadow-xs">
      {/* 7 Days Header Header */}
      <div className="grid grid-cols-[60px_repeat(7,1fr)] border-b border-slate-200 dark:border-[#1F1F1F] bg-slate-50/80 dark:bg-[#121212] flex-shrink-0">
        <div className="p-3 text-[10px] font-bold text-slate-400 dark:text-[#555] uppercase tracking-wider text-center flex items-center justify-center border-r border-slate-200 dark:border-[#1F1F1F]">
          Time
        </div>
        {weekDays.map((dayObj) => {
          const isSelected = isSameDay(dayObj.date, selectedDate);
          return (
            <div
              key={dayObj.isoString}
              onClick={() => onSelectDate(dayObj.date)}
              className={`p-3 text-center cursor-pointer border-r border-slate-200/60 dark:border-[#1F1F1F] last:border-r-0 transition-colors ${
                dayObj.isToday
                  ? 'bg-indigo-50/50 dark:bg-indigo-950/20'
                  : isSelected
                  ? 'bg-slate-100 dark:bg-[#1A1A1A]'
                  : 'hover:bg-slate-100/60 dark:hover:bg-[#151515]'
              }`}
            >
              <div className="text-[11px] font-bold text-slate-500 dark:text-[#888] uppercase tracking-wider">
                {DAY_NAMES_SHORT[dayObj.date.getDay()]}
              </div>
              <div
                className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-sm font-black mt-0.5 ${
                  dayObj.isToday
                    ? 'bg-indigo-600 text-white shadow-[0_0_10px_rgba(79,70,229,0.5)]'
                    : isSelected
                    ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300'
                    : 'text-slate-900 dark:text-[#F0F0F0]'
                }`}
              >
                {dayObj.date.getDate()}
              </div>
            </div>
          );
        })}
      </div>

      {/* Scrollable Hourly Matrix */}
      <div ref={containerRef} className="flex-1 overflow-y-auto custom-scrollbar relative min-h-0">
        <div className="grid grid-cols-[60px_repeat(7,1fr)] relative min-h-[896px]">
          {/* Time Labels Column */}
          <div className="divide-y divide-slate-200/60 dark:divide-[#1F1F1F] bg-slate-50/40 dark:bg-[#0E0E0E] border-r border-slate-200 dark:border-[#1F1F1F] select-none">
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="h-14 text-[10px] font-semibold text-slate-400 dark:text-[#555] text-center pt-1"
              >
                {formatDisplayTime(`${String(hour).padStart(2, '0')}:00`)}
              </div>
            ))}
          </div>

          {/* 7 Days Columns */}
          {weekDays.map((dayObj) => {
            const dayEvents = eventsForCalendarDay(events, dayObj.isoString);
            const isToday = dayObj.isToday;
            const clusters = clusterOverlappingEvents(dayEvents);

            return (
              <div
                key={dayObj.isoString}
                className="relative divide-y divide-slate-200/60 dark:divide-[#1F1F1F] bg-white dark:bg-[#0A0A0A]"
              >
                {HOURS.map((hour) => (
                  <div
                    key={hour}
                    onClick={() => onOpenCreateForTimeSlot(dayObj.date, `${String(hour).padStart(2, '0')}:00`)}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => {
                      event.preventDefault();
                      const eventId = event.dataTransfer.getData('text/slate-calendar-event');
                      if (eventId) onMoveEvent(eventId, dayObj.date, hour);
                    }}
                    className="h-14 hover:bg-indigo-50/30 dark:hover:bg-[#111] cursor-pointer transition-colors group relative border-b border-transparent"
                  />
                ))}

                {clusters.map((cluster) => {
                  const startMins = timeToMinutes(cluster.startTime);
                  const endMins = timeToMinutes(cluster.endTime);
                  const minutesFrom7Am = startMins - 7 * 60;
                  const topPx = (minutesFrom7Am / 60) * 56;
                  const durationMins = Math.max(30, endMins - startMins);
                  const heightPx = Math.max(32, (durationMins / 60) * 56);

                  if (cluster.events.length === 1) {
                    const evt = cluster.events[0];
                    const cat = CATEGORIES[evt.category] || CATEGORIES.other;
                    return (
                      <div
                        key={evt.id}
                        draggable={!evt.readOnly && !evt.recurringMasterId && (evt.sourceType === 'slate-calendar-app' || Boolean(evt.canonicalRecord))}
                        onDragStart={(event) => {
                          if ((event.target as HTMLElement).closest('[data-event-resize-handle]')) {
                            event.preventDefault();
                            return;
                          }
                          event.dataTransfer.setData('text/slate-calendar-event', evt.id);
                        }}
                        onClick={(e) => { e.stopPropagation(); onSelectEvent(evt); }}
                        style={{ top: `${topPx}px`, height: `${heightPx}px` }}
                        className={`absolute left-1 right-1 z-10 p-1.5 rounded-lg border shadow-2xs hover:shadow-md transition-all cursor-pointer overflow-hidden ${cat.bgClass} ${cat.borderClass} ${cat.textClass}`}
                      >
                        <div className="font-bold text-xs truncate">{evt.title}</div>
                        <div className="text-[10px] opacity-80 font-medium truncate">{formatDisplayTime(evt.startTime)} - {formatDisplayTime(evt.endTime)}</div>
                        {!evt.isAllDay && !evt.readOnly && !evt.recurringMasterId && !evt.displaySegment &&
                          (evt.sourceType === 'slate-calendar-app' || Boolean(evt.canonicalRecord)) && (
                            <EventResizeHandle eventId={evt.id} pixelsPerHour={56} onResize={onResizeEvent} />
                          )}
                      </div>
                    );
                  }

                  const summary = getClusterSummary(cluster.events);
                  const topPreviews = cluster.events.slice(0, 2);
                  const remainingCount = cluster.events.length - topPreviews.length;

                  return (
                    <div
                      key={cluster.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        const rect = e.currentTarget.getBoundingClientRect();
                        setPopupState({
                          isOpen: true,
                          title: summary.title,
                          subtitle: `${formatDisplayTime(cluster.startTime)} – ${formatDisplayTime(cluster.endTime)}`,
                          dateStr: dayObj.date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
                          events: cluster.events,
                          anchorRect: { top: rect.top, left: rect.left, width: rect.width, height: rect.height },
                        });
                      }}
                      data-stack-box="true"
                      data-event-count={cluster.events.length}
                      style={{ top: `${topPx}px`, height: `${heightPx}px` }}
                      className="absolute left-1 right-1 z-10 p-2 rounded-xl border border-indigo-400/50 dark:border-indigo-500/40 bg-indigo-50/95 dark:bg-[#141824] text-indigo-950 dark:text-indigo-100 shadow-md hover:shadow-lg transition-all cursor-pointer flex flex-col"
                    >
                      <div className="font-extrabold text-[11px] uppercase tracking-wide truncate flex items-center justify-between">
                        <span>{summary.title}</span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-200/60 dark:bg-indigo-900/60 font-bold">
                          {cluster.events.length}
                        </span>
                      </div>
                      <div className="text-[10px] font-semibold opacity-75 truncate mt-0.5">
                        {formatDisplayTime(cluster.startTime)} – {formatDisplayTime(cluster.endTime)}
                      </div>

                      <div className="space-y-0.5 pt-1 border-t border-indigo-200/40 dark:border-indigo-800/40">
                        {topPreviews.map((evt) => (
                          <div key={evt.id} className="text-[10px] font-medium truncate opacity-90">
                            • {evt.title}
                          </div>
                        ))}
                        {remainingCount > 0 && (
                          <div className="text-[9px] font-bold text-indigo-600 dark:text-indigo-400 pt-0.5">
                            +{remainingCount} MORE
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {isToday && currentHour >= 7 && currentHour <= 22 && (
                  <div
                    style={{ top: `${((currentHour - 7) * 60 + currentMinute) * (56 / 60)}px` }}
                    className="absolute left-0 right-0 z-20 flex items-center pointer-events-none"
                  >
                    <div className="w-2 h-2 rounded-full bg-red-500 -ml-1" />
                    <div className="flex-1 h-0.5 bg-red-500" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <CalendarEventOverflowPopup
        isOpen={popupState.isOpen}
        title={popupState.title}
        subtitle={popupState.subtitle}
        dateStr={popupState.dateStr}
        events={popupState.events}
        anchorRect={popupState.anchorRect}
        onClose={() => setPopupState((prev) => ({ ...prev, isOpen: false }))}
        onSelectEvent={(evt) => onSelectEvent(evt, popupState.events)}
      />
    </div>
  );
};
