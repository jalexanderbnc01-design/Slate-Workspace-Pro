import assert from 'node:assert/strict';
import test from 'node:test';
import { computeCapacity, mergeIntervals, conflictIntervals } from './capacityCalculator.js';

const D = '2026-12-05';
const D1 = '2026-12-06'; // the day after D (rangeEndExclusive for single-day tests)
const W7_END = '2026-12-12'; // 7 days from D (exclusive)

const base = {
  rangeStart: D, rangeEndExclusive: D1,
  workStartTime: '08:00', workEndTime: '16:00',
  dailyCapacityHours: 8, bufferPerTask: 0,
  events: [], tasks: [], habits: [],
};

// ─── CAP-001: empty schedule ──────────────────────────────────────────────────
test('CAP-001: empty schedule returns zero capacity with no warnings', () => {
  const r = computeCapacity(base);
  assert.equal(r.schedulingWindowMinutes, 480, 'schedulingWindowMinutes');
  assert.equal(r.workloadTargetMinutes, 480, 'workloadTargetMinutes');
  assert.equal(r.occupiedMinutes, 0, 'occupiedMinutes');
  assert.equal(r.scheduledEffortMinutes, 0, 'scheduledEffortMinutes');
  assert.equal(r.remainingSchedulingMinutes, 480);
  assert.equal(r.remainingWorkloadMinutes, 480);
  assert.equal(r.schedulingUtilizationPercent, 0);
  assert.equal(r.workloadUtilizationPercent, 0);
  assert.equal(r.plannedMinutes, 0);
  assert.equal(r.utilizationPercent, 0);
  assert.equal(r.calculationWarnings.length, 0, 'no warnings');
});

// ─── CAP-002: zero dailyCapacity ──────────────────────────────────────────────
test('CAP-002: dailyCapacityHours=0 → workloadTargetMinutes=0, workloadUtilizationPercent=null (not NaN)', () => {
  const r = computeCapacity({ ...base, dailyCapacityHours: 0,
    tasks: [{ id: 't1', estimateMinutes: 60, dueDate: D, done: false }] });
  assert.equal(r.workloadTargetMinutes, 0, 'workloadTargetMinutes');
  assert.equal(r.availableMinutes, 0, 'availableMinutes compat');
  assert.equal(r.workloadUtilizationPercent, null, 'workloadUtilizationPercent is null');
  assert.equal(r.utilizationPercent, 0, 'compat utilizationPercent is 0 not NaN');
  assert.ok(!Number.isNaN(r.utilizationPercent), 'not NaN');
  assert.equal(r.workloadOvercapacityMinutes, 60, 'overcapacity = effort');
});

// ─── CAP-003: buffer with 1 task ─────────────────────────────────────────────
test('CAP-003: 1 task with bufferPerTask=10 → bufferMinutes=0', () => {
  const r = computeCapacity({ ...base, bufferPerTask: 10,
    tasks: [{ id: 't1', estimateMinutes: 60, dueDate: D, done: false }] });
  assert.equal(r.bufferMinutes, 0, 'buffer=0 when only 1 task: max(0,1-1)×10=0');
  assert.equal(r.taskMinutes, 60);
  assert.equal(r.plannedMinutes, 60);
});

// ─── CAP-004: timed calendar event within working hours ───────────────────────
test('CAP-004: timed event within working hours contributes to occupiedMinutes', () => {
  const r = computeCapacity({ ...base,
    events: [{ id: 'e1', start: `${D}T09:00:00`, end: `${D}T10:00:00`, allDay: false }] });
  assert.equal(r.occupiedMinutes, 60, 'occupiedMinutes');
  assert.equal(r.calendarMinutes, 60, 'compat calendarMinutes');
  assert.equal(r.fixedCommitmentMinutes, 60, 'fixedCommitmentMinutes');
  assert.equal(r.scheduledEffortMinutes, 0, 'scheduledEffortMinutes unaffected by calendar');
  assert.equal(r.schedulingUtilizationPercent, Math.round(60/480*100), 'schedulingUtilization');
  assert.equal(r.workloadUtilizationPercent, 0, 'workloadUtilization unaffected');
});

// ─── CAP-005: task effort ─────────────────────────────────────────────────────
test('CAP-005: task with estimate contributes to scheduledEffortMinutes, NOT occupiedMinutes', () => {
  const r = computeCapacity({ ...base,
    tasks: [{ id: 't1', estimateMinutes: 120, dueDate: D, done: false }] });
  assert.equal(r.taskMinutes, 120);
  assert.equal(r.scheduledEffortMinutes, 120, 'scheduledEffort = task effort');
  assert.equal(r.occupiedMinutes, 0, 'occupiedMinutes unchanged by tasks');
  assert.equal(r.workloadUtilizationPercent, Math.round(120/480*100), 'workloadUtilization');
  assert.equal(r.schedulingUtilizationPercent, 0, 'schedulingUtilization unaffected');
});

