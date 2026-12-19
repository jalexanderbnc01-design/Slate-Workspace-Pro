import { intervalTouchesDay } from './timelineRange';

export interface WarningEvent {
  title: string;
  start: string;
  end: string;
  allDay?: boolean;
}

/** Canonical workload fields from the capacity authority (CapacityResult). Workload is tasks + habits against the daily target. */
export interface WorkloadCapacity {
  workloadTargetMinutes: number;
  scheduledEffortMinutes: number;
  workloadOvercapacityMinutes: number;
}

export const formatMinutesHm = (minutes: number) => {
  const safe = Math.max(0, Math.round(minutes));
  return `${Math.floor(safe / 60)}h ${String(safe % 60).padStart(2, '0')}m`;
};

/** Events whose interval overlaps the given local day. Original records are not changed. */
export const eventsOnDay = <T extends WarningEvent>(events: T[], day: string): T[] =>
  events.filter((event) => intervalTouchesDay(event, day));

/**
 * Pairs of timed events that share time. Each later event is paired with the
 * still-running event that overlaps it. All-day and unparseable events are skipped.
 */
export const findCalendarOverlaps = (events: WarningEvent[]): Array<[string, string]> => {
  const timed = events
    .filter((event) => !event.allDay)
    .map((event) => ({ title: event.title, start: Date.parse(event.start), end: Date.parse(event.end) }))
    .filter((event) => Number.isFinite(event.start) && Number.isFinite(event.end) && event.end > event.start)
    .sort((a, b) => a.start - b.start);
  const pairs: Array<[string, string]> = [];
  if (!timed.length) return pairs;
  let latest = timed[0];
  for (let index = 1; index < timed.length; index += 1) {
    const current = timed[index];
    if (current.start < latest.end) pairs.push([latest.title, current.title]);
    if (current.end > latest.end) latest = current;
  }
  return pairs;
};

/** Scheduling warnings for one day: workload over the daily target, and calendar overlaps. */
export const planningWarnings = (input: { day: string; events: WarningEvent[]; capacity: WorkloadCapacity | null }): string[] => {
  const items: string[] = [];
  const { capacity } = input;
  if (capacity && capacity.workloadOvercapacityMinutes > 0) {
    items.push(
      `Workload is over the daily target by ${formatMinutesHm(capacity.workloadOvercapacityMinutes)} ` +
      `(tasks and habits ${formatMinutesHm(capacity.scheduledEffortMinutes)} of a ${formatMinutesHm(capacity.workloadTargetMinutes)} target).`,
    );
  }
  findCalendarOverlaps(eventsOnDay(input.events, input.day)).forEach(([first, second]) => {
    items.push(`Calendar overlap: "${first}" and "${second}" share time.`);
  });
  return items;
};
