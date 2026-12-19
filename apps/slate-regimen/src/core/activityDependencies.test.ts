import assert from 'node:assert/strict';
import test from 'node:test';
import { ActivityDependency, brokenLinks, criticalPath, SchedulableActivity, validateLink, validateLinkUpdate } from './activityDependencies';

const ids = new Set(['a', 'b', 'c', 'd']);
const link = (fromId: string, toId: string, type: ActivityDependency['type'] = 'FS', lagMinutes = 0): ActivityDependency => ({ id: `${fromId}-${toId}-${type}`, fromId, toId, type, lagMinutes });
const act = (id: string, start: string, durationMinutes: number | null): SchedulableActivity => ({ id, start, durationMinutes });

test('validation rejects a self link, a duplicate, a cycle and broken references', () => {
  const links = [link('a', 'b')];
  assert.deepEqual(validateLink(links, { fromId: 'a', toId: 'a', type: 'FS', lagMinutes: 0 }, ids), { ok: false, reason: 'self' });
  assert.deepEqual(validateLink(links, { fromId: 'a', toId: 'b', type: 'FS', lagMinutes: 0 }, ids), { ok: false, reason: 'duplicate' });
  assert.deepEqual(validateLink([link('a', 'b'), link('b', 'c')], { fromId: 'c', toId: 'a', type: 'FS', lagMinutes: 0 }, ids), { ok: false, reason: 'cycle' });
  assert.deepEqual(validateLink(links, { fromId: 'a', toId: 'zz', type: 'FS', lagMinutes: 0 }, ids), { ok: false, reason: 'broken' });
});

test('validation allows a different link type between the same pair and a non-integer lag is rejected', () => {
  const links = [link('a', 'b', 'FS')];
  assert.deepEqual(validateLink(links, { fromId: 'a', toId: 'b', type: 'SS', lagMinutes: 0 }, ids), { ok: true });
  assert.deepEqual(validateLink(links, { fromId: 'c', toId: 'd', type: 'FS', lagMinutes: 1.5 }, ids), { ok: false, reason: 'lag' });
});

test('broken links are reported, not silently used', () => {
  assert.deepEqual(brokenLinks([link('a', 'b'), link('a', 'gone')], ids).map((l) => l.toId), ['gone']);
});

test('a chain marks every activity critical with zero slack', () => {
  const result = criticalPath(
    [act('a', '2026-12-07T09:00:00', 60), act('b', '2026-12-07T09:00:00', 30), act('c', '2026-12-07T09:00:00', 30)],
    [link('a', 'b'), link('b', 'c')],
  );
  assert.equal(result.status, 'ok');
  if (result.status !== 'ok') return;
  assert.deepEqual(result.critical, ['a', 'b', 'c']);
  assert.equal(result.projectEnd - Date.parse('2026-12-07T09:00:00'), 120 * 60000);
  assert.equal(result.projectEnd, Date.parse('2026-12-07T11:00:00') - Date.parse('2026-12-07T09:00:00') + Date.parse('2026-12-07T09:00:00'));
});

test('the shorter parallel branch has slack and is not critical', () => {
  // a(60) -> c(30) and b(20) -> d(30). Both branch heads start together at 09:00.
  const result = criticalPath(
    [act('a', '2026-12-07T09:00:00', 60), act('c', '2026-12-07T09:00:00', 30), act('b', '2026-12-07T09:00:00', 20), act('d', '2026-12-07T09:00:00', 30)],
    [link('a', 'c'), link('b', 'd')],
  );
  if (result.status !== 'ok') throw new Error('expected ok');
  assert.deepEqual(result.critical, ['a', 'c']);
  // b(20)->d(30) finishes at 50 against a project end of 90, so both links carry 40 minutes of slack.
  assert.equal(result.slackMinutes.b, 40);
  assert.equal(result.slackMinutes.d, 40);
});

