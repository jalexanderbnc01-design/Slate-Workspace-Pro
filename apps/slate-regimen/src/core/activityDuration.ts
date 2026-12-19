/**
 * How an activity's time span is interpreted. Zero-length records are not milestones by
 * default: only an explicit milestone (a dated project milestone) is one. Everything else
 * with a zero span is missing duration information.
 */

export type DurationKind = 'milestone' | 'scheduled' | 'all-day' | 'missing';

export interface DurationInput {
  kind: string;
  start: string;
  end: string;
  allDay?: boolean;
  /** True only for records that are explicitly milestones (e.g. a project due date). */
  milestone?: boolean;
  estimateMinutes?: number;
}

export interface DurationClass {
  kind: DurationKind;
  /** Minutes for schedulable kinds; null when the record cannot be scheduled. */
  minutes: number | null;
  reason?: 'invalid-start' | 'zero-span-unmarked' | 'invalid-span';
}

const DAY_MINUTES = 24 * 60;
const MINUTE = 60_000;

const toMs = (value: string): number | null => {
  const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (day) return new Date(Number(day[1]), Number(day[2]) - 1, Number(day[3])).getTime();
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? null : parsed;
};

export const classifyDuration = (input: DurationInput): DurationClass => {
  const start = toMs(input.start);
  if (start === null) return { kind: 'missing', minutes: null, reason: 'invalid-start' };

  if (input.milestone) return { kind: 'milestone', minutes: 0 };

  if (input.allDay) {
    // An all-day record covers whole days. A missing or equal end means one day.
    const end = toMs(input.end);
    const days = end !== null && end > start ? Math.max(1, Math.round((end - start) / (DAY_MINUTES * MINUTE))) : 1;
    return { kind: 'all-day', minutes: days * DAY_MINUTES };
  }

  const end = toMs(input.end);
  if (end === null) return { kind: 'missing', minutes: null, reason: 'invalid-span' };
  if (end < start) return { kind: 'missing', minutes: null, reason: 'invalid-span' };
  if (end === start) {
    // A zero-length span is only usable when the record supplies a real estimate.
    if (input.estimateMinutes && input.estimateMinutes > 0) return { kind: 'scheduled', minutes: input.estimateMinutes };
    return { kind: 'missing', minutes: null, reason: 'zero-span-unmarked' };
  }
  return { kind: 'scheduled', minutes: Math.round((end - start) / MINUTE) };
};

export const DURATION_KIND_LABEL: Record<DurationKind, string> = {
  milestone: 'Milestone',
  scheduled: 'Scheduled',
  'all-day': 'All-day',
  missing: 'Duration missing',
};

export const DURATION_REASON_LABEL: Record<NonNullable<DurationClass['reason']>, string> = {
  'invalid-start': 'No valid start',
  'zero-span-unmarked': 'Zero-length and not marked as a milestone',
  'invalid-span': 'End is missing or before the start',
};
