import React, { useRef, useEffect, useState } from 'react';
import { CalendarEvent } from '../types';
import { CATEGORIES } from '../data/categoriesAndSeed';
import {
  DAY_NAMES_FULL,
  formatDateISO,
  formatDisplayTime,
  calculateDurationMinutes
} from '../utils/dateUtils';
import { clusterOverlappingEvents, eventsForCalendarDay, getClusterSummary, timeToMinutes } from '../utils/eventLayoutUtils';
import { Clock, MapPin, Tag, AlertCircle, Plus, CheckCircle2 } from 'lucide-react';
import { CalendarEventOverflowPopup } from './CalendarEventOverflowPopup';
import { EventResizeHandle } from './EventResizeHandle';

interface DayViewProps {
  selectedDate: Date;
  events: CalendarEvent[];
  onSelectEvent: (event: CalendarEvent, stackEvents?: CalendarEvent[]) => void;
  onOpenCreateForTimeSlot: (date: Date, time24: string) => void;
  onMoveEvent: (eventId: string, date: Date, hour: number) => void;
  onResizeEvent: (eventId: string, deltaMinutes: number) => void;
}

const HOURS = Array.from({ length: 18 }, (_, i) => i + 6); // 6:00 AM to 11:00 PM (23:00)

export const DayView: React.FC<DayViewProps> = ({
  selectedDate,
  events,
  onSelectEvent,
  onOpenCreateForTimeSlot,
  onMoveEvent,
  onResizeEvent,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedDateISO = formatDateISO(selectedDate);
  const dayEvents = eventsForCalendarDay(events, selectedDateISO);

  const allDayEvents = dayEvents.filter((e) => e.isAllDay);
  const timedEvents = dayEvents.filter((e) => !e.isAllDay);

  const today = new Date();
  const isToday = formatDateISO(today) === selectedDateISO;
  const currentHour = today.getHours();
  const currentMinute = today.getMinutes();

  // Active Overflow Popup State
  const [popupState, setPopupState] = useState<{
    isOpen: boolean;
    title: string;
    subtitle: string;
    dateStr: string;
    events: CalendarEvent[];
    anchorRect?: { top: number; left: number; width: number; height: number } | null;
  }>({
    isOpen: false,
    title: '',
    subtitle: '',
    dateStr: '',
    events: [],
    anchorRect: null,
  });

  // Cluster overlapping events into real-time overlap clusters
  const clusters = clusterOverlappingEvents(timedEvents);

  // Auto-scroll timeline to earliest event or current time
  useEffect(() => {
    if (!containerRef.current) return;
    let targetHour = isToday && currentHour >= 6 && currentHour <= 23 ? currentHour : 9;

    if (timedEvents.length > 0) {
      const earliestMins = Math.min(...timedEvents.map((e) => timeToMinutes(e.startTime)));
      targetHour = Math.floor(earliestMins / 60);
    }

    const scrollTop = Math.max(0, (targetHour - 6) * 64 - 50);
    containerRef.current.scrollTo({ top: scrollTop, behavior: 'smooth' });
  }, [selectedDateISO, timedEvents.length]);

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-2xl shadow-2xs relative">
      {/* Day Header Banner */}
      <div className="p-4 border-b border-slate-200 dark:border-[#1F1F1F] bg-slate-50/80 dark:bg-[#0E0E0E] flex flex-wrap items-center justify-between gap-3 flex-shrink-0">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            {DAY_NAMES_FULL[selectedDate.getDay()]}
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            {selectedDate.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1 bg-white dark:bg-[#1A1A1A] rounded-xl border border-slate-200 dark:border-[#2A2A2A] text-xs font-semibold text-slate-700 dark:text-[#AAA] shadow-2xs">
            {dayEvents.length} {dayEvents.length === 1 ? 'Event' : 'Events'} Scheduled
          </div>
        </div>
      </div>

      {/* All-day Events Bar if any */}
      {allDayEvents.length > 0 && (
        <div className="px-4 py-2.5 bg-indigo-50/40 dark:bg-[#141414] border-b border-slate-200 dark:border-[#1F1F1F] flex items-center gap-2 overflow-x-auto flex-shrink-0">
          <span className="text-xs font-bold text-slate-500 dark:text-[#555] uppercase flex-shrink-0">All Day:</span>
          {allDayEvents.map((evt) => {
            const cat = CATEGORIES[evt.category] || CATEGORIES.other;
            return (
              <div
                key={evt.id}
                onClick={() => onSelectEvent(evt)}
                className={`px-3 py-1 rounded-xl text-xs font-semibold border cursor-pointer hover:shadow-xs transition-all flex items-center gap-1.5 ${cat.bgClass} ${cat.borderClass} ${cat.textClass}`}
              >
                <span>{evt.title}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Hourly Schedule View */}
      <div ref={containerRef} className="flex-1 overflow-y-auto relative">
        <div className="grid grid-cols-[80px_1fr] relative divide-x divide-slate-200 dark:divide-[#1F1F1F] min-h-[1152px]">
          {/* Time Labels Column */}
          <div className="divide-y divide-slate-200/80 dark:divide-[#1F1F1F] bg-slate-50/40 dark:bg-[#0E0E0E]">
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="h-16 text-xs font-semibold text-slate-400 dark:text-[#555] text-right pr-3 pt-2 select-none"
              >
                {formatDisplayTime(`${String(hour).padStart(2, '0')}:00`)}
              </div>
            ))}
          </div>

          {/* Slots & Timeline Column */}
          <div className="relative divide-y divide-slate-200/60 dark:divide-[#1F1F1F] bg-white dark:bg-[#0A0A0A]">
            {HOURS.map((hour) => {
              const hourStr = `${String(hour).padStart(2, '0')}:00`;
              return (
                <div
                  key={hour}
                  onClick={() => onOpenCreateForTimeSlot(selectedDate, hourStr)}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault();
                    const eventId = event.dataTransfer.getData('text/slate-calendar-event');
                    if (eventId) onMoveEvent(eventId, selectedDate, hour);
                  }}
                  className="h-16 hover:bg-indigo-50/30 dark:hover:bg-[#111] cursor-pointer transition-colors group relative"
                >
                  <span className="opacity-0 group-hover:opacity-100 absolute left-4 top-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                    <Plus className="w-3.5 h-3.5" /> Add event at {formatDisplayTime(hourStr)}
                  </span>
                </div>
              );
            })}

            {/* Render Timed Event Clusters */}
            {clusters.map((cluster) => {
              const startMins = timeToMinutes(cluster.startTime);
              const endMins = timeToMinutes(cluster.endTime);

              // Offset relative to 6am start (64px per hour)
              const minutesFrom6Am = startMins - 6 * 60;
              const topPx = (minutesFrom6Am / 60) * 64;
              const durationMins = Math.max(30, endMins - startMins);
              const heightPx = Math.max(44, (durationMins / 60) * 64);

              // SIDE-BY-SIDE LAYOUT FOR 1 TO 3 OVERLAPPING EVENTS
              if (cluster.events.length <= 3) {
                const subWidthPct = 100 / cluster.events.length;
                return (
                  <React.Fragment key={cluster.id}>
                    {cluster.events.map((evt, idx) => {
                      const cat = CATEGORIES[evt.category] || CATEGORIES.other;
                      const evtStartMins = timeToMinutes(evt.startTime);
                      const evtEndMins = timeToMinutes(evt.endTime);
                      const evtTopPx = ((evtStartMins - 6 * 60) / 60) * 64;
                      const evtDurationMins = Math.max(30, evtEndMins - evtStartMins);
                      const evtHeightPx = Math.max(40, (evtDurationMins / 60) * 64);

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
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectEvent(evt);
                          }}
                          style={{
                            top: `${evtTopPx}px`,
                            height: `${evtHeightPx}px`,
                            left: `calc(${idx * subWidthPct}% + 12px)`,
                            width: `calc(${subWidthPct}% - 16px)`,
                          }}
                          className={`absolute z-10 p-3 rounded-xl border shadow-2xs hover:shadow-md transition-all cursor-pointer overflow-hidden flex flex-col justify-between ${cat.bgClass} ${cat.borderClass} ${cat.textClass}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="font-bold text-xs sm:text-sm truncate flex items-center gap-1.5">
                                <span>{evt.title}</span>
                                {evt.completed && <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />}
                              </div>
                              <div className="text-xs opacity-90 font-semibold flex items-center gap-1 mt-0.5">
                                <Clock className="w-3 h-3 flex-shrink-0" />
                                <span>
                                  {formatDisplayTime(evt.startTime)} - {formatDisplayTime(evt.endTime)}
                                </span>
                              </div>
                            </div>

                            <span className={`px-2 py-0.5 text-[9px] font-extrabold uppercase rounded-md bg-white/60 dark:bg-[#0A0A0A]/60 ${cat.textClass} flex-shrink-0`}>
                              {cat.name}
                            </span>
                          </div>

                          {evt.location && evtHeightPx > 60 && (
                            <div className="text-[11px] opacity-75 flex items-center gap-1 mt-1 truncate">
                              <MapPin className="w-3 h-3 flex-shrink-0" />
                              <span className="truncate">{evt.location}</span>
                            </div>
                          )}
                          {!evt.isAllDay && !evt.readOnly && !evt.recurringMasterId && !evt.displaySegment &&
                            (evt.sourceType === 'slate-calendar-app' || Boolean(evt.canonicalRecord)) && (
                              <EventResizeHandle eventId={evt.id} pixelsPerHour={64} onResize={onResizeEvent} />
                            )}
                        </div>
                      );
                    })}
                  </React.Fragment>
                );
              }

              // COLLAPSED STACK BOX FOR 4+ OVERLAPPING EVENTS
              const summary = getClusterSummary(cluster.events);
              const topPreviews = cluster.events.slice(0, 3);
              const remainingCount = cluster.events.length - topPreviews.length;

              return (
                <div
                  key={cluster.id}
                  data-stack-box="true"
                  data-event-count={cluster.events.length}
                  onClick={(e) => {
                    e.stopPropagation();
                    const rect = e.currentTarget.getBoundingClientRect();
                    setPopupState({
                      isOpen: true,
                      title: summary.title,
                      subtitle: `${formatDisplayTime(cluster.startTime)} – ${formatDisplayTime(cluster.endTime)}`,
                      dateStr: selectedDate.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
                      events: cluster.events,
                      anchorRect: { top: rect.top, left: rect.left, width: rect.width, height: rect.height },
                    });
                  }}
                  style={{
                    top: `${topPx}px`,
                    height: `${heightPx}px`,
                  }}
                  className="absolute left-3 right-3 z-10 p-3 rounded-2xl border border-indigo-400/60 dark:border-indigo-500/50 bg-indigo-50/95 dark:bg-[#141824] text-indigo-950 dark:text-indigo-100 shadow-md hover:shadow-lg hover:border-indigo-500 transition-all cursor-pointer overflow-hidden flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-black text-xs uppercase tracking-wide flex items-center gap-2 text-indigo-700 dark:text-indigo-300">
                        <span>{summary.title}</span>
                      </div>
                      <div className="text-xs font-semibold opacity-80 mt-0.5 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{formatDisplayTime(cluster.startTime)} – {formatDisplayTime(cluster.endTime)}</span>
                      </div>
                    </div>

                    <span className="px-2.5 py-1 rounded-xl bg-indigo-600 text-white font-extrabold text-xs shadow-2xs">
                      {cluster.events.length} Events
                    </span>
                  </div>

                  {heightPx > 60 && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 my-1 overflow-hidden">
                      {topPreviews.map((evt) => (
                        <div key={evt.id} className="p-1.5 rounded-lg bg-white/70 dark:bg-[#0E121E] text-xs font-semibold truncate border border-indigo-200/50 dark:border-indigo-800/40">
                          • {evt.title}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center justify-between pt-1 border-t border-indigo-200/60 dark:border-indigo-800/40">
                    <span>{remainingCount > 0 ? `+${remainingCount} MORE EVENTS IN CLUSTER` : 'VIEW ALL CLUSTER EVENTS'}</span>
                    <span>Click to open list →</span>
                  </div>
                </div>
              );
            })}

            {/* Red Current Time Line */}
            {isToday && currentHour >= 6 && currentHour <= 23 && (
              <div
                style={{
                  top: `${((currentHour - 6) * 60 + currentMinute) * (64 / 60)}px`,
                }}
                className="absolute left-0 right-0 z-20 flex items-center pointer-events-none"
              >
                <div className="w-2.5 h-2.5 rounded-full bg-red-500 -ml-1 shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
                <div className="flex-1 h-0.5 bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Shared Overflow Popup */}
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
