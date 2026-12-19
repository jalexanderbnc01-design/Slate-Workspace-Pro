/**
 * Placement proposals for unscheduled Slate tasks. Pure and React-free so the rules can be
 * regression-tested. A proposal is a suggestion only: it never writes a record. Applying it
 * is a separate, approved step on the server (POST /api/planning/proposals/:id/apply).
 *
 * Rules (deterministic, no model call):
 * - Only unscheduled Slate tasks with a real duration are placed.
 * - A task goes to the first day in the horizon whose workload stays within the daily target.
 * - Start times are the earliest free 15-minute slot in the working window that does not overlap
 *   a calendar event or another placement in the same proposal.
 */

export interface PlacementRow {
  id: string;
  title: string;
  kind: string;
  status: string;
  start: string;
  end: string;
  locked: boolean;
  allDay?: boolean;
  /** Transparent (free) calendar events do not block time. */
  availability?: 'busy' | 'free';
  /** Minutes from core/activityDuration; null when missing or invalid. */
  durationMinutes: number | null;
  priority?: string;
}

export interface PlacementInput {
  rows: PlacementRow[];
  workloadTargetMinutes: number;
  /** First day of the horizon, YYYY-MM-DD. */
  startDate: string;
  horizonDays?: number;
  /** Activity ids the user removed while revising a proposal. */
  excludeIds?: string[];
}

export interface PlacementChange {
  taskId: string;
  assignmentId: string;
  title: string;
  date: string;
  start: string;
  end: string;
  minutes: number;
  priority?: string;
  /** Calendar category for the block; defaults to WORK when the caller has none. */
  category?: string;
}

export interface DayLoad {
  date: string;
  workloadMinutes: number;
  targetMinutes: number;
}

export interface ConstraintCheck {
  label: string;
  passed: boolean;
  detail: string;
}

export interface PlacementProposal {
  id: string;
  title: string;
  reasoning: string;
  changes: PlacementChange[];
  unplaced: { title: string; reason: string }[];
  before: DayLoad[];
  after: DayLoad[];
  checks: ConstraintCheck[];
}

// Default working window. Matches the shared planning store's TARGET_WINDOW (08:00–22:00); the server
// validates against the stored window, so a user-changed window is enforced there.
export const WORKING_WINDOW = { startMinutes: 8 * 60, endMinutes: 22 * 60 } as const;
const SLOT_MINUTES = 15;
const DAY_MS = 24 * 60 * 60 * 1000;
const PRIORITY_RANK: Record<string, number> = { Must: 0, Should: 1, Nice: 2 };

const pad = (value: number) => String(value).padStart(2, '0');
const clock = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
const localIso = (date: string, minutes: number) => `${date}T${clock(minutes)}:00`;

/** Parse a local wall-clock ISO string (no zone) to epoch ms, or null. */
const toMs = (value: string): number | null => {
  const parsed = new Date(value).getTime();
  return Number.isNaN(parsed) ? null : parsed;
};

const addDays = (date: string, days: number): string => {
  const [y, m, d] = date.split('-').map(Number);
  const next = new Date(Date.UTC(y, m - 1, d) + days * DAY_MS);
  return `${next.getUTCFullYear()}-${pad(next.getUTCMonth() + 1)}-${pad(next.getUTCDate())}`;
};

const minutesOfDay = (iso: string): number => {
  const match = /T(\d{2}):(\d{2})/.exec(iso);
  return match ? Number(match[1]) * 60 + Number(match[2]) : 0;
};

interface Busy { id: string; startMs: number; endMs: number }

/**
 * Calendar rows are keyed `calendar:<source>:<eventId>` in the timeline, while the server reports
 * the bare event id. Canonicalise so ownership matches the same record either way.
 */
export const canonicalRecordId = (id: string): string => id.replace(/^calendar:(?:[a-z][a-z-]*:)?/, 'calendar:');

/**
 * Blocks that occupy time, as absolute intervals: locked timed calendar events and scheduled
 * Regimen task blocks. Free (transparent), all-day and unscheduled rows never block. The server
 * applies the same rule when it validates the proposal. `ownRecordIds` excludes the records a
 * proposal itself wrote; only those, so unrelated records still count.
 */
