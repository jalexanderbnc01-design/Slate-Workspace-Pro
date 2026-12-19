import React, { useState, useEffect } from 'react';
import {
  X,
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  AlignLeft,
  AlertCircle,
  Repeat,
  Bell,
  Trash2,
  Check
} from 'lucide-react';
import { CalendarEvent, CategoryType, PriorityType, RecurrenceType } from '../types';
import { CATEGORIES } from '../data/categoriesAndSeed';
import { formatDateISO } from '../utils/dateUtils';

interface EventModalProps {
  isOpen: boolean;
  eventToEdit?: CalendarEvent | null;
  initialDate?: Date;
  initialTime?: string;
  onClose: () => void;
  onSave: (event: CalendarEvent) => void | Promise<void>;
  onDelete?: (eventId: string) => void | Promise<void>;
}

export const EventModal: React.FC<EventModalProps> = ({
  isOpen,
  eventToEdit,
  initialDate,
  initialTime,
  onClose,
  onSave,
  onDelete,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('10:00');
  const [isAllDay, setIsAllDay] = useState(false);
  const [category, setCategory] = useState<CategoryType>('work');
  const [priority, setPriority] = useState<PriorityType>('medium');
  const [recurrence, setRecurrence] = useState<RecurrenceType>('none');
  const [reminderMinutes, setReminderMinutes] = useState<number>(15);
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (eventToEdit) {
      setTitle(eventToEdit.title);
      setDescription(eventToEdit.description || '');
      setLocation(eventToEdit.location || '');
      setStartDate(eventToEdit.startDate);
      setStartTime(eventToEdit.startTime || '09:00');
      setEndDate(eventToEdit.endDate || eventToEdit.startDate);
      setEndTime(eventToEdit.endTime || '10:00');
      setIsAllDay(eventToEdit.isAllDay || false);
      setCategory(eventToEdit.category || 'work');
      setPriority(eventToEdit.priority || 'medium');
      setRecurrence(eventToEdit.recurrence || 'none');
      setReminderMinutes(eventToEdit.reminderMinutes || 15);
    } else {
      const defaultIso = formatDateISO(initialDate || new Date());
      setTitle('');
      setDescription('');
      setLocation('');
      setStartDate(defaultIso);
      setStartTime(initialTime || '09:00');
      setEndDate(defaultIso);

      // Default end time 1 hour later
      if (initialTime) {
        const [h, m] = initialTime.split(':').map(Number);
        const endH = (h + 1) % 24;
        setEndTime(`${String(endH).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
      } else {
        setEndTime('10:00');
      }

      setIsAllDay(false);
      setCategory('work');
      setPriority('medium');
      setRecurrence('none');
      setReminderMinutes(15);
    }
    setErrorMsg('');
  }, [eventToEdit, initialDate, initialTime, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('Please enter an event title.');
      return;
    }
    if (!startDate) {
      setErrorMsg('Please select a start date.');
      return;
    }
    if (title.trim().length > 200 || description.length > 10000 || location.length > 500) {
      setErrorMsg('Title, description, or location exceeds the supported length.');
      return;
    }
    const effectiveEndDate = endDate || startDate;
    const startValue = isAllDay ? `${startDate}T00:00:00` : `${startDate}T${startTime}:00`;
    const endValue = isAllDay ? `${effectiveEndDate}T23:59:59` : `${effectiveEndDate}T${endTime}:00`;
    const startTimestamp = Date.parse(startValue);
    const endTimestamp = Date.parse(endValue);
    if (!Number.isFinite(startTimestamp) || !Number.isFinite(endTimestamp) || endTimestamp <= startTimestamp) {
      setErrorMsg('The event end must be later than its start.');
      return;
    }

    const newEvent: CalendarEvent = {
      id: eventToEdit ? eventToEdit.id : `evt-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      title: title.trim(),
      description: description.trim(),
      location: location.trim(),
      startDate,
      startTime: isAllDay ? '00:00' : startTime,
      endDate: effectiveEndDate,
      endTime: isAllDay ? '23:59' : endTime,
      isAllDay,
      category,
      priority,
      recurrence,
      reminderMinutes,
      completed: eventToEdit ? eventToEdit.completed : false,
    };

    setSaving(true);
    setErrorMsg('');
    try {
      await onSave(newEvent);
      onClose();
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Unable to save this event.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/80 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="w-full max-w-xl bg-white dark:bg-[#141414] rounded-3xl shadow-2xl border border-slate-200 dark:border-[#1F1F1F] overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-[#1F1F1F] bg-slate-50/50 dark:bg-[#0E0E0E]">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {eventToEdit ? 'Edit Event' : 'Schedule New Event'}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-[#222] rounded-xl transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 bg-red-50 dark:bg-rose-950/40 border border-red-200 dark:border-rose-800/60 text-red-600 dark:text-rose-400 text-xs font-semibold rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-[#AAA] mb-1">
              Event Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Project Review & Architecture Sync"
              value={title}
              maxLength={200}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-xl text-slate-900 dark:text-[#F0F0F0] placeholder-slate-400 dark:placeholder-[#555] focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              autoFocus
            />
          </div>

          {/* Category Selector Pills */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-[#AAA] mb-1.5">
              Category
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(Object.keys(CATEGORIES) as CategoryType[]).map((catKey) => {
                const cat = CATEGORIES[catKey];
                const isSelected = category === catKey;

                return (
                  <button
                    key={catKey}
                    type="button"
                    onClick={() => setCategory(catKey)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border transition-all text-left ${
                      isSelected
                        ? `${cat.bgClass} ${cat.borderClass} ${cat.textClass} ring-2 ring-indigo-500/30`
                        : 'border-slate-200 dark:border-[#1F1F1F] text-slate-600 dark:text-[#888] hover:bg-slate-50 dark:hover:bg-[#1A1A1A]'
                    }`}
                  >
                    <span className={`w-2.5 h-2.5 rounded-full ${cat.dotClass}`} />
                    <span className="truncate">{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* All Day Toggle */}
          <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-[#0A0A0A] rounded-xl border border-slate-200 dark:border-[#1F1F1F]">
            <span className="text-xs font-semibold text-slate-700 dark:text-[#AAA]">
              All Day Event
            </span>
            <input
              type="checkbox"
              checked={isAllDay}
              onChange={(e) => setIsAllDay(e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
            />
          </div>

          {/* Date & Time Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-[#AAA] mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  if (e.target.value > endDate) setEndDate(e.target.value);
                }}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-xl text-slate-900 dark:text-[#F0F0F0]"
              />
            </div>

            {!isAllDay && (
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-[#AAA] mb-1">
                  Start Time
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-xl text-slate-900 dark:text-[#F0F0F0]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-[#AAA] mb-1">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-xl text-slate-900 dark:text-[#F0F0F0]"
              />
            </div>

            {!isAllDay && (
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-[#AAA] mb-1">
                  End Time
                </label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-xl text-slate-900 dark:text-[#F0F0F0]"
                />
              </div>
            )}
          </div>

          {/* Location & Description */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-[#AAA] mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400 dark:text-[#555]" />
                <span>Location or Link</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Meeting Room 2B or https://meet.google.com/..."
                value={location}
                maxLength={500}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-xl text-slate-900 dark:text-[#F0F0F0] placeholder-slate-400 dark:placeholder-[#555]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-[#AAA] mb-1 flex items-center gap-1">
                <AlignLeft className="w-3.5 h-3.5 text-slate-400 dark:text-[#555]" />
                <span>Description & Agenda Notes</span>
              </label>
              <textarea
                rows={3}
                placeholder="Add meeting agenda, key preparation steps, or notes..."
                value={description}
                maxLength={10000}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-xl text-slate-900 dark:text-[#F0F0F0] placeholder-slate-400 dark:placeholder-[#555] resize-none"
              />
            </div>
          </div>

          {/* Options Grid (Recurrence, Priority, Reminder) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-[#AAA] mb-1 flex items-center gap-1">
                <Repeat className="w-3.5 h-3.5 text-slate-400 dark:text-[#555]" />
                <span>Repeat</span>
              </label>
              <select
                value={recurrence}
                onChange={(e) => setRecurrence(e.target.value as RecurrenceType)}
                className="w-full px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-xl text-slate-900 dark:text-[#F0F0F0] capitalize"
              >
                <option value="none">Does not repeat</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-[#AAA] mb-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 text-slate-400 dark:text-[#555]" />
                <span>Priority</span>
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityType)}
                className="w-full px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-xl text-slate-900 dark:text-[#F0F0F0] capitalize"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-[#AAA] mb-1 flex items-center gap-1">
                <Bell className="w-3.5 h-3.5 text-slate-400 dark:text-[#555]" />
                <span>Reminder</span>
              </label>
              <select
                value={reminderMinutes}
                onChange={(e) => setReminderMinutes(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-xl text-slate-900 dark:text-[#F0F0F0]"
              >
                <option value={0}>None</option>
                <option value={5}>5 mins before</option>
                <option value={15}>15 mins before</option>
                <option value={30}>30 mins before</option>
                <option value={60}>1 hour before</option>
              </select>
            </div>
          </div>

          {/* Modal Footer Actions */}
          <div className="pt-4 border-t border-slate-200 dark:border-[#1F1F1F] flex items-center justify-between gap-3">
            {eventToEdit && onDelete ? (
              <button
                type="button"
                disabled={saving}
                onClick={async () => {
                  if (!onDelete) return;
                  setSaving(true);
                  setErrorMsg('');
                  try {
                    await onDelete(eventToEdit.id);
                    onClose();
                  } catch (error) {
                    setErrorMsg(error instanceof Error ? error.message : 'Unable to delete this event.');
                  } finally {
                    setSaving(false);
                  }
                }}
                className="px-3 py-2 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl flex items-center gap-1.5 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-[#AAA] hover:bg-slate-100 dark:hover:bg-[#222] rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-[0_0_12px_rgba(79,70,229,0.3)] transition-all flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>{saving ? 'Saving…' : eventToEdit ? 'Save Changes' : 'Create Event'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
