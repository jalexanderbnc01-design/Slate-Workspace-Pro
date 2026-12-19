import { useState, useEffect, useCallback, useRef } from 'react';
import { Habit, HabitLog, HabitNotificationRecord } from '../types';
import { formatDate } from '../lib/storage';
import { sounds } from '../lib/audio';
import { loadNotificationRecords, saveNotificationRecords, notificationIdentity } from '../lib/notificationStore';

interface UseHabitRemindersProps {
  habits: Habit[];
  logs: Record<string, HabitLog>;
  enabled: boolean;
  soundEnabled: boolean;
  quietHoursEnabled?: boolean;
  quietHoursStart?: string;
  quietHoursEnd?: string;
}

const toMinutes = (value: string) => { const [h, m] = value.split(':').map(Number); return (h || 0) * 60 + (m || 0); };
const inQuietHours = (now: Date, enabled: boolean, start: string, end: string) => {
  if (!enabled) return false;
  const current = now.getHours() * 60 + now.getMinutes(); const from = toMinutes(start); const until = toMinutes(end);
  return from > until ? current >= from || current < until : current >= from && current < until;
};
const isVisible = (item: HabitNotificationRecord, now = new Date()) => !item.dismissed && (!item.snoozedUntil || item.snoozedUntil <= now.toISOString());
const electronNotifications = () => {
  const host = window.parent && window.parent !== window ? window.parent : window;
  return (host as typeof window & { slateNotifications?: { send: (payload: unknown) => Promise<unknown> } }).slateNotifications;
};

export function useHabitReminders({ habits, logs, enabled, soundEnabled, quietHoursEnabled = true, quietHoursStart = '22:30', quietHoursEnd = '07:00' }: UseHabitRemindersProps) {
  const [activeNotifications, setActiveNotifications] = useState<HabitNotificationRecord[]>(() => loadNotificationRecords().filter((item) => isVisible(item)));
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>(() => typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'default');
  const firedRef = useRef<Set<string>>(new Set());
  const requestPermission = useCallback(async () => { if (typeof window === 'undefined' || !('Notification' in window)) return 'denied' as NotificationPermission; try { const result = await Notification.requestPermission(); setPermissionStatus(result); return result; } catch { return 'denied' as NotificationPermission; } }, []);
  const persist = useCallback((next: HabitNotificationRecord[]) => { setActiveNotifications(next.filter((item) => isVisible(item))); saveNotificationRecords(next); }, []);
  const triggerNotification = useCallback((habit: Habit, timeStr: string, type: HabitNotificationRecord['type'] = 'HABIT_DUE', ignoreQuietHours = false) => {
    const now = new Date(); const day = formatDate(now); const id = notificationIdentity(habit.id, day, type); const all = loadNotificationRecords();
    if (all.some((item) => item.id === id && !item.dismissed && (!item.snoozedUntil || item.snoozedUntil <= now.toISOString()))) return;
    const record: HabitNotificationRecord = { id, habitId: habit.id, source: 'Slate Regimen', sourceId: habit.id, category: type === 'STREAK_AT_RISK' ? 'overdue' : 'dailyCheckIn', type, title: type === 'STREAK_AT_RISK' ? `${habit.name} streak at risk` : `${habit.name} is scheduled`, message: type === 'STREAK_AT_RISK' ? 'Complete it today to protect your streak.' : `${habit.targetValue} ${habit.targetUnit} · scheduled for ${timeStr}.`, createdAt: now.toISOString(), scheduledFor: `${day}T${timeStr}:00`, read: false, dismissed: false };
    persist([...all.filter((item) => item.id !== id), record]);
    if (soundEnabled) sounds.playReminder();
    if (enabled && (ignoreQuietHours || !inQuietHours(now, quietHoursEnabled, quietHoursStart, quietHoursEnd))) {
      const desktop = electronNotifications();
      if (desktop) {
        void desktop.send({ id: record.id, source: 'Slate Regimen', sourceId: habit.id, type: type.toLowerCase(), title: record.title, body: record.message, scheduledAt: record.scheduledFor, priority: type === 'STREAK_AT_RISK' ? 'high' : 'normal', destination: { app: 'horizon', view: 'today', sourceId: habit.id } });
      } else if ('Notification' in window && Notification.permission === 'granted') {
        try { const native = new Notification(record.title, { body: record.message, tag: record.id }); native.onclick = () => { window.focus(); native.close(); }; } catch { /* in-app notification remains authoritative */ }
      }
    }
  }, [enabled, persist, quietHoursEnabled, quietHoursEnd, quietHoursStart, soundEnabled]);
  useEffect(() => {
    if (!enabled) return;
    const check = () => { const now = new Date(); const day = formatDate(now); const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`; habits.forEach((habit) => { if (habit.archived || !habit.reminderTime || habit.reminder?.enabled === false || habit.reminder?.days && !habit.reminder.days.includes(now.getDay())) return; const key = notificationIdentity(habit.id, day, 'HABIT_DUE'); const completed = !!logs[`${habit.id}_${day}`]?.completed; if (!completed && habit.reminderTime === hhmm && !firedRef.current.has(key)) { firedRef.current.add(key); triggerNotification(habit, hhmm); } }); };
    check(); const timer = window.setInterval(() => { check(); setActiveNotifications(loadNotificationRecords().filter((item) => isVisible(item))); }, 15000); return () => window.clearInterval(timer);
  }, [enabled, habits, logs, triggerNotification]);
  const dismissNotification = useCallback((id: string) => persist(loadNotificationRecords().map((item) => item.id === id ? { ...item, dismissed: true, read: true } : item)), [persist]);
  const markRead = useCallback((id: string) => persist(loadNotificationRecords().map((item) => item.id === id ? { ...item, read: true } : item)), [persist]);
  const snoozeNotification = useCallback((id: string, minutes: number) => { const until = new Date(Date.now() + minutes * 60 * 1000).toISOString(); persist(loadNotificationRecords().map((item) => item.id === id ? { ...item, snoozedUntil: until, read: true } : item)); }, [persist]);
  const markCompleted = useCallback((id: string) => persist(loadNotificationRecords().map((item) => item.id === id ? { ...item, completedFromNotification: true, dismissed: true, read: true } : item)), [persist]);
  const triggerStartupHello = useCallback(() => {
    const payload = { id: `slate-startup-hello-${Date.now()}`, source: 'Slate Regimen', type: 'system', title: 'Hello from Slate Regimen', body: 'Slate is ready.', silent: false, destination: { app: 'horizon', view: 'home' } };
    const desktop = electronNotifications();
    if (desktop) {
      void desktop.send(payload);
    } else if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try { new Notification(payload.title, { body: payload.body, tag: 'slate-startup-hello' }); } catch { /* browser notification remains optional */ }
    }
  }, []);
  const triggerTestNotification = useCallback(async () => {
    const habit = habits.find((item) => !item.archived);
    if (!habit) return;
    if (typeof window !== 'undefined' && !electronNotifications() && 'Notification' in window && Notification.permission === 'default') {
      await requestPermission();
    }
    triggerNotification(habit, `${String(new Date().getHours()).padStart(2, '0')}:${String(new Date().getMinutes()).padStart(2, '0')}`, 'HABIT_DUE', true);
  }, [habits, requestPermission, triggerNotification]);
  return { activeNotifications, permissionStatus, requestPermission, dismissNotification, markRead, snoozeNotification, markCompleted, triggerStartupHello, triggerTestNotification };
}
