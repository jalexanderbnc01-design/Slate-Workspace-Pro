import React, { useState } from 'react';
import {
  X,
  Clock,
  MapPin,
  AlignLeft,
  Calendar as CalendarIcon,
  CheckCircle2,
  Circle,
  Copy,
  Edit3,
  Trash2,
  Repeat,
  AlertCircle,
  Bell,
  ChevronLeft
} from 'lucide-react';
import { CalendarEvent } from '../types';
import { CATEGORIES } from '../data/categoriesAndSeed';
import { formatDisplayTime, parseDateISO } from '../utils/dateUtils';

interface EventDetailModalProps {
  isOpen: boolean;
  event: CalendarEvent | null;
  dataState?: 'loading' | 'live' | 'cached' | 'offline';
  onClose: () => void;
  onEdit: (event: CalendarEvent) => void;
  onDuplicate: (event: CalendarEvent) => void | Promise<void>;
  onDelete: (eventId: string) => void | Promise<void>;
  onToggleComplete: (eventId: string) => void;
  onBackToStack?: () => void;
  stackCount?: number;
}

export const EventDetailModal: React.FC<EventDetailModalProps> = ({
  isOpen,
  event,
  dataState,
  onClose,
  onEdit,
  onDuplicate,
  onDelete,
  onToggleComplete,
  onBackToStack,
  stackCount,
}) => {
  const [actionError, setActionError] = useState('');
  const [actionPending, setActionPending] = useState(false);
  if (!isOpen || !event) return null;

  const cat = CATEGORIES[event.category] || CATEGORIES.other;
  const startDateObj = parseDateISO(event.startDate);
  const isReadOnly = event.readOnly === true;
  const canCompleteReadOnly = String(event.sourceType || '').startsWith('regimen');
  const changeHistory = Array.isArray(event.canonicalRecord?.metadata?.changeHistory)
    ? event.canonicalRecord.metadata.changeHistory
    : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/80 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-[#141414] rounded-3xl shadow-2xl border border-slate-200 dark:border-[#1F1F1F] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Banner Header with Category Colors */}
        <div className={`p-6 border-b ${cat.borderClass} ${cat.bgClass} relative`}>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 text-slate-500 dark:text-[#888] hover:text-slate-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-[#222] rounded-xl transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          {onBackToStack && (
            <button
              onClick={onBackToStack}
              className="mb-2.5 inline-flex items-center gap-1 text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-white/70 dark:bg-[#111]/70 px-2.5 py-1 rounded-lg border border-indigo-300/40 dark:border-indigo-700/40 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 transition-all cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back to {stackCount || 'Stack'} Events</span>
            </button>
          )}

          <div className="flex items-center gap-2 mb-2">
            <span
              className={`px-2.5 py-0.5 text-[10px] font-extrabold uppercase rounded-md border bg-white/80 dark:bg-[#0A0A0A]/80 ${cat.borderClass} ${cat.textClass}`}
            >
              {cat.name}
            </span>
            {event.priority === 'high' && (
              <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase rounded-md bg-rose-600 text-white flex items-center gap-1 shadow-xs">
                <AlertCircle className="w-3 h-3" /> High Priority
              </span>
            )}
          </div>

          <h2
            className={`text-xl font-extrabold text-slate-900 dark:text-[#F0F0F0] ${
              event.completed ? 'line-through opacity-70' : ''
            }`}
          >
            {event.title}
          </h2>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-[#AAA] mt-2">
            <CalendarIcon className="w-4 h-4 text-slate-400 dark:text-[#555]" />
            <span>
              {startDateObj.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </span>
            <span>•</span>
            <Clock className="w-4 h-4 text-slate-400 dark:text-[#555]" />
            <span>
              {event.isAllDay
                ? 'All Day'
                : `${formatDisplayTime(event.startTime)} - ${formatDisplayTime(event.endTime)}`}
            </span>
          </div>
        </div>

        {/* Details Body */}
        <div className="p-6 space-y-4 text-xs">
          {/* Location */}
          {event.location && (
            <div className="flex items-start gap-2.5 text-slate-700 dark:text-[#F0F0F0]">
              <MapPin className="w-4 h-4 text-slate-400 dark:text-[#555] flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block text-slate-400 dark:text-[#555] text-[10px] uppercase">Location</span>
                <span className="font-semibold">{event.location}</span>
              </div>
            </div>
          )}

          {/* Description */}
          {event.description && (
            <div className="flex items-start gap-2.5 text-slate-700 dark:text-[#F0F0F0]">
              <AlignLeft className="w-4 h-4 text-slate-400 dark:text-[#555] flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <span className="font-bold block text-slate-400 dark:text-[#555] text-[10px] uppercase mb-1">
                  Description
                </span>
                <p className="whitespace-pre-wrap bg-slate-50 dark:bg-[#0A0A0A] p-3 rounded-xl border border-slate-200/60 dark:border-[#1F1F1F] text-slate-800 dark:text-[#AAA] leading-relaxed">
                  {event.description}
                </p>
              </div>
            </div>
          )}

          {/* Recurrence & Reminders info */}
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-[#1F1F1F]">
            {event.recurrence && event.recurrence !== 'none' && (
              <div className="flex items-center gap-2 text-slate-600 dark:text-[#AAA]">
                <Repeat className="w-4 h-4 text-purple-500" />
                <span className="capitalize font-semibold">Repeats {event.recurrence}</span>
              </div>
            )}

            {event.reminderMinutes ? (
              <div className="flex items-center gap-2 text-slate-600 dark:text-[#AAA]">
                <Bell className="w-4 h-4 text-amber-500" />
                <span className="font-semibold">{event.reminderMinutes} mins before</span>
              </div>
            ) : null}
          </div>
          {isReadOnly && (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
              This record is a read-only projection. Edit it in its source application.
            </p>
          )}
          {(event.canonicalRecord || event.googleCalendarId || event.googleTask) && dataState && (
            <p role="status" className={`rounded-xl border px-3 py-2 text-[11px] ${
              dataState === 'live'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200'
                : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200'
            }`}>
              {dataState === 'live'
                ? 'Live data from Slate scheduling services.'
                : dataState === 'cached'
                  ? 'Showing cached data; it may be out of date.'
                  : dataState === 'offline'
                    ? 'Scheduling service unavailable; changes may not persist.'
                    : 'Checking scheduling service connection...'}
            </p>
          )}
          {changeHistory.length > 0 && (
            <div className="border-t border-slate-100 pt-2 dark:border-[#1F1F1F]">
              <span className="font-bold text-slate-400 dark:text-[#777] text-[10px] uppercase">Recent changes</span>
              {changeHistory.slice(-3).reverse().map((entry: { at?: string; fields?: string[] }, index: number) => (
                <p key={`${entry.at || 'change'}-${index}`} className="mt-1 text-[10px] text-slate-500 dark:text-[#999]">
                  {entry.at ? new Date(entry.at).toLocaleString() : 'Changed'} · {(entry.fields || []).join(', ')}
                </p>
              ))}
            </div>
          )}
        </div>

        {/* Action Buttons Footer */}
        <div className="p-4 bg-slate-50 dark:bg-[#0E0E0E] border-t border-slate-200 dark:border-[#1F1F1F] flex items-center justify-between gap-2">
          {/* Complete Toggle */}
          <button
            onClick={() => onToggleComplete(event.id)}
            disabled={isReadOnly && !canCompleteReadOnly}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
              event.completed
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'bg-white dark:bg-[#1F1F1F] text-slate-700 dark:text-[#AAA] border border-slate-200 dark:border-[#2A2A2A] hover:bg-slate-100 dark:hover:bg-[#252525]'
            } disabled:cursor-not-allowed disabled:opacity-50`}
          >
            {event.completed ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Completed
              </>
            ) : (
              <>
                <Circle className="w-4 h-4" /> Mark Complete
              </>
            )}
          </button>

          <div className="flex items-center gap-1.5">
            <button
              disabled={actionPending}
              onClick={async () => {
                setActionError('');
                setActionPending(true);
                try {
                  await onDuplicate(event);
                } catch (error) {
                  setActionError(error instanceof Error ? error.message : 'Unable to duplicate this event.');
                } finally {
                  setActionPending(false);
                }
              }}
              className="p-2 text-slate-600 dark:text-[#AAA] hover:bg-white dark:hover:bg-[#1A1A1A] border border-slate-200 dark:border-[#1F1F1F] rounded-xl transition-all"
              title="Duplicate event"
            >
              <Copy className="w-4 h-4" />
            </button>

            {!isReadOnly && (
              <>
                <button
                  onClick={() => {
                    onEdit(event);
                    onClose();
                  }}
                  className="p-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900/60 rounded-xl transition-all"
                  title="Edit event"
                >
                  <Edit3 className="w-4 h-4" />
                </button>

                <button
                  disabled={actionPending}
                  onClick={async () => {
                    setActionError('');
                    setActionPending(true);
                    try {
                      await onDelete(event.id);
                      onClose();
                    } catch (error) {
                      setActionError(error instanceof Error ? error.message : 'Unable to delete this event.');
                    } finally {
                      setActionPending(false);
                    }
                  }}
                  className="p-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-xl transition-all"
                  title="Delete event"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>
        {actionError && <p role="alert" className="px-4 pb-4 text-xs font-semibold text-rose-700 dark:text-rose-300">{actionError}</p>}
      </div>
    </div>
  );
};
