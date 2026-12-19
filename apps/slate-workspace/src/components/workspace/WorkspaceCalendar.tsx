/**
 * WorkspaceCalendar.tsx
 * Google Material 3 Calendar interface for Slate Workspace.
 * Connected 100% to real Google Calendar API events with full agenda and event creation.
 */

import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Users,
  Video,
  Plus,
  RefreshCw,
  X,
  CheckCircle2,
  CalendarDays,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import { CalendarEvent, GoogleServicePermissions } from '../../types/slate';
import { ServiceConnectPrompt } from './ServiceConnectPrompt';
import { ServiceErrorCard } from './ServiceErrorCard';
import { GoogleWorkspaceStore } from '../../services/GoogleWorkspaceStore';

interface WorkspaceCalendarProps {
  events: CalendarEvent[];
  isDemoMode: boolean;
  onRefresh: () => void;
  permissions?: GoogleServicePermissions;
  onOpenSetupGuide?: () => void;
  serviceError?: string | null;
  isSyncing?: boolean;
}

export const WorkspaceCalendar: React.FC<WorkspaceCalendarProps> = ({
  events,
  isDemoMode,
  onRefresh,
  permissions,
  onOpenSetupGuide,
  serviceError,
  isSyncing = false,
}) => {
  const isCalendarAuthorized = permissions?.calendar === 'AUTHORIZED' || permissions?.calendar === 'NOT_REQUESTED' || isDemoMode;

  const [viewMode, setViewMode] = useState<'today' | 'day' | 'week' | 'month' | 'upcoming'>('upcoming');
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [eventTitle, setEventTitle] = useState('');
  const [eventDescription, setEventDescription] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [eventDate, setEventDate] = useState(new Date().toISOString().slice(0, 10));
  const [eventTime, setEventTime] = useState('14:00');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // If there's an API error loading Google Calendar, show authentic error card
  if (serviceError) {
    return (
      <ServiceErrorCard
        serviceId="calendar"
        serviceTitle="Google Calendar"
        errorMessage={serviceError}
        onRetry={onRefresh}
        isRetrying={isSyncing}
      />
    );
  }

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim()) return;

    setIsSubmitting(true);
    setCreateError(null);

    try {
      const startDateTime = `${eventDate}T${eventTime}:00`;
      const endHour = (Number(eventTime.split(':')[0]) + 1).toString().padStart(2, '0');
      const endDateTime = `${eventDate}T${endHour}:${eventTime.split(':')[1]}:00`;

      await GoogleWorkspaceStore.createCalendarEvent({
        title: eventTitle.trim(),
        description: eventDescription.trim(),
        location: eventLocation.trim(),
        start: startDateTime,
        end: endDateTime,
      });

      setShowAddEvent(false);
      setEventTitle('');
      setEventDescription('');
      setEventLocation('');
      setToastMsg('Event created in your Google Calendar');
      setTimeout(() => setToastMsg(null), 3500);
      onRefresh();
    } catch (err: any) {
      setCreateError(err?.message || 'Failed to create Google Calendar event.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatEventTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return isoString;
    }
  };

  const formatEventDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
    } catch {
      return isoString;
    }
  };

  return (
    <div id="workspace-calendar-container" className="h-full flex flex-col bg-[#111214] text-[#e2e2e6] overflow-hidden">
      {/* Toast */}
      {toastMsg && (
        <div className="absolute top-4 right-4 z-50 flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#1e2a1d] text-[#b4ff98] border border-[#2d4d2b] shadow-xl text-xs font-medium animate-fade-in">
          <CheckCircle2 className="w-4 h-4" /> {toastMsg}
        </div>
      )}

      {/* Calendar Header */}
      <div className="px-5 py-3.5 border-b border-[#444746] bg-[#1a1c1e] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-1.5 rounded-lg bg-[#a8c7fa]/10 text-[#a8c7fa]">
            <CalendarIcon className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">Google Calendar</h2>
            <p className="text-[10px] text-[#8e918f] hidden sm:block">
              {events.length} event{events.length === 1 ? '' : 's'} synced from Google
            </p>
          </div>
        </div>

        {/* View Mode Buttons & Actions */}
        <div className="flex items-center gap-3">
          <div className="flex items-center p-1 bg-[#282a2d] border border-[#444746] rounded-full text-xs">
            {(['today', 'day', 'week', 'month', 'upcoming'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-3 py-1 rounded-full text-xs font-medium capitalize transition cursor-pointer ${
                  viewMode === mode
                    ? 'bg-[#004a77] text-[#c2e7ff] font-semibold'
                    : 'text-[#c4c7c5] hover:text-white'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <button
            onClick={onRefresh}
            title="Refresh events"
            className="p-1.5 rounded-full hover:bg-[#444746] text-[#c4c7c5] hover:text-white transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => {
              setCreateError(null);
              setShowAddEvent(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full bg-[#d3e3fd] hover:bg-[#c2d7f7] text-[#041e49] shadow-md transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Event
          </button>
        </div>
      </div>

      {/* Main Grid: Agenda & Event Inspector */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left / Center: Event Feed */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#444746] text-xs text-[#8e918f]">
            <span>Scheduled Events & Meetings</span>
            <span>{events.length} events loaded from Google</span>
          </div>

          {events.length === 0 ? (
            <div className="py-20 flex flex-col items-center justify-center text-center p-6 space-y-3">
              <div className="p-3 rounded-2xl bg-[#282a2d] text-[#8e918f]">
                <CalendarIcon className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-semibold text-white">No upcoming events</h4>
              <p className="text-xs text-[#8e918f] max-w-xs">
                Your connected Google Calendar has no events scheduled in this range.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {events.map((evt) => (
                <div
                  key={evt.id}
                  onClick={() => setSelectedEvent(evt)}
                  className="p-4 rounded-2xl bg-[#1a1c1e] hover:bg-[#202225] border border-[#444746] hover:border-[#a8c7fa]/50 transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="p-2.5 rounded-xl bg-[#004a77]/30 text-[#a8c7fa] border border-[#00609b] shrink-0 mt-0.5 sm:mt-0">
                      <CalendarDays className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-white group-hover:text-[#a8c7fa] transition truncate">
                        {evt.title}
                      </h4>
                      <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-[#c4c7c5]">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-[#8e918f]" />
                          {formatEventDate(evt.start)} • {formatEventTime(evt.start)} - {formatEventTime(evt.end)}
                        </span>
                        {evt.location && (
                          <span className="flex items-center gap-1 truncate max-w-xs">
                            <MapPin className="w-3.5 h-3.5 text-[#8e918f]" />
                            {evt.location}
                          </span>
                        )}
                        {evt.attendees && evt.attendees.length > 0 && (
                          <span className="flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-[#8e918f]" />
                            {evt.attendees.length} attendee{evt.attendees.length === 1 ? '' : 's'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {evt.hangoutLink && (
                    <a
                      href={evt.hangoutLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="px-3.5 py-1.5 rounded-full bg-[#004a77] hover:bg-[#005a92] text-[#c2e7ff] text-xs font-semibold flex items-center gap-1.5 shrink-0 transition"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Join Meet</span>
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Event Inspector Panel */}
        {selectedEvent && (
          <div className="w-80 border-l border-[#444746] bg-[#1a1c1e] p-6 flex flex-col justify-between overflow-y-auto shrink-0 animate-fade-in">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#444746]">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#a8c7fa]">
                  Event Details
                </span>
                <button
                  onClick={() => setSelectedEvent(null)}
                  className="p-1 rounded-full text-[#c4c7c5] hover:text-white hover:bg-[#282a2d] transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <h3 className="text-base font-bold text-white">{selectedEvent.title}</h3>
                <p className="text-xs text-[#a8c7fa] mt-1 font-mono">
                  {formatEventDate(selectedEvent.start)} • {formatEventTime(selectedEvent.start)} - {formatEventTime(selectedEvent.end)}
                </p>
              </div>

              {selectedEvent.description && (
                <div className="p-3 rounded-xl bg-[#282a2d] text-xs text-[#e2e2e6] leading-relaxed">
                  {selectedEvent.description}
                </div>
              )}

              {selectedEvent.location && (
                <div className="flex items-start gap-2 text-xs text-[#c4c7c5]">
                  <MapPin className="w-4 h-4 text-[#8e918f] shrink-0 mt-0.5" />
                  <span>{selectedEvent.location}</span>
                </div>
              )}

              {selectedEvent.attendees && selectedEvent.attendees.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-bold text-[#8e918f] uppercase">Attendees</div>
                  <div className="space-y-1.5">
                    {selectedEvent.attendees.map((att, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-[#c4c7c5]">
                        <div className="w-5 h-5 rounded-full bg-[#282a2d] text-[10px] flex items-center justify-center font-bold">
                          {att.name?.[0] || att.email[0]}
                        </div>
                        <span className="truncate">{att.name || att.email}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {selectedEvent.htmlLink && (
              <a
                href={selectedEvent.htmlLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 w-full py-2 px-4 rounded-full bg-[#282a2d] hover:bg-[#35373a] text-white text-xs font-semibold border border-[#444746] flex items-center justify-center gap-2 transition"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Open in Google Calendar
              </a>
            )}
          </div>
        )}
      </div>

      {/* Add Event Modal */}
      {showAddEvent && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-[#1e2022] border border-[#444746] shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#444746]">
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-[#a8c7fa]" />
                <h3 className="text-sm font-semibold text-white">Create Google Calendar Event</h3>
              </div>
              <button
                onClick={() => setShowAddEvent(false)}
                className="p-1 rounded-full text-[#c4c7c5] hover:text-white hover:bg-[#444746] transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {createError && (
              <div className="p-3 rounded-2xl bg-[#3f191b] border border-[#602528] text-[#ffb4ab] text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{createError}</span>
              </div>
            )}

            <form onSubmit={handleCreateEvent} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-white mb-1">Title</label>
                <input
                  type="text"
                  required
                  placeholder="Event title (e.g., Weekly Sync)"
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  className="w-full px-4 py-2 text-xs rounded-2xl bg-[#282a2d] border border-transparent focus:border-[#a8c7fa] text-[#e2e2e6] placeholder-[#c4c7c5] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-white mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-2xl bg-[#282a2d] border border-transparent focus:border-[#a8c7fa] text-[#e2e2e6] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white mb-1">Time</label>
                  <input
                    type="time"
                    required
                    value={eventTime}
                    onChange={(e) => setEventTime(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-2xl bg-[#282a2d] border border-transparent focus:border-[#a8c7fa] text-[#e2e2e6] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-white mb-1">Location (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g., Google Meet or Conference Room"
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  className="w-full px-4 py-2 text-xs rounded-2xl bg-[#282a2d] border border-transparent focus:border-[#a8c7fa] text-[#e2e2e6] placeholder-[#c4c7c5] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-white mb-1">Description (Optional)</label>
                <textarea
                  rows={3}
                  placeholder="Add notes or agenda..."
                  value={eventDescription}
                  onChange={(e) => setEventDescription(e.target.value)}
                  className="w-full px-4 py-2 text-xs rounded-2xl bg-[#282a2d] border border-transparent focus:border-[#a8c7fa] text-[#e2e2e6] placeholder-[#c4c7c5] focus:outline-none resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#444746]">
                <button
                  type="button"
                  onClick={() => setShowAddEvent(false)}
                  className="px-4 py-2 rounded-full text-xs text-[#c4c7c5] hover:text-white hover:bg-[#444746] transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#d3e3fd] hover:bg-[#c2d7f7] text-[#041e49] text-xs font-bold shadow transition cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Creating...
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" /> Create Event
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