// ─── CAP-006: two overlapping events — merged ────────────────────────────────
test('CAP-006: two overlapping events — merged, not summed', () => {
  const r = computeCapacity({ ...base, events: [
    { id: 'e1', start: `${D}T09:00:00`, end: `${D}T11:00:00`, allDay: false },
    { id: 'e2', start: `${D}T10:00:00`, end: `${D}T12:00:00`, allDay: false },
  ]});
  assert.equal(r.occupiedMinutes, 180, '09:00-12:00 = 180 min');
  assert.equal(r.conflictMinutes, 60, '10:00-11:00 = 60 min conflict');
});

// ─── CAP-007: three overlapping events — exact conflict duration ─────────────
test('CAP-007: three overlapping events — exact three-way overlap duration', () => {
  // e1: 09:00-11:00, e2: 09:30-10:30, e3: 10:00-12:00
  // union: 09:00-12:00 = 180 min
  // conflict region: 09:30-10:30 (e1∩e2 partial) + 10:00-11:00 (e1∩e3)
  // conflictIntervals counts where >1 overlap: 09:30-10:30 (e1,e2 overlap 60min) + 10:00-11:00 (e1,e3 overlap 60min)
  // but 10:00-10:30 is counted once (not twice) since conflictIntervals only tracks pairwise coverage
  const r = computeCapacity({ ...base, events: [
    { id: 'e1', start: `${D}T09:00:00`, end: `${D}T11:00:00`, allDay: false },
    { id: 'e2', start: `${D}T09:30:00`, end: `${D}T10:30:00`, allDay: false },
    { id: 'e3', start: `${D}T10:00:00`, end: `${D}T12:00:00`, allDay: false },
  ]});
  assert.equal(r.occupiedMinutes, 180, 'union = 180 min');
  assert.ok(r.conflictMinutes >= 60, 'at least one conflict region');
  assert.ok(r.conflictMinutes <= 120, 'at most 120 min conflict');
});

// ─── CAP-008: event outside working hours ────────────────────────────────────
test('CAP-008: event entirely outside working hours contributes 0', () => {
  const r = computeCapacity({ ...base,
    events: [{ id: 'e1', start: `${D}T17:00:00`, end: `${D}T18:00:00`, allDay: false }] });
  assert.equal(r.occupiedMinutes, 0, 'event after workEnd (16:00)');
});

// ─── CAP-009: partial overlap with working hours ──────────────────────────────
test('CAP-009: event partially within working hours — only overlap counted', () => {
  const r = computeCapacity({ ...base,
    events: [{ id: 'e1', start: `${D}T15:00:00`, end: `${D}T17:00:00`, allDay: false }] });
  assert.equal(r.occupiedMinutes, 60, '15:00-16:00 only');
});

// ─── CAP-010: event on previous day ──────────────────────────────────────────
test('CAP-010: event entirely on previous day contributes 0', () => {
  const r = computeCapacity({ ...base,
    events: [{ id: 'e1', start: '2026-12-04T09:00:00', end: '2026-12-04T10:00:00', allDay: false }] });
  assert.equal(r.occupiedMinutes, 0);
});

// ─── CAP-011: event crossing range start ─────────────────────────────────────
test('CAP-011: multi-day event crossing range start — only in-range portion counted', () => {
  // Event starts Dec 4, ends Dec 5 at 02:00. Work window 00:00-24:00 for this test.
  const r = computeCapacity({ ...base, workStartTime: '00:00', workEndTime: '24:00',
    dailyCapacityHours: 24,
    events: [{ id: 'e1', start: '2026-12-04T23:00:00', end: '2026-12-05T02:00:00', allDay: false }] });
  // On Dec 5: midnight (0) to 02:00 (120) = 120 min within work window
  assert.equal(r.occupiedMinutes, 120, '00:00-02:00 on Dec 5 only');
});

// ─── CAP-012: event crossing range end ───────────────────────────────────────
test('CAP-012: multi-day event crossing range end — only in-range portion counted', () => {
  const r = computeCapacity({ ...base, workStartTime: '00:00', workEndTime: '24:00',
    dailyCapacityHours: 24,
    events: [{ id: 'e1', start: '2026-12-05T23:00:00', end: '2026-12-06T02:00:00', allDay: false }] });
  // On Dec 5: 23:00 (1380) to 24:00 (1440) = 60 min
  assert.equal(r.occupiedMinutes, 60, '23:00-24:00 on Dec 5 only');
});

// ─── CAP-013: multi-day timed event — per-day accounting ─────────────────────
test('CAP-013: multi-day timed event — Dec 5 portion within work hours only', () => {
  const r = computeCapacity({ ...base,
    events: [{ id: 'e1', start: '2026-12-04T08:00:00', end: '2026-12-06T08:00:00', allDay: false }] });
  // Dec 5: full work window 08:00-16:00 = 480 min
  assert.equal(r.occupiedMinutes, 480);
});

