import assert from 'node:assert/strict';
import test from 'node:test';
import { accessState, durationMinutes, workloadShare } from './activityInspector';

const base = { kind: 'task', status: 'planned', locked: false, start: '2026-12-07T09:00:00', end: '2026-12-07T10:00:00' };

test('calendar records and other locked sources are locked', () => {
  assert.equal(accessState({ ...base, kind: 'calendar', locked: true }), 'locked');
});

test('business project records are read-only', () => {
  assert.equal(accessState({ ...base, kind: 'project' }), 'read-only');
});

test('Slate tasks and habits are editable, including unscheduled ones', () => {
  assert.equal(accessState(base), 'editable');
  assert.equal(accessState({ ...base, status: 'unscheduled' }), 'editable');
  assert.equal(accessState({ ...base, kind: 'habit' }), 'editable');
});

test('duration uses the real span when it is valid; the estimate covers zero-length records', () => {
  assert.equal(durationMinutes(base), 60);
  assert.equal(durationMinutes({ ...base, end: base.start, estimateMinutes: 45 }), 45);
});

test('duration is null for an invalid or empty span', () => {
  assert.equal(durationMinutes({ ...base, end: base.start }), null);
  assert.equal(durationMinutes({ ...base, start: 'bad', end: 'bad' }), null);
});

test('workload share counts tasks and habits against the daily target', () => {
  const ninety = { ...base, end: '2026-12-07T10:30:00' };
  assert.equal(workloadShare(ninety, 360), 25);
  assert.equal(workloadShare({ ...base, kind: 'habit', end: '2026-12-07T09:30:00' }, 360), 8);
});

test('calendar time is not workload', () => {
  assert.equal(workloadShare({ ...base, kind: 'calendar' }, 360), null);
});

test('workload share is null without a target', () => {
  assert.equal(workloadShare(base, 0), null);
});
