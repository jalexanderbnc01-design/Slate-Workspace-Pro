import React from 'react';
import { 
  FileText, 
  Calendar, 
  Inbox, 
  X, 
  ArrowRight, 
  AlertTriangle 
} from 'lucide-react';
import { NotificationItem, NotificationType } from '../types';

interface ToastNotificationProps {
  toasts: NotificationItem[];
  onDismiss: (id: string) => void;
  onActionClick: (notification: NotificationItem) => void;
  onOpenPanel: () => void;
}

export const ToastNotification: React.FC<ToastNotificationProps> = ({
  toasts,
  onDismiss,
  onActionClick,
  onOpenPanel,
}) => {
  if (toasts.length === 0) return null;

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

  const getBorderColor = (type: NotificationType) => {
    switch (type) {
      case 'DOCUMENT_DEADLINE':
        return 'border-amber-500/50 bg-[#14120B]';
      case 'INTERVIEW_CHANGE':
        return 'border-blue-500/50 bg-[#0B121A]';
      case 'HR_REQUEST':
        return 'border-emerald-500/50 bg-[#0B1510]';
      default:
        return 'border-zinc-700 bg-[#0F1115]';
    }
  };

  return (
    <div className="fixed top-16 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none font-mono text-xs">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto p-3.5 rounded-lg border shadow-2xl space-y-2 backdrop-blur-md animate-in slide-in-from-right duration-300 ${getBorderColor(toast.type)}`}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded bg-zinc-900 border border-zinc-800 shrink-0">
                {getTypeIcon(toast.type)}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-white">
                LIVE ALERT // {toast.type.replace('_', ' ')}
              </span>
            </div>
            
            <button
              onClick={() => onDismiss(toast.id)}
              className="text-zinc-500 hover:text-white p-0.5 rounded transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Body */}
          <div>
            <h4 className="font-bold text-white text-xs leading-snug">
              {toast.title}
            </h4>
            <p className="text-zinc-400 text-[11px] font-sans mt-0.5 line-clamp-2">
              {toast.message}
            </p>
          </div>

          {/* Quick Actions */}
          <div className="pt-1.5 border-t border-zinc-800/80 flex items-center justify-between gap-2 text-[10px]">
            <button
              onClick={() => {
                onOpenPanel();
                onDismiss(toast.id);
              }}
              className="text-zinc-400 hover:text-white transition-colors"
            >
              Open Alert Center
            </button>

            {toast.actionLabel && (
              <button
                onClick={() => {
                  onActionClick(toast);
                  onDismiss(toast.id);
                }}
                className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-black font-bold flex items-center gap-1 transition-all"
              >
                <span>{toast.actionLabel}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};