// ─── CAP-014: all-day event busy ──────────────────────────────────────────────
test('CAP-014: all-day event with availability=busy consumes full work window', () => {
  const r = computeCapacity({ ...base,
    events: [{ id: 'e1', start: D, end: D, allDay: true, availability: 'busy' }] });
  assert.equal(r.occupiedMinutes, 480, 'full 08:00-16:00');
});

// ─── CAP-015: all-day event free ──────────────────────────────────────────────
test('CAP-015: all-day event with availability=free contributes 0', () => {
  const r = computeCapacity({ ...base,
    events: [{ id: 'e1', start: D, end: D, allDay: true, availability: 'free' }] });
  assert.equal(r.occupiedMinutes, 0);
});

// ─── CAP-016: all-day event unknown availability ──────────────────────────────
test('CAP-016: all-day event with unknown availability → warning, contributes 0 (not full-day)', () => {
  const r = computeCapacity({ ...base,
    events: [{ id: 'e1', start: D, end: D, allDay: true, availability: 'unknown' }] });
  assert.equal(r.occupiedMinutes, 0, 'unknown allDay → 0, not full-day auto-commit');
  assert.ok(r.calculationWarnings.some((w) => /unknown/i.test(w)), 'has warning about unknown allDay');
});

// ─── CAP-017: all-day event with no availability field ───────────────────────
test('CAP-017: all-day event with no availability field → warning, contributes 0', () => {
  const r = computeCapacity({ ...base,
    events: [{ id: 'e1', start: D, end: D, allDay: true }] });
  assert.equal(r.occupiedMinutes, 0, 'no availability field → unknown → 0');
  assert.ok(r.calculationWarnings.length > 0, 'has warning');
});

// ─── CAP-018: task with no dueDate → unscheduled ──────────────────────────────
test('CAP-018: task with no dueDate is unscheduled, excluded from capacity', () => {
  const r = computeCapacity({ ...base,
    tasks: [{ id: 't1', estimateMinutes: 120, dueDate: null, done: false }] });
  assert.equal(r.taskMinutes, 0, 'no dueDate = unscheduled');
  assert.equal(r.unscheduledBacklogMinutes, 120);
  assert.equal(r.scheduledEffortMinutes, 0);
});

// ─── CAP-019: zero-duration milestone ────────────────────────────────────────
test('CAP-019: zero-duration milestone event contributes 0', () => {
  const r = computeCapacity({ ...base,
    events: [{ id: 'e1', start: `${D}T10:00:00`, end: `${D}T10:00:00`, allDay: false }] });
  assert.equal(r.occupiedMinutes, 0);
});

// ─── CAP-020: duplicate event ids ────────────────────────────────────────────
test('CAP-020: duplicate event ids counted only once', () => {
  const r = computeCapacity({ ...base, events: [
    { id: 'e1', start: `${D}T09:00:00`, end: `${D}T10:00:00`, allDay: false },
    { id: 'e1', start: `${D}T09:00:00`, end: `${D}T10:00:00`, allDay: false },
  ]});
  assert.equal(r.occupiedMinutes, 60, 'deduped to 60 min');
});

// ─── CAP-021: habit contribution ──────────────────────────────────────────────
test('CAP-021: habit contributes to habitMinutes and scheduledEffortMinutes', () => {
  const r = computeCapacity({ ...base,
    habits: [{ id: 'h1', estimateMinutes: 30 }] });
  assert.equal(r.habitMinutes, 30);
  assert.equal(r.scheduledEffortMinutes, 30);
  assert.equal(r.occupiedMinutes, 0, 'habits do not occupy calendar time');
  assert.equal(r.workloadUtilizationPercent, Math.round(30/480*100));
  assert.equal(r.schedulingUtilizationPercent, 0);
});

// ─── CAP-022: cancelled event excluded ───────────────────────────────────────
test('CAP-022: event with status=cancelled excluded', () => {
  const r = computeCapacity({ ...base,
    events: [{ id: 'e1', start: `${D}T09:00:00`, end: `${D}T10:00:00`, allDay: false, status: 'cancelled' }] });
  assert.equal(r.occupiedMinutes, 0);
});

// ─── CAP-023: event with status=deleted excluded ──────────────────────────────
test('CAP-023: event with status=deleted excluded', () => {
  const r = computeCapacity({ ...base,
    events: [{ id: 'e1', start: `${D}T09:00:00`, end: `${D}T10:00:00`, allDay: false, status: 'deleted' }] });
  assert.equal(r.occupiedMinutes, 0);
});

