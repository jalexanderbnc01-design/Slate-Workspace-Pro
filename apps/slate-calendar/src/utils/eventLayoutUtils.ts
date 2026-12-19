import { CalendarEvent } from '../types';

export interface EventCluster {
  id: string;
  startTime: string; // Earliest start time HH:mm
  endTime: string;   // Latest end time HH:mm
  events: CalendarEvent[];
}

export function timeToMinutes(timeStr: string): number {
  if (!timeStr || typeof timeStr !== 'string') return 0;
  const match = String(timeStr).match(/^(\d{1,2}):(\d{2})/);
  if (!match) return 0;
  const h = Number(match[1]) || 0;
  const m = Number(match[2]) || 0;
  return h * 60 + m;
}

function addDaysToISO(dateISO: string, days: number): string {
  const [year, month, day] = dateISO.split('-').map(Number);
  const date = new Date(year, month - 1, day + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function recurrenceDate(baseISO: string, frequency: NonNullable<CalendarEvent['recurrence']>, index: number): string {
  const [year, month, day] = baseISO.split('-').map(Number);
  if (frequency === 'daily' || frequency === 'weekly') {
    return addDaysToISO(baseISO, index * (frequency === 'weekly' ? 7 : 1));
  }
  if (frequency === 'monthly') {
    const monthIndex = year * 12 + month - 1 + index;
    const targetYear = Math.floor(monthIndex / 12);
    const targetMonth = monthIndex % 12;
    const targetDay = Math.min(day, new Date(targetYear, targetMonth + 1, 0).getDate());
    return `${targetYear}-${String(targetMonth + 1).padStart(2, '0')}-${String(targetDay).padStart(2, '0')}`;
  }
  const targetYear = year + index;
  const targetDay = Math.min(day, new Date(targetYear, month, 0).getDate());
  return `${targetYear}-${String(month).padStart(2, '0')}-${String(targetDay).padStart(2, '0')}`;
}

function firstRecurrenceIndex(
  baseISO: string,
  fromISO: string,
  frequency: NonNullable<CalendarEvent['recurrence']>,
  durationDays: number
): number {
  const [baseYear, baseMonth, baseDay] = baseISO.split('-').map(Number);
  const [fromYear, fromMonth, fromDay] = addDaysToISO(fromISO, -durationDays).split('-').map(Number);
  if (frequency === 'daily' || frequency === 'weekly') {
    const days = Math.floor((Date.UTC(fromYear, fromMonth - 1, fromDay) - Date.UTC(baseYear, baseMonth - 1, baseDay)) / 86400000);
    return Math.max(0, Math.floor(days / (frequency === 'weekly' ? 7 : 1)));
  }
  if (frequency === 'monthly') {
    return Math.max(0, (fromYear - baseYear) * 12 + fromMonth - baseMonth - Math.ceil(durationDays / 28));
  }
  return Math.max(0, fromYear - baseYear - Math.ceil(durationDays / 365));
}

export function expandRecurringEvents(events: CalendarEvent[], fromISO: string, toISO: string): CalendarEvent[] {
  const recurringOccurrences: CalendarEvent[] = [];
  events.forEach((event) => {
    const frequency = event.recurrence;
    const isLocalEvent = event.sourceType === 'slate-calendar-app' || event.canonicalRecord?.source === 'slate-calendar-app';
    if (!frequency || frequency === 'none' || !isLocalEvent || event.readOnly || event.recurringMasterId) return;
    if (!['daily', 'weekly', 'monthly', 'yearly'].includes(frequency)) return;

    const baseISO = event.startDate;
    const baseEndISO = event.endDate || baseISO;
    const [baseYear, baseMonth, baseDay] = baseISO.split('-').map(Number);
    const [endYear, endMonth, endDay] = baseEndISO.split('-').map(Number);
    const durationDays = Math.max(0, Math.round(
      (Date.UTC(endYear, endMonth - 1, endDay) - Date.UTC(baseYear, baseMonth - 1, baseDay)) / 86400000
    ));
    const startIndex = firstRecurrenceIndex(baseISO, fromISO, frequency, durationDays);

    for (let index = startIndex, generated = 0; generated < 2000; index += 1, generated += 1) {
      const occurrenceStart = recurrenceDate(baseISO, frequency, index);
      if (occurrenceStart > toISO) break;
      const occurrenceEnd = addDaysToISO(occurrenceStart, durationDays);
      if (index > 0 && occurrenceEnd >= fromISO) {
        recurringOccurrences.push({
          ...event,
          id: `${event.id}::occurrence:${occurrenceStart}`,
          startDate: occurrenceStart,
          endDate: occurrenceEnd,
          recurringMasterId: event.id,
          recurrenceOccurrenceDate: occurrenceStart,
        });
      }
    }
  });
  return [...events, ...recurringOccurrences];
}

export function eventsForCalendarDay(events: CalendarEvent[], dayISO: string): CalendarEvent[] {
  return events
    .filter((event) => event.startDate <= dayISO && event.endDate >= dayISO)
    .map((event) => {
      if (event.isAllDay || event.startDate === event.endDate) return event;
      return {
        ...event,
        startDate: dayISO,
        endDate: dayISO,
        startTime: event.startDate < dayISO ? '00:00' : event.startTime,
        endTime: event.endDate > dayISO ? '23:59' : event.endTime,
        displaySegment: true,
      };
    });
}

/**
 * Clusters timed events for a single day based on actual overlapping start/end times.
 * Preserves real event times without artificial staggering.
 */
export function clusterOverlappingEvents(events: CalendarEvent[]): EventCluster[] {
  const timed = events.filter((e) => !e.isAllDay);
  if (timed.length === 0) return [];

  // Sort events chronologically by start time, then duration
  const sorted = [...timed].sort((a, b) => {
    const startDiff = timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
    if (startDiff !== 0) return startDiff;
    return timeToMinutes(b.endTime) - timeToMinutes(a.endTime);
  });

  const clusters: EventCluster[] = [];

  for (const evt of sorted) {
    const evtStart = timeToMinutes(evt.startTime);
    const evtEnd = Math.max(evtStart + 30, timeToMinutes(evt.endTime));

    // Find any existing cluster that overlaps with this event
    let targetCluster = clusters.find((c) => {
      const cStart = timeToMinutes(c.startTime);
      const cEnd = timeToMinutes(c.endTime);
      return (evtStart < cEnd && evtEnd > cStart) || evtStart === cStart;
    });

    if (targetCluster) {
      targetCluster.events.push(evt);
      if (evtStart < timeToMinutes(targetCluster.startTime)) {
        targetCluster.startTime = evt.startTime;
      }
      if (evtEnd > timeToMinutes(targetCluster.endTime)) {
        targetCluster.endTime = evt.endTime;
      }
    } else {
      clusters.push({
        id: `cluster_${evt.id}_${clusters.length}`,
        startTime: evt.startTime,
        endTime: evt.endTime,
        events: [evt],
      });
    }
  }

  return clusters;
}

/**
 * Formats stack header summary based on cluster category composition.
 */
export function getClusterSummary(events: CalendarEvent[]): { title: string; subtitle: string; icon: string } {
  const total = events.length;
  const sportEvents = events.filter((e) => e.category === 'sport');
  const isAllSport = sportEvents.length === total;

  if (isAllSport) {
    const sports = new Set<string>();
    sportEvents.forEach((e) => {
      const match = e.description?.match(/SPORT:\s*([^\n]+)/i);
      if (match) sports.add(match[1].trim());
    });

    const icon = sports.size === 1 && sports.has('Football') ? '⚽' : '🏆';
    const title = `${icon} ${total} SPORT EVENTS`;
    const subtitle = sports.size > 0 ? Array.from(sports).join(', ') : 'Live & Upcoming';
    return { title, subtitle, icon };
  }

  // Mixed categories
  const categoriesCount: Record<string, number> = {};
  events.forEach((e) => {
    categoriesCount[e.category] = (categoriesCount[e.category] || 0) + 1;
  });

  const parts = Object.entries(categoriesCount).map(([cat, count]) => {
    const name = cat.charAt(0).toUpperCase() + cat.slice(1);
    return `${count} ${name}`;
  });

  return {
    title: `📅 ${total} EVENTS STACK`,
    subtitle: parts.join(' • '),
    icon: '📅',
  };
}
