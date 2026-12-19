import { CalendarEvent, DayInfo } from '../types';

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const DAY_NAMES_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const DAY_NAMES_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function formatDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function formatDisplayTime(time24: string): string {
  if (!time24) return '';
  const [hStr, mStr] = time24.split(':');
  let h = parseInt(hStr, 10);
  const m = mStr || '00';
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  if (h === 0) h = 12;
  return `${h}:${m} ${ampm}`;
}

export function isSameDay(d1: Date, d2: Date): boolean {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

export function getWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export function getMonthGridDays(year: number, month: number): DayInfo[] {
  const today = new Date();
  const todayISO = formatDateISO(today);

  const firstDayOfMonth = new Date(year, month, 1);
  const startingDayOfWeek = firstDayOfMonth.getDay(); // 0 = Sun

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const gridDays: DayInfo[] = [];

  // Previous month trailing days
  for (let i = startingDayOfWeek - 1; i >= 0; i--) {
    const prevDate = new Date(year, month - 1, daysInPrevMonth - i);
    const isoString = formatDateISO(prevDate);
    gridDays.push({
      date: prevDate,
      isoString,
      isCurrentMonth: false,
      isToday: isoString === todayISO,
      isWeekend: prevDate.getDay() === 0 || prevDate.getDay() === 6,
    });
  }

  // Current month days
  for (let day = 1; day <= daysInMonth; day++) {
    const currDate = new Date(year, month, day);
    const isoString = formatDateISO(currDate);
    gridDays.push({
      date: currDate,
      isoString,
      isCurrentMonth: true,
      isToday: isoString === todayISO,
      isWeekend: currDate.getDay() === 0 || currDate.getDay() === 6,
    });
  }

  // Next month leading days (to complete 35 or 42 grid cells)
  const totalSoFar = gridDays.length;
  const targetTotal = totalSoFar > 35 ? 42 : 35;
  const remaining = targetTotal - totalSoFar;

  for (let day = 1; day <= remaining; day++) {
    const nextDate = new Date(year, month + 1, day);
    const isoString = formatDateISO(nextDate);
    gridDays.push({
      date: nextDate,
      isoString,
      isCurrentMonth: false,
      isToday: isoString === todayISO,
      isWeekend: nextDate.getDay() === 0 || nextDate.getDay() === 6,
    });
  }

  return gridDays;
}

export function getWeekDays(referenceDate: Date): DayInfo[] {
  const today = new Date();
  const todayISO = formatDateISO(today);

  const dayOfWeek = referenceDate.getDay(); // 0 = Sun
  const startOfWeek = new Date(referenceDate);
  startOfWeek.setDate(referenceDate.getDate() - dayOfWeek);

  const days: DayInfo[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    const isoString = formatDateISO(d);
    days.push({
      date: d,
      isoString,
      isCurrentMonth: true,
      isToday: isoString === todayISO,
      isWeekend: d.getDay() === 0 || d.getDay() === 6,
    });
  }

  return days;
}

export function calculateDurationMinutes(startTime: string, endTime: string): number {
  if (!startTime || !endTime) return 60;
  const [h1, m1] = startTime.split(':').map(Number);
  const [h2, m2] = endTime.split(':').map(Number);
  const startMins = h1 * 60 + m1;
  const endMins = h2 * 60 + m2;
  return Math.max(15, endMins - startMins);
}

// iCalendar (.ics) Generator
export function generateICS(events: CalendarEvent[]): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//AI Studio//Calendar App//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ];

  events.forEach((evt) => {
    const cleanDate = (iso: string, time: string) => {
      const cleanIso = iso.replace(/-/g, '');
      const cleanTime = (time || '00:00').replace(':', '') + '00';
      return `${cleanIso}T${cleanTime}`;
    };

    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${evt.id}@calendarapp.local`);
    lines.push(`DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`);
    lines.push(`DTSTART:${cleanDate(evt.startDate, evt.startTime)}`);
    lines.push(`DTEND:${cleanDate(evt.endDate || evt.startDate, evt.endTime)}`);
    lines.push(`SUMMARY:${evt.title.replace(/\n/g, ' ')}`);
    if (evt.description) lines.push(`DESCRIPTION:${evt.description.replace(/\n/g, '\\n')}`);
    if (evt.location) lines.push(`LOCATION:${evt.location.replace(/\n/g, ' ')}`);
    lines.push(`CATEGORIES:${evt.category.toUpperCase()}`);
    lines.push('END:VEVENT');
  });

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