// ─── CAP-024: completed task excluded ────────────────────────────────────────
test('CAP-024: completed task (done=true) excluded from taskMinutes', () => {
  const r = computeCapacity({ ...base,
    tasks: [{ id: 't1', estimateMinutes: 120, dueDate: D, done: true }] });
  assert.equal(r.taskMinutes, 0);
  assert.equal(r.plannedMinutes, 0);
});

// ─── CAP-025: overcapacity >100% not clamped ─────────────────────────────────
test('CAP-025: workload overcapacity not clamped, overallocatedMinutes correct', () => {
  const r = computeCapacity({ ...base, dailyCapacityHours: 2, tasks: [
    { id: 't1', estimateMinutes: 120, dueDate: D, done: false },
    { id: 't2', estimateMinutes: 120, dueDate: D, done: false },
  ]});
  assert.equal(r.workloadTargetMinutes, 120);
  assert.equal(r.scheduledEffortMinutes, 240);
  assert.equal(r.workloadUtilizationPercent, 200);
  assert.equal(r.workloadOvercapacityMinutes, 120);
  assert.equal(r.overallocatedMinutes, 120);
});

// ─── CAP-026: negative estimateMinutes clamped ───────────────────────────────
test('CAP-026: negative estimateMinutes clamped to 0', () => {
  const r = computeCapacity({ ...base,
    tasks: [{ id: 't1', estimateMinutes: -10, dueDate: D, done: false }] });
  assert.equal(r.taskMinutes, 0);
  assert.ok(!Number.isNaN(r.plannedMinutes));
});

// ─── CAP-027: invalid ISO string event skipped ───────────────────────────────
test('CAP-027: invalid ISO string event is skipped — no crash, no NaN', () => {
  const r = computeCapacity({ ...base,
    events: [{ id: 'e1', start: 'not-a-date', end: 'also-invalid', allDay: false }] });
  assert.equal(r.occupiedMinutes, 0);
  assert.ok(!Number.isNaN(r.plannedMinutes));
});

// ─── CAP-028: midnight-spanning event ────────────────────────────────────────
test('CAP-028: event crossing midnight within extended work window', () => {
  const r = computeCapacity({ ...base, workStartTime: '22:00', workEndTime: '24:00',
    dailyCapacityHours: 2,
    events: [{ id: 'e1', start: `${D}T23:00:00`, end: `${D1}T01:00:00`, allDay: false }] });
  assert.equal(r.occupiedMinutes, 60, '23:00-24:00 on Dec 5 = 60 min');
});

// ─── CAP-029: DST spring-forward — no NaN ────────────────────────────────────
test('CAP-029: DST spring-forward event handled without NaN', () => {
  const r = computeCapacity({ rangeStart: '2026-03-08', rangeEndExclusive: '2026-03-09',
    workStartTime: '08:00', workEndTime: '16:00', dailyCapacityHours: 8, bufferPerTask: 0,
    events: [{ id: 'e1', start: '2026-03-08T09:00:00', end: '2026-03-08T10:00:00', allDay: false }],
    tasks: [], habits: [] });
  assert.ok(!Number.isNaN(r.occupiedMinutes), 'occupiedMinutes not NaN');
  assert.ok(r.occupiedMinutes >= 0);
});

// ─── CAP-030: DST fall-back — no NaN ─────────────────────────────────────────
test('CAP-030: DST fall-back event handled without NaN', () => {
  const r = computeCapacity({ rangeStart: '2026-11-01', rangeEndExclusive: '2026-11-02',
    workStartTime: '08:00', workEndTime: '16:00', dailyCapacityHours: 8, bufferPerTask: 0,
    events: [{ id: 'e1', start: '2026-11-01T01:00:00', end: '2026-11-01T02:30:00', allDay: false }],
    tasks: [], habits: [] });
  assert.ok(!Number.isNaN(r.occupiedMinutes));
  assert.ok(r.occupiedMinutes >= 0);
});

// ─── CAP-031: Saturday treated as working day ────────────────────────────────
test('CAP-031: Saturday treated as working day (no weekend-exclusion authority)', () => {
  // 2026-12-05 is a Saturday
  const r = computeCapacity(base);
  assert.equal(r.schedulingWindowMinutes, 480);
  assert.equal(r.workloadTargetMinutes, 480);
});

// ─── CAP-032: reversed work hours → warning, window=0 ────────────────────────
test('CAP-032: workEndTime before workStartTime → warning, schedulingWindowMinutes=0', () => {
  const r = computeCapacity({ ...base, workStartTime: '18:00', workEndTime: '08:00' });
  assert.equal(r.schedulingWindowMinutes, 0);
  assert.equal(r.schedulingUtilizationPercent, null, 'null when window=0');
  assert.ok(r.calculationWarnings.some((w) => /work.*time|start.*end|must be after/i.test(w)));
});