const busyIntervals = (rows: PlacementRow[], ownRecordIds: ReadonlySet<string> = new Set()): Busy[] =>
  rows
    .filter((row) => !ownRecordIds.has(canonicalRecordId(row.id)) && !row.allDay && row.availability !== 'free' && (
      (row.kind === 'calendar' && row.locked) || ((row.kind === 'task' || row.kind === 'habit') && row.status !== 'unscheduled')
    ))
    .map((row) => ({ id: row.id, startMs: toMs(row.start), endMs: toMs(row.end) }))
    .filter((b): b is Busy => b.startMs !== null && b.endMs !== null && b.endMs > b.startMs)
    .map((b) => ({ id: b.id, startMs: b.startMs, endMs: b.endMs }));

const overlaps = (aStart: number, aEnd: number, b: Busy) => aStart < b.endMs && b.startMs < aEnd;

export interface HabitBlock { id: string; title: string; minutes: number; startTime?: string; days: number[] }

/**
 * Habit occupancy for each day of the horizon, as placement rows. A timed habit occupies its
 * interval; an untimed habit adds workload only (zero-length, so it blocks no time). The server
 * counts the same records when it validates a proposal.
 */
export const habitBlockRows = (habits: HabitBlock[], startDate: string, horizonDays = 7): PlacementRow[] => {
  const rows: PlacementRow[] = [];
  for (let i = 0; i < horizonDays; i += 1) {
    const date = addDays(startDate, i);
    const weekday = new Date(`${date}T12:00:00`).getDay();
    habits.forEach((habit) => {
      if (!habit.days.includes(weekday)) return;
      const startMinutes = habit.startTime ? minutesOfDay(`T${habit.startTime}`) : null;
      const timed = startMinutes !== null && startMinutes + habit.minutes <= 24 * 60;
      const start = timed ? localIso(date, startMinutes) : `${date}T00:00:00`;
      const end = timed ? localIso(date, startMinutes + habit.minutes) : start;
      rows.push({ id: `habit:${habit.id}:${date}`, title: habit.title, kind: 'habit', status: 'planned', start, end, locked: false, durationMinutes: habit.minutes });
    });
  }
  return rows;
};

/** Workload already committed per day by scheduled Slate tasks and habits. */
const committedLoad = (rows: PlacementRow[], dates: string[]): Record<string, number> => {
  const load: Record<string, number> = Object.fromEntries(dates.map((d) => [d, 0]));
  rows.forEach((row) => {
    if (row.kind !== 'task' && row.kind !== 'habit') return;
    if (row.status === 'unscheduled' || row.durationMinutes == null) return;
    const day = row.start.slice(0, 10);
    if (day in load) load[day] += row.durationMinutes;
  });
  return load;
};

const placementSlot = (date: string, minutes: number, busy: Busy[], placed: Busy[]): number | null => {
  for (let start = WORKING_WINDOW.startMinutes; start + minutes <= WORKING_WINDOW.endMinutes; start += SLOT_MINUTES) {
    const startMs = toMs(localIso(date, start));
    if (startMs === null) return null;
    const endMs = startMs + minutes * 60000;
    if (busy.some((b) => overlaps(startMs, endMs, b))) continue;
    if (placed.some((b) => overlaps(startMs, endMs, b))) continue;
    return start;
  }
  return null;
};

