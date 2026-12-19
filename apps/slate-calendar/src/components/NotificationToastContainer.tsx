import React, { useState } from 'react';
import { ToastItem } from '../hooks/useEventNotifications';
import { CalendarEvent } from '../types';
import { CATEGORIES } from '../data/categoriesAndSeed';
import { Bell, Clock, X, Eye, Moon, ChevronDown } from 'lucide-react';
import { formatDisplayTime } from '../utils/dateUtils';

interface NotificationToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
  onSnooze: (id: string, event: CalendarEvent, minutes: number) => void;
  onSelectEvent?: (event: CalendarEvent) => void;
}

export const NotificationToastContainer: React.FC<NotificationToastContainerProps> = ({
  toasts,
  onDismiss,
  onSnooze,
  onSelectEvent,
}) => {
  const [snoozeOpenId, setSnoozeOpenId] = useState<string | null>(null);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        const cat = CATEGORIES[toast.event.category] || CATEGORIES.other;
        const isSnoozeOpen = snoozeOpenId === toast.id;

        return (
          <div
            key={toast.id}
            className="pointer-events-auto bg-white dark:bg-[#141414] border border-slate-200 dark:border-[#222] rounded-2xl shadow-2xl p-4 transition-all animate-in slide-in-from-bottom-5 duration-300 flex flex-col gap-2.5 relative overflow-hidden"
          >
            {/* Top Accent Line based on Category */}
            <div className={`absolute top-0 left-0 right-0 h-1 ${cat.dotClass}`} />

            {/* Header / Title */}
            <div className="flex items-start justify-between gap-2 pt-1">
              <div className="flex items-center gap-2">
                <div className={`p-1.5 rounded-xl ${cat.bgClass} ${cat.textClass}`}>
                  <Bell className="w-4 h-4 animate-bounce" />
                </div>
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">
                    {toast.alertType === 'start' ? 'Event Starting Now' : 'Upcoming Event Reminder'}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-[#F0F0F0] line-clamp-1">
                    {toast.event.title}
                  </h4>
                </div>
              </div>

              <button
                onClick={() => onDismiss(toast.id)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#222] rounded-lg transition-colors"
                title="Dismiss alert"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Time & Location Details */}
            <div className="text-xs text-slate-600 dark:text-[#AAA] flex items-center gap-2 font-medium">
              <Clock className="w-3.5 h-3.5 text-slate-400 dark:text-[#555] flex-shrink-0" />
              <span>
                {toast.event.isAllDay ? 'All Day' : `${formatDisplayTime(toast.event.startTime)} - ${formatDisplayTime(toast.event.endTime)}`}
              </span>
              {toast.event.location && (
                <>
                  <span className="text-slate-300 dark:text-[#333]">•</span>
                  <span className="truncate">{toast.event.location}</span>
                </>
              )}
            </div>

            {/* Actions Bar */}
            <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-[#1F1F1F]">
              <button
                onClick={() => {
                  onDismiss(toast.id);
                  if (onSelectEvent) onSelectEvent(toast.event);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-[0_0_10px_rgba(79,70,229,0.3)]"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>View Event</span>
              </button>

              {/* Snooze Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setSnoozeOpenId(isSnoozeOpen ? null : toast.id)}
                  className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 dark:bg-[#1F1F1F] hover:bg-slate-200 dark:hover:bg-[#2A2A2A] text-slate-700 dark:text-[#AAA] rounded-xl text-xs font-semibold transition-all"
                >
                  <Moon className="w-3.5 h-3.5 text-slate-500 dark:text-[#888]" />
                  <span>Snooze</span>
                  <ChevronDown className="w-3 h-3" />
                </button>

                {isSnoozeOpen && (
                  <div className="absolute right-0 bottom-full mb-2 w-36 bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-[#2A2A2A] rounded-xl shadow-xl py-1 z-50 text-xs font-medium animate-in fade-in zoom-in-95 duration-150">
                    <button
                      onClick={() => {
                        onSnooze(toast.id, toast.event, 5);
                        setSnoozeOpenId(null);
                      }}
                      className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-[#252525] text-slate-800 dark:text-[#DDD]"
                    >
                      Snooze 5 mins
                    </button>
                    <button
                      onClick={() => {
                        onSnooze(toast.id, toast.event, 15);
                        setSnoozeOpenId(null);
                      }}
                      className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-[#252525] text-slate-800 dark:text-[#DDD]"
                    >
                      Snooze 15 mins
                    </button>
                    <button
                      onClick={() => {
                        onSnooze(toast.id, toast.event, 30);
                        setSnoozeOpenId(null);
                      }}
                      className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-[#252525] text-slate-800 dark:text-[#DDD]"
                    >
                      Snooze 30 mins
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