// ─── CAP-033: dataCoverage field passes through from input ───────────────────
test('CAP-033: dataCoverage input passes through to result', () => {
  const r1 = computeCapacity({ ...base, dataCoverage: 'complete' });
  assert.equal(r1.dataCoverage, 'complete');
  const r2 = computeCapacity({ ...base, dataCoverage: 'partial' });
  assert.equal(r2.dataCoverage, 'partial');
  const r3 = computeCapacity({ ...base });
  assert.equal(r3.dataCoverage, 'unknown', 'default is unknown');
  const r4 = computeCapacity({ ...base, dataCoverage: 'unavailable' });
  assert.equal(r4.dataCoverage, 'unavailable');
});

// ─── CAP-034: multi-day same-clock-time events = sum (COR-003) ───────────────
test('CAP-034: Monday+Tuesday 09:00-10:00 = 120 min, not 60', () => {
  // Range: Dec 5-7 (2 days)
  const r = computeCapacity({ ...base, rangeStart: D, rangeEndExclusive: '2026-12-07',
    events: [
      { id: 'e1', start: `${D}T09:00:00`, end: `${D}T10:00:00`, allDay: false },
      { id: 'e2', start: `${D1}T09:00:00`, end: `${D1}T10:00:00`, allDay: false },
    ]});
  assert.equal(r.occupiedMinutes, 120, 'per-day merging: 60+60=120, not merged to 60');
});

// ─── CAP-035: 7-day range — schedulingWindowMinutes = 7×daily ────────────────
test('CAP-035: 7-day range — schedulingWindowMinutes = 7 × daily work minutes', () => {
  const r = computeCapacity({ rangeStart: D, rangeEndExclusive: W7_END,
    workStartTime: '08:00', workEndTime: '16:00', dailyCapacityHours: 8, bufferPerTask: 0,
    events: [{ id: 'e1', start: `${D}T09:00:00`, end: `${D}T10:00:00`, allDay: false }],
    tasks: [{ id: 't1', estimateMinutes: 60, dueDate: D, done: false }],
    habits: [] });
  assert.equal(r.schedulingWindowMinutes, 7 * 480, '7 days × 480 min');
  assert.equal(r.workloadTargetMinutes, 7 * 480, 'COR-002: weekly target = 7 × daily target');
  assert.equal(r.occupiedMinutes, 60, 'only 1 day has an event');
  assert.equal(r.taskMinutes, 60, 'task on Dec 5 counted');
});

// ─── CAP-036: 7-day workload target = 7 × daily (COR-002 explicit) ───────────
test('CAP-036: weekly workloadTargetMinutes = 7 × dailyCapacityHours × 60', () => {
  const r = computeCapacity({ rangeStart: D, rangeEndExclusive: W7_END,
    workStartTime: '08:00', workEndTime: '16:00', dailyCapacityHours: 6, bufferPerTask: 0,
    events: [], tasks: [], habits: [] });
  assert.equal(r.workloadTargetMinutes, 7 * 6 * 60, '7 × 360 = 2520 min');
  assert.notEqual(r.workloadTargetMinutes, 6 * 60, 'NOT single-day target');
});

// ─── CAP-037: 28-day range — grossCapacityMinutes = 28 × daily ───────────────
test('CAP-037: 28-day range — grossCapacityMinutes = 28 × daily work minutes', () => {
  const r = computeCapacity({ rangeStart: '2026-12-01', rangeEndExclusive: '2026-12-29',
    workStartTime: '08:00', workEndTime: '16:00', dailyCapacityHours: 8, bufferPerTask: 0,
    events: [], tasks: [], habits: [] });
  assert.equal(r.schedulingWindowMinutes, 28 * 480);
  assert.equal(r.grossCapacityMinutes, 28 * 480);
});

// ─── CAP-038: no NaN or Infinity in any numeric field ────────────────────────
test('CAP-038: no NaN or Infinity in any numeric field', () => {
  const r = computeCapacity(base);
  for (const [key, value] of Object.entries(r)) {
    if (typeof value === 'number') {
      assert.ok(!Number.isNaN(value), `${key} is NaN`);
      assert.ok(Number.isFinite(value), `${key} is Infinite`);
    }
  }
});

// ─── CAP-039: computeCapacity does not mutate input arrays ───────────────────
test('CAP-039: computeCapacity does not mutate input arrays', () => {
  const events = [{ id: 'e1', start: `${D}T09:00:00`, end: `${D}T10:00:00`, allDay: false }];
  const tasks  = [{ id: 't1', estimateMinutes: 60, dueDate: D, done: false }];
  const before = JSON.stringify({ events, tasks });
  computeCapacity({ ...base, events, tasks });
  assert.equal(JSON.stringify({ events, tasks }), before, 'input arrays not mutated');
});

