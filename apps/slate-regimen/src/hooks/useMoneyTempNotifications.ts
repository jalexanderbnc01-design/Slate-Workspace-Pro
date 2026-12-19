import { useEffect } from 'react';
import { formatDate } from '../lib/storage';
import { isMoneyTempComplete, isMoneyTempDue, isMoneyTempVisible, loadMoneyTempState, MONEY_TEMP_SEED_SOURCE } from '../lib/moneyTempSeed';
import { loadNotificationRecords, notificationIdentity, saveNotificationRecords } from '../lib/notificationStore';
import { HabitNotificationRecord } from '../types';

type DesktopNotifications = { send: (payload: unknown) => Promise<unknown>; cancel?: (id: string) => Promise<unknown> };
const desktopBridge = (): DesktopNotifications | undefined => {
  const host = window.parent && window.parent !== window ? window.parent : window;
  return (host as typeof window & { slateNotifications?: DesktopNotifications }).slateNotifications;
};
const categoryEnabled = (category: string, settings: { money: boolean; career: boolean; budget: boolean; weeklyReview: boolean }) => category === 'MONEY' ? settings.money : category === 'CAREER' || category === 'OPPORTUNITIES' || category === 'SKILLS' ? settings.career : category === 'BUDGET' ? settings.budget : category === 'WEEKLY REVIEW' ? settings.weeklyReview : true;

export function useMoneyTempNotifications(enabled: boolean, quietHours: { enabled: boolean; start: string; end: string }, categories: { money: boolean; career: boolean; budget: boolean; weeklyReview: boolean }) {
  useEffect(() => {
    if (!enabled) return;
    const check = () => {
      const state = loadMoneyTempState();
      const now = new Date();
      const day = formatDate(now);
      const records = loadNotificationRecords();
      const bridge = desktopBridge();
      const next = [...records];
      state.reminders.filter((item) => isMoneyTempVisible(item, state) && isMoneyTempDue(item, now) && !isMoneyTempComplete(item, now) && categoryEnabled(item.category, categories)).forEach((item) => {
        const id = notificationIdentity(item.id, day, 'MONEY_TEMP');
        if (next.some((record) => record.id === id && !record.dismissed)) return;
        const record: HabitNotificationRecord = { id, source: MONEY_TEMP_SEED_SOURCE, sourceId: item.id, category: item.category, type: item.type === 'check-in' ? 'DAILY_CHECK_IN' : 'HABIT_DUE', title: item.title, message: `${item.type === 'check-in' ? 'Check-in' : 'Task'} · ${item.frequency} · ${state.mode.toUpperCase()}`, createdAt: now.toISOString(), scheduledFor: now.toISOString(), read: false, dismissed: false };
        next.push(record);
        const quiet = quietHours.enabled && (() => { const value = now.getHours() * 60 + now.getMinutes(); const [sh, sm] = quietHours.start.split(':').map(Number); const [eh, em] = quietHours.end.split(':').map(Number); const start = sh * 60 + sm; const end = eh * 60 + em; return start > end ? value >= start || value < end : value >= start && value < end; })();
        if (!quiet && bridge) void bridge.send({ id, source: 'Slate Regimen', sourceId: item.id, type: 'money-temp', title: record.title, body: record.message, scheduledAt: record.scheduledFor, priority: item.category === 'WEEKLY REVIEW' ? 'high' : 'normal', destination: { app: 'horizon', view: 'money', sourceId: item.id } });
      });
      if (next.length !== records.length) saveNotificationRecords(next);
      if (state.reminders.length === 0 && bridge) records.filter((record) => record.source === MONEY_TEMP_SEED_SOURCE).forEach((record) => { if (bridge.cancel) void bridge.cancel(record.id); });
    };
    check();
    const timer = window.setInterval(check, 15000);
    return () => window.clearInterval(timer);
  }, [categories.budget, categories.career, categories.money, categories.weeklyReview, enabled, quietHours.enabled, quietHours.end, quietHours.start]);
}
