// Capacity Calculation Authority — Phase 02
// Pure function: same inputs → same outputs, no side effects, no imports from app code.

// ─── Input types ─────────────────────────────────────────────────────────────

export type EventAvailability = 'busy' | 'free' | 'unknown';

export interface CapacityEventInput {
  id: string;
  start: string;   // ISO datetime ("2026-12-05T09:00:00") or date-only ("2026-12-05")
  end: string;     // ISO datetime or date-only
  allDay: boolean;
  /** Availability from source metadata (e.g. Google Calendar transparency).
   *  'unknown' on allDay events adds a warning and contributes 0 minutes (not full-day). */
  availability?: EventAvailability;
  /** 'cancelled' or 'deleted' → excluded from capacity. */
  status?: string;
}

export interface CapacityTaskInput {
  id: string;
  estimateMinutes: number;   // clamped to max(0, ...) internally
  dueDate: string | null;
  done: boolean;
  status?: string;           // 'cancelled' → excluded
  inputSet?: 'committed' | 'proposed'; // default: 'committed'
}

export interface CapacityHabitInput {
  id: string;
  estimateMinutes: number;
}

export interface CapacityInput {
  rangeStart: string;              // YYYY-MM-DD inclusive
  rangeEndExclusive: string;       // YYYY-MM-DD exclusive
  workStartTime: string;           // HH:MM
  workEndTime: string;             // HH:MM
  dailyCapacityHours: number;      // null/undefined treated as 0 — use ?? at call site
  bufferPerTask: number;           // minutes per task gap: buffer × max(0, tasks.length-1)
  events: CapacityEventInput[];
  tasks: CapacityTaskInput[];
  habits: CapacityHabitInput[];
  /** Data coverage of the input set. Default: 'unknown'. */
  dataCoverage?: 'complete' | 'partial' | 'unknown' | 'unavailable';
  /** Whether this input set is committed or proposed. Default: 'committed'. */
  inputSetLabel?: 'committed' | 'proposed' | 'combined';
}

// ─── Result types ─────────────────────────────────────────────────────────────

export interface CapacityResult {
  // === AUTHORITATIVE metrics (COR-001) ===
  /** Sum of (workEnd - workStart) across all days in range. */
  schedulingWindowMinutes: number;
  /** Sum of dailyCapacityHours × 60 across all days in range. */
  workloadTargetMinutes: number;
  /** Merged calendar-event occupied time, per-day, clamped to work hours. */
  occupiedMinutes: number;
  /** taskMinutes + habitMinutes (estimated effort, NOT calendar time). */
  scheduledEffortMinutes: number;
  /** max(0, schedulingWindowMinutes - occupiedMinutes) */
  remainingSchedulingMinutes: number;
  /** max(0, workloadTargetMinutes - scheduledEffortMinutes) */
  remainingWorkloadMinutes: number;
  /** max(0, scheduledEffortMinutes - workloadTargetMinutes) */
  workloadOvercapacityMinutes: number;
  /** occupiedMinutes / schedulingWindowMinutes × 100, or null when window=0 */
  schedulingUtilizationPercent: number | null;
  /** scheduledEffortMinutes / workloadTargetMinutes × 100, or null when target=0 */
  workloadUtilizationPercent: number | null;

  // === Breakdown fields ===
  taskMinutes: number;
  habitMinutes: number;
  bufferMinutes: number;
  conflictMinutes: number;
  /** Tasks with dueDate in range (phase 02: same as scheduledWorkloadMinutes — data model limitation) */
  dueDateWorkloadMinutes: number;
  /** Explicitly scheduled assignments (phase 02: same as dueDateWorkloadMinutes — no assignment block) */
  scheduledWorkloadMinutes: number;
  /** Effort for tasks outside range or no dueDate */
  unscheduledBacklogMinutes: number;

  // === Backward-compat fields (documented aliases — not authoritative) ===
  /** = occupiedMinutes. Alias for backward compat. */
  calendarMinutes: number;
  /** = workloadTargetMinutes. Alias for backward compat. */
  availableMinutes: number;
  /** Compat only: plannedMinutes / availableMinutes × 100 (or 0 when 0 denom). NOT authoritative. */
  utilizationPercent: number;
  /** calendarMinutes + taskMinutes + habitMinutes + bufferMinutes. Compat only. NOT authoritative. */
  plannedMinutes: number;
  /** = schedulingWindowMinutes. Alias for backward compat. */
  grossCapacityMinutes: number;
  /** = occupiedMinutes. Alias. */
  fixedCommitmentMinutes: number;
  /** max(0, workloadTargetMinutes - occupiedMinutes). Compat. */
  flexibleCapacityMinutes: number;
  /** = unscheduledBacklogMinutes. Alias. */
  unscheduledEffortMinutes: number;
  /** = remainingWorkloadMinutes. Alias. */
  remainingMinutes: number;
  /** = workloadOvercapacityMinutes. Alias. */
  overallocatedMinutes: number;
  /** plannedMinutes / schedulingWindowMinutes × 100, or null. Compat. */
  grossUtilizationPercent: number | null;

