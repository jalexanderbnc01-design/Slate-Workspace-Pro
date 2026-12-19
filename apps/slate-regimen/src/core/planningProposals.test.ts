import assert from 'node:assert/strict';
import test from 'node:test';
import { buildPlacementProposal, canonicalRecordId, habitBlockRows, proposalFromAiPlacements, scheduleHealthWarnings, validatePlacements, verifyExecution, PlacementRow, WORKING_WINDOW } from './planningProposals';

const day = '2026-12-07';
const task = (id: string, minutes: number | null, extra: Partial<PlacementRow> = {}): PlacementRow => ({
  id: `task:${id}`, title: `Task ${id}`, kind: 'task', status: 'unscheduled', start: `${day}T00:00:00`, end: `${day}T00:00:00`,
  locked: false, durationMinutes: minutes, ...extra,
});
const event = (start: string, end: string): PlacementRow => ({
  id: `calendar:${start}`, title: 'Meeting', kind: 'calendar', status: 'planned', start, end, locked: true, durationMinutes: 60,
});

test('places an unscheduled task at the earliest free slot in the working window', () => {
  const proposal = buildPlacementProposal({ rows: [task('a', 45)], workloadTargetMinutes: 360, startDate: day });
  assert.ok(proposal);
  assert.equal(proposal.changes.length, 1);
  // Working window starts at 08:00 (shared planning store default).
  assert.equal(proposal.changes[0].start, `${day}T08:00:00`);
  assert.equal(proposal.changes[0].end, `${day}T08:45:00`);
  assert.equal(proposal.changes[0].assignmentId, 'planning:a');
});

test('skips calendar events and starts after them', () => {
  const proposal = buildPlacementProposal({
    rows: [task('a', 90), event(`${day}T09:00:00`, `${day}T10:30:00`)],
    workloadTargetMinutes: 360,
    startDate: day,
  });
  assert.ok(proposal);
  assert.equal(proposal.changes[0].start, `${day}T10:30:00`);
  assert.deepEqual(validatePlacements({ changes: proposal.changes, rows: [event(`${day}T09:00:00`, `${day}T10:30:00`)], workloadTargetMinutes: 360, dates: [day] })[0].passed, true);
});

test('moves to the next day when the target is already full', () => {
  const full = { id: 'task:busy', title: 'Busy', kind: 'task', status: 'planned', start: `${day}T09:00:00`, end: `${day}T15:00:00`, locked: false, durationMinutes: 350 };
  const proposal = buildPlacementProposal({ rows: [full, task('a', 30)], workloadTargetMinutes: 360, startDate: day });
  assert.ok(proposal);
  assert.equal(proposal.changes[0].date, '2026-12-08');
});

test('reports a task with no usable duration instead of guessing one', () => {
  const proposal = buildPlacementProposal({ rows: [task('z', null)], workloadTargetMinutes: 360, startDate: day });
  assert.ok(proposal);
  assert.equal(proposal.changes.length, 0);
  assert.match(proposal.unplaced[0].reason, /usable duration/);
});

test('excluded activities are not proposed, which is how a proposal is revised', () => {
  const proposal = buildPlacementProposal({ rows: [task('a', 30), task('b', 30)], workloadTargetMinutes: 360, startDate: day, excludeIds: ['task:a'] });
  assert.ok(proposal);
  assert.deepEqual(proposal.changes.map((c) => c.taskId), ['b']);
});

test('placements never overlap each other', () => {
  const proposal = buildPlacementProposal({ rows: [task('a', 60), task('b', 60)], workloadTargetMinutes: 360, startDate: day });
  assert.ok(proposal);
  assert.equal(proposal.changes[0].start, `${day}T08:00:00`);
  assert.equal(proposal.changes[1].start, `${day}T09:00:00`);
});

test('before and after loads show the added workload', () => {
  const proposal = buildPlacementProposal({ rows: [task('a', 45)], workloadTargetMinutes: 360, startDate: day });
  assert.ok(proposal);
  assert.equal(proposal.before[0].workloadMinutes, 0);
  assert.equal(proposal.after[0].workloadMinutes, 45);
});

test('validation flags a change that overlaps a calendar event', () => {
  const checks = validatePlacements({
    changes: [{ taskId: 'a', assignmentId: 'planning:a', title: 'A', date: day, start: `${day}T09:30:00`, end: `${day}T10:00:00`, minutes: 30 }],
    rows: [event(`${day}T09:00:00`, `${day}T10:00:00`)],
    workloadTargetMinutes: 360,
    dates: [day],
  });
  assert.equal(checks.find((c) => c.label === 'No calendar overlap')?.passed, false);
});

