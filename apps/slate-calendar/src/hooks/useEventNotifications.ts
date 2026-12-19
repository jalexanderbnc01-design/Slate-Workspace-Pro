import { useState, useEffect, useCallback, useRef } from 'react';
import { CalendarEvent } from '../types';
import {
  getNotificationPermission,
  requestNotificationPermission,
  playNotificationChime,
  sendBrowserNotification,
  NotificationPermissionState
} from '../utils/notificationService';
import { formatDisplayTime } from '../utils/dateUtils';

export interface ToastItem {
  id: string;
  event: CalendarEvent;
  alertType: 'start' | 'reminder';
  timestamp: Date;
  message: string;
}

export interface NotificationHistoryItem {
  id: string;
  eventTitle: string;
  category: string;
  timeStr: string;
  alertType: 'start' | 'reminder';
  timestamp: Date;
}

const NOTIFIED_STORAGE_KEY = 'chronos_notified_event_keys';
const SOUND_STORAGE_KEY = 'chronos_notification_sound_enabled';

function loadNotifiedKeys(): Set<string> {
  try {
    const raw = localStorage.getItem(NOTIFIED_STORAGE_KEY);
    if (raw) {
      const arr = JSON.parse(raw);
      return new Set(arr);
    }
  } catch (e) {
    console.error('Error loading notified keys:', e);
  }
  return new Set();
}

function saveNotifiedKeys(keys: Set<string>) {
  try {
    // Keep set bounded to last 500 entries to prevent memory leak
    const arr = Array.from(keys).slice(-500);
    localStorage.setItem(NOTIFIED_STORAGE_KEY, JSON.stringify(arr));
  } catch (e) {
    console.error('Error saving notified keys:', e);
  }
}

