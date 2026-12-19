import React, { useState, useMemo } from 'react';
import { 
  Bell, 
  FileText, 
  Calendar, 
  Inbox, 
  Check, 
  CheckCheck, 
  Trash2, 
  Pin, 
  Clock, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  X, 
  ArrowRight, 
  Zap, 
  Search,
  AlertTriangle
} from 'lucide-react';
import { NotificationItem, NotificationType, NotificationPriority } from '../types';

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: NotificationItem[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onDeleteNotification: (id: string) => void;
  onClearReadNotifications: () => void;
  onTogglePin: (id: string) => void;
  onSimulateAlert: (type: NotificationType) => void;
  onActionClick: (notification: NotificationItem) => void;
  onOpenAI: (prompt: string) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export const NotificationPanel: React.FC<NotificationPanelProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onDeleteNotification,
  onClearReadNotifications,
  onTogglePin,
  onSimulateAlert,
  onActionClick,
  onOpenAI,
  soundEnabled,
  onToggleSound,
}) => {
  const [filterType, setFilterType] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showSimulateMenu, setShowSimulateMenu] = useState<boolean>(false);

  const unreadCount = useMemo(() => notifications.filter(n => !n.read).length, [notifications]);
  const docCount = useMemo(() => notifications.filter(n => n.type === 'DOCUMENT_DEADLINE').length, [notifications]);
  const interviewCount = useMemo(() => notifications.filter(n => n.type === 'INTERVIEW_CHANGE').length, [notifications]);
  const requestCount = useMemo(() => notifications.filter(n => n.type === 'HR_REQUEST').length, [notifications]);

  const filteredNotifications = useMemo(() => {
    return notifications
      .filter(n => {
        // Tab category filter
        if (filterType === 'UNREAD' && n.read) return false;
        if (filterType === 'DOCUMENT_DEADLINE' && n.type !== 'DOCUMENT_DEADLINE') return false;
        if (filterType === 'INTERVIEW_CHANGE' && n.type !== 'INTERVIEW_CHANGE') return false;
        if (filterType === 'HR_REQUEST' && n.type !== 'HR_REQUEST') return false;
        
        // Search query filter
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = n.title.toLowerCase().includes(q);
          const matchMsg = n.message.toLowerCase().includes(q);
          const matchEmp = n.entityData?.employeeName?.toLowerCase().includes(q);
          const matchCand = n.entityData?.candidateName?.toLowerCase().includes(q);
          const matchTicket = n.entityData?.ticketNumber?.toLowerCase().includes(q);
          const matchDoc = n.entityData?.documentTitle?.toLowerCase().includes(q);
          return matchTitle || matchMsg || matchEmp || matchCand || matchTicket || matchDoc;
        }

        return true;
      })
      .sort((a, b) => {
        // Pinned items stay on top
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        // Unread items come before read items
        if (!a.read && b.read) return -1;
        if (a.read && !b.read) return 1;
        // Urgent / High priority
        const priorityOrder: Record<NotificationPriority, number> = { URGENT: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        }
        return (b.rawTime || 0) - (a.rawTime || 0);
      });
  }, [notifications, filterType, searchQuery]);

  if (!isOpen) return null;

  const getTypeIcon = (type: NotificationType) => {
    switch (type) {
      case 'DOCUMENT_DEADLINE':
        return <FileText className="w-4 h-4 text-amber-400" />;
      case 'INTERVIEW_CHANGE':
        return <Calendar className="w-4 h-4 text-blue-400" />;
      case 'HR_REQUEST':
        return <Inbox className="w-4 h-4 text-emerald-400" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-purple-400" />;
    }
  };

  const getTypeLabel = (type: NotificationType) => {
    switch (type) {
      case 'DOCUMENT_DEADLINE':
        return 'DOC DEADLINE';
      case 'INTERVIEW_CHANGE':
        return 'INTERVIEW UPDATE';
      case 'HR_REQUEST':
        return 'HR REQUEST';
      default:
        return 'SYSTEM ALERT';
    }
  };

  const getPriorityBadgeClass = (priority: NotificationPriority) => {
    switch (priority) {
      case 'URGENT':
        return 'bg-rose-950/60 text-rose-300 border-rose-800/80';
      case 'HIGH':
        return 'bg-amber-950/60 text-amber-300 border-amber-800/80';
      case 'MEDIUM':
        return 'bg-blue-950/40 text-blue-300 border-blue-900/60';
      case 'LOW':
      default:
        return 'bg-zinc-900 text-zinc-400 border-zinc-800';
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-[2px] transition-all animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg sm:max-w-xl h-full bg-[#0F1115] border-l border-zinc-800 shadow-2xl flex flex-col font-mono text-xs overflow-hidden">
        
        {/* Top Control Header */}
        <div className="p-4 sm:p-5 bg-[#0A0B0E] border-b border-zinc-800 space-y-3">
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center relative">
                <Bell className="w-4 h-4 text-emerald-400" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 text-black text-[9px] font-bold flex items-center justify-center font-mono animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                    REAL-TIME NOTIFICATION RADAR
                  </h2>
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-950/60 text-emerald-400 border border-emerald-800/60 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    LIVE STREAM
                  </span>
                </div>
                <div className="text-[10px] text-zinc-500 font-sans mt-0.5">
                  Document deadlines • Interview changes • HR requests
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Sound toggle */}
              <button
                onClick={onToggleSound}
                title={soundEnabled ? 'Audio chime enabled (click to mute)' : 'Audio chime muted (click to unmute)'}
                className={`p-1.5 rounded border transition-colors ${
                  soundEnabled 
                    ? 'bg-zinc-900 border-zinc-700 text-emerald-400 hover:text-emerald-300' 
                    : 'bg-[#0A0B0E] border-zinc-800 text-zinc-600 hover:text-zinc-400'
                }`}
              >
                {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>

              {/* Close Button */}
              <button
                onClick={onClose}
                className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded border border-transparent hover:border-zinc-700 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Simulation Generator & Batch Actions Bar */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800/60 text-[11px]">
            
            {/* Real-time trigger simulation dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowSimulateMenu(!showSimulateMenu)}
                className="px-2.5 py-1 rounded bg-zinc-900 hover:bg-zinc-800 text-emerald-400 border border-emerald-900/60 hover:border-emerald-700 flex items-center gap-1.5 font-bold transition-all text-[10px]"
              >
                <Zap className="w-3 h-3 text-emerald-400 fill-emerald-400/20" />
                <span>+ Trigger Live Alert</span>
              </button>

              {showSimulateMenu && (
                <div 
                  className="absolute left-0 mt-1.5 w-64 bg-[#0A0B0E] border border-zinc-700 rounded shadow-2xl p-1.5 z-50 space-y-1 animate-in fade-in zoom-in-95 duration-100"
                  onClick={() => setShowSimulateMenu(false)}
                >
                  <div className="px-2 py-1 text-[9px] text-zinc-500 font-bold uppercase tracking-wider border-b border-zinc-800">
                    SIMULATE REAL-TIME EVENT
                  </div>
                  <button
                    onClick={() => onSimulateAlert('DOCUMENT_DEADLINE')}
                    className="w-full text-left px-2.5 py-1.5 rounded hover:bg-zinc-800/80 text-zinc-300 hover:text-amber-300 flex items-center gap-2 text-xs transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Upcoming Document Deadline</span>
                  </button>
                  <button
                    onClick={() => onSimulateAlert('INTERVIEW_CHANGE')}
                    className="w-full text-left px-2.5 py-1.5 rounded hover:bg-zinc-800/80 text-zinc-300 hover:text-blue-300 flex items-center gap-2 text-xs transition-colors"
                  >
                    <Calendar className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span>Interview Schedule Change</span>
                  </button>
                  <button
                    onClick={() => onSimulateAlert('HR_REQUEST')}
                    className="w-full text-left px-2.5 py-1.5 rounded hover:bg-zinc-800/80 text-zinc-300 hover:text-emerald-300 flex items-center gap-2 text-xs transition-colors"
                  >
                    <Inbox className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>New HR Equipment/PTO Request</span>
                  </button>
                </div>
              )}
            </div>

            {/* Mark All Read & Clear Read */}
            <div className="flex items-center gap-2 text-[10px]">
              {unreadCount > 0 && (
                <button
                  onClick={onMarkAllAsRead}
                  className="text-zinc-400 hover:text-white flex items-center gap-1 transition-colors"
                >
                  <CheckCheck className="w-3 h-3 text-emerald-400" />
                  <span>Mark all read ({unreadCount})</span>
                </button>
              )}

              {notifications.some(n => n.read) && (
                <button
                  onClick={onClearReadNotifications}
                  className="text-zinc-500 hover:text-rose-400 flex items-center gap-1 transition-colors"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear read</span>
                </button>
              )}
            </div>
          </div>

          {/* Search Filter Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
            <input
              type="text"
              placeholder="Filter alerts by employee, ticket #, or keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0F1115] border border-zinc-800 rounded px-2.5 pl-8 py-1.5 text-zinc-200 placeholder-zinc-500 text-xs focus:outline-none focus:border-zinc-700"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Filter Tabs Strip */}
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5 text-[10px]">
            <button
              onClick={() => setFilterType('ALL')}
              className={`px-2.5 py-1 rounded transition-all whitespace-nowrap flex items-center gap-1.5 ${
                filterType === 'ALL'
                  ? 'bg-zinc-800 text-white border border-zinc-700 font-bold'
                  : 'text-zinc-400 bg-[#0F1115] hover:bg-zinc-900 border border-zinc-800'
              }`}
            >
              <span>ALL</span>
              <span className="text-zinc-500">({notifications.length})</span>
            </button>

            <button
              onClick={() => setFilterType('DOCUMENT_DEADLINE')}
              className={`px-2.5 py-1 rounded transition-all whitespace-nowrap flex items-center gap-1.5 ${
                filterType === 'DOCUMENT_DEADLINE'
                  ? 'bg-amber-950/40 text-amber-300 border border-amber-800/80 font-bold'
                  : 'text-zinc-400 bg-[#0F1115] hover:bg-zinc-900 border border-zinc-800'
              }`}
            >
              <FileText className="w-3 h-3 text-amber-400" />
              <span>DOC DEADLINES</span>
              <span className="text-zinc-500">({docCount})</span>
            </button>

            <button
              onClick={() => setFilterType('INTERVIEW_CHANGE')}
              className={`px-2.5 py-1 rounded transition-all whitespace-nowrap flex items-center gap-1.5 ${
                filterType === 'INTERVIEW_CHANGE'
                  ? 'bg-blue-950/40 text-blue-300 border border-blue-800/80 font-bold'
                  : 'text-zinc-400 bg-[#0F1115] hover:bg-zinc-900 border border-zinc-800'
              }`}
            >
              <Calendar className="w-3 h-3 text-blue-400" />
              <span>INTERVIEWS</span>
              <span className="text-zinc-500">({interviewCount})</span>
            </button>

            <button
              onClick={() => setFilterType('HR_REQUEST')}
              className={`px-2.5 py-1 rounded transition-all whitespace-nowrap flex items-center gap-1.5 ${
                filterType === 'HR_REQUEST'
                  ? 'bg-emerald-950/40 text-emerald-300 border border-emerald-800/80 font-bold'
                  : 'text-zinc-400 bg-[#0F1115] hover:bg-zinc-900 border border-zinc-800'
              }`}
            >
              <Inbox className="w-3 h-3 text-emerald-400" />
              <span>REQUESTS</span>
              <span className="text-zinc-500">({requestCount})</span>
            </button>

            <button
              onClick={() => setFilterType('UNREAD')}
              className={`px-2.5 py-1 rounded transition-all whitespace-nowrap flex items-center gap-1.5 ${
                filterType === 'UNREAD'
                  ? 'bg-zinc-800 text-emerald-400 border border-zinc-700 font-bold'
                  : 'text-zinc-400 bg-[#0F1115] hover:bg-zinc-900 border border-zinc-800'
              }`}
            >
              <span>UNREAD</span>
              <span className="text-emerald-400 font-bold">({unreadCount})</span>
            </button>
          </div>

        </div>

        {/* Notification Cards Stream */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filteredNotifications.length === 0 ? (
            <div className="p-10 text-center space-y-3 bg-[#0A0B0E] border border-zinc-800/50 rounded-lg my-auto">
              <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto text-zinc-500">
                <Check className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h4 className="text-zinc-300 font-bold text-sm">All Telemetry Clear</h4>
                <p className="text-zinc-500 text-[11px] font-sans mt-1 max-w-xs mx-auto">
                  No active alerts in this view. Use the button above to simulate live enterprise document deadlines, interview changes, or HR requests.
                </p>
              </div>
              <button
                onClick={() => onSimulateAlert('DOCUMENT_DEADLINE')}
                className="px-3 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 text-emerald-400 border border-zinc-700 text-xs font-mono"
              >
                Trigger Test Alert
              </button>
            </div>
          ) : (
            filteredNotifications.map((notif) => (
              <div
                key={notif.id}
                className={`p-3.5 sm:p-4 rounded-lg border transition-all relative group flex flex-col justify-between gap-2.5 ${
                  !notif.read
                    ? 'bg-[#12151B] border-zinc-700/80 shadow-md ring-1 ring-emerald-500/10'
                    : 'bg-[#0A0B0E] border-zinc-800/60 opacity-80 hover:opacity-100 hover:border-zinc-700'
                }`}
              >
                {/* Top Row: Type & Priority & Time */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="p-1 rounded bg-zinc-900 border border-zinc-800 shrink-0">
                      {getTypeIcon(notif.type)}
                    </span>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                      {getTypeLabel(notif.type)}
                    </span>
                    <span className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-bold uppercase border ${getPriorityBadgeClass(notif.priority)}`}>
                      {notif.priority}
                    </span>
                    {notif.pinned && (
                      <span className="text-[9px] text-amber-400 flex items-center gap-0.5 bg-amber-950/30 px-1 rounded border border-amber-800/40">
                        <Pin className="w-2.5 h-2.5 fill-amber-400" />
                        <span>PINNED</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-[10px] text-zinc-500">
                    <span className="flex items-center gap-1 font-mono">
                      <Clock className="w-2.5 h-2.5 text-zinc-500" />
                      <span>{notif.timestamp}</span>
                    </span>

                    {/* Pin button */}
                    <button
                      onClick={() => onTogglePin(notif.id)}
                      title={notif.pinned ? 'Unpin alert' : 'Pin alert to top'}
                      className={`p-1 rounded transition-colors ${
                        notif.pinned ? 'text-amber-400 bg-amber-950/40' : 'text-zinc-600 hover:text-zinc-300'
                      }`}
                    >
                      <Pin className="w-3 h-3" />
                    </button>

                    {/* Delete button */}
                    <button
                      onClick={() => onDeleteNotification(notif.id)}
                      title="Dismiss alert"
                      className="p-1 text-zinc-600 hover:text-rose-400 rounded transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Content */}
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className={`text-xs sm:text-sm font-bold ${!notif.read ? 'text-white' : 'text-zinc-300'}`}>
                      {notif.title}
                    </h3>
                    {!notif.read && (
                      <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0 mt-1 animate-pulse" title="Unread alert"></span>
                    )}
                  </div>

                  <p className="text-xs text-zinc-400 font-sans leading-relaxed">
                    {notif.message}
                  </p>
                </div>

                {/* Metadata Pills Strip */}
                {notif.entityData && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[10px] font-mono">
                    {notif.entityData.employeeName && (
                      <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300">
                        <span className="text-zinc-500">Personnel:</span> <strong>{notif.entityData.employeeName}</strong>
                      </span>
                    )}
                    {notif.entityData.candidateName && (
                      <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300">
                        <span className="text-zinc-500">Candidate:</span> <strong>{notif.entityData.candidateName}</strong>
                      </span>
                    )}
                    {notif.entityData.ticketNumber && (
                      <span className="px-2 py-0.5 rounded bg-emerald-950/30 border border-emerald-800/40 text-emerald-400 font-bold">
                        {notif.entityData.ticketNumber}
                      </span>
                    )}
                    {notif.entityData.daysRemaining !== undefined && (
                      <span className="px-2 py-0.5 rounded bg-amber-950/40 border border-amber-800/50 text-amber-300 font-bold">
                        ⏰ {notif.entityData.daysRemaining} days remaining
                      </span>
                    )}
                    {notif.entityData.newTime && (
                      <span className="px-2 py-0.5 rounded bg-blue-950/40 border border-blue-800/50 text-blue-300 font-bold">
                        📅 New Time: {notif.entityData.newTime}
                      </span>
                    )}
                    {notif.entityData.amount && (
                      <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-emerald-400">
                        Amount: <strong>{notif.entityData.amount}</strong>
                      </span>
                    )}
                  </div>
                )}

                {/* Bottom Action Footer */}
                <div className="pt-2 border-t border-zinc-800/60 flex items-center justify-between gap-2 text-[11px]">
                  
                  {/* AI Quick Audit */}
                  <button
                    onClick={() => {
                      onOpenAI(`Provide immediate tactical guidance and next steps for this alert:\nTitle: ${notif.title}\nDetails: ${notif.message}`);
                      onClose();
                    }}
                    className="text-zinc-500 hover:text-emerald-400 flex items-center gap-1 transition-colors text-[10px]"
                  >
                    <Sparkles className="w-3 h-3 text-emerald-400" />
                    <span>AI Copilot Analysis</span>
                  </button>

                  <div className="flex items-center gap-2">
                    {/* Mark read / unread toggle */}
                    <button
                      onClick={() => onMarkAsRead(notif.id)}
                      className="px-2 py-1 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors text-[10px]"
                    >
                      {notif.read ? 'Mark unread' : 'Mark read'}
                    </button>

                    {/* Primary Action Button */}
                    {notif.actionLabel && (
                      <button
                        onClick={() => {
                          onActionClick(notif);
                          if (!notif.read) onMarkAsRead(notif.id);
                          onClose();
                        }}
                        className="px-3 py-1 rounded bg-zinc-800 hover:bg-emerald-600 hover:text-black text-zinc-200 border border-zinc-700 hover:border-emerald-500 text-xs font-bold flex items-center gap-1 transition-all"
                      >
                        <span>{notif.actionLabel}</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                </div>

              </div>
            ))
          )}
        </div>

        {/* Footer Status Bar */}
        <div className="p-3 bg-[#0A0B0E] border-t border-zinc-800 flex items-center justify-between text-[10px] text-zinc-500 font-mono">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>EVENT QUEUE: {notifications.length} ITEMS</span>
          </div>
          <div>SOCKET // STATUS: CONNECTED</div>
        </div>

      </div>
    </div>
  );
};
