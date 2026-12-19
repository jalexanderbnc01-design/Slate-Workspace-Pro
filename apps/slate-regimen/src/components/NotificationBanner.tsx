import React from 'react';
import { Habit } from '../types';
import { HabitIcon } from './HabitIcon';
import { Bell, Check, Eye, X, Clock } from 'lucide-react';

export interface ActiveNotification {
  id: string; // Unique notification id
  habit: Habit;
  timeStr: string;
}

interface NotificationBannerProps {
  notifications: ActiveNotification[];
  onComplete: (habit: Habit) => void;
  onView: (habit: Habit) => void;
  onDismiss: (id: string) => void;
  onRequestPermission?: () => void;
  permissionStatus?: NotificationPermission;
}

export const NotificationBanner: React.FC<NotificationBannerProps> = ({
  notifications,
  onComplete,
  onView,
  onDismiss,
  onRequestPermission,
  permissionStatus,
}) => {
  // Horizon and Classic use the Slate notification center as the single reminder surface.
  // Keep this legacy component inert so stale/shared mounts cannot cover app content.
  return null;

  /* return (
    <div className="fixed top-4 right-4 z-50 max-w-sm w-full space-y-2.5 px-4 sm:px-0">
      {notifications.map((notif) => (
        <div
          key={notif.id}
          className="bg-[#2D332A] text-white p-4 rounded-2xl shadow-2xl border border-[#424B3D] animate-in fade-in slide-in-from-top-4 duration-300"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-xs"
                style={{
                  backgroundColor: `${notif.habit.color}30`,
                  color: notif.habit.color,
                }}
              >
                <HabitIcon name={notif.habit.icon} className="w-5 h-5" />
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8C9A7E]">
                  <Bell className="w-3.5 h-3.5 text-[#C8934A] animate-bounce" />
                  <span>Habit Reminder ({notif.timeStr})</span>
                </div>
                <h4 className="font-bold text-sm text-white line-clamp-1">
                  {notif.habit.name}
                </h4>
                {notif.habit.description && (
                  <p className="text-xs text-[#A0A89B] line-clamp-1 mt-0.5">
                    {notif.habit.description}
                  </p>
                )}
              </div>
            </div>

            <button
              onClick={() => onDismiss(notif.id)}
              className="p-1 rounded-lg text-[#A0A89B] hover:text-white hover:bg-white/10 transition-colors"
              title="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3.5 pt-2.5 border-t border-white/10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  onComplete(notif.habit);
                  onDismiss(notif.id);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#8C9A7E] text-white text-xs font-semibold hover:bg-[#728065] transition-colors shadow-xs"
              >
                <Check className="w-3.5 h-3.5" />
                Complete Goal
              </button>

              <button
                onClick={() => {
                  onView(notif.habit);
                  onDismiss(notif.id);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 text-white text-xs font-semibold hover:bg-white/20 transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                Details
              </button>
            </div>

            <button
              onClick={() => onDismiss(notif.id)}
              className="text-[11px] text-[#A0A89B] hover:text-white transition-colors"
            >
              Dismiss
            </button>
          </div>
        </div>
      ))}
    </div>
  ); */
};