export const buildPlacementProposal = (input: PlacementInput): PlacementProposal | null => {
  const horizon = input.horizonDays ?? 7;
  const dates = Array.from({ length: horizon }, (_, i) => addDays(input.startDate, i));
  const excluded = new Set(input.excludeIds || []);
  const target = input.workloadTargetMinutes;
  const busy = busyIntervals(input.rows);
  const load = committedLoad(input.rows, dates);
  const before: DayLoad[] = dates.map((date) => ({ date, workloadMinutes: load[date], targetMinutes: target }));
  const placedByDay: Record<string, Busy[]> = Object.fromEntries(dates.map((d) => [d, []]));

  const candidates = input.rows
    .filter((row) => row.kind === 'task' && row.status === 'unscheduled' && !excluded.has(row.id))
    .sort((a, b) => (PRIORITY_RANK[a.priority || ''] ?? 3) - (PRIORITY_RANK[b.priority || ''] ?? 3));

  const changes: PlacementChange[] = [];
  const unplaced: { title: string; reason: string }[] = [];

  candidates.forEach((row) => {
    const minutes = row.durationMinutes;
    if (minutes == null || minutes <= 0) {
      unplaced.push({ title: row.title, reason: 'No usable duration. Add an estimate before placing it.' });
      return;
    }
    let placed = false;
    for (const date of dates) {
      if (load[date] + minutes > target) continue;
      const start = placementSlot(date, minutes, busy, placedByDay[date]);
      if (start === null) continue;
      const startMs = toMs(localIso(date, start)) as number;
      placedByDay[date].push({ id: `placed:${row.id}`, startMs, endMs: startMs + minutes * 60000 });
      load[date] += minutes;
      changes.push({
        taskId: row.id.replace(/^task:/, ''),
        assignmentId: `planning:${row.id.replace(/^task:/, '')}`,
        title: row.title,
        date,
        start: localIso(date, start),
        end: localIso(date, start + minutes),
        minutes,
        priority: row.priority,
      });
      placed = true;
      break;
    }
    if (!placed) unplaced.push({ title: row.title, reason: `No day in the next ${horizon} days has ${minutes} free minutes inside the workload target and working window.` });
  });

  if (changes.length === 0 && unplaced.length === 0) return null;

  const after: DayLoad[] = dates.map((date) => ({ date, workloadMinutes: load[date], targetMinutes: target }));
  const checks = validatePlacements({ changes, rows: input.rows, workloadTargetMinutes: target, dates });
  const reasoning = changes.length
    ? changes.map((c) => `${c.title} on ${formatDay(c.date)} at ${clock(minutesOfDay(c.start))} (${c.minutes} min).`).join(' ')
    : 'Nothing could be placed within the current constraints.';

  return {
    id: `placement-${input.startDate}-${changes.map((c) => c.taskId).join('-') || 'none'}`,
    title: `Place ${changes.length} unscheduled task${changes.length === 1 ? '' : 's'}`,
    reasoning,
    changes,
    unplaced,
    before,
    after,
    checks,
  };
};

const formatDay = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

/**
 * Re-checks a set of changes against the current records. Used before requesting approval
 * (pre-approval) and to verify a written proposal (post-execution, with its own records excluded).
 * Changes are also checked against each other, so a proposal cannot overlap itself.
 */
export const validatePlacements = (input: { changes: PlacementChange[]; rows: PlacementRow[]; workloadTargetMinutes: number; dates: string[]; ownRecordIds?: string[] }): ConstraintCheck[] => {
  const busy = busyIntervals(input.rows, new Set(input.ownRecordIds || []));
  const load = committedLoad(input.rows, input.dates);
  const intervals = input.changes.map((c) => ({ c, s: toMs(c.start), e: toMs(c.end) }));
  const overlapsCalendar = intervals.filter(({ s, e }) => s === null || e === null || e <= s || busy.some((b) => overlaps(s, e, b)));
  const selfOverlap = intervals.filter((a, i) => intervals.some((b, j) => j < i && a.s !== null && a.e !== null && b.s !== null && b.e !== null && overlaps(a.s, a.e, { id: '', startMs: b.s, endMs: b.e })));
  const outsideWindow = input.changes.filter((c) => minutesOfDay(c.start) < WORKING_WINDOW.startMinutes || minutesOfDay(c.end) > WORKING_WINDOW.endMinutes);
  input.changes.forEach((c) => { load[c.date] = (load[c.date] || 0) + c.minutes; });
  const overTarget = Object.entries(load).filter(([, minutes]) => minutes > input.workloadTargetMinutes);
  return [
    { label: 'No calendar overlap', passed: overlapsCalendar.length === 0, detail: overlapsCalendar.length ? `${overlapsCalendar.length} change(s) overlap an event or are invalid.` : 'Every placement is free time.' },
    { label: 'No overlap within proposal', passed: selfOverlap.length === 0, detail: selfOverlap.length ? `${selfOverlap.length} change(s) overlap another change in this proposal.` : 'No two changes share time.' },
    { label: 'Inside working window', passed: outsideWindow.length === 0, detail: `Placements stay between ${clock(WORKING_WINDOW.startMinutes)} and ${clock(WORKING_WINDOW.endMinutes)}.` },
    { label: 'Within workload target', passed: overTarget.length === 0, detail: overTarget.length ? `${overTarget.length} day(s) would exceed the target.` : 'Every affected day stays within the daily target.' },
  ];
};

export interface ExecutionOutcome { taskId: string; ok: boolean; eventId?: string | null }

/**
 * Stable IDs of the records a proposal wrote: its own task rows and the calendar blocks the
 * server reported back. Only these are excluded from post-execution checks.
 */
export const ownedRecordIds = (changes: PlacementChange[], results: ExecutionOutcome[]): string[] => [
  ...changes.map((c) => `task:${c.taskId}`),
  ...results.filter((r) => r.ok && r.eventId).map((r) => canonicalRecordId(`calendar:${r.eventId}`)),
];

