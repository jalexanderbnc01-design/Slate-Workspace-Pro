import React, { useState } from 'react';
import { Sparkles, X, Loader2, ArrowRight, Check, AlertCircle } from 'lucide-react';
import { CalendarEvent, CategoryType } from '../types';
import { CATEGORIES } from '../data/categoriesAndSeed';
import { formatDateISO } from '../utils/dateUtils';

interface AIQuickAddModalProps {
  isOpen: boolean;
  referenceDate: Date;
  onClose: () => void;
  onAddEvent: (event: CalendarEvent) => void;
}

export const AIQuickAddModal: React.FC<AIQuickAddModalProps> = ({
  isOpen,
  referenceDate,
  onClose,
  onAddEvent,
}) => {
  const [promptText, setPromptText] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [parsedPreview, setParsedPreview] = useState<Partial<CalendarEvent> | null>(null);

  if (!isOpen) return null;

  const samplePrompts = [
    'Team sync tomorrow at 3pm for 1 hour in Conference Room B',
    'Doctor checkup next Friday at 9:30am at Metro Health Clinic',
    'Project deadline this Sunday at 5pm',
    'Dinner with Sarah on August 15 at 7:00pm at Bistro Italian',
  ];

  const handleParse = async () => {
    if (!promptText.trim()) return;
    setLoading(true);
    setErrorMsg('');
    setParsedPreview(null);

    try {
      const res = await fetch('/api/parse-event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: promptText,
          referenceDate: referenceDate.toISOString(),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to parse event');
      }

      const evt = data.event;
      setParsedPreview({
        title: evt.title || 'New Event',
        startDate: evt.startDate || formatDateISO(referenceDate),
        startTime: evt.startTime || '09:00',
        endDate: evt.endDate || evt.startDate || formatDateISO(referenceDate),
        endTime: evt.endTime || '10:00',
        isAllDay: !!evt.isAllDay,
        category: (evt.category && CATEGORIES[evt.category as CategoryType] ? evt.category : 'work') as CategoryType,
        location: evt.location || '',
        description: evt.description || '',
      });
    } catch (err: any) {
      console.warn('Server Gemini parse fallback:', err);
      // Fallback local smart parse
      const fallbackIso = formatDateISO(referenceDate);
      setParsedPreview({
        title: promptText.trim(),
        startDate: fallbackIso,
        startTime: '10:00',
        endDate: fallbackIso,
        endTime: '11:00',
        isAllDay: false,
        category: 'work',
        location: '',
        description: 'Created via quick assistant',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = () => {
    if (!parsedPreview || !parsedPreview.title) return;

    const newEvent: CalendarEvent = {
      id: `ai-evt-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      title: parsedPreview.title,
      description: parsedPreview.description || '',
      location: parsedPreview.location || '',
      startDate: parsedPreview.startDate || formatDateISO(referenceDate),
      startTime: parsedPreview.startTime || '09:00',
      endDate: parsedPreview.endDate || parsedPreview.startDate || formatDateISO(referenceDate),
      endTime: parsedPreview.endTime || '10:00',
      isAllDay: !!parsedPreview.isAllDay,
      category: parsedPreview.category || 'work',
      priority: 'medium',
      recurrence: 'none',
    };

    onAddEvent(newEvent);
    onClose();
    setPromptText('');
    setParsedPreview(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/80 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-[#141414] rounded-3xl shadow-2xl border border-slate-200 dark:border-[#1F1F1F] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-[#1F1F1F] bg-gradient-to-r from-purple-500/10 via-indigo-500/10 to-blue-500/10 dark:from-purple-900/20 dark:via-indigo-900/20 dark:to-blue-900/20">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              AI Natural Language Quick Add
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-[#222] rounded-xl transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Input Body */}
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-[#AAA] mb-1.5">
              Describe your event in plain English:
            </label>
            <div className="relative">
              <textarea
                rows={3}
                placeholder="e.g. Coffee with Marcus tomorrow at 10am at Starbucks..."
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-2xl text-slate-900 dark:text-[#F0F0F0] placeholder-slate-400 dark:placeholder-[#555] focus:outline-none focus:ring-2 focus:ring-purple-500/40 resize-none"
                autoFocus
              />
            </div>
          </div>

          {/* Sample prompts */}
          <div>
            <span className="text-[11px] font-bold text-slate-400 dark:text-[#555] uppercase tracking-wider block mb-1.5">
              Try an example:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {samplePrompts.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => setPromptText(s)}
                  className="text-[11px] font-medium text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/60 px-2.5 py-1 rounded-xl hover:bg-purple-100 dark:hover:bg-purple-900/60 transition-colors text-left"
                >
                  "{s}"
                </button>
              ))}
            </div>
          </div>

          {/* Parse Trigger Button */}
          <button
            onClick={handleParse}
            disabled={loading || !promptText.trim()}
            className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Parsing details with Gemini AI...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Parse Event Details</span>
              </>
            )}
          </button>

          {/* Parsed Result Preview */}
          {parsedPreview && (
            <div className="p-4 bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl space-y-2 animate-in fade-in duration-200">
              <span className="text-[11px] font-bold uppercase text-emerald-800 dark:text-emerald-300 block">
                Extracted Event Preview:
              </span>
              <div className="space-y-1 text-xs text-slate-800 dark:text-[#AAA]">
                <div><span className="font-bold">Title:</span> {parsedPreview.title}</div>
                <div><span className="font-bold">Date & Time:</span> {parsedPreview.startDate} ({parsedPreview.startTime} - {parsedPreview.endTime})</div>
                <div><span className="font-bold">Category:</span> <span className="capitalize font-semibold text-indigo-600 dark:text-indigo-400">{parsedPreview.category}</span></div>
                {parsedPreview.location && <div><span className="font-bold">Location:</span> {parsedPreview.location}</div>}
              </div>

              <button
                onClick={handleConfirm}
                className="w-full mt-2 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-all"
              >
                <Check className="w-4 h-4" />
                <span>Confirm & Add to Calendar</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