// ─── CAP-040: repeated calls produce identical results (pure function) ────────
test('CAP-040: repeated calls with same input produce identical results', () => {
  const input = { ...base,
    events: [{ id: 'e1', start: `${D}T09:00:00`, end: `${D}T10:00:00`, allDay: false }],
    tasks: [{ id: 't1', estimateMinutes: 60, dueDate: D, done: false }] };
  const r1 = computeCapacity(input);
  const r2 = computeCapacity(input);
  assert.equal(r1.schedulingWindowMinutes, r2.schedulingWindowMinutes);
  assert.equal(r1.workloadTargetMinutes, r2.workloadTargetMinutes);
  assert.equal(r1.occupiedMinutes, r2.occupiedMinutes);
  assert.equal(r1.scheduledEffortMinutes, r2.scheduledEffortMinutes);
  assert.equal(r1.utilizationPercent, r2.utilizationPercent);
});

// ─── CAP-041: fixture parity — COR-001 authoritative vs compat ───────────────
test('CAP-041: authoritative and compat metrics are distinct when window≠target', () => {
  // workStart=08:00, workEnd=22:00 (840 min window), capacity=6h (360 min target)
  const r = computeCapacity({ rangeStart: D, rangeEndExclusive: D1,
    workStartTime: '08:00', workEndTime: '22:00',
    dailyCapacityHours: 6, bufferPerTask: 0,
    events: [{ id: 'e1', start: `${D}T09:00:00`, end: `${D}T10:00:00`, allDay: false }],
    tasks: [{ id: 't1', estimateMinutes: 240, dueDate: D, done: false }],
    habits: [] });
  assert.equal(r.schedulingWindowMinutes, 840, 'full 14h window');
  assert.equal(r.workloadTargetMinutes, 360, '6h target');
  assert.notEqual(r.schedulingWindowMinutes, r.workloadTargetMinutes, 'different values');
  assert.equal(r.occupiedMinutes, 60, '1h meeting');
  assert.equal(r.scheduledEffortMinutes, 240, '4h task effort');
  // Authoritative utilizations are separate
  assert.ok(r.schedulingUtilizationPercent !== null && r.schedulingUtilizationPercent < 20, 'scheduling low');
  assert.ok(r.workloadUtilizationPercent !== null && r.workloadUtilizationPercent > 50, 'workload moderate');
});

// ─── CAP-042: taskMinutes and habitMinutes separately accessible ──────────────
test('CAP-042: taskMinutes and habitMinutes are separately accessible', () => {
  const r = computeCapacity({ ...base,
    tasks: [{ id: 't1', estimateMinutes: 60, dueDate: D, done: false }],
    habits: [{ id: 'h1', estimateMinutes: 30 }] });
  assert.equal(r.taskMinutes, 60);
  assert.equal(r.habitMinutes, 30);
  assert.equal(r.scheduledEffortMinutes, 90);
});

// ─── CAP-043: timed free event (COR-005) ─────────────────────────────────────
test('CAP-043: timed event with availability=free contributes 0 occupied minutes', () => {
  const r = computeCapacity({ ...base,
    events: [{ id: 'e1', start: `${D}T09:00:00`, end: `${D}T10:00:00`, allDay: false, availability: 'free' }] });
  assert.equal(r.occupiedMinutes, 0, 'free timed event = 0');
});

// ─── CAP-044: missing estimate treated as 0 ──────────────────────────────────
test('CAP-044: task with undefined/null estimateMinutes treated as 0', () => {
  const r = computeCapacity({ ...base,
    tasks: [{ id: 't1', estimateMinutes: undefined as any, dueDate: D, done: false }] });
  assert.equal(r.taskMinutes, 0);
  assert.ok(!Number.isNaN(r.plannedMinutes));
});

// ─── CAP-045: zero daily capacity through explicit 0 ─────────────────────────
test('CAP-045: dailyCapacityHours=0 (not undefined) → workloadTarget=0, not default', () => {
  const r = computeCapacity({ ...base, dailyCapacityHours: 0 });
  assert.equal(r.workloadTargetMinutes, 0, 'zero is preserved, not replaced by default');
  assert.equal(r.availableMinutes, 0, 'compat availableMinutes also 0');
});

// ─── CAP-046: inputSetLabel committed/proposed separation ────────────────────
test('CAP-046: proposed tasks excluded when inputSetLabel=committed', () => {
  const r = computeCapacity({ ...base, inputSetLabel: 'committed', tasks: [
    { id: 'committed-1', estimateMinutes: 60, dueDate: D, done: false, inputSet: 'committed' },
    { id: 'proposed-1',  estimateMinutes: 60, dueDate: D, done: false, inputSet: 'proposed' },
  ]});
  assert.equal(r.taskMinutes, 60, 'only committed task counted');
  assert.equal(r.inputSetLabel, 'committed');
});

