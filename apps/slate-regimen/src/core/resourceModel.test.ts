import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ActivityLike,
  Resource,
  ResourceAssignment,
  resourceWarnings,
  summarizeResource,
  summarizeResources,
  unassignedActivities,
  unitFor,
  validateAssignment,
  validateResource,
} from './resourceModel';

const dates = ['2026-12-07', '2026-12-08', '2026-12-09'];
const resource = (overrides: Partial<Resource> = {}): Resource => ({
  id: 'r1', name: 'Me', category: 'personal', unit: 'minutes', dailyCapacity: 240, createdAt: '2026-12-07T00:00:00Z', ...overrides,
});
const act = (id: string, start: string, durationMinutes: number | null, extra: Partial<ActivityLike> = {}): ActivityLike => ({
  id, title: id, kind: 'task', status: 'planned', start, durationMinutes, ...extra,
});
const assign = (activityId: string, extra: Partial<ResourceAssignment> = {}): ResourceAssignment => ({ id: `a-${activityId}`, resourceId: 'r1', activityId, ...extra });

test('time resources are measured in minutes; count resources in units', () => {
  assert.equal(unitFor({ category: 'computer', unit: 'minutes' }), 'minutes');
  assert.equal(unitFor({ category: 'software', unit: 'minutes' }), 'units');
  assert.equal(unitFor({ category: 'user-defined', unit: 'units' }), 'units');
});

test('per-day load sums scheduled durations and flags overallocation', () => {
  const activities = [act('a', '2026-12-07T09:00:00', 150), act('b', '2026-12-07T13:00:00', 120)];
  const summary = summarizeResource(resource(), [assign('a'), assign('b')], activities, dates);
  assert.equal(summary.days[0].load, 270);
  assert.equal(summary.days[0].overloaded, true);
  assert.equal(summary.days[1].overloaded, false);
  assert.equal(summary.overloadDays.length, 1);
  assert.equal(summary.capacityTotal, 720);
  assert.equal(summary.loadTotal, 270);
  assert.equal(summary.remaining, 450);
});

test('a missing duration is reported, not counted as zero load', () => {
  const summary = summarizeResource(resource(), [assign('z')], [act('z', '2026-12-07T09:00:00', null)], dates);
  assert.equal(summary.days[0].load, 0);
  assert.deepEqual(summary.missingDuration, ['z']);
  assert.match(resourceWarnings([summary])[0].message, /no duration/);
});

test('unscheduled assignments carry no load and are listed separately', () => {
  const summary = summarizeResource(resource(), [assign('u')], [act('u', '2026-12-07T09:00:00', 60, { status: 'unscheduled' })], dates);
  assert.equal(summary.loadTotal, 0);
  assert.deepEqual(summary.unscheduled, ['u']);
});

test('count resources add units per day, never minutes', () => {
  const seats = resource({ id: 'r1', name: 'Seats', category: 'software', dailyCapacity: 2 });
  const activities = [act('a', '2026-12-07T09:00:00', 300), act('b', '2026-12-07T10:00:00', 300), act('c', '2026-12-07T11:00:00', 300)];
  const summary = summarizeResource(seats, [assign('a'), assign('b', { units: 1 }), assign('c')], activities, dates);
  assert.equal(summary.days[0].load, 3);
  assert.equal(summary.days[0].overloaded, true);
});

test('assignments to other resources are ignored', () => {
  const summary = summarizeResource(resource(), [{ id: 'x', resourceId: 'other', activityId: 'a' }], [act('a', '2026-12-07T09:00:00', 60)], dates);
  assert.equal(summary.assignedCount, 0);
  assert.equal(summary.loadTotal, 0);
});

test('unassigned activities are tasks and habits with no resource', () => {
  const activities = [act('a', '2026-12-07T09:00:00', 60), act('cal', '2026-12-07T09:00:00', 60, { kind: 'calendar' }), act('h', '2026-12-07T08:00:00', 30, { kind: 'habit' })];
  assert.deepEqual(unassignedActivities(activities, [assign('a')]).map((a) => a.id), ['h']);
});

test('summarizeResources returns one summary per resource', () => {
  const list = summarizeResources([resource(), resource({ id: 'r2', name: 'Other' })], [], [], dates);
  assert.equal(list.length, 2);
});

test('resource validation rejects blank names and non-positive capacity', () => {
  assert.ok(validateResource({ name: ' ', dailyCapacity: 60, category: 'personal' }));
  assert.ok(validateResource({ name: 'Bench', dailyCapacity: 0, category: 'equipment' }));
  assert.equal(validateResource({ name: 'Bench', dailyCapacity: 2, category: 'equipment' }), null);
  assert.ok(validateResource({ name: 'Custom', dailyCapacity: 2, category: 'user-defined' }));
});

test('assignment validation blocks duplicates, calendar items and unknown resources', () => {
  const activities = [act('a', '2026-12-07T09:00:00', 60), act('cal', '2026-12-07T09:00:00', 60, { kind: 'calendar' })];
  assert.equal(validateAssignment({ resourceId: 'r1', activityId: 'a' }, [resource()], [], activities), null);
  assert.ok(validateAssignment({ resourceId: 'r1', activityId: 'a' }, [resource()], [assign('a')], activities));
  assert.ok(validateAssignment({ resourceId: 'r1', activityId: 'cal' }, [resource()], [], activities));
  assert.ok(validateAssignment({ resourceId: 'gone', activityId: 'a' }, [resource()], [], activities));
});
