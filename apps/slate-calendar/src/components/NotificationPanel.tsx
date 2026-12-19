import React from 'react';
import {
  Bell,
  BellOff,
  Volume2,
  VolumeX,
  Sparkles,
  CheckCircle,
  AlertTriangle,
  X,
  Clock,
  Trash2
} from 'lucide-react';
import { NotificationPermissionState } from '../utils/notificationService';
import { NotificationHistoryItem } from '../hooks/useEventNotifications';
import { CATEGORIES } from '../data/categoriesAndSeed';
import { CategoryType } from '../types';

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  permissionState: NotificationPermissionState;
  soundEnabled: boolean;
  onRequestPermission: () => Promise<NotificationPermissionState>;
  onToggleSound: () => void;
  onSendTestNotification: () => void;
  history: NotificationHistoryItem[];
}

export const NotificationPanel: React.FC<NotificationPanelProps> = ({
  isOpen,
  onClose,
  permissionState,
  soundEnabled,
  onRequestPermission,
  onToggleSound,
  onSendTestNotification,
  history,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-end p-4 pt-16 bg-slate-900/40 dark:bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-white dark:bg-[#141414] rounded-3xl shadow-2xl border border-slate-200 dark:border-[#1F1F1F] overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 slide-in-from-top-5 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-[#1F1F1F] bg-slate-50/50 dark:bg-[#0E0E0E]">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-xl bg-indigo-600/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400">
              <Bell className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Event Alerts & Settings
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-[#222] rounded-xl transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          {/* Permission Status Box */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#0E0E0E] border border-slate-200 dark:border-[#1F1F1F] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-700 dark:text-[#AAA]">
                Browser Notifications
              </span>
              {permissionState === 'granted' && (
                <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 font-bold text-[10px] flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" /> Active
                </span>
              )}
              {permissionState === 'default' && (
                <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 font-bold text-[10px]">
                  Permission Required
                </span>
              )}
              {permissionState === 'denied' && (
                <span className="px-2 py-0.5 rounded-md bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 font-bold text-[10px] flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> Blocked
                </span>
              )}
              {permissionState === 'unsupported' && (
                <span className="px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold text-[10px]">
                  Unsupported
                </span>
              )}
            </div>

            {permissionState === 'granted' && (
              <p className="text-[11px] text-slate-500 dark:text-[#666]">
                Browser notifications are active. You will receive popup alerts when events hit their start time or scheduled reminders.
              </p>
            )}

            {permissionState === 'default' && (
              <div className="space-y-2 pt-1">
                <p className="text-[11px] text-slate-600 dark:text-[#AAA]">
                  Enable browser permission so Chronos can alert you when events start.
                </p>
                <button
                  onClick={onRequestPermission}
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition-all shadow-[0_0_10px_rgba(79,70,229,0.3)] flex items-center justify-center gap-1.5"
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>Enable Browser Notifications</span>
                </button>
              </div>
            )}

            {permissionState === 'denied' && (
              <p className="text-[11px] text-rose-600 dark:text-rose-400">
                Notifications are blocked by browser settings. Please click the site settings icon in your browser address bar to allow notifications for this site. In-app alerts will still trigger below.
              </p>
            )}
          </div>

          {/* Controls: Audio Chime & Test Notification */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={onToggleSound}
              className={`p-3 rounded-2xl border text-left flex flex-col justify-between gap-1 transition-all ${
                soundEnabled
                  ? 'bg-indigo-50/50 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-900/50 text-indigo-900 dark:text-indigo-300'
                  : 'bg-slate-50 dark:bg-[#0E0E0E] border-slate-200 dark:border-[#1F1F1F] text-slate-600 dark:text-[#888]'
              }`}
            >
              <div className="flex items-center justify-between">
                {soundEnabled ? <Volume2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
                <span className="text-[10px] font-extrabold uppercase">
                  {soundEnabled ? 'ON' : 'OFF'}
                </span>
              </div>
              <span className="font-bold text-[11px]">Audio Chime</span>
            </button>

            <button
              onClick={onSendTestNotification}
              className="p-3 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900/50 text-purple-900 dark:text-purple-300 text-left flex flex-col justify-between gap-1 hover:bg-purple-100/60 dark:hover:bg-purple-950/40 transition-all"
            >
              <div className="flex items-center justify-between">
                <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <span className="text-[10px] font-extrabold uppercase">Test</span>
              </div>
              <span className="font-bold text-[11px]">Send Test Alert</span>
            </button>
          </div>

          {/* Notification History Feed */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-[#1F1F1F]">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-700 dark:text-[#AAA]">
                Recent Trigger History ({history.length})
              </span>
            </div>

            {history.length === 0 ? (
              <div className="py-8 text-center text-slate-400 dark:text-[#555] space-y-1">
                <Clock className="w-6 h-6 mx-auto opacity-40" />
                <p className="font-semibold text-[11px]">No alerts triggered yet</p>
                <p className="text-[10px]">Events arriving at their start time will appear here.</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {history.map((item) => {
                  const cat = CATEGORIES[item.category as CategoryType] || CATEGORIES.other;
                  return (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0E0E0E] border border-slate-200/80 dark:border-[#1F1F1F] flex items-start gap-2"
                    >
                      <span className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${cat.dotClass}`} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <h5 className="font-bold text-slate-800 dark:text-[#DDD] truncate text-[11px]">
                            {item.eventTitle}
                          </h5>
                          <span className="text-[9px] text-slate-400 dark:text-[#555] flex-shrink-0">
                            {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-500 dark:text-[#666] block">
                          {item.alertType === 'start' ? 'Start Time Alert' : 'Reminder'} • {item.timeStr}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
