import assert from 'node:assert/strict';
import test from 'node:test';
import { eventsOnDay, findCalendarOverlaps, planningWarnings } from './planningWarnings.js';

const DAY = '2026-12-07';

// Isolated in-memory fixtures. No production records are read or changed.
const dec5Event = { title: 'Dec 5 review', start: '2026-12-05T10:00:00', end: '2026-12-05T12:00:00' };
const morning = { title: 'Morning block', start: '2026-12-07T09:00:00', end: '2026-12-07T10:30:00' };
const overlapping = { title: 'Overlapping call', start: '2026-12-07T10:00:00', end: '2026-12-07T11:00:00' };
const afternoon = { title: 'Afternoon review', start: '2026-12-07T14:00:00', end: '2026-12-07T15:00:00' };
const allDay = { title: 'Holiday', start: '2026-12-07', end: '2026-12-08', allDay: true };
const endsAtMidnight = { title: 'Ends at midnight', start: '2026-12-06T22:00:00', end: '2026-12-07T00:00:00' };
const crossesMidnight = { title: 'Late session', start: '2026-12-07T23:30:00', end: '2026-12-08T00:30:00' };

test('DEFECT: a December 5 event is not on the December 7 planner day', () => {
  assert.deepEqual(eventsOnDay([dec5Event], DAY), []);
});

test('an event ending exactly at local midnight does not belong to the next day', () => {
  assert.deepEqual(eventsOnDay([endsAtMidnight], DAY), []);
});

test('an event that starts on the day and runs past midnight belongs to the day', () => {
  assert.deepEqual(eventsOnDay([crossesMidnight], DAY).map((event) => event.title), ['Late session']);
});

test('eventsOnDay keeps only the selected day and never mutates the input records', () => {
  const input = [dec5Event, morning, overlapping, allDay];
  const snapshot = JSON.stringify(input);
  const result = eventsOnDay(input, DAY).map((event) => event.title);
  assert.deepEqual(result, ['Morning block', 'Overlapping call', 'Holiday']);
  assert.equal(JSON.stringify(input), snapshot);
});

test('an invalid day key yields no events instead of throwing', () => {
  assert.deepEqual(eventsOnDay([morning], 'not-a-day'), []);
});

test('overlapping timed events are paired; the all-day event is not', () => {
  assert.deepEqual(findCalendarOverlaps([morning, overlapping, afternoon, allDay]), [['Morning block', 'Overlapping call']]);
});

test('a short event fully inside a long one is reported against the long one', () => {
  const long = { title: 'Long block', start: '2026-12-07T09:00:00', end: '2026-12-07T17:00:00' };
  const inside = { title: 'Inside', start: '2026-12-07T11:00:00', end: '2026-12-07T11:30:00' };
  const after = { title: 'After', start: '2026-12-07T16:00:00', end: '2026-12-07T16:30:00' };
  assert.deepEqual(findCalendarOverlaps([long, inside, after]), [['Long block', 'Inside'], ['Long block', 'After']]);
});

test('no overlap when events only touch', () => {
  const first = { title: 'First', start: '2026-12-07T09:00:00', end: '2026-12-07T10:00:00' };
  const second = { title: 'Second', start: '2026-12-07T10:00:00', end: '2026-12-07T11:00:00' };
  assert.deepEqual(findCalendarOverlaps([first, second]), []);
});

test('overcapacity warning states the workload figures and the difference', () => {
  const warnings = planningWarnings({
    day: DAY,
    events: [],
    capacity: { workloadTargetMinutes: 360, scheduledEffortMinutes: 450, workloadOvercapacityMinutes: 90 },
  });
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /over the daily target by 1h 30m/);
  assert.match(warnings[0], /7h 30m of a 6h 00m target/);
});

test('no overcapacity warning when workload is within target', () => {
  const warnings = planningWarnings({
    day: DAY,
    events: [],
    capacity: { workloadTargetMinutes: 360, scheduledEffortMinutes: 200, workloadOvercapacityMinutes: 0 },
  });
  assert.deepEqual(warnings, []);
});

test('overlap warning uses only events on the selected day', () => {
  const warnings = planningWarnings({
    day: DAY,
    events: [dec5Event, morning, overlapping],
    capacity: null,
  });
  assert.deepEqual(warnings, ['Calendar overlap: "Morning block" and "Overlapping call" share time.']);
});

test('overcapacity and overlap warnings can both appear for one day', () => {
  const warnings = planningWarnings({
    day: DAY,
    events: [morning, overlapping],
    capacity: { workloadTargetMinutes: 60, scheduledEffortMinutes: 120, workloadOvercapacityMinutes: 60 },
  });
  assert.equal(warnings.length, 2);
  assert.match(warnings[0], /Workload is over/);
  assert.match(warnings[1], /Calendar overlap/);
});

test('an empty day with no capacity data has no warnings', () => {
  assert.deepEqual(planningWarnings({ day: DAY, events: [], capacity: null }), []);
});