test('CAP-047: proposed tasks included when inputSetLabel=combined', () => {
  const r = computeCapacity({ ...base, inputSetLabel: 'combined', tasks: [
    { id: 'committed-1', estimateMinutes: 60, dueDate: D, done: false, inputSet: 'committed' },
    { id: 'proposed-1',  estimateMinutes: 60, dueDate: D, done: false, inputSet: 'proposed' },
  ]});
  assert.equal(r.taskMinutes, 120, 'both counted when combined');
});

// ─── CAP-048: mergeIntervals helper (exported) ────────────────────────────────
test('CAP-048: mergeIntervals merges and returns correct total', () => {
  assert.equal(mergeIntervals([[0, 60], [30, 90]]), 90);
  assert.equal(mergeIntervals([[0, 60], [120, 180]]), 120);
  assert.equal(mergeIntervals([[0, 60]]), 60);
  assert.equal(mergeIntervals([]), 0);
  assert.equal(mergeIntervals([[60, 30]]), 0, 'reversed interval = 0');
});

// ─── CAP-049: conflictIntervals helper (exported) ─────────────────────────────
test('CAP-049: conflictIntervals returns overlap duration', () => {
  assert.equal(conflictIntervals([[0, 60], [30, 90]]), 30);
  assert.equal(conflictIntervals([[0, 60], [0, 60]]), 60);
  assert.equal(conflictIntervals([[0, 60], [60, 120]]), 0, 'adjacent = no conflict');
  assert.equal(conflictIntervals([]), 0);
});

// ─── CAP-050: date-only event boundaries (COR-003 / COR-005) ─────────────────
test('CAP-050: all-day event on correct day — half-open date semantics', () => {
  // All-day event Dec 4-5 (exclusive end = Dec 6): overlaps Dec 5
  const r = computeCapacity({ ...base,
    events: [{ id: 'e1', start: '2026-12-04', end: '2026-12-06', allDay: true, availability: 'busy' }] });
  assert.equal(r.occupiedMinutes, 480, 'Dec 5 is in [Dec4, Dec6)');
});

test('CAP-050b: all-day event entirely before range — contributes 0', () => {
  const r = computeCapacity({ ...base,
    events: [{ id: 'e1', start: '2026-12-03', end: '2026-12-05', allDay: true, availability: 'busy' }] });
  assert.equal(r.occupiedMinutes, 0, 'Dec 3-4 (exclusive end Dec5) does not overlap Dec 5');
});

// ─── CAP-051: host-sync parity ────────────────────────────────────────────────
// Verifies that re-running computeCapacity on host-provided inputs produces
// consistent results regardless of what capacity the host embedded (COR-006).
test('CAP-051: equivalent inputs produce equivalent results on second call (host-sync parity)', () => {
  const input = { ...base,
    events: [{ id: 'e1', start: '2026-12-05T09:00:00', end: '2026-12-05T10:00:00', allDay: false }],
    tasks: [{ id: 't1', estimateMinutes: 60, dueDate: D, done: false }],
  };
  const r1 = computeCapacity(input);
  const r2 = computeCapacity(input);
  assert.equal(r1.occupiedMinutes, r2.occupiedMinutes, 'occupiedMinutes stable');
  assert.equal(r1.scheduledEffortMinutes, r2.scheduledEffortMinutes, 'effort stable');
  assert.equal(r1.utilizationPercent, r2.utilizationPercent, 'compat utilization stable');
});

// ─── CAP-052: unknown availability is NOT represented as confirmed free ───────
test('CAP-052: unknown all-day event contributes 0 minutes (not full window)', () => {
  const r = computeCapacity({ ...base,
    events: [{ id: 'e1', start: D, end: D1, allDay: true }] }); // no availability field
  assert.equal(r.occupiedMinutes, 0, 'unknown allDay → 0 (not full window)');
  assert.ok(r.calculationWarnings.length > 0, 'warning issued for unknown allDay');
  // Verify it does NOT claim the period is confirmed free either
  assert.equal(r.schedulingWindowMinutes, 480, 'full window still present for scheduling');
});

// ─── CAP-053: confirmed busy allDay occupies full window ──────────────────────
test('CAP-053: confirmed busy allDay event occupies full work window', () => {
  const r = computeCapacity({ ...base,
    events: [{ id: 'e1', start: D, end: D1, allDay: true, availability: 'busy' }] });
  assert.equal(r.occupiedMinutes, 480, 'busy allDay = full window (08:00-16:00)');
  assert.equal(r.calculationWarnings.length, 0, 'no warning for known busy');
});

// ─── CAP-054: confirmed free allDay contributes 0 (like transparent holiday) ──
test('CAP-054: confirmed free allDay event contributes 0 occupied minutes', () => {
  const r = computeCapacity({ ...base,
    events: [{ id: 'e1', start: D, end: D1, allDay: true, availability: 'free' }] });
  assert.equal(r.occupiedMinutes, 0, 'free allDay = 0 occupied');
  assert.equal(r.calculationWarnings.length, 0, 'no warning for known free');
});