test('validation flags a change outside the working window', () => {
  const checks = validatePlacements({
    changes: [{ taskId: 'a', assignmentId: 'planning:a', title: 'A', date: day, start: `${day}T07:00:00`, end: `${day}T07:30:00`, minutes: 30 }],
    rows: [],
    workloadTargetMinutes: 360,
    dates: [day],
  });
  assert.equal(checks.find((c) => c.label === 'Inside working window')?.passed, false);
  assert.ok(WORKING_WINDOW.startMinutes > 7 * 60);
});

test('returns null when there is nothing to place', () => {
  assert.equal(buildPlacementProposal({ rows: [], workloadTargetMinutes: 360, startDate: day }), null);
});

test('a scheduled Regimen task block blocks time, so a placement does not land on it', () => {
  const scheduled: PlacementRow = { id: 'task:booked', title: 'Booked', kind: 'task', status: 'scheduled', start: `${day}T08:00:00`, end: `${day}T10:00:00`, locked: false, durationMinutes: 120 };
  const proposal = buildPlacementProposal({ rows: [task('a', 30), scheduled], workloadTargetMinutes: 600, startDate: day });
  assert.ok(proposal);
  assert.equal(proposal.changes[0].start, `${day}T10:00:00`);
});

test('a transparent (free) calendar event does not block a placement', () => {
  const free: PlacementRow = { ...event(`${day}T09:00:00`, `${day}T10:00:00`), availability: 'free' };
  const proposal = buildPlacementProposal({ rows: [task('a', 30), free], workloadTargetMinutes: 600, startDate: day });
  assert.ok(proposal);
  assert.equal(proposal.changes[0].start, `${day}T08:00:00`);
});

test('post-execution verification ignores the proposal\'s own written records', () => {
  const change = { taskId: 'a', assignmentId: 'planning:a', title: 'Task a', date: day, start: `${day}T09:00:00`, end: `${day}T10:00:00`, minutes: 60 };
  // The task row is now scheduled at the same time, and the server wrote one calendar block for it.
  const rows: PlacementRow[] = [
    { id: 'task:a', title: 'Task a', kind: 'task', status: 'planned', start: change.start, end: change.end, locked: false, durationMinutes: 60 },
    { id: 'calendar:evt-1', title: 'Task a', kind: 'calendar', status: 'planned', start: change.start, end: change.end, locked: true, durationMinutes: 60 },
  ];
  const { checks, owned } = verifyExecution({ changes: [change], results: [{ taskId: 'a', ok: true, eventId: 'evt-1' }], rows, workloadTargetMinutes: 360, dates: [day] });
  assert.deepEqual(owned, ['task:a', 'calendar:evt-1']);
  assert.equal(checks.every((c) => c.passed), true);
});

test('post-execution verification still reports a genuine overlap with an unrelated record', () => {
  const change = { taskId: 'a', assignmentId: 'planning:a', title: 'Task a', date: day, start: `${day}T09:00:00`, end: `${day}T10:00:00`, minutes: 60 };
  const rows: PlacementRow[] = [
    { id: 'task:a', title: 'Task a', kind: 'task', status: 'planned', start: change.start, end: change.end, locked: false, durationMinutes: 60 },
    { id: 'calendar:evt-1', title: 'Task a', kind: 'calendar', status: 'planned', start: change.start, end: change.end, locked: true, durationMinutes: 60 },
    event(`${day}T09:30:00`, `${day}T10:30:00`),
  ];
  const { checks } = verifyExecution({ changes: [change], results: [{ taskId: 'a', ok: true, eventId: 'evt-1' }], rows, workloadTargetMinutes: 360, dates: [day] });
  assert.equal(checks.find((c) => c.label === 'No calendar overlap')?.passed, false);
});

test('a proposal whose own changes overlap each other fails the self-overlap check', () => {
  const checks = validatePlacements({
    changes: [
      { taskId: 'a', assignmentId: 'planning:a', title: 'A', date: day, start: `${day}T09:00:00`, end: `${day}T10:00:00`, minutes: 60 },
      { taskId: 'b', assignmentId: 'planning:b', title: 'B', date: day, start: `${day}T09:30:00`, end: `${day}T10:00:00`, minutes: 30 },
    ],
    rows: [],
    workloadTargetMinutes: 360,
    dates: [day],
  });
  assert.equal(checks.find((c) => c.label === 'No overlap within proposal')?.passed, false);
});

