export interface TimelineRange {
  start: string;
  endExclusive: string;
}

export interface TimelineInterval {
  start: string;
  end: string;
  allDay?: boolean;
  /** IANA zone the event was scheduled in. Naive values are wall-clock in this zone. */
  timezone?: string;
}

export interface TimelineGeometry {
  leftPercent: number;
  widthPercent: number;
  endPercent: number;
  point: boolean;
}

const dateKeyPattern = /^\d{4}-\d{2}-\d{2}$/;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const calendarOrdinal = (value: Date) => Date.UTC(value.getFullYear(), value.getMonth(), value.getDate()) / 86_400_000;

const localDayStart = (value: string): Date | null => {
  const key = value.slice(0, 10);
  if (!dateKeyPattern.test(key)) return null;
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
};

const instant = (value: string, allDay: boolean): Date | null => {
  if (allDay || dateKeyPattern.test(value)) return localDayStart(value);
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const hasOffset = (value: string) => /(?:[zZ]|[+-]\d{2}:?\d{2})$/.test(value);

/**
 * Converts an offset-bearing instant into the wall-clock of the event's declared zone.
 * Naive values already are wall-clock in that zone and pass through unchanged, as do
 * events without a declared zone (they keep the viewer-local reading).
 */
export const wallClockInZone = (value: string, timezone?: string): string => {
  if (!timezone || dateKeyPattern.test(value) || !hasOffset(value)) return value;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    }).formatToParts(parsed);
    const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '00';
    return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}:${get('second')}`;
  } catch {
    return value;
  }
};

export const visibleTimelineGeometry = (rawInterval: TimelineInterval, range: TimelineRange): TimelineGeometry | null => {
  const interval: TimelineInterval = rawInterval.allDay
    ? rawInterval
    : { ...rawInterval, start: wallClockInZone(rawInterval.start, rawInterval.timezone), end: wallClockInZone(rawInterval.end, rawInterval.timezone) };
  const rangeStart = localDayStart(range.start);
  const rangeEnd = localDayStart(range.endExclusive);
  const start = instant(interval.start, !!interval.allDay);
  let end = instant(interval.end, !!interval.allDay);
  if (!rangeStart || !rangeEnd || !start || rangeEnd <= rangeStart) return null;
  if (interval.allDay && (!end || end <= start)) {
    end = new Date(start);
    end.setDate(end.getDate() + 1);
  }
  const point = !end || end <= start;
  if (point ? start < rangeStart || start >= rangeEnd : start >= rangeEnd || end <= rangeStart) return null;
  const span = rangeEnd.getTime() - rangeStart.getTime();
  const clippedStart = new Date(Math.max(start.getTime(), rangeStart.getTime()));
  const clippedEnd = point ? clippedStart : new Date(Math.min(end.getTime(), rangeEnd.getTime()));
  const calendarSpan = calendarOrdinal(rangeEnd) - calendarOrdinal(rangeStart);
  const leftPercent = interval.allDay
    ? clamp((calendarOrdinal(clippedStart) - calendarOrdinal(rangeStart)) / calendarSpan * 100, 0, 100)
    : clamp((clippedStart.getTime() - rangeStart.getTime()) / span * 100, 0, 100);
  const exactWidth = point ? 0 : interval.allDay
    ? Math.max(0, (calendarOrdinal(clippedEnd) - calendarOrdinal(clippedStart)) / calendarSpan * 100)
    : Math.max(0, (clippedEnd.getTime() - clippedStart.getTime()) / span * 100);
  const widthPercent = Math.min(100 - leftPercent, point ? 0.7 : Math.max(0.5, exactWidth));
  const endPercent = interval.allDay
    ? clamp((calendarOrdinal(clippedEnd) - calendarOrdinal(rangeStart)) / calendarSpan * 100, 0, 100)
    : clamp((clippedEnd.getTime() - rangeStart.getTime()) / span * 100, 0, 100);
  return { leftPercent, widthPercent, endPercent, point };
};

export const timelinePosition = (value: string, range: TimelineRange) => {
  const instantValue = localDayStart(value);
  const rangeStart = localDayStart(range.start);
  const rangeEnd = localDayStart(range.endExclusive);
  if (!instantValue || !rangeStart || !rangeEnd || rangeEnd <= rangeStart) return -1;
  return (instantValue.getTime() - rangeStart.getTime()) / (rangeEnd.getTime() - rangeStart.getTime()) * 100;
};

const dateKeyOf = (value: Date) => [value.getFullYear(), String(value.getMonth() + 1).padStart(2, '0'), String(value.getDate()).padStart(2, '0')].join('-');

/** The half-open range covering exactly one local calendar day, or null for an invalid day key. */
export const dayRange = (day: string): TimelineRange | null => {
  const start = localDayStart(day);
  if (!start) return null;
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start: dateKeyOf(start), endExclusive: dateKeyOf(end) };
};

/** True when an interval (timed or all-day) overlaps the local calendar day. Same rule the timeline uses. */
export const intervalTouchesDay = (interval: TimelineInterval, day: string): boolean => {
  const range = dayRange(day);
  return range !== null && visibleTimelineGeometry(interval, range) !== null;
};
