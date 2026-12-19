/**
 * Calendar contract for Regimen task blocks.
 *
 * A block's start and end are both local wall-clock strings with no offset
 * (YYYY-MM-DDTHH:mm:00). The declared timezone travels with the event. Mixing
 * a naive start with an instant end (for example a UTC "…Z" string) is the
 * defect this module exists to prevent: the browser reads the naive value as
 * local time and the instant as UTC, so the block is stretched.
 */

const pad = (value: number) => String(value).padStart(2, '0');

/** Formats a Date as a local wall-clock string with no offset, to the minute. */
export const localWallClock = (value: Date): string =>
  `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}T${pad(value.getHours())}:${pad(value.getMinutes())}:00`;

export interface PlannedBounds {
  start: string;
  end: string;
}

/**
 * Start and end for a placement. The end is derived from the start in the same
 * local clock, so DST changes inside the block are handled by the Date arithmetic.
 * A start inside a spring-forward gap is moved forward by the runtime, and the
 * returned start reports the moved time, so the stored record matches what is shown.
 */
export const plannedBounds = (date: string, start: string, durationMinutes: number): PlannedBounds => {
  const startDate = new Date(`${date}T${start}:00`);
  const endDate = new Date(startDate.getTime() + durationMinutes * 60000);
  return { start: localWallClock(startDate), end: localWallClock(endDate) };
};
