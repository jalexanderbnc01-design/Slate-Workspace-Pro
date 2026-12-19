import React, { useEffect, useRef } from 'react';
import { X, Calendar as CalendarIcon, Clock, MapPin, Trophy, ChevronRight, CheckCircle2 } from 'lucide-react';
import { CalendarEvent } from '../types';
import { CATEGORIES } from '../data/categoriesAndSeed';
import { formatDisplayTime } from '../utils/dateUtils';
import { timeToMinutes } from '../utils/eventLayoutUtils';

interface CalendarEventOverflowPopupProps {
  isOpen: boolean;
  title: string;
  subtitle?: string;
  dateStr?: string;
  events: CalendarEvent[];
  anchorRect?: { top: number; left: number; width: number; height: number } | null;
  onClose: () => void;
  onSelectEvent: (event: CalendarEvent) => void;
}

export const CalendarEventOverflowPopup: React.FC<CalendarEventOverflowPopupProps> = ({
  isOpen,
  title,
  subtitle,
  dateStr,
  events,
  anchorRect,
  onClose,
  onSelectEvent,
}) => {
  const popupRef = useRef<HTMLDivElement>(null);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  console.log('[OVERFLOW POPUP RENDER]', { isOpen, count: events.length });
  if (!isOpen || events.length === 0) return null;

  // Sort events by startTime ascending
  const sortedEvents = [...events].sort((a, b) => {
    const aMins = timeToMinutes(a.startTime);
    const bMins = timeToMinutes(b.startTime);
    if (aMins !== bMins) return aMins - bMins;
    return a.title.localeCompare(b.title);
  });

  // Calculate category breakdown
  const sportsCount = sortedEvents.filter((e) => e.category === 'sport').length;
  const otherCount = sortedEvents.length - sportsCount;

  let headerCountBadge = `${sortedEvents.length} EVENTS`;
  if (sportsCount === sortedEvents.length) {
    headerCountBadge = `${sortedEvents.length} SPORT EVENTS`;
  } else if (sportsCount > 0 && otherCount > 0) {
    headerCountBadge = `${sortedEvents.length} EVENTS (${sportsCount} Sports • ${otherCount} Other)`;
  }

  // Calculate position if anchorRect provided
  let stylePosition: React.CSSProperties = {};
  if (anchorRect) {
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    const popupWidth = Math.min(420, windowWidth - 32);
    const popupHeight = 480;

    let left = anchorRect.left + anchorRect.width + 12;
    if (left + popupWidth > windowWidth - 16) {
      left = Math.max(16, anchorRect.left - popupWidth - 12);
    }

    let top = anchorRect.top;
    if (top + popupHeight > windowHeight - 16) {
      top = Math.max(16, windowHeight - popupHeight - 16);
    }

    stylePosition = {
      position: 'fixed',
      top: `${top}px`,
      left: `${left}px`,
      width: `${popupWidth}px`,
      zIndex: 50,
    };
  }

  return (
    <div
      data-overflow-popup="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className={
        anchorRect
          ? 'fixed z-50 shadow-2xl animate-in fade-in zoom-in-95 duration-150'
          : 'fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150'
      }
      style={anchorRect ? stylePosition : undefined}
    >
      <div
        ref={popupRef}
        className={`bg-white dark:bg-[#121212] border border-slate-200 dark:border-[#282828] rounded-2xl shadow-2xl overflow-hidden flex flex-col ${
          anchorRect ? 'w-full max-h-[500px]' : 'w-full max-w-lg max-h-[560px]'
        }`}
      >
        {/* Sticky Header */}
        <div className="p-4 border-b border-slate-200 dark:border-[#222] bg-slate-50/90 dark:bg-[#181818] flex items-center justify-between gap-3 flex-shrink-0 sticky top-0 z-10 backdrop-blur-md">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white truncate">{title}</h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wide bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-300/40 dark:border-indigo-700/40">
                {headerCountBadge}
              </span>
            </div>
            {(subtitle || dateStr) && (
              <p className="text-xs text-slate-500 dark:text-[#888] font-semibold truncate mt-0.5">
                {dateStr ? `${dateStr} ${subtitle ? '• ' + subtitle : ''}` : subtitle}
              </p>
            )}
          </div>

          <button
            onClick={onClose}
            className="p-1.5 hover:bg-slate-200 dark:hover:bg-[#2A2A2A] text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-xl transition-all flex-shrink-0"
            title="Close popup (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Event List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2 max-h-[420px] custom-scrollbar">
          {sortedEvents.map((evt) => {
            const cat = CATEGORIES[evt.category] || CATEGORIES.other;

            // Extract sport metadata if available
            let sportName = '';
            let competitionName = '';
            let eventGroup = '';
            if (evt.description) {
              const sMatch = evt.description.match(/SPORT:\s*([^\n]+)/i);
              const cMatch = evt.description.match(/ORGANIZATION:\s*([^\n]+)/i);
              const gMatch = evt.description.match(/EVENT:\s*([^\n]+)/i);
              if (sMatch) sportName = sMatch[1].trim();
              if (cMatch) competitionName = cMatch[1].trim();
              if (gMatch) eventGroup = gMatch[1].trim();
            }

            // Derive status label
            let statusText = evt.completed ? 'COMPLETED' : 'SCHEDULED';
            if (evt.description && evt.description.includes('FINISHED')) statusText = 'FINISHED';

            return (
              <div
                key={evt.id}
                onClick={() => {
                  onSelectEvent(evt);
                }}
                className={`p-3 rounded-xl border ${cat.bgClass} ${cat.borderClass} hover:border-indigo-500/50 hover:shadow-md cursor-pointer transition-all space-y-1.5 group relative`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${cat.dotClass} flex-shrink-0`} />
                      <span className="truncate">{evt.title}</span>
                      {evt.completed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />}
                    </div>

                    <div className="text-[11px] font-semibold text-slate-600 dark:text-[#999] flex items-center gap-2 mt-1">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3 flex-shrink-0 text-slate-400" />
                        <span>
                          {evt.isAllDay
                            ? 'All Day'
                            : `${formatDisplayTime(evt.startTime)} - ${formatDisplayTime(evt.endTime)}`}
                        </span>
                      </div>
                      <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#1E1E1E] text-slate-500 dark:text-[#AAA]">
                        {statusText}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 flex-shrink-0">
                    <span className={`px-2 py-0.5 text-[9px] font-extrabold uppercase rounded-md ${cat.textClass} bg-white/80 dark:bg-[#111]/80 border ${cat.borderClass}`}>
                      {cat.name}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                  </div>
                </div>

                {/* Sport & Competition Metadata Badges */}
                {(sportName || competitionName || eventGroup) && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[10px]">
                    {sportName && (
                      <span className="px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-extrabold border border-indigo-200/50 dark:border-indigo-800/40">
                        {sportName}
                      </span>
                    )}
                    {competitionName && (
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#202020] text-slate-600 dark:text-[#AAA] font-semibold">
                        {competitionName}
                      </span>
                    )}
                    {eventGroup && (
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#1A1A1A] text-slate-500 dark:text-[#888]">
                        {eventGroup}
                      </span>
                    )}
                  </div>
                )}

                {evt.location && (
                  <div className="text-[10px] text-slate-400 dark:text-[#666] flex items-center gap-1 truncate pt-0.5">
                    <MapPin className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">{evt.location}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