  // === Data quality ===
  dataCoverage: 'complete' | 'partial' | 'unknown' | 'unavailable';
  inputSetLabel: 'committed' | 'proposed' | 'combined';
  calculationWarnings: string[];
}

// ─── Internal helpers ─────────────────────────────────────────────────────────

/** Parse "HH:MM" → minutes since midnight. "24:00" → 1440. Invalid → fallback. */
function parseHHMM(value: string, fallback: number): number {
  const match = String(value ?? '').match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return fallback;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h > 24 || m > 59 || (h === 24 && m !== 0)) return fallback;
  return h * 60 + m;
}

/** Extract YYYY-MM-DD from any ISO string or date-only string. Returns '' on failure. */
function localDateKey(value: string): string {
  if (!value) return '';
  const m = String(value).match(/^(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : '';
}

/** Build array of YYYY-MM-DD strings for each day in [rangeStart, rangeEndExclusive). */
function daysInRange(rangeStart: string, rangeEndExclusive: string): string[] {
  const days: string[] = [];
  const startMs = Date.parse(`${rangeStart}T12:00:00`);
  const endMs   = Date.parse(`${rangeEndExclusive}T12:00:00`);
  if (isNaN(startMs) || isNaN(endMs) || endMs <= startMs) return days;
  let current = startMs;
  while (current < endMs) {
    const d = new Date(current);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    days.push(key);
    current += 86400000;
  }
  return days;
}

/** Merge overlapping [start, end] intervals; return total unique minutes covered. */
export function mergeIntervals(intervals: [number, number][]): number {
  const ordered = intervals.filter(([s, e]) => e > s).sort((a, b) => a[0] - b[0]);
  let total = 0;
  let cur: [number, number] | null = null;
  for (const [s, e] of ordered) {
    if (!cur) { cur = [s, e]; continue; }
    if (s <= cur[1]) cur[1] = Math.max(cur[1], e);
    else { total += cur[1] - cur[0]; cur = [s, e]; }
  }
  if (cur) total += cur[1] - cur[0];
  return total;
}

/** Return total minutes where more than one interval overlaps (conflict duration). */
export function conflictIntervals(intervals: [number, number][]): number {
  const ordered = intervals.filter(([s, e]) => e > s).sort((a, b) => a[0] - b[0]);
  let conflict = 0;
  let maxEnd = -Infinity;
  for (const [s, e] of ordered) {
    if (s < maxEnd) conflict += Math.min(e, maxEnd) - s;
    maxEnd = Math.max(maxEnd, e);
  }
  return conflict;
}

/**
 * Parse an ISO datetime string to minutes-since-midnight for a given dayKey.
 * For date-only strings ("2026-12-05"), returns 0 (start of day).
 * Returns null if the string is unparseable or not on dayKey for timed events.
 */
function parseInstantToMinutes(value: string, dayKey: string): number | null {
  if (!value) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    // date-only: treat as midnight of that day
    return value === dayKey ? 0 : null;
  }
  try {
    const d = new Date(value);
    if (isNaN(d.getTime())) return null;
    // Use local time components (not UTC) for calendar display purposes
    return d.getHours() * 60 + d.getMinutes();
  } catch {
    return null;
  }
}

/** Check if an ISO date/datetime string's date portion equals dayKey. */
function eventOverlapsDay(start: string, end: string, dayKey: string, allDay: boolean): boolean {
  if (allDay) {
    // date-only semantics: start <= dayKey < end (half-open)
    // Some sources use the same day for both; treat as [start, end+1day) if end === start
    const s = localDateKey(start);
    let e = localDateKey(end);
    if (!s) return false;
    if (!e || e < s) e = s;
    // Extend single-day allDay to cover the day
    if (e === s) return dayKey === s;
    return dayKey >= s && dayKey < e;
  }
  // Timed event: check if any part of the event falls on dayKey
  const eventStartDay = localDateKey(start);
  const eventEndDay   = localDateKey(end);
  if (!eventStartDay) return false;
  return eventStartDay <= dayKey && (eventEndDay >= dayKey || !eventEndDay);
}

// ─── Main function ────────────────────────────────────────────────────────────

export function computeCapacity(input: CapacityInput): CapacityResult {
  const warnings: string[] = [];

  // 1. Parse working hours
  const workStartMin = parseHHMM(input.workStartTime, 480);
  const workEndMin   = parseHHMM(input.workEndTime, 1320);
  const dailyWindowMin = Math.max(0, workEndMin - workStartMin);
  if (workEndMin <= workStartMin) {
    warnings.push(`workEndTime (${input.workEndTime}) must be after workStartTime (${input.workStartTime})`);
  }

  // 2. Per-day scheduling window
  const days = daysInRange(input.rangeStart, input.rangeEndExclusive);
  const schedulingWindowMinutes = days.length * dailyWindowMin;

  // 3. Per-day workload target
  const dailyCapHours = typeof input.dailyCapacityHours === 'number' && !isNaN(input.dailyCapacityHours)
    ? input.dailyCapacityHours
    : 0;
  const dailyWorkloadMin = Math.max(0, dailyCapHours * 60);
  const workloadTargetMinutes = days.length * dailyWorkloadMin;

  // 4. Deduplicate events by id (keep first)
  const seenIds = new Set<string>();
  const uniqueEvents = input.events.filter((e) => {
    if (seenIds.has(e.id)) return false;
    seenIds.add(e.id);
    return true;
  });

  // 5. Per-day calendar intervals (COR-003: merge per day, then sum)
  let occupiedMinutes = 0;
  let conflictMinutes = 0;
  const allIntervals: [number, number][] = []; // for conflict calc

  for (const dayKey of days) {
    const dayIntervals: [number, number][] = [];

    for (const ev of uniqueEvents) {
      // Exclude cancelled events
      const statusVal = String(ev.status ?? '').toLowerCase();
      if (statusVal === 'cancelled' || statusVal === 'deleted') continue;

      if (!eventOverlapsDay(ev.start, ev.end, dayKey, ev.allDay)) continue;

      if (ev.allDay) {
        const avail = ev.availability ?? 'unknown';
        if (avail === 'free') continue;
        if (avail === 'unknown') {
          warnings.push(`All-day event ${ev.id} has unknown availability; treating as free (not counted)`);
          continue; // COR-005: unknown allDay → 0 (expose uncertainty, don't auto-commit)
        }
        // busy: add full work window for this day
        if (dailyWindowMin > 0) dayIntervals.push([workStartMin, workEndMin]);
      } else {
        const avail = ev.availability ?? 'busy'; // timed events default to busy
        if (avail === 'free') continue;

        const eventStartDay = localDateKey(ev.start);
        const eventEndDay   = localDateKey(ev.end) || eventStartDay;

        if (!eventStartDay) {
          warnings.push(`Event ${ev.id} has unparseable start date; skipped`);
          continue;
        }

        // Determine the segment of this event that falls on dayKey [0, 1440)
        let segStart: number;
        let segEnd: number;

        if (eventStartDay < dayKey) {
          // Event started before this day → segment starts at midnight (0)
          segStart = 0;
        } else if (eventStartDay === dayKey) {
          const m = parseInstantToMinutes(ev.start, dayKey);
          segStart = m !== null ? m : 0;
        } else {
          continue; // Event starts after this day (eventOverlapsDay should have blocked this)
        }

        if (eventEndDay > dayKey) {
          // Event ends after this day → segment ends at end of day (1440)
          segEnd = 1440;
        } else if (eventEndDay === dayKey) {
          const m = parseInstantToMinutes(ev.end, dayKey);
          segEnd = m !== null ? m : 1440;
        } else {
          continue; // Event ends before this day
        }

        // Clamp to work hours
        const clampedStart = Math.max(workStartMin, segStart);
        const clampedEnd   = Math.min(workEndMin, segEnd);
        if (clampedEnd > clampedStart) dayIntervals.push([clampedStart, clampedEnd]);
      }
    }

    occupiedMinutes += mergeIntervals(dayIntervals);
    conflictMinutes += conflictIntervals(dayIntervals);
  }

  // 6. Tasks
  const committedTasks = input.tasks.filter((t) => {
    const st = String(t.status ?? '').toLowerCase();
    if (st === 'cancelled' || st === 'deleted') return false;
    if (t.done) return false;
    const set = t.inputSet ?? 'committed';
    if (input.inputSetLabel === 'committed' && set !== 'committed') return false;
    if (input.inputSetLabel === 'proposed' && set !== 'proposed') return false;
    return true;
  });

  const scheduledTasks = committedTasks.filter((t) => {
    if (!t.dueDate) return false;
    return t.dueDate >= input.rangeStart && t.dueDate < input.rangeEndExclusive;
  });

  const unscheduledTasks = committedTasks.filter((t) => {
    if (!t.dueDate) return true;
    return t.dueDate < input.rangeStart || t.dueDate >= input.rangeEndExclusive;
  });

  const taskMinutes = scheduledTasks.reduce((sum, t) => sum + Math.max(0, t.estimateMinutes || 0), 0);
  const unscheduledBacklogMinutes = unscheduledTasks.reduce((sum, t) => sum + Math.max(0, t.estimateMinutes || 0), 0);

  // Buffer: bufferPerTask × max(0, scheduledTasks.length - 1)
  const bufferPerTask = Math.max(0, input.bufferPerTask || 0);
  const bufferMinutes = bufferPerTask * Math.max(0, scheduledTasks.length - 1);

  // 7. Habits (all habits apply; no date filtering in Phase 02)
  const habitMinutes = input.habits.reduce((sum, h) => sum + Math.max(0, h.estimateMinutes || 0), 0);

  // 8. Authoritative aggregation
  const scheduledEffortMinutes = taskMinutes + habitMinutes;
  const remainingSchedulingMinutes = Math.max(0, schedulingWindowMinutes - occupiedMinutes);
  const remainingWorkloadMinutes   = Math.max(0, workloadTargetMinutes - scheduledEffortMinutes);
  const workloadOvercapacityMinutes = Math.max(0, scheduledEffortMinutes - workloadTargetMinutes);

  const schedulingUtilizationPercent = schedulingWindowMinutes > 0
    ? Math.round((occupiedMinutes / schedulingWindowMinutes) * 100)
    : null;
  const workloadUtilizationPercent = workloadTargetMinutes > 0
    ? Math.round((scheduledEffortMinutes / workloadTargetMinutes) * 100)
    : null;

  // 9. Backward-compat aliases
  const calendarMinutes    = occupiedMinutes;
  const availableMinutes   = workloadTargetMinutes;
  const plannedMinutes     = calendarMinutes + taskMinutes + habitMinutes + bufferMinutes;
  const utilizationPercent = availableMinutes > 0 ? Math.round((plannedMinutes / availableMinutes) * 100) : 0;
  const grossCapacityMinutes = schedulingWindowMinutes;
  const fixedCommitmentMinutes = occupiedMinutes;
  const flexibleCapacityMinutes = Math.max(0, workloadTargetMinutes - occupiedMinutes);
  const unscheduledEffortMinutes = unscheduledBacklogMinutes;
  const remainingMinutes = remainingWorkloadMinutes;
  const overallocatedMinutes = workloadOvercapacityMinutes;
  const grossUtilizationPercent = schedulingWindowMinutes > 0
    ? Math.round((plannedMinutes / schedulingWindowMinutes) * 100)
    : null;

  return {
    // Authoritative
    schedulingWindowMinutes,
    workloadTargetMinutes,
    occupiedMinutes,
    scheduledEffortMinutes,
    remainingSchedulingMinutes,
    remainingWorkloadMinutes,
    workloadOvercapacityMinutes,
    schedulingUtilizationPercent,
    workloadUtilizationPercent,
    // Breakdown
    taskMinutes,
    habitMinutes,
    bufferMinutes,
    conflictMinutes,
    dueDateWorkloadMinutes: taskMinutes,
    scheduledWorkloadMinutes: taskMinutes,
    unscheduledBacklogMinutes,
    // Compat
    calendarMinutes,
    availableMinutes,
    utilizationPercent,
    plannedMinutes,
    grossCapacityMinutes,
    fixedCommitmentMinutes,
    flexibleCapacityMinutes,
    unscheduledEffortMinutes,
    remainingMinutes,
    overallocatedMinutes,
    grossUtilizationPercent,
    // Data quality
    dataCoverage: input.dataCoverage ?? 'unknown',
    inputSetLabel: input.inputSetLabel ?? 'committed',
    calculationWarnings: warnings,
  };
}
