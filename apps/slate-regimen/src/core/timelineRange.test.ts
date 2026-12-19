import assert from 'node:assert/strict';
import test from 'node:test';
import { intervalTouchesDay, visibleTimelineGeometry, wallClockInZone } from './timelineRange';

const range = { start: '2026-12-05', endExclusive: '2026-12-12' };

test('excludes prefetched rows wholly outside the visible half-open range', () => {
  assert.equal(visibleTimelineGeometry({ start: '2026-10-31T09:00:00.000Z', end: '2026-10-31T10:00:00.000Z' }, range), null);
  assert.equal(visibleTimelineGeometry({ start: '2026-12-12T09:00:00.000Z', end: '2026-12-12T10:00:00.000Z' }, range), null);
});

test('keeps and clips rows that overlap either visible boundary', () => {
  const left = visibleTimelineGeometry({ start: '2026-12-03T09:00:00.000Z', end: '2026-12-06T09:00:00.000Z' }, range);
  const right = visibleTimelineGeometry({ start: '2026-12-11T09:00:00.000Z', end: '2026-12-14T09:00:00.000Z' }, range);
  assert.ok(left && right);
  assert.equal(left.leftPercent, 0);
  assert.equal(right.endPercent, 100);
});

test('keeps zero-duration events only when their instant is visible', () => {
  assert.ok(visibleTimelineGeometry({ start: '2026-12-07T09:00:00.000Z', end: '2026-12-07T09:00:00.000Z' }, range)?.point);
  assert.equal(visibleTimelineGeometry({ start: '2026-12-12T05:00:00.000Z', end: '2026-12-12T05:00:00.000Z' }, range), null);
});

test('uses local all-day boundaries across a daylight-saving transition', () => {
  const geometry = visibleTimelineGeometry({ start: '2026-03-08', end: '2026-03-09', allDay: true }, { start: '2026-03-07', endExclusive: '2026-03-10' });
  assert.ok(geometry);
  assert.ok(Math.abs(geometry.widthPercent - 100 / 3) < 0.000001);
  assert.equal(geometry.point, false);
});

// Calendar contract for Regimen blocks: start and end share one local-naive form.
test('a local-naive block renders at its true local span on a normal day', () => {
  const day = { start: '2026-12-08', endExclusive: '2026-12-09' };
  const geometry = visibleTimelineGeometry({ start: '2026-12-08T08:00:00', end: '2026-12-08T08:30:00' }, day);
  assert.ok(geometry);
  assert.ok(Math.abs(geometry.leftPercent - (8 / 24) * 100) < 1e-6);
  assert.ok(Math.abs(geometry.widthPercent - (30 / 1440) * 100) < 1e-6);
});

test('a local-naive block crossing midnight appears on both days it touches', () => {
  const block = { start: '2026-12-08T23:30:00', end: '2026-12-09T00:30:00' };
  assert.ok(visibleTimelineGeometry(block, { start: '2026-12-08', endExclusive: '2026-12-09' }));
  assert.ok(visibleTimelineGeometry(block, { start: '2026-12-09', endExclusive: '2026-12-10' }));
  assert.equal(visibleTimelineGeometry(block, { start: '2026-12-10', endExclusive: '2026-12-11' }), null);
});

test('a local-naive block spanning the spring-forward transition keeps its real width', () => {
  const day = { start: '2026-03-08', endExclusive: '2026-03-09' };
  const geometry = visibleTimelineGeometry({ start: '2026-03-08T01:30:00', end: '2026-03-08T03:30:00' }, day);
  assert.ok(geometry);
  const realDayMs = new Date(2026, 2, 9).getTime() - new Date(2026, 2, 8).getTime();
  assert.ok(Math.abs(geometry.widthPercent - (60 * 60000 / realDayMs) * 100) < 1e-6);
});

const dec8 = { start: '2026-12-08', endExclusive: '2026-12-09' };

test('an offset instant is read in the declared zone, not the viewer zone', () => {
  // 14:00Z is 09:00 in New York (EST, UTC-5 in December): the intended wall-clock.
  assert.equal(wallClockInZone('2026-12-08T14:00:00.000Z', 'America/New_York'), '2026-12-08T09:00:00');
  const zoned = visibleTimelineGeometry({ start: '2026-12-08T14:00:00.000Z', end: '2026-12-08T14:30:00.000Z', timezone: 'America/New_York' }, dec8);
  const naive = visibleTimelineGeometry({ start: '2026-12-08T09:00:00', end: '2026-12-08T09:30:00', timezone: 'America/New_York' }, dec8);
  assert.ok(zoned && naive);
  assert.ok(Math.abs(zoned.leftPercent - 37.5) < 1e-6);
  assert.ok(Math.abs(zoned.leftPercent - naive.leftPercent) < 1e-9);
  assert.ok(Math.abs(zoned.widthPercent - (30 / 1440) * 100) < 1e-6);
});

test('day membership follows the declared zone, so a late-evening event stays on its own day', () => {
  // 03:00Z on Dec 8 is 22:00 on Dec 7 in New York.
  const lateNy = { start: '2026-12-08T03:00:00.000Z', end: '2026-12-08T04:00:00.000Z', timezone: 'America/New_York' };
  assert.equal(intervalTouchesDay(lateNy, '2026-12-08'), false);
  assert.equal(intervalTouchesDay(lateNy, '2026-12-07'), true);
});

test('an event with no declared zone keeps its existing reading and an invalid zone does not throw', () => {
  assert.equal(wallClockInZone('2026-12-08T14:00:00.000Z', undefined), '2026-12-08T14:00:00.000Z');
  assert.equal(wallClockInZone('2026-12-08T14:00:00.000Z', 'Not/AZone'), '2026-12-08T14:00:00.000Z');
  assert.equal(wallClockInZone('2026-12-08T09:00:00', 'America/New_York'), '2026-12-08T09:00:00');
});
