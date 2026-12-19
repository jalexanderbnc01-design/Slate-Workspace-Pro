import React, { useState } from 'react';
import { 
  Calendar as CalendarIcon, 
  Plus, 
  Cake, 
  Award, 
  DollarSign, 
  Flag, 
  Users, 
  Briefcase, 
  Clock,
  Sparkles,
  X
} from 'lucide-react';
import { CalendarEvent } from '../types';

interface CompanyCalendarProps {
  events: CalendarEvent[];
  onAddNewEvent: (event: Partial<CalendarEvent>) => void;
  onOpenAI: (prompt: string) => void;
}

export const CompanyCalendar: React.FC<CompanyCalendarProps> = ({
  events,
  onAddNewEvent,
  onOpenAI,
}) => {
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventDate, setNewEventDate] = useState('2026-08-25');
  const [newEventType, setNewEventType] = useState<CalendarEvent['type']>('COMPANY_WIDE');

  const filteredEvents = events.filter(e => 
    selectedType === 'ALL' || e.type === selectedType
  );

  const getEventIcon = (type: CalendarEvent['type']) => {
    switch (type) {
      case 'BIRTHDAY': return <Cake className="w-3.5 h-3.5 text-amber-400" />;
      case 'ANNIVERSARY': return <Award className="w-3.5 h-3.5 text-emerald-400" />;
      case 'PAYROLL': return <DollarSign className="w-3.5 h-3.5 text-emerald-400" />;
      case 'HOLIDAY': return <CalendarIcon className="w-3.5 h-3.5 text-purple-400" />;
      case 'DEADLINE': return <Flag className="w-3.5 h-3.5 text-rose-400" />;
      case 'INTERVIEW': return <Briefcase className="w-3.5 h-3.5 text-blue-400" />;
      default: return <Users className="w-3.5 h-3.5 text-zinc-400" />;
    }
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim()) return;

    onAddNewEvent({
      title: newEventTitle,
      date: newEventDate,
      type: newEventType,
      time: '10:00 AM',
      description: 'Scheduled command event',
    });

    setNewEventTitle('');
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-4 text-zinc-300">
      
      {/* Calendar Header */}
      <div className="p-6 bg-[#0F1115] border border-zinc-800/50 rounded flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1 flex items-center gap-2">
            <CalendarIcon className="w-3.5 h-3.5 text-emerald-400" />
            <span>OPERATIONAL TIMELINES & SCHEDULES</span>
          </div>
          <h1 className="text-2xl font-light text-white tracking-tight">
            COMPANY CALENDAR & EVENT RADAR
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Birthdays, anniversaries, milestone deliverables, and payroll cycles.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onOpenAI("Generate an agenda for the upcoming All-Hands company briefing including anniversary recognitions.")}
            className="px-3.5 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 text-xs font-mono flex items-center gap-1.5 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>AI All-Hands Agenda</span>
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-black text-xs font-mono font-bold flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Event</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1 bg-[#0F1115] p-2 rounded border border-zinc-800/50 font-mono text-xs">
        <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest px-2">FILTER:</span>
        {['ALL', 'BIRTHDAY', 'ANNIVERSARY', 'PAYROLL', 'DEADLINE', 'COMPANY_WIDE', 'INTERVIEW'].map((type) => (
          <button
            key={type}
            onClick={() => setSelectedType(type)}
            className={`px-3 py-1 rounded transition-all whitespace-nowrap ${
              selectedType === type
                ? 'bg-zinc-800 text-white border border-zinc-700'
                : 'text-zinc-400 bg-[#0A0B0E] hover:bg-zinc-900 border border-zinc-800'
            }`}
          >
            {type.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Events Chronological Stream */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredEvents.map((ev) => (
          <div
            key={ev.id}
            className="p-4 rounded bg-[#0F1115] border border-zinc-800/50 hover:border-zinc-700 transition-all space-y-3 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between text-xs font-mono mb-2">
                <span className="flex items-center gap-1.5 text-zinc-300 font-semibold text-[11px]">
                  {getEventIcon(ev.type)}
                  <span>{ev.type.replace('_', ' ')}</span>
                </span>
                <span className="text-zinc-400 text-[11px]">{ev.date}</span>
              </div>

              <h3 className="text-sm font-bold text-white">{ev.title}</h3>
              {ev.description && (
                <p className="text-xs text-zinc-400 mt-1 font-sans leading-relaxed">
                  {ev.description}
                </p>
              )}
            </div>

            <div className="pt-2.5 border-t border-zinc-800/50 flex items-center justify-between text-[11px] font-mono text-zinc-500">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-zinc-500" />
                <span>{ev.time || 'All Day Event'}</span>
              </span>
              {ev.employeeName && (
                <span className="text-zinc-300">{ev.employeeName}</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add Event Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
          <div className="relative w-full max-w-md bg-[#0F1115] border border-zinc-800 rounded p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-lg font-light text-white">Schedule Command Event</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="space-y-3 text-xs font-mono">
              <div>
                <label className="text-zinc-400 block mb-1 text-[10px] uppercase font-bold tracking-wider">EVENT TITLE</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Project Atlas Sprint Release, Birthday..."
                  value={newEventTitle}
                  onChange={(e) => setNewEventTitle(e.target.value)}
                  className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-3 py-2 text-zinc-200 focus:outline-none focus:border-zinc-700"
                />
              </div>

              <div>
                <label className="text-zinc-400 block mb-1 text-[10px] uppercase font-bold tracking-wider">EVENT DATE</label>
                <input
                  type="date"
                  required
                  value={newEventDate}
                  onChange={(e) => setNewEventDate(e.target.value)}
                  className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-3 py-2 text-zinc-200 focus:outline-none focus:border-zinc-700"
                />
              </div>

              <div>
                <label className="text-zinc-400 block mb-1 text-[10px] uppercase font-bold tracking-wider">EVENT TYPE</label>
                <select
                  value={newEventType}
                  onChange={(e) => setNewEventType(e.target.value as any)}
                  className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-3 py-2 text-zinc-200 focus:outline-none focus:border-zinc-700"
                >
                  <option value="COMPANY_WIDE">Company Wide</option>
                  <option value="DEADLINE">Sprint Deadline</option>
                  <option value="BIRTHDAY">Birthday</option>
                  <option value="ANNIVERSARY">Work Anniversary</option>
                  <option value="PAYROLL">Payroll Run</option>
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-1.5 bg-[#0A0B0E] hover:bg-zinc-800 text-zinc-300 border border-zinc-800 rounded font-mono text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-black font-mono font-bold text-xs rounded"
                >
                  Save Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