/**
 * Post-execution verification: were all changes written, and do the written blocks conflict with
 * anything other than themselves? Uses the same rules as the pre-approval check.
 */
export const verifyExecution = (input: { changes: PlacementChange[]; results: ExecutionOutcome[]; rows: PlacementRow[]; workloadTargetMinutes: number; dates: string[] }): { owned: string[]; checks: ConstraintCheck[] } => {
  const owned = ownedRecordIds(input.changes, input.results);
  const written = input.results.filter((r) => r.ok).length;
  const base = validatePlacements({ ...input, ownRecordIds: owned });
  const checks: ConstraintCheck[] = [
    { label: 'Every change written', passed: written === input.changes.length && input.results.length === input.changes.length, detail: `${written} of ${input.changes.length} change(s) written.` },
    ...base,
  ];
  return { owned, checks };
};

export interface ScheduleWarning { label: string; detail: string }

/**
 * Current schedule health: overlaps between records that exist now. A pair where both records
 * belong to the same proposal is not reported, because that is the proposal's own placement.
 */
export const scheduleHealthWarnings = (rows: PlacementRow[], owned: string[]): ScheduleWarning[] => {
  const ownedSet = new Set(owned);
  const busy = busyIntervals(rows).sort((a, b) => a.startMs - b.startMs);
  const titleOf = new Map(rows.map((r) => [r.id, r.title]));
  const warnings: ScheduleWarning[] = [];
  for (let i = 0; i < busy.length; i += 1) {
    for (let j = i + 1; j < busy.length; j += 1) {
      if (busy[j].startMs >= busy[i].endMs) break;
      if (ownedSet.has(canonicalRecordId(busy[i].id)) && ownedSet.has(canonicalRecordId(busy[j].id))) continue;
      warnings.push({ label: 'Overlapping records', detail: `"${titleOf.get(busy[i].id) || busy[i].id}" and "${titleOf.get(busy[j].id) || busy[j].id}" share time.` });
    }
  }
  return warnings;
};

/**
 * Shapes a provider-backed draft into the proposal structure the panel already checks and applies.
 * The server has validated the placements; this recomputes the local stages so the operator sees
 * the same checks as for a deterministic draft.
 */
export const proposalFromAiPlacements = (input: {
  placements: { taskId: string; title: string; day: string; start: string; durationMinutes: number }[];
  summary: string;
  rows: PlacementRow[];
  workloadTargetMinutes: number;
  startDate: string;
  horizonDays?: number;
}): PlacementProposal => {
  const horizon = input.horizonDays ?? 7;
  const dates = Array.from({ length: horizon }, (_, i) => addDays(input.startDate, i));
  const target = input.workloadTargetMinutes;
  const load = committedLoad(input.rows, dates);
  const before: DayLoad[] = dates.map((date) => ({ date, workloadMinutes: load[date], targetMinutes: target }));
  const changes: PlacementChange[] = input.placements.map((p) => {
    const startIso = `${p.day}T${p.start}:00`;
    const endMinutes = minutesOfDay(startIso) + p.durationMinutes;
    return {
      taskId: p.taskId,
      assignmentId: `planning:${p.taskId}`,
      title: p.title,
      date: p.day,
      start: startIso,
      end: localIso(p.day, endMinutes),
      minutes: p.durationMinutes,
    };
  });
  const after: DayLoad[] = dates.map((date) => ({
    date,
    workloadMinutes: load[date] + changes.filter((c) => c.date === date).reduce((sum, c) => sum + c.minutes, 0),
    targetMinutes: target,
  }));
  const placed = new Set(changes.map((c) => c.taskId));
  const unplaced = input.rows
    .filter((r) => r.kind === 'task' && r.status === 'unscheduled' && !placed.has(r.id.replace(/^task:/, '')))
    .map((r) => ({ title: r.title, reason: 'The provider did not place this task.' }));
  return {
    id: `ai-placement-${input.startDate}-${changes.map((c) => c.taskId).join('-') || 'none'}`,
    title: `AI draft: place ${changes.length} task${changes.length === 1 ? '' : 's'}`,
    reasoning: input.summary || 'Provider-backed draft.',
    changes,
    unplaced,
    before,
    after,
    checks: validatePlacements({ changes, rows: input.rows, workloadTargetMinutes: target, dates }),
  };
};
