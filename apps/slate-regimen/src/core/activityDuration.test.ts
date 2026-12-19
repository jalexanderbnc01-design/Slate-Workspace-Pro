import assert from 'node:assert/strict';
import test from 'node:test';
import { classifyDuration } from './activityDuration';

const at = '2026-12-07T09:00:00';

test('an explicit milestone is zero duration and valid', () => {
  assert.deepEqual(classifyDuration({ kind: 'project', start: '2026-12-07', end: '2026-12-07', milestone: true }), { kind: 'milestone', minutes: 0 });
});

test('a zero-length record that is not marked a milestone is missing, never a milestone', () => {
  assert.deepEqual(classifyDuration({ kind: 'calendar', start: at, end: at }), { kind: 'missing', minutes: null, reason: 'zero-span-unmarked' });
});

test('a zero-length record with a real estimate is scheduled at that estimate', () => {
  assert.deepEqual(classifyDuration({ kind: 'task', start: at, end: at, estimateMinutes: 30 }), { kind: 'scheduled', minutes: 30 });
});

test('a timed span is scheduled at its real length', () => {
  assert.deepEqual(classifyDuration({ kind: 'calendar', start: at, end: '2026-12-07T10:30:00' }), { kind: 'scheduled', minutes: 90 });
});

test('an all-day record with no end covers one whole day', () => {
  assert.deepEqual(classifyDuration({ kind: 'calendar', start: '2026-12-08', end: '2026-12-08', allDay: true }), { kind: 'all-day', minutes: 1440 });
});

test('an all-day record spanning three days covers three days', () => {
  assert.deepEqual(classifyDuration({ kind: 'calendar', start: '2026-12-08', end: '2026-12-11', allDay: true }), { kind: 'all-day', minutes: 4320 });
});

test('an end before the start is invalid', () => {
  assert.deepEqual(classifyDuration({ kind: 'calendar', start: at, end: '2026-12-07T08:00:00' }), { kind: 'missing', minutes: null, reason: 'invalid-span' });
});

test('an unparseable start is missing', () => {
  assert.deepEqual(classifyDuration({ kind: 'task', start: 'not-a-date', end: at }), { kind: 'missing', minutes: null, reason: 'invalid-start' });
});
