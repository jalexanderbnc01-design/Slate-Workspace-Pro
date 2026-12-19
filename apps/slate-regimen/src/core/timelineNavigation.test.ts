import assert from 'node:assert/strict';
import test from 'node:test';
import { dateAtNavigatorPercent, dayCount, fitRange, navigatorGeometry, periodRange, shiftPeriod, zoomScale } from './timelineNavigation';

test('week period is Monday-start and half-open', () => {
  // 2026-12-09 is a Wednesday.
  assert.deepEqual(periodRange('2026-12-09', 'week'), { start: '2026-12-07', endExclusive: '2026-12-14' });
});

test('week period starting on a Sunday belongs to the preceding Monday week', () => {
  // 2026-12-13 is a Sunday.
  assert.deepEqual(periodRange('2026-12-13', 'week'), { start: '2026-12-07', endExclusive: '2026-12-14' });
});

test('month, quarter and year periods use calendar boundaries', () => {
  assert.deepEqual(periodRange('2026-02-14', 'month'), { start: '2026-02-01', endExclusive: '2026-03-01' });
  assert.deepEqual(periodRange('2026-02-14', 'quarter'), { start: '2026-01-01', endExclusive: '2026-04-01' });
  assert.deepEqual(periodRange('2026-11-30', 'quarter'), { start: '2026-10-01', endExclusive: '2027-01-01' });
  assert.deepEqual(periodRange('2026-07-04', 'year'), { start: '2026-01-01', endExclusive: '2027-01-01' });
});

test('month period over a leap-year February has the right length', () => {
  assert.equal(dayCount(periodRange('2028-02-10', 'month')!), 29);
});

test('shifting a month period does not drift past month ends', () => {
  // Stepping from the 31st must land on the first of the next month, not overflow.
  assert.equal(shiftPeriod('2026-01-31', 'month', 1), '2026-02-01');
  assert.equal(shiftPeriod('2026-03-31', 'month', -1), '2026-02-01');
});

test('shifting by quarter and year', () => {
  assert.equal(shiftPeriod('2026-02-14', 'quarter', 1), '2026-04-01');
  assert.equal(shiftPeriod('2026-02-14', 'year', -1), '2025-01-01');
});

test('shifting a day or week across the spring daylight-saving change keeps calendar dates', () => {
  // US clocks move forward on 2026-03-08; a date-only shift must not change the day.
  assert.equal(shiftPeriod('2026-03-07', 'day', 1), '2026-03-08');
  assert.equal(shiftPeriod('2026-03-07', 'week', 1), '2026-03-14');
});

test('zoom moves one scale finer or coarser and stops at the ends', () => {
  assert.equal(zoomScale('week', 'in'), 'day');
  assert.equal(zoomScale('week', 'out'), 'month');
  assert.equal(zoomScale('day', 'in'), null);
  assert.equal(zoomScale('year', 'out'), null);
});

test('fit range covers every interval with one-day padding', () => {
  const range = fitRange([
    { start: '2026-12-10T09:00:00', end: '2026-12-10T10:00:00' },
    { start: '2026-12-20', end: '2026-12-22' },
  ]);
  assert.deepEqual(range, { start: '2026-12-09', endExclusive: '2026-12-24' });
});

test('fit range is null without valid dates', () => {
  assert.equal(fitRange([]), null);
  assert.equal(fitRange([{ start: 'not-a-date', end: 'also-not' }]), null);
});

test('navigator geometry locates the viewport inside the extent', () => {
  const extent = { start: '2026-01-01', endExclusive: '2027-01-01' };
  const geometry = navigatorGeometry(extent, { start: '2026-07-01', endExclusive: '2026-10-01' })!;
  assert.ok(Math.abs(geometry.leftPercent - (181 / 365) * 100) < 0.01);
  assert.ok(Math.abs(geometry.widthPercent - (92 / 365) * 100) < 0.01);
});

test('navigator geometry clamps a viewport that extends beyond the extent', () => {
  const extent = { start: '2026-01-01', endExclusive: '2026-02-01' };
  const geometry = navigatorGeometry(extent, { start: '2025-12-01', endExclusive: '2026-03-01' })!;
  assert.equal(geometry.leftPercent, 0);
  assert.equal(geometry.widthPercent, 100);
});

test('navigator click maps back to a day inside the extent', () => {
  const extent = { start: '2026-01-01', endExclusive: '2027-01-01' };
  assert.equal(dateAtNavigatorPercent(extent, 0), '2026-01-01');
  assert.equal(dateAtNavigatorPercent(extent, 100), '2026-12-31');
  assert.equal(dateAtNavigatorPercent(extent, 250), '2026-12-31');
});