export function useEventNotifications(
  events: CalendarEvent[],
  onSelectEvent?: (event: CalendarEvent) => void
) {
  const [permissionState, setPermissionState] = useState<NotificationPermissionState>(() =>
    getNotificationPermission()
  );

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SOUND_STORAGE_KEY);
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  const [activeToasts, setActiveToasts] = useState<ToastItem[]>([]);
  const [history, setHistory] = useState<NotificationHistoryItem[]>([]);
  const [snoozedUntilMap, setSnoozedUntilMap] = useState<Record<string, number>>({});

  const notifiedKeysRef = useRef<Set<string>>(loadNotifiedKeys());

  // Helper to record notified key
  const markAsNotified = useCallback((key: string) => {
    notifiedKeysRef.current.add(key);
    saveNotifiedKeys(notifiedKeysRef.current);
  }, []);

  // Request browser permission
  const handleRequestPermission = useCallback(async () => {
    const state = await requestNotificationPermission();
    setPermissionState(state);
    return state;
  }, []);

  // Toggle audio chime setting
  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SOUND_STORAGE_KEY, JSON.stringify(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    });
  }, []);

  // Dismiss an active toast
  const dismissToast = useCallback((toastId: string) => {
    setActiveToasts((prev) => prev.filter((t) => t.id !== toastId));
  }, []);

  // Snooze an event notification for N minutes
  const snoozeToast = useCallback((toastId: string, event: CalendarEvent, minutes: number) => {
    const snoozeTimeMs = Date.now() + minutes * 60 * 1000;
    setSnoozedUntilMap((prev) => ({
      ...prev,
      [event.id]: snoozeTimeMs,
    }));
    dismissToast(toastId);
  }, [dismissToast]);

  // Fire a notification trigger
  const triggerAlert = useCallback(
    (event: CalendarEvent, alertType: 'start' | 'reminder', key: string) => {
      markAsNotified(key);

      if (soundEnabled) {
        playNotificationChime();
      }

      // Try browser native notification
      sendBrowserNotification(event, alertType, (clickedEvt) => {
        if (onSelectEvent) {
          onSelectEvent(clickedEvt);
        }
      });

      // Construct Toast message
      const timeStr = event.isAllDay ? 'All Day' : formatDisplayTime(event.startTime);
      const msg =
        alertType === 'start'
          ? `Event "${event.title}" is starting now (${timeStr})!`
          : `Reminder: "${event.title}" starts in ${event.reminderMinutes || 15} minutes!`;

      const toastId = `toast-${event.id}-${Date.now()}`;
      const newToast: ToastItem = {
        id: toastId,
        event,
        alertType,
        timestamp: new Date(),
        message: msg,
      };

      setActiveToasts((prev) => [newToast, ...prev].slice(0, 5)); // Keep max 5 active toasts

      setHistory((prev) => [
        {
          id: `hist-${Date.now()}-${Math.random()}`,
          eventTitle: event.title,
          category: event.category,
          timeStr,
          alertType,
          timestamp: new Date(),
        },
        ...prev,
      ].slice(0, 20)); // Keep last 20 history items
    },
    [markAsNotified, soundEnabled, onSelectEvent]
  );

  // Send a test browser notification
  const sendTestNotification = useCallback(() => {
    const sampleEvent: CalendarEvent = {
      id: 'test-sample',
      title: 'Sample Test Event Alert',
      description: 'Your Chronos calendar notifications are configured and working perfectly!',
      location: 'Browser Notification Center',
      startDate: new Date().toISOString().split('T')[0],
      startTime: new Date().toTimeString().substring(0, 5),
      endDate: new Date().toISOString().split('T')[0],
      endTime: '23:59',
      isAllDay: false,
      category: 'work',
      priority: 'high',
    };

    if (soundEnabled) {
      playNotificationChime();
    }

    sendBrowserNotification(sampleEvent, 'start', (evt) => {
      if (onSelectEvent) onSelectEvent(evt);
    });

    const toastId = `toast-test-${Date.now()}`;
    setActiveToasts((prev) => [
      {
        id: toastId,
        event: sampleEvent,
        alertType: 'start',
        timestamp: new Date(),
        message: 'Test alert fired successfully! Browser notifications are active.',
      },
      ...prev,
    ]);
  }, [soundEnabled, onSelectEvent]);

  // Periodic Event Check Loop (Every 5 seconds)
  useEffect(() => {
    const checkEvents = () => {
      const now = new Date();
      const nowMs = now.getTime();

      events.forEach((evt) => {
        // Skip completed events or events without start date
        if (evt.completed || !evt.startDate) return;

        // Determine event start timestamp
        const timePart = evt.isAllDay ? '09:00' : evt.startTime || '00:00';
        const eventStart = new Date(`${evt.startDate}T${timePart}:00`);
        const eventStartMs = eventStart.getTime();

        if (isNaN(eventStartMs)) return;

        // 1. Check Start Time Trigger
        // Window: from 10 seconds before start up to 3 minutes after start
        const startKey = `start_${evt.id}_${evt.startDate}_${timePart}`;
        const hasNotifiedStart = notifiedKeysRef.current.has(startKey);

        const isSnoozed = snoozedUntilMap[evt.id] && nowMs < snoozedUntilMap[evt.id];

        if (!hasNotifiedStart && !isSnoozed) {
          // If current time is past start time by <= 3 minutes (or exact minute)
          const diffMs = nowMs - eventStartMs;
          if (diffMs >= -10000 && diffMs <= 180000) {
            triggerAlert(evt, 'start', startKey);
          }
        }

        // 2. Check Reminder Minutes Trigger if configured
        if (evt.reminderMinutes && evt.reminderMinutes > 0) {
          const reminderMs = eventStartMs - evt.reminderMinutes * 60 * 1000;
          const reminderKey = `reminder_${evt.reminderMinutes}_${evt.id}_${evt.startDate}_${timePart}`;
          const hasNotifiedReminder = notifiedKeysRef.current.has(reminderKey);

          if (!hasNotifiedReminder && !isSnoozed) {
            const remDiffMs = nowMs - reminderMs;
            if (remDiffMs >= -10000 && remDiffMs <= 180000) {
              triggerAlert(evt, 'reminder', reminderKey);
            }
          }
        }

        // 3. Check Snooze expiration trigger
        if (snoozedUntilMap[evt.id] && nowMs >= snoozedUntilMap[evt.id]) {
          const snoozeKey = `snooze_expired_${evt.id}_${snoozedUntilMap[evt.id]}`;
          if (!notifiedKeysRef.current.has(snoozeKey)) {
            triggerAlert(evt, 'start', snoozeKey);
            setSnoozedUntilMap((prev) => {
              const copy = { ...prev };
              delete copy[evt.id];
              return copy;
            });
          }
        }
      });
    };

    // Run initial check and set interval
    checkEvents();
    const intervalId = setInterval(checkEvents, 5000);

    return () => clearInterval(intervalId);
  }, [events, snoozedUntilMap, triggerAlert]);

  return {
    permissionState,
    soundEnabled,
    requestPermission: handleRequestPermission,
    toggleSound,
    activeToasts,
    history,
    dismissToast,
    snoozeToast,
    sendTestNotification,
  };
}