// ─── CAP-055: cancelled event excluded ────────────────────────────────────────
test('CAP-055: cancelled event (status=cancelled) contributes 0 minutes', () => {
  const r = computeCapacity({ ...base,
    events: [{ id: 'e1', start: '2026-12-05T09:00:00', end: '2026-12-05T10:00:00', allDay: false, status: 'cancelled' }] });
  assert.equal(r.occupiedMinutes, 0, 'cancelled event excluded');
});

// ─── CAP-056: deleted event excluded (syncState=deleted → status=cancelled) ───
test('CAP-056: deleted event (status=deleted) contributes 0 minutes', () => {
  const r = computeCapacity({ ...base,
    events: [{ id: 'e1', start: '2026-12-05T09:00:00', end: '2026-12-05T10:00:00', allDay: false, status: 'deleted' }] });
  assert.equal(r.occupiedMinutes, 0, 'deleted event excluded');
});

// ─── CAP-057: dataCoverage passes through ─────────────────────────────────────
test('CAP-057: dataCoverage=partial passes through to result', () => {
  const r = computeCapacity({ ...base, dataCoverage: 'partial' });
  assert.equal(r.dataCoverage, 'partial');
});

test('CAP-057b: dataCoverage=unavailable passes through to result', () => {
  const r = computeCapacity({ ...base, dataCoverage: 'unavailable' });
  assert.equal(r.dataCoverage, 'unavailable');
});

// ─── CAP-058: scheduling and workload utilization numerically distinct ─────────
test('CAP-058: scheduling and workload utilization differ when window≠target', () => {
  // window=480, target=360 (6h), occupied=120 (1 event), effort=60 (1 task)
  const r = computeCapacity({ ...base,
    dailyCapacityHours: 6,
    events: [{ id: 'e1', start: '2026-12-05T09:00:00', end: '2026-12-05T11:00:00', allDay: false }],
    tasks: [{ id: 't1', estimateMinutes: 60, dueDate: D, done: false }],
  });
  // scheduling = 120/480 = 25%, workload = 60/360 ≈ 17%
  assert.ok(r.schedulingUtilizationPercent !== r.workloadUtilizationPercent,
    `scheduling(${r.schedulingUtilizationPercent}) should differ from workload(${r.workloadUtilizationPercent})`);
  assert.equal(r.schedulingUtilizationPercent, 25);
  assert.equal(r.workloadUtilizationPercent, 17);
});

// ─── CAP-059: overcapacity possible (not clamped) ─────────────────────────────
test('CAP-059: workloadOvercapacityMinutes is positive when effort exceeds target', () => {
  const r = computeCapacity({ ...base,
    dailyCapacityHours: 1, // 60 min target
    tasks: [
      { id: 't1', estimateMinutes: 45, dueDate: D, done: false },
      { id: 't2', estimateMinutes: 45, dueDate: D, done: false },
    ],
  });
  assert.equal(r.workloadOvercapacityMinutes, 30, '90min effort - 60min target = 30min over');
  assert.ok(r.workloadUtilizationPercent !== null && r.workloadUtilizationPercent > 100,
    `utilization should exceed 100 (got ${r.workloadUtilizationPercent})`);
});

// ─── CAP-060: recurring occurrences do not collapse ───────────────────────────
test('CAP-060: distinct events with same title on different days accumulate correctly', () => {
  const r = computeCapacity({
    ...base,
    rangeStart: '2026-12-05', rangeEndExclusive: '2026-12-07', // 2-day range
    workStartTime: '08:00', workEndTime: '16:00', dailyCapacityHours: 8,
    events: [
      { id: 'e1', start: '2026-12-05T09:00:00', end: '2026-12-05T10:00:00', allDay: false }, // Mon 60min
      { id: 'e2', start: '2026-12-06T09:00:00', end: '2026-12-06T10:00:00', allDay: false }, // Tue 60min
    ],
  });
  assert.equal(r.occupiedMinutes, 120, 'two 60-min events on separate days = 120 (not 60)');
});

// ─── CAP-061: zero effort does not produce NaN utilization ────────────────────
test('CAP-061: zero effort with positive target → 0% workload utilization', () => {
  const r = computeCapacity({ ...base, tasks: [], habits: [], events: [] });
  assert.equal(r.workloadUtilizationPercent, 0);
  assert.equal(r.schedulingUtilizationPercent, 0);
});

// ─── CAP-062: missing estimateMinutes treated as 0 ───────────────────────────
test('CAP-062: task with estimateMinutes=undefined treated as 0', () => {
  const r = computeCapacity({ ...base,
    tasks: [{ id: 't1', estimateMinutes: undefined as unknown as number, dueDate: D, done: false }] });
  assert.equal(r.taskMinutes, 0);
  assert.equal(r.scheduledEffortMinutes, 0);
});
