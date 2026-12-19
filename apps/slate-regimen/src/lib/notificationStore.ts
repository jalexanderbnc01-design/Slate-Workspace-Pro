import { HabitNotificationRecord } from '../types';

export const NOTIFICATION_STORE_KEY = 'slate_horizon_notifications_v1';

export function loadNotificationRecords(): HabitNotificationRecord[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(NOTIFICATION_STORE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveNotificationRecords(records: HabitNotificationRecord[]) {
  window.localStorage.setItem(NOTIFICATION_STORE_KEY, JSON.stringify(records.slice(-200)));
}

export function notificationIdentity(habitId: string | undefined, day: string, type: string) {
  return `${habitId || 'system'}_${day}_${type}`;
}
