/**
 * WorkspaceHome.tsx
 * Google Material 3 Workspace Bento Grid Dashboard:
 * Features modular Bento cards for greeting hero, schedule, priority emails,
 * recent drive files, standout tasks, and quick actions.
 */

import React from 'react';
import {
  Mail,
  Calendar as CalendarIcon,
  FileText,
  Table,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Video,
  ExternalLink,
  Plus,
  RefreshCw,
  FolderOpen,
  UserCheck,
  StickyNote,
} from 'lucide-react';
import {
  CalendarEvent,
  DriveItem,
  EmailMessage,
  GoogleAuthStatus,
  GoogleTask,
  GoogleUserProfile,
  WorkspaceSection,
} from '../../types/slate';

interface WorkspaceHomeProps {
  authStatus: GoogleAuthStatus;
  userProfile: GoogleUserProfile | null;
  isDemoMode: boolean;
  emails: EmailMessage[];
  events: CalendarEvent[];
  files: DriveItem[];
  tasks: GoogleTask[];
  onNavigate: (section: WorkspaceSection) => void;
  onOpenConnectDialog: () => void;
  onSync: () => void;
  onOpenNewCompose?: () => void;
}

export const WorkspaceHome: React.FC<WorkspaceHomeProps> = ({
  authStatus,
  userProfile,
  isDemoMode,
  emails,
  events,
  files,
  tasks,
  onNavigate,
  onOpenConnectDialog,
  onSync,
  onOpenNewCompose,
}) => {
  const isConnected = authStatus === 'CONNECTED';
  const unreadEmails = emails.filter((e) => !e.isRead);
  const pendingTasks = tasks.filter((t) => !t.completed);
  const recentDocs = files.filter((f) => f.type === 'doc' || f.type === 'sheet').slice(0, 4);
  const upcomingEvents = events.slice(0, 4);

  // Time-of-day greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const displayName = userProfile?.name?.split(' ')[0] || 'there';

  return (
    <div
      id="workspace-home-view"
      className="h-full overflow-y-auto p-5 md:p-6 bg-[#111214] text-[#e2e2e6] space-y-4"
    >
      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* ── 1. GREETING & STATUS HERO (Bento Card: Col 8) ── */}
        <div
          id="bento-hero-card"
          className="col-span-12 lg:col-span-8 bg-[#1a1c1e] rounded-3xl p-6 border border-[#444746] flex flex-col justify-between min-h-[200px] shadow-sm relative overflow-hidden group"
        >
          {/* Subtle Ambient Aura */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-blue-500/10 via-indigo-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />

          <div>
            <div className="flex items-center justify-between gap-3 mb-2">
              <div className="flex items-center gap-2.5">
                {isConnected ? (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#1e2a1d] text-[#b4ff98] border border-[#2d4d2b] flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#b4ff98]" /> Google Account Connected
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#2d2f31] text-[#c4c7c5] border border-[#444746]">
                    Ready to Connect
                  </span>
                )}
              </div>

              <button
                onClick={onSync}
                title="Synchronize Google Workspace data"
                className="p-1.5 rounded-full text-[#c4c7c5] hover:text-white hover:bg-[#2d2f31] transition cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            <h1 className="text-3xl sm:text-4xl font-light text-[#e2e2e6] tracking-tight">
              {getGreeting()},{' '}
              <span className="text-[#a8c7fa] font-medium">{displayName}</span>.
            </h1>

            <p className="text-xs text-[#c4c7c5] mt-1.5 max-w-lg">
              {isConnected
                ? (userProfile?.email ? `Signed in as ${userProfile.email}. Gmail, Calendar, Drive & Tasks synced.` : 'Google Workspace connected and synced.')
                : 'Connect your Google account to access your Gmail, Calendar, Drive documents, and Tasks in Slate.'}
            </p>
          </div>

          {/* Stat Capsules in Hero */}
          <div className="flex flex-wrap gap-3 mt-6 pt-4 border-t border-[#444746]/60">
            <div
              onClick={() => onNavigate('mail')}
              className="px-4 py-2 bg-[#2d2f31] hover:bg-[#383b3e] rounded-2xl border border-[#444746] flex items-center gap-3 cursor-pointer transition shadow-xs"
            >
              <span className="text-xl">✉️</span>
              <div>
                <p className="text-xs font-bold text-white">
                  {unreadEmails.length} New Message{unreadEmails.length === 1 ? '' : 's'}
                </p>
                <p className="text-[10px] text-[#c4c7c5]">Primary Inbox</p>
              </div>
            </div>

            <div
              onClick={() => onNavigate('calendar')}
              className="px-4 py-2 bg-[#2d2f31] hover:bg-[#383b3e] rounded-2xl border border-[#444746] flex items-center gap-3 cursor-pointer transition shadow-xs"
            >
              <span className="text-xl">📅</span>
              <div>
                <p className="text-xs font-bold text-white">
                  {upcomingEvents.length > 0 ? `Next: ${upcomingEvents[0].title}` : "Today's Agenda"}
                </p>
                <p className="text-[10px] text-[#c4c7c5]">
                  {upcomingEvents.length > 0
                    ? `Starts ${new Date(upcomingEvents[0].start).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}`
                    : 'No remaining events'}
                </p>
              </div>
            </div>

            <div
              onClick={() => onNavigate('apis')}
              className="px-4 py-2 bg-[#2d2f31] hover:bg-[#383b3e] rounded-2xl border border-[#444746] flex items-center gap-3 cursor-pointer transition shadow-xs"
            >
              <span className="text-xl">⚡</span>
              <div>
                <p className="text-xs font-bold text-white">APIs & Services</p>
                <p className="text-[10px] text-[#c4c7c5]">Inspect & Test REST Endpoints</p>
              </div>
            </div>

            {!isConnected && (
              <button
                onClick={onOpenConnectDialog}
                className="px-4 py-2 bg-[#004a77] hover:bg-[#005a8f] text-[#c2e7ff] rounded-2xl border border-[#00609b] flex items-center gap-2 text-xs font-semibold cursor-pointer transition ml-auto"
              >
                Connect Google Account <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* ── 2. SCHEDULE / AGENDA (Bento Card: Col 4) ── */}
        <div
          id="bento-schedule-card"
          className="col-span-12 lg:col-span-4 bg-[#1a1c1e] rounded-3xl border border-[#444746] overflow-hidden flex flex-col justify-between shadow-sm"
        >
          <div className="p-4 border-b border-[#444746] flex justify-between items-center bg-[#1a1c1e]">
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-[#a8c7fa]" />
              <span className="font-medium text-sm text-[#e2e2e6]">Schedule</span>
            </div>
            <button
              onClick={() => onNavigate('calendar')}
              className="text-xs font-medium text-[#a8c7fa] hover:underline cursor-pointer flex items-center gap-1"
            >
              Today <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="p-4 space-y-3.5 flex-1 overflow-y-auto">
            {upcomingEvents.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center py-6 text-center text-xs text-[#c4c7c5]">
                <CalendarIcon className="w-8 h-8 mb-2 opacity-30 text-[#a8c7fa]" />
                No scheduled events for today.
              </div>
            ) : (
              upcomingEvents.map((evt, idx) => {
                const colors = ['bg-blue-400', 'bg-green-400', 'bg-purple-400', 'bg-amber-400'];
                const barColor = colors[idx % colors.length];

                return (
                  <div
                    key={evt.id}
                    onClick={() => onNavigate('calendar')}
                    className="flex gap-3 items-start group cursor-pointer"
                  >
                    <div className={`w-1.5 h-9 ${barColor} rounded-full shrink-0 mt-0.5`} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-white truncate group-hover:text-[#a8c7fa] transition">
                          {evt.title}
                        </p>
                        {evt.hangoutLink && (
                          <a
                            href={evt.hangoutLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="p-1 rounded bg-[#004a77] text-[#c2e7ff] hover:bg-[#005a8f] text-[10px] flex items-center gap-1"
                            title="Join Meet"
                          >
                            <Video className="w-2.5 h-2.5" />
                          </a>
                        )}
                      </div>
                      <p className="text-[10px] text-[#c4c7c5] mt-0.5">
                        {new Date(evt.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
                        {new Date(evt.end).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ── 3. RECENT FILES (Bento Card: Col 4) ── */}
        <div
          id="bento-recent-files-card"
          className="col-span-12 md:col-span-6 lg:col-span-4 bg-[#1a1c1e] rounded-3xl border border-[#444746] p-5 flex flex-col justify-between shadow-sm"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-[#c4c7c5] uppercase tracking-wider flex items-center gap-2">
                <FolderOpen className="w-3.5 h-3.5 text-[#a8c7fa]" />
                Recent Files
              </h3>
              <button
                onClick={() => onNavigate('drive')}
                className="text-xs text-[#a8c7fa] hover:underline cursor-pointer"
              >
                View all
              </button>
            </div>

            <div className="space-y-2">
              {recentDocs.length === 0 ? (
                <p className="text-xs text-[#c4c7c5] py-4 text-center">No recent files found.</p>
              ) : (
                recentDocs.map((doc) => {
                  const isSheet = doc.type === 'sheet';
                  return (
                    <div
                      key={doc.id}
                      onClick={() => onNavigate(isSheet ? 'sheets' : 'docs')}
                      className="flex items-center gap-3 p-2.5 hover:bg-[#2d2f31] rounded-2xl transition-colors cursor-pointer"
                    >
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                          isSheet
                            ? 'bg-[#1b3b22] text-[#78d689]'
                            : 'bg-[#172b4d] text-[#8ab4f8]'
                        }`}
                      >
                        {isSheet ? 'S' : 'W'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-[#e2e2e6] truncate">{doc.name}</p>
                        <p className="text-[10px] text-[#c4c7c5] truncate">
                          Modified {new Date(doc.modifiedTime).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* ── 4. PRIORITY MESSAGES (Bento Card: Col 4) ── */}
        <div
          id="bento-priority-mail-card"
          className="col-span-12 md:col-span-6 lg:col-span-4 bg-[#1a1c1e] rounded-3xl border border-[#444746] p-5 flex flex-col justify-between shadow-sm"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-[#c4c7c5] uppercase tracking-wider flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#f28b82]" />
                Priority Mail
              </h3>
              <button
                onClick={() => onNavigate('mail')}
                className="text-xs text-[#a8c7fa] hover:underline cursor-pointer"
              >
                Open Inbox
              </button>
            </div>

            <div className="space-y-2">
              {emails.slice(0, 3).map((mail) => (
                <div
                  key={mail.id}
                  onClick={() => onNavigate('mail')}
                  className="p-2.5 hover:bg-[#2d2f31] rounded-2xl transition-colors cursor-pointer border border-transparent hover:border-[#444746]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#e2e2e6] truncate">{mail.sender}</span>
                    <span className="text-[10px] text-[#c4c7c5] whitespace-nowrap">{mail.date}</span>
                  </div>
                  <p className="text-xs font-medium text-[#a8c7fa] truncate mt-0.5">{mail.subject}</p>
                  <p className="text-[11px] text-[#c4c7c5] truncate mt-0.5">{mail.snippet}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── 5. TASKS STANDOUT ACCENT BENTO CARD (Col 2 or 4) ── */}
        <div
          id="bento-tasks-accent-card"
          onClick={() => onNavigate('tasks')}
          className="col-span-12 md:col-span-6 lg:col-span-2 bg-[#a8c7fa] rounded-3xl p-5 text-[#041e49] flex flex-col justify-between shadow-md cursor-pointer hover:bg-[#b8d2fc] transition"
        >
          <div className="flex justify-between items-start">
            <span className="font-bold text-sm">Tasks</span>
            <span className="bg-[#041e49] text-white px-2 py-0.5 rounded-full text-[10px] font-semibold">
              {pendingTasks.length} Pending
            </span>
          </div>

          <div className="space-y-2 my-2">
            {pendingTasks.slice(0, 2).map((t) => (
              <div key={t.id} className="flex items-center gap-2 text-xs font-medium">
                <div className="w-3.5 h-3.5 border-2 border-[#041e49] rounded-sm shrink-0" />
                <span className="truncate">{t.title}</span>
              </div>
            ))}
          </div>

          <div className="text-[11px] font-semibold flex items-center gap-1 text-[#041e49]">
            View tasks <ArrowRight className="w-3 h-3" />
          </div>
        </div>

        {/* ── 6. QUICK NOTE / QUICK ACTION BENTO CARD (Col 2 or 4) ── */}
        <div
          id="bento-quick-action-card"
          onClick={() => {
            if (onOpenNewCompose) onOpenNewCompose();
            else onNavigate('mail');
          }}
          className="col-span-12 md:col-span-6 lg:col-span-2 bg-[#2d2f31] rounded-3xl border border-[#444746] p-5 flex flex-col justify-center items-center text-center cursor-pointer hover:bg-[#383b3e] transition group"
        >
          <div className="w-12 h-12 bg-[#004a77] group-hover:bg-[#005a8f] rounded-full flex items-center justify-center mb-2 text-[#c2e7ff] transition">
            <Plus className="w-6 h-6" />
          </div>
          <p className="text-xs font-bold text-[#e2e2e6]">Quick Message</p>
          <p className="text-[10px] text-[#c4c7c5]">Compose via Gmail</p>
        </div>
      </div>
    </div>
  );
};