test('current schedule health ignores a pair of the proposal\'s own records and reports real overlaps', () => {
  const rows: PlacementRow[] = [
    { id: 'task:a', title: 'Task a', kind: 'task', status: 'planned', start: `${day}T09:00:00`, end: `${day}T10:00:00`, locked: false, durationMinutes: 60 },
    { id: 'calendar:evt-1', title: 'Task a', kind: 'calendar', status: 'planned', start: `${day}T09:00:00`, end: `${day}T10:00:00`, locked: true, durationMinutes: 60 },
    event(`${day}T09:45:00`, `${day}T11:00:00`),
  ];
  const warnings = scheduleHealthWarnings(rows, ['task:a', 'calendar:evt-1']);
  assert.equal(warnings.length, 2);
  assert.ok(warnings.every((w) => w.detail.includes('Meeting') || w.detail.includes('Task a')));
  assert.equal(scheduleHealthWarnings(rows.slice(0, 2), ['task:a', 'calendar:evt-1']).length, 0);
});

test('ownership matches calendar rows keyed by source, the way the timeline reports them', () => {
  const change = { taskId: 'a', assignmentId: 'planning:a', title: 'Task a', date: day, start: `${day}T09:00:00`, end: `${day}T10:00:00`, minutes: 60 };
  const rows: PlacementRow[] = [
    { id: 'task:a', title: 'Task a', kind: 'task', status: 'planned', start: change.start, end: change.end, locked: false, durationMinutes: 60 },
    { id: 'calendar:calendar-orchestrator:evt-1', title: 'Task a', kind: 'calendar', status: 'fixed', start: change.start, end: change.end, locked: true, durationMinutes: 60 },
  ];
  const { checks } = verifyExecution({ changes: [change], results: [{ taskId: 'a', ok: true, eventId: 'evt-1' }], rows, workloadTargetMinutes: 360, dates: [day] });
  assert.equal(checks.every((c) => c.passed), true);
  assert.equal(canonicalRecordId('calendar:calendar-orchestrator:evt-1'), 'calendar:evt-1');
});

test('a timed habit blocks its interval for placement', () => {
  const habits = habitBlockRows([{ id: 'h1', title: 'Stretch', minutes: 60, startTime: '08:00', days: [0, 1, 2, 3, 4, 5, 6] }], day, 1);
  const proposal = buildPlacementProposal({ rows: [task('a', 30), ...habits], workloadTargetMinutes: 360, startDate: day, horizonDays: 1 });
  assert.ok(proposal);
  assert.equal(proposal.changes[0].start, `${day}T09:00:00`);
});

test('an untimed habit adds workload, so the target is respected on the same day', () => {
  // 2026-12-07 is a Monday (weekday 1): the habit only applies that day.
  const habits = habitBlockRows([{ id: 'h2', title: 'Read', minutes: 50, days: [1] }], day, 2);
  const proposal = buildPlacementProposal({ rows: [task('a', 30), ...habits], workloadTargetMinutes: 60, startDate: day, horizonDays: 2 });
  assert.ok(proposal);
  assert.equal(proposal.changes[0].date, '2026-12-08');
});

test('an AI draft becomes a proposal whose local checks are recomputed from the same rows', () => {
  const rows = [task('a', 60), task('b', 30), event(`${day}T10:00:00`, `${day}T10:30:00`)];
  const proposal = proposalFromAiPlacements({
    placements: [{ taskId: 'a', title: 'Task a', day, start: '11:00', durationMinutes: 60 }],
    summary: 'Morning focus',
    rows,
    workloadTargetMinutes: 360,
    startDate: day,
  });
  assert.equal(proposal.changes[0].start, `${day}T11:00:00`);
  assert.equal(proposal.changes[0].end, `${day}T12:00:00`);
  assert.equal(proposal.reasoning, 'Morning focus');
  assert.ok(proposal.checks.every((c) => c.passed));
  assert.deepEqual(proposal.unplaced.map((u) => u.title), ['Task b']);
  assert.equal(proposal.after.find((d) => d.date === day)?.workloadMinutes, 60 + 0);
});

test('an AI draft that overlaps a calendar event fails the recomputed local check', () => {
  const rows = [task('a', 60), event(`${day}T10:00:00`, `${day}T10:30:00`)];
  const proposal = proposalFromAiPlacements({
    placements: [{ taskId: 'a', title: 'Task a', day, start: '10:15', durationMinutes: 60 }],
    summary: 'x', rows, workloadTargetMinutes: 360, startDate: day,
  });
  assert.equal(proposal.checks.find((c) => c.label === 'No calendar overlap')?.passed, false);
});
