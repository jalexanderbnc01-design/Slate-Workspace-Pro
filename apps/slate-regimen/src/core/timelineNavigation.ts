import type { TimelineRange } from './timelineRange';

/**
 * Period navigation for the planning timeline. Geometry itself stays in timelineRange.ts;
 * this module only chooses which half-open calendar range is visible.
 * All arithmetic works on local calendar-day keys (YYYY-MM-DD), so daylight-saving
 * transitions cannot shift a period boundary by an hour.
 */

export type TimelineScale = 'day' | 'week' | 'month' | 'quarter' | 'year';

/** Coarsest to finest order is index-based: zooming in moves toward 'day'. */
export const TIMELINE_SCALES: TimelineScale[] = ['year', 'quarter', 'month', 'week', 'day'];

const KEY = /^\d{4}-\d{2}-\d{2}$/;

export const toDateKey = (value: Date): string =>
  [value.getFullYear(), String(value.getMonth() + 1).padStart(2, '0'), String(value.getDate()).padStart(2, '0')].join('-');

export const parseDateKey = (key: string): Date | null => {
  const day = key.slice(0, 10);
  if (!KEY.test(day)) return null;
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const shiftDays = (key: string, days: number): string => {
  const date = parseDateKey(key);
  if (!date) return key;
  return toDateKey(new Date(date.getFullYear(), date.getMonth(), date.getDate() + days));
};

const periodStart = (anchor: Date, scale: TimelineScale): Date => {
  const y = anchor.getFullYear();
  const m = anchor.getMonth();
  const d = anchor.getDate();
  switch (scale) {
    case 'day': return new Date(y, m, d);
    case 'week': return new Date(y, m, d - ((anchor.getDay() + 6) % 7)); // Monday-start week
    case 'month': return new Date(y, m, 1);
    case 'quarter': return new Date(y, Math.floor(m / 3) * 3, 1);
    case 'year': return new Date(y, 0, 1);
  }
};

/** The visible range for a scale, containing the anchor date. Half-open: endExclusive is not visible. */
export const periodRange = (anchor: string, scale: TimelineScale): TimelineRange | null => {
  const date = parseDateKey(anchor);
  if (!date) return null;
  const start = periodStart(date, scale);
  const end = (() => {
    switch (scale) {
      case 'day': return new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1);
      case 'week': return new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7);
      case 'month': return new Date(start.getFullYear(), start.getMonth() + 1, 1);
      case 'quarter': return new Date(start.getFullYear(), start.getMonth() + 3, 1);
      case 'year': return new Date(start.getFullYear() + 1, 0, 1);
    }
  })();
  return { start: toDateKey(start), endExclusive: toDateKey(end) };
};

/** Moves the anchor by one period of the scale: previous or next. */
export const shiftPeriod = (anchor: string, scale: TimelineScale, direction: -1 | 1): string => {
  const date = parseDateKey(anchor);
  if (!date) return anchor;
  switch (scale) {
    case 'day': return shiftDays(anchor, direction);
    case 'week': return shiftDays(anchor, 7 * direction);
    case 'month': return toDateKey(new Date(date.getFullYear(), date.getMonth() + direction, 1));
    case 'quarter': {
      const quarterStart = periodStart(date, 'quarter');
      return toDateKey(new Date(quarterStart.getFullYear(), quarterStart.getMonth() + 3 * direction, 1));
    }
    case 'year': return toDateKey(new Date(date.getFullYear() + direction, 0, 1));
  }
};

/** Zoom in moves to a finer scale; null when already at the finest. */
export const zoomScale = (scale: TimelineScale, direction: 'in' | 'out'): TimelineScale | null => {
  const index = TIMELINE_SCALES.indexOf(scale);
  const next = direction === 'in' ? index + 1 : index - 1;
  return TIMELINE_SCALES[next] ?? null;
};

/**
 * Smallest range covering every interval, padded by one day on each side.
 * Returns null for an empty list. Used by Fit all and Fit selected.
 */
export const fitRange = (intervals: Array<{ start: string; end: string }>): TimelineRange | null => {
  const starts = intervals.map((i) => i.start.slice(0, 10)).filter((k) => KEY.test(k)).sort();
  const ends = intervals.map((i) => (i.end || i.start).slice(0, 10)).filter((k) => KEY.test(k)).sort();
  if (!starts.length || !ends.length) return null;
  return { start: shiftDays(starts[0], -1), endExclusive: shiftDays(ends[ends.length - 1], 2) };
};

/** Days between two half-open ranges' starts, in calendar terms (DST-safe). */
export const dayCount = (range: TimelineRange): number => {
  const a = parseDateKey(range.start);
  const b = parseDateKey(range.endExclusive);
  if (!a || !b) return 0;
  return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86_400_000);
};

/**
 * Overview navigator: where the viewport sits within the full extent of dated activity.
 * Percentages are clamped to 0–100 so a viewport outside the extent cannot draw off-track.
 */
export const navigatorGeometry = (extent: TimelineRange, viewport: TimelineRange): { leftPercent: number; widthPercent: number } | null => {
  const total = dayCount(extent);
  if (total <= 0) return null;
  const offset = (key: string) => dayCount({ start: extent.start, endExclusive: key });
  const left = Math.max(0, Math.min(total, offset(viewport.start)));
  const right = Math.max(left, Math.min(total, offset(viewport.endExclusive)));
  return { leftPercent: (left / total) * 100, widthPercent: Math.max(1, ((right - left) / total) * 100) };
};

/** Maps a percentage on the navigator back to the calendar day it represents. */
export const dateAtNavigatorPercent = (extent: TimelineRange, percent: number): string => {
  const total = dayCount(extent);
  const clamped = Math.max(0, Math.min(100, percent));
  return shiftDays(extent.start, Math.round((clamped / 100) * Math.max(0, total - 1)));
};
