import { CalendarEvent } from '../types';
import { formatDisplayTime } from './dateUtils';

export type NotificationPermissionState = 'granted' | 'denied' | 'default' | 'unsupported';

/**
 * Get current browser notification permission status.
 */
export function getNotificationPermission(): NotificationPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission as NotificationPermissionState;
}

/**
 * Request notification permission from the browser.
 */
export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const permission = await Notification.requestPermission();
    return permission as NotificationPermissionState;
  } catch (err) {
    console.error('Error requesting notification permission:', err);
    return getNotificationPermission();
  }
}

/**
 * Web Audio API Chime Synthesizer
 * Plays a pleasant double-tone notification sound without requiring external audio assets.
 */
export function playNotificationChime() {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    const now = ctx.currentTime;

    // First tone (E5 ~ 659.25Hz)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(659.25, now);
    gain1.gain.setValueAtTime(0, now);
    gain1.gain.linearRampToValueAtTime(0.15, now + 0.03);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.35);

    // Second tone (B5 ~ 987.77Hz - high pleasant harmony)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(987.77, now + 0.12);
    gain2.gain.setValueAtTime(0, now + 0.12);
    gain2.gain.linearRampToValueAtTime(0.2, now + 0.15);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.12);
    osc2.stop(now + 0.6);
  } catch (e) {
    console.warn('AudioContext notification sound failed or blocked by autoplay policy:', e);
  }
}

/**
 * Trigger a native Web Browser Notification
 */
export function sendBrowserNotification(
  event: CalendarEvent,
  alertType: 'start' | 'reminder',
  onNotificationClick?: (event: CalendarEvent) => void
): Notification | null {
  if (getNotificationPermission() !== 'granted') {
    return null;
  }

  const timeStr = event.isAllDay ? 'All Day' : formatDisplayTime(event.startTime);
  const isStart = alertType === 'start';

  const title = isStart
    ? `🔔 Event Starting Now: ${event.title}`
    : `⏰ Event Reminder: ${event.title}`;

  let body = `Time: ${timeStr}`;
  if (event.location) {
    body += ` | 📍 ${event.location}`;
  }
  if (event.description) {
    const cleanDesc = event.description.trim().substring(0, 100);
    body += `\n${cleanDesc}${cleanDesc.length >= 100 ? '...' : ''}`;
  }

  try {
    const notification = new Notification(title, {
      body,
      tag: `event-${event.id}-${alertType}`,
      requireInteraction: true,
      silent: false,
    });

    notification.onclick = () => {
      if (typeof window !== 'undefined') {
        window.focus();
      }
      notification.close();
      if (onNotificationClick) {
        onNotificationClick(event);
      }
    };

    return notification;
  } catch (err) {
    console.error('Failed to trigger browser notification:', err);
    return null;
  }
}
