/**
 * Phase 17 planning intelligence. Pure rules behind the planning dock: real scheduling
 * conflicts, unscheduled items, and data diagnostics. Nothing here guesses: a conflict is a
 * real overlap between two fixed-time records, and missing data is reported as missing.
 */

export interface IntelRow {
  id: string;
  title: string;
  kind: string;
  status: string;
  start: string;
  end: string;
  allDay?: boolean;
  /** Free (transparent) events do not occupy time and never conflict. */
  availability?: 'busy' | 'free';
  /** Minutes from core/activityDuration; null when missing or invalid. */
  durationMinutes: number | null;
}

export interface ScheduleConflict {
  first: IntelRow;
  second: IntelRow;
  overlapMinutes: number;
}

/** Fixed-time record kinds. Habits and automations are not checked for time collisions here. */
const TIMED_KINDS = new Set(['calendar', 'task']);

const dayOf = (iso: string) => iso.slice(0, 10);
const toMs = (iso: string) => {
  const ms = new Date(iso).getTime();
  return Number.isNaN(ms) ? null : ms;
};

/**
 * Real overlaps between timed, scheduled records on one day. Adjacent records (one ends when the
 * next starts) do not conflict. All-day and unscheduled records are excluded.
 */
export const findScheduleConflicts = (rows: IntelRow[], day: string): ScheduleConflict[] => {
  const timed = rows
    .filter((row) => TIMED_KINDS.has(row.kind) && row.status !== 'unscheduled' && !row.allDay && row.availability !== 'free' && dayOf(row.start) === day)
    .map((row) => ({ row, startMs: toMs(row.start), endMs: toMs(row.end) }))
    .filter((item): item is { row: IntelRow; startMs: number; endMs: number } => item.startMs !== null && item.endMs !== null && item.endMs > item.startMs)
    .sort((a, b) => a.startMs - b.startMs);

  const conflicts: ScheduleConflict[] = [];
  for (let i = 0; i < timed.length; i += 1) {
    for (let j = i + 1; j < timed.length; j += 1) {
      if (timed[j].startMs >= timed[i].endMs) break;
      const overlap = Math.min(timed[i].endMs, timed[j].endMs) - Math.max(timed[i].startMs, timed[j].startMs);
      if (overlap > 0) {
        conflicts.push({ first: timed[i].row, second: timed[j].row, overlapMinutes: Math.round(overlap / 60000) });
      }
    }
  }
  return conflicts;
};

/** Slate tasks and habits that are waiting for a date, plus the reason each cannot be sized. */
export const unscheduledItems = (rows: IntelRow[]) =>
  rows
    .filter((row) => (row.kind === 'task' || row.kind === 'habit') && row.status === 'unscheduled')
    .map((row) => ({ row, sizeMissing: row.durationMinutes == null || row.durationMinutes <= 0 }));

export type DiagnosticLevel = 'ok' | 'info' | 'warning';

export interface Diagnostic {
  level: DiagnosticLevel;
  text: string;
}

export interface DiagnosticInput {
  rows: IntelRow[];
  /** Dependency links whose ends no longer exist. */
  brokenLinkCount: number;
  /** Whether the day's capacity figures could be computed. */
  capacityAvailable: boolean;
  resourceWarningCount: number;
  approvalError: string | null;
}

/** Data coverage and system issues. Missing data is listed, never folded into zero. */
export const diagnostics = (input: DiagnosticInput): Diagnostic[] => {
  const items: Diagnostic[] = [];
  const missingSpan = input.rows.filter((row) => row.kind === 'calendar' && !row.allDay && row.durationMinutes == null).length;
  const missingSize = input.rows.filter((row) => (row.kind === 'task' || row.kind === 'habit') && row.status !== 'unscheduled' && row.durationMinutes == null).length;
  const unmarkedZero = input.rows.filter((row) => row.kind === 'calendar' && row.durationMinutes == null && row.start === row.end).length;

  items.push(input.capacityAvailable
    ? { level: 'ok', text: 'Planner capacity figures are available for this day.' }
    : { level: 'warning', text: 'Planner capacity is unavailable for this day. Capacity figures are not shown as zero.' });
  if (missingSize) items.push({ level: 'warning', text: `${missingSize} scheduled task or habit${missingSize === 1 ? ' has' : 's have'} no duration and ${missingSize === 1 ? 'is' : 'are'} not counted.` });
  if (missingSpan) items.push({ level: 'info', text: `${missingSpan} calendar item${missingSpan === 1 ? ' has' : 's have'} no valid span.` });
  if (unmarkedZero) items.push({ level: 'info', text: `${unmarkedZero} zero-length calendar item${unmarkedZero === 1 ? ' is' : 's are'} not marked as milestones.` });
  if (input.brokenLinkCount) items.push({ level: 'warning', text: `${input.brokenLinkCount} dependency link${input.brokenLinkCount === 1 ? ' points' : 's point'} at an activity that no longer exists.` });
  if (input.resourceWarningCount) items.push({ level: 'warning', text: `${input.resourceWarningCount} resource warning${input.resourceWarningCount === 1 ? '' : 's'} (see Resources).` });
  if (input.approvalError) items.push({ level: 'warning', text: `Approval ledger could not be read: ${input.approvalError}` });
  if (items.length === 1 && input.capacityAvailable) items.push({ level: 'ok', text: 'No data gaps found in this view.' });
  return items;
};
