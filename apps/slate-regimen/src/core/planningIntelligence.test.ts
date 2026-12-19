import assert from 'node:assert/strict';
import test from 'node:test';
import { diagnostics, findScheduleConflicts, IntelRow, unscheduledItems } from './planningIntelligence';

const day = '2026-12-07';
const row = (id: string, start: string, end: string, extra: Partial<IntelRow> = {}): IntelRow => ({
  id, title: id, kind: 'calendar', status: 'planned', start, end, durationMinutes: 60, ...extra,
});

test('overlapping timed records are a real conflict with the overlap length', () => {
  const conflicts = findScheduleConflicts([
    row('a', `${day}T09:00:00`, `${day}T10:00:00`),
    row('b', `${day}T09:30:00`, `${day}T11:00:00`, { kind: 'task' }),
  ], day);
  assert.equal(conflicts.length, 1);
  assert.equal(conflicts[0].overlapMinutes, 30);
});

test('back-to-back records do not conflict', () => {
  assert.equal(findScheduleConflicts([
    row('a', `${day}T09:00:00`, `${day}T10:00:00`),
    row('b', `${day}T10:00:00`, `${day}T11:00:00`),
  ], day).length, 0);
});

test('habits, all-day items, unscheduled items and other days are excluded', () => {
  const rows = [
    row('a', `${day}T09:00:00`, `${day}T10:00:00`),
    row('habit', `${day}T09:15:00`, `${day}T09:45:00`, { kind: 'habit' }),
    row('allday', `${day}T00:00:00`, `${day}T23:59:00`, { allDay: true }),
    row('queued', `${day}T09:30:00`, `${day}T10:30:00`, { kind: 'task', status: 'unscheduled' }),
    row('tomorrow', '2026-12-08T09:30:00', '2026-12-08T10:30:00'),
  ];
  assert.equal(findScheduleConflicts(rows, day).length, 0);
});

test('every overlapping pair is reported, not only the first', () => {
  const conflicts = findScheduleConflicts([
    row('a', `${day}T09:00:00`, `${day}T12:00:00`),
    row('b', `${day}T10:00:00`, `${day}T11:00:00`),
    row('c', `${day}T10:30:00`, `${day}T11:30:00`),
  ], day);
  assert.equal(conflicts.length, 3);
});

test('unscheduled items flag those without a usable size', () => {
  const items = unscheduledItems([
    row('t1', `${day}T09:00:00`, `${day}T09:00:00`, { kind: 'task', status: 'unscheduled', durationMinutes: null }),
    row('t2', `${day}T09:00:00`, `${day}T10:00:00`, { kind: 'task', status: 'unscheduled', durationMinutes: 60 }),
    row('x', `${day}T09:00:00`, `${day}T10:00:00`, { kind: 'calendar', status: 'unscheduled' }),
  ]);
  assert.deepEqual(items.map((i) => [i.row.id, i.sizeMissing]), [['t1', true], ['t2', false]]);
});

test('diagnostics report missing durations and broken links instead of hiding them', () => {
  const items = diagnostics({
    rows: [row('h', `${day}T09:00:00`, `${day}T09:00:00`, { kind: 'habit', durationMinutes: null })],
    brokenLinkCount: 2,
    capacityAvailable: false,
    resourceWarningCount: 0,
    approvalError: null,
  });
  const text = items.map((i) => i.text).join(' | ');
  assert.match(text, /no duration/);
  assert.match(text, /2 dependency links/);
  assert.match(text, /capacity is unavailable/);
  assert.equal(items.find((i) => i.text.includes('unavailable'))?.level, 'warning');
});

test('a clean view reports ok', () => {
  const items = diagnostics({ rows: [], brokenLinkCount: 0, capacityAvailable: true, resourceWarningCount: 0, approvalError: null });
  assert.equal(items[0].level, 'ok');
  assert.ok(items.some((i) => i.text.includes('No data gaps')));
});

test('free (transparent) calendar events do not occupy time', () => {
  const conflicts = findScheduleConflicts([
    row('busy', `${day}T09:00:00`, `${day}T10:00:00`),
    row('free', `${day}T09:30:00`, `${day}T10:30:00`, { availability: 'free' }),
  ], day);
  assert.equal(conflicts.length, 0);
});
