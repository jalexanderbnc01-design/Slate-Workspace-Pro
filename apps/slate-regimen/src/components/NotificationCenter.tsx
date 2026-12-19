import React, { useState } from 'react';
import { Bell, Check, Clock3, X } from 'lucide-react';
import { Habit, HabitNotificationRecord } from '../types';

interface NotificationCenterProps {
  notifications: HabitNotificationRecord[];
  habits: Habit[];
  onComplete: (notification: HabitNotificationRecord, habit: Habit) => void;
  onSnooze: (id: string, minutes: number) => void;
  defaultSnoozeMinutes: number;
  onSkip: (id: string) => void;
  onRead: (id: string) => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({ notifications, habits, onComplete, onSnooze, defaultSnoozeMinutes, onSkip, onRead }) => {
  const [open, setOpen] = useState(false);
  const unread = notifications.filter((item) => !item.read).length;
  return <div className="horizonNotificationCenter">
    <button type="button" className="horizonNotificationBell" aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`} onClick={() => setOpen((value) => !value)}><Bell size={15} />{unread > 0 && <span>{unread}</span>}</button>
    {open && <section className="horizonNotificationPanel" aria-label="Notifications"><header><div><strong>Notifications</strong><small>{notifications.length ? `${notifications.length} active` : 'All clear'}</small></div><button type="button" aria-label="Close notifications" onClick={() => setOpen(false)}><X size={14} /></button></header>{notifications.length ? notifications.slice().reverse().map((item) => { const habit = item.habitId ? habits.find((entry) => entry.id === item.habitId) : null; return <article className={`horizonNotificationItem ${item.type.toLowerCase()}`} key={item.id} onClick={() => onRead(item.id)}><div className="horizonNotificationItemHead"><span>● {item.type.replaceAll('_', ' ')}</span><time>{new Date(item.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</time></div><b>{item.title}</b><p>{item.message}</p>{habit && <div className="horizonNotificationActions"><button type="button" onClick={(event) => { event.stopPropagation(); onComplete(item, habit); }}><Check size={12} /> Complete</button><button type="button" onClick={(event) => { event.stopPropagation(); onSnooze(item.id, defaultSnoozeMinutes); }}><Clock3 size={12} /> Snooze</button><button type="button" onClick={(event) => { event.stopPropagation(); onSkip(item.id); }}>Skip today</button></div>}</article>; }) : <div className="horizonNotificationEmpty">No reminders need attention.</div>}</section>}
  </div>;
};