test('lag extends the successor start', () => {
  const result = criticalPath(
    [act('a', '2026-12-07T09:00:00', 60), act('b', '2026-12-07T09:00:00', 30)],
    [link('a', 'b', 'FS', 15)],
  );
  if (result.status !== 'ok') throw new Error('expected ok');
  assert.equal(result.projectEnd - Date.parse('2026-12-07T09:00:00'), (60 + 15 + 30) * 60000);
  assert.deepEqual(result.critical, ['a', 'b']);
});

test('missing duration makes the analysis incomplete and marks nothing critical', () => {
  const result = criticalPath(
    [act('a', '2026-12-07T09:00:00', 60), act('b', '2026-12-07T09:00:00', null)],
    [link('a', 'b')],
  );
  assert.deepEqual(result, { status: 'incomplete', missing: ['b'] });
});

test('an invalid start makes the analysis incomplete', () => {
  const result = criticalPath(
    [act('a', 'not-a-date', 60), act('b', '2026-12-07T09:00:00', 30)],
    [link('a', 'b')],
  );
  assert.equal(result.status, 'incomplete');
});

test('high priority alone never creates a critical path', () => {
  const result = criticalPath([act('a', '2026-12-07T09:00:00', 60), act('b', '2026-12-07T09:00:00', 30)], []);
  assert.deepEqual(result, { status: 'ok', critical: [], slackMinutes: {}, projectEnd: 0 });
});

test('start-to-start link keeps the successor aligned with the predecessor start', () => {
  const result = criticalPath(
    [act('a', '2026-12-07T09:00:00', 120), act('b', '2026-12-07T09:00:00', 30)],
    [link('a', 'b', 'SS')],
  );
  if (result.status !== 'ok') throw new Error('expected ok');
  assert.equal(result.projectEnd, Date.parse('2026-12-07T11:00:00'));
  assert.ok(result.slackMinutes.b > 0);
});

test('an explicit zero-duration milestone takes part in the path without being missing', () => {
  // a(60) -> milestone(0) -> b(30): the milestone is valid and sits on the critical path.
  const result = criticalPath(
    [act('a', '2026-12-07T09:00:00', 60), act('b', '2026-12-07T10:00:00', 0), act('c', '2026-12-07T10:00:00', 30)],
    [link('a', 'b'), link('b', 'c')],
  );
  if (result.status !== 'ok') throw new Error('expected ok');
  assert.deepEqual(result.critical, ['a', 'b', 'c']);
});

test('an unmarked zero-length activity makes the analysis incomplete', () => {
  // Start and end identical with no duration: the caller passes null, so the path is unavailable.
  const result = criticalPath(
    [act('a', '2026-12-07T09:00:00', 60), act('x', '2026-12-07T10:00:00', null)],
    [link('a', 'x')],
  );
  assert.deepEqual(result, { status: 'incomplete', missing: ['x'] });
});

test('editing a link keeps its endpoints and is refused when the change creates a cycle or duplicate', () => {
  const a = link('a', 'b', 'FS', 0);
  const b = link('b', 'c', 'FS', 0);
  // Changing a->b from FS to SS with a lag is fine.
  assert.deepEqual(validateLinkUpdate([a, b], a.id, 'SS', 15, ids), { ok: true });
  // Changing b->c to FS(a) would create a->b->c->a? Here c->a closes a cycle with a->b->c.
  const closing = link('c', 'a', 'FS', 0);
  assert.equal(validateLinkUpdate([a, b, closing], closing.id, 'FS', 0, ids).ok, false);
  // A lag that is not a whole minute is refused.
  assert.deepEqual(validateLinkUpdate([a], a.id, 'FS', 1.5, ids), { ok: false, reason: 'lag' });
  // An unknown link id is refused rather than silently applied.
  assert.deepEqual(validateLinkUpdate([a], 'missing', 'FS', 0, ids), { ok: false, reason: 'broken' });
});
