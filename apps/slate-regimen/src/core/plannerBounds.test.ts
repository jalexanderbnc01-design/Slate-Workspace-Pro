import assert from 'node:assert/strict';
import test from 'node:test';
import { localWallClock, plannedBounds } from './plannerBounds';

const NAIVE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00$/;
const elapsedMinutes = (a: string, b: string) => Math.round((new Date(b).getTime() - new Date(a).getTime()) / 60000);

test('both bounds use the same local-naive form with no offset', () => {
  const bounds = plannedBounds('2026-12-08', '08:00', 30);
  assert.deepEqual(bounds, { start: '2026-12-08T08:00:00', end: '2026-12-08T08:30:00' });
  assert.match(bounds.start, NAIVE);
  assert.match(bounds.end, NAIVE);
});

test('parsed elapsed time equals the requested duration for ordinary blocks', () => {
  for (const minutes of [15, 30, 45, 90, 240]) {
    const bounds = plannedBounds('2026-12-08', '09:15', minutes);
    assert.equal(elapsedMinutes(bounds.start, bounds.end), minutes);
  }
});

test('a block that crosses midnight keeps its duration and moves to the next date', () => {
  const bounds = plannedBounds('2026-12-08', '23:30', 60);
  assert.deepEqual(bounds, { start: '2026-12-08T23:30:00', end: '2026-12-09T00:30:00' });
  assert.equal(elapsedMinutes(bounds.start, bounds.end), 60);
});

test('a block that spans the US spring-forward transition keeps its real duration', () => {
  // 2026-03-08 02:00 local does not exist in America/New_York. Parsed elapsed time must still
  // equal the requested duration, whatever the runtime zone is.
  const bounds = plannedBounds('2026-03-08', '01:30', 60);
  assert.equal(elapsedMinutes(bounds.start, bounds.end), 60);
});

test('a block that spans the autumn fall-back transition keeps its real duration', () => {
  const bounds = plannedBounds('2026-11-01', '01:30', 120);
  assert.equal(elapsedMinutes(bounds.start, bounds.end), 120);
});

test('localWallClock pads every field and never emits an offset', () => {
  assert.equal(localWallClock(new Date(2026, 0, 2, 3, 4, 59)), '2026-01-02T03:04:00');
});
