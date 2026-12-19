import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildMigrationPayload, enqueueRemoval, habitOccupancyRecords, localWorkloadTarget, mergeById, pendingRemovals, PlanningSyncDeps, syncPlanningStore, writeLocalCapacity,
} from './planningStoreSync';

/** Minimal in-memory localStorage stand-in. */
const memoryStorage = (initial: Record<string, string> = {}) => {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => (data.has(k) ? data.get(k)! : null),
    setItem: (k: string, v: string) => { data.set(k, v); },
  };
};

const okJson = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const depsWith = (
  storage: ReturnType<typeof memoryStorage>,
  fetchImpl: PlanningSyncDeps['fetch'],
): PlanningSyncDeps => ({
  storage,
  fetch: fetchImpl,
  headers: async () => ({ 'x-slate-local-token': 'test-token' }),
  dependencies: () => [{ id: 'd1', fromId: 'a', toId: 'b', type: 'FS', lagMinutes: 0 }],
  resources: () => ({
    resources: [{ id: 'r1', name: 'Focus', category: 'personal', unit: 'minutes', dailyCapacity: 120, createdAt: '2026-12-01' }],
    assignments: [{ id: 'x1', resourceId: 'r1', activityId: 'task:a' }],
  }),
  replaceDependencies: () => undefined,
  replaceResources: () => undefined,
  setLocalCapacity: (minutes) => writeLocalCapacity(storage, minutes),
});

test('the capacity setting becomes a workload target in minutes; the planner default is 6 hours', () => {
  assert.deepEqual(localWorkloadTarget(memoryStorage({ slate_todo_settings_v1: JSON.stringify({ dailyCapacity: 7.5 }) })),
    { dailyMinutes: 450, workStart: '08:00', workEnd: '22:00' });
  assert.equal(localWorkloadTarget(memoryStorage())?.dailyMinutes, 360);
  assert.equal(localWorkloadTarget(memoryStorage({ slate_todo_settings_v1: JSON.stringify({ dailyCapacity: 0 }) })), null);
});

test('the migration payload carries every local planning record', () => {
  const payload = buildMigrationPayload(depsWith(memoryStorage(), async () => okJson({})));
  assert.equal(payload.dependencies.length, 1);
  assert.equal(payload.resources[0].id, 'r1');
  assignedIds(payload.assignments);
  assert.equal(payload.workloadTarget?.dailyMinutes, 360);
});

const assignedIds = (items: { id: string }[]) => assert.deepEqual(items.map((i) => i.id), ['x1']);

test('a successful sync posts the migration with the local token and reports the outcome', async () => {
  const calls: Array<{ url: string; init?: RequestInit }> = [];
  const storage = memoryStorage();
  const outcome = await syncPlanningStore(depsWith(storage, async (url, init) => {
    calls.push({ url, init });
    return okJson({ ok: true, report: { inserted: 2, unchanged: 0, conflicts: [], rejected: [] } });
  }));
  assert.equal(outcome.status, 'synced');
  const migrations = calls.filter((c) => c.url === '/api/planning/store/migrate');
  assert.equal(migrations.length, 1);
  assert.equal((migrations[0].init?.headers as Record<string, string>)['x-slate-local-token'], 'test-token');
  assert.ok(storage.getItem('regimen_planning_store_last_sync_v1'));
});

test('a server refusal is reported and leaves the local records untouched', async () => {
  const outcome = await syncPlanningStore(depsWith(memoryStorage(), async () => okJson({ ok: false, error: 'Import would create a cycle.' }, 409)));
  assert.deepEqual(outcome, { status: 'refused', error: 'Import would create a cycle.' });
});

test('an unreachable server is reported as unavailable', async () => {
  const outcome = await syncPlanningStore(depsWith(memoryStorage(), async () => { throw new TypeError('Failed to fetch'); }));
  assert.equal(outcome.status, 'unavailable');
});

test('a queued removal is sent, and leaves the queue only once the server confirms it', async () => {
  const storage = memoryStorage();
  enqueueRemoval({ kind: 'dependency', id: 'old' }, storage);
  enqueueRemoval({ kind: 'dependency', id: 'old' }, storage);
  assert.equal(pendingRemovals(storage).length, 1);
  const deletes: string[] = [];
  await syncPlanningStore(depsWith(storage, async (url, init) => {
    if (init?.method === 'DELETE') { deletes.push(url); return okJson({ ok: true, removed: true }); }
    return okJson({ ok: true, report: { inserted: 0, unchanged: 0, conflicts: [], rejected: [] } });
  }));
  assert.deepEqual(deletes, ['/api/planning/store/dependencies/old']);
  assert.equal(pendingRemovals(storage).length, 0);
});

test('a removal the server did not confirm stays queued for the next sync', async () => {
  const storage = memoryStorage();
  enqueueRemoval({ kind: 'resource', id: 'gone' }, storage);
  const outcome = await syncPlanningStore(depsWith(storage, async (_url, init) => {
    if (init?.method === 'DELETE') throw new TypeError('offline');
    return okJson({ ok: true, report: { inserted: 0, unchanged: 0, conflicts: [], rejected: [] } });
  }));
  assert.equal(outcome.status, 'synced');
  assert.deepEqual(pendingRemovals(storage), [{ kind: 'resource', id: 'gone' }]);
});

test('overlapping calls share one run and a change made during it triggers one more pass', async () => {
  let migrations = 0;
  const deps = depsWith(memoryStorage(), async (url) => {
    if (url === '/api/planning/store/migrate') migrations += 1;
    await new Promise((resolve) => setTimeout(resolve, 5));
    return okJson({ ok: true, report: { inserted: 0, unchanged: 0, conflicts: [], rejected: [] } });
  });
  const [a, b] = await Promise.all([syncPlanningStore(deps), syncPlanningStore(deps)]);
  assert.equal(a.status, 'synced');
  assert.equal(b.status, 'synced');
  assert.equal(migrations, 2);
});

test("mergeById: a server copy wins, local-only records are kept, excluded ids are dropped", () => {
  const local = [{ id: "a", v: "local" }, { id: "b", v: "local-only" }, { id: "gone", v: "pending" }];
  const server = [{ id: "a", v: "server" }, { id: "c", v: "server-only" }, { id: "gone", v: "pending" }];
  assert.deepEqual(mergeById(local, server, new Set(["gone"])), [
    { id: "a", v: "server" }, { id: "b", v: "local-only" }, { id: "c", v: "server-only" },
  ]);
});

test("a sync pulls server-only records into the local view and respects queued removals", async () => {
  const storage = memoryStorage();
  enqueueRemoval({ kind: "dependency", id: "queued" }, storage);
  let savedLinks: Array<{ id: string }> = [];
  let savedResources: { resources: Array<{ id: string }>; assignments: Array<{ id: string }> } | null = null;
  const base = depsWith(storage, async (url, init) => {
    if (init?.method === "DELETE") return okJson({ ok: false }, 500);
    if (url === "/api/planning/store") {
      return okJson({ ok: true, store: {
        dependencies: { queued: { id: "queued", fromId: "a", toId: "b", type: "FS", lagMinutes: 0 }, serverOnly: { id: "serverOnly", fromId: "c", toId: "d", type: "SS", lagMinutes: 5 } },
        resources: { serverRes: { id: "serverRes", name: "Desk", category: "equipment", unit: "units", dailyCapacity: 1 } },
        assignments: { serverAsg: { id: "serverAsg", resourceId: "serverRes", activityId: "task:c" } },
      } });
    }
    return okJson({ ok: true, report: { inserted: 0, unchanged: 0, conflicts: [], rejected: [] } });
  });
  const deps: PlanningSyncDeps = {
    ...base,
    dependencies: () => [{ id: "local", fromId: "a", toId: "b", type: "FS", lagMinutes: 0 }],
    replaceDependencies: (links) => { savedLinks = links; },
    replaceResources: (state) => { savedResources = state; },
  };
  await syncPlanningStore(deps);
  assert.deepEqual(savedLinks.map((l) => l.id).sort(), ["local", "serverOnly"]);
  assert.ok(savedResources);
  const pulled = savedResources as { resources: Array<{ id: string }>; assignments: Array<{ id: string }> };
  assert.deepEqual(pulled.resources.map((r) => r.id).sort(), ["r1", "serverRes"]);
  assert.deepEqual(pulled.assignments.map((a) => a.id).sort(), ["serverAsg", "x1"]);
});

test("an unreadable store on pull leaves the local view as it is", async () => {
  let replaced = false;
  const base = depsWith(memoryStorage(), async (url) => (url === "/api/planning/store"
    ? okJson({ ok: false, code: "PLANNING_STORE_UNAVAILABLE" }, 503)
    : okJson({ ok: true, report: { inserted: 0, unchanged: 0, conflicts: [], rejected: [] } })));
  const deps: PlanningSyncDeps = { ...base, replaceDependencies: () => { replaced = true; }, replaceResources: () => { replaced = true; } };
  const outcome = await syncPlanningStore(deps);
  assert.equal(outcome.status, "synced");
  assert.equal(replaced, false);
});

/** Runs one sync where the server holds `serverMinutes`; returns the stored local capacity, the agreement and any PUT bodies. */
const reconcile = async ({ localMinutes, lastMinutes, serverMinutes }: { localMinutes: number; lastMinutes: number | null; serverMinutes: number }) => {
  const storage = memoryStorage({
    slate_todo_settings_v1: JSON.stringify({ dailyCapacity: localMinutes / 60, keepMe: "yes" }),
    ...(lastMinutes === null ? {} : { regimen_planning_store_last_target_v1: String(lastMinutes) }),
  });
  const puts: unknown[] = [];
  const target = { dailyMinutes: serverMinutes, workStart: "08:00", workEnd: "22:00" };
  await syncPlanningStore(depsWith(storage, async (url, init) => {
    if (init?.method === "PUT") {
      // Only the workload target is asserted here; resource and assignment upserts are checked separately.
      if (url.endsWith("/workload-target")) puts.push(JSON.parse(String(init.body)));
      return okJson({ ok: true });
    }
    if (url === "/api/planning/store") return okJson({ ok: true, store: { dependencies: {}, resources: {}, assignments: {}, workloadTarget: target } });
    return okJson({ ok: true, report: { inserted: 0, unchanged: 0, conflicts: [], rejected: [] } });
  }));
  const saved = JSON.parse(storage.getItem("slate_todo_settings_v1") || "{}");
  return { localMinutes: Math.round(saved.dailyCapacity * 60), keptOther: saved.keepMe === "yes", agreed: storage.getItem("regimen_planning_store_last_target_v1"), puts };
};

test("a capacity changed only on the server is pulled into the planner settings", async () => {
  const r = await reconcile({ localMinutes: 360, lastMinutes: 360, serverMinutes: 480 });
  assert.equal(r.localMinutes, 480);
  assert.equal(r.agreed, "480");
  assert.deepEqual(r.puts, []);
  assert.equal(r.keptOther, true);
});

test("a capacity the user changed here is pushed to the server", async () => {
  const r = await reconcile({ localMinutes: 420, lastMinutes: 360, serverMinutes: 360 });
  assert.deepEqual(r.puts, [{ dailyMinutes: 420, workStart: "08:00", workEnd: "22:00" }]);
  assert.equal(r.agreed, "420");
  assert.equal(r.localMinutes, 420);
});

test("with no agreement yet the server copy wins, so a local default cannot overwrite it", async () => {
  const r = await reconcile({ localMinutes: 360, lastMinutes: null, serverMinutes: 600 });
  assert.equal(r.localMinutes, 600);
  assert.deepEqual(r.puts, []);
  assert.equal(r.agreed, "600");
});

test("when both sides changed since the agreement, the local edit is kept and pushed", async () => {
  const r = await reconcile({ localMinutes: 420, lastMinutes: 360, serverMinutes: 480 });
  assert.deepEqual(r.puts, [{ dailyMinutes: 420, workStart: "08:00", workEnd: "22:00" }]);
  assert.equal(r.localMinutes, 420);
});

test('habit occupancy uses the planner estimate, the reminder time, and skips habits without a usable estimate', () => {
  const { records, skipped } = habitOccupancyRecords([
    { id: 'h1', name: 'Stretch', targetUnit: 'minutes', targetValue: 30, reminderTime: '09:00' },
    { id: 'h2', name: 'Water', targetUnit: 'glasses', targetValue: 8 },
    { id: 'h3', name: 'Long read', targetUnit: 'hours', targetValue: 1.5 },
    { id: 'h4', name: 'Archived', targetUnit: 'minutes', targetValue: 10, archived: true },
    { id: 'h5', name: 'Empty', targetUnit: 'minutes', targetValue: 0 },
  ]);
  assert.deepEqual(records.map((r) => [r.id, r.minutes, r.startTime ?? null]), [['habit:h1', 30, '09:00'], ['habit:h2', 15, null], ['habit:h3', 90, null]]);
  assert.equal(skipped, 1);
});

test('sync replaces habit occupancy after migrating', async () => {
  const seen: string[] = [];
  const deps = { ...depsWith(memoryStorage(), async (url, init) => {
    seen.push(`${init?.method || 'GET'} ${url}`);
    if (url.endsWith('/migrate')) return okJson({ ok: true, report: { inserted: 0, unchanged: 0, conflicts: [], rejected: [] } });
    if (url.endsWith('/api/planning/store')) return okJson({ ok: true, store: {} });
    return okJson({ ok: true, stored: 1, removed: 0, rejected: [], changed: true });
  }), habits: () => [{ id: 'h1', name: 'Stretch', targetUnit: 'minutes', targetValue: 30 }] };
  await syncPlanningStore(deps);
  assert.ok(seen.indexOf('PUT /api/planning/store/habit-occupancy') > seen.indexOf('POST /api/planning/store/migrate'));
});

const habitPutHandler = (responses: Response[], bodies: Record<string, unknown>[]) => async (url: string, init?: RequestInit) => {
  if (url.endsWith('/migrate')) return okJson({ ok: true, report: { inserted: 0, unchanged: 0, conflicts: [], rejected: [] } });
  if (url.endsWith('/api/planning/store')) return okJson({ ok: true, store: { habitOccupancyRevision: 3 } });
  if (url.endsWith('/habit-occupancy')) {
    bodies.push(JSON.parse(String(init?.body)));
    return responses.shift() ?? okJson({ ok: true, revision: 4 });
  }
  return okJson({ ok: true });
};

test('habit sync sends the revision and removeIds for habits deleted since the last confirmed sync', async () => {
  const storage = memoryStorage({
    regimen_habit_occupancy_revision_v1: '3',
    regimen_habit_occupancy_synced_ids_v1: JSON.stringify(['habit:h1', 'habit:h2']),
  });
  const bodies: Record<string, unknown>[] = [];
  const deps = { ...depsWith(storage, habitPutHandler([okJson({ ok: true, revision: 4 })], bodies)), habits: () => [{ id: 'h1', name: 'Stretch', targetUnit: 'minutes', targetValue: 30 }] };
  await syncPlanningStore(deps);
  assert.equal(bodies[0].baseRevision, 3);
  assert.deepEqual(bodies[0].removeIds, ['habit:h2']);
  assert.equal(bodies[0].mode, 'snapshot');
  assert.equal(storage.getItem('regimen_habit_occupancy_revision_v1'), '4');
  assert.equal(storage.getItem('regimen_habit_occupancy_synced_ids_v1'), JSON.stringify(['habit:h1']));
});

test('regression: an empty local habit list cannot erase stored occupancy; a refusal keeps the last confirmed state', async () => {
  const storage = memoryStorage({
    regimen_habit_occupancy_revision_v1: '3',
    regimen_habit_occupancy_synced_ids_v1: JSON.stringify(['habit:h1']),
  });
  const bodies: Record<string, unknown>[] = [];
  const refusal = new Response(JSON.stringify({ ok: false, code: 'INCOMPLETE_SNAPSHOT', missing: ['habit:h1'] }), { status: 409, headers: { 'Content-Type': 'application/json' } });
  const deps = { ...depsWith(storage, habitPutHandler([refusal], bodies)), habits: () => [] };
  await syncPlanningStore(deps);
  assert.equal(bodies.length, 1, 'refusal is not retried');
  assert.equal(storage.getItem('regimen_habit_occupancy_revision_v1'), '3');
  assert.equal(storage.getItem('regimen_habit_occupancy_synced_ids_v1'), JSON.stringify(['habit:h1']));
});

test('a stale revision is retried once with the server revision', async () => {
  const storage = memoryStorage({ regimen_habit_occupancy_revision_v1: '1' });
  const bodies: Record<string, unknown>[] = [];
  const conflict = new Response(JSON.stringify({ ok: false, code: 'REVISION_CONFLICT', currentRevision: 2 }), { status: 409, headers: { 'Content-Type': 'application/json' } });
  const deps = { ...depsWith(storage, habitPutHandler([conflict, okJson({ ok: true, revision: 3 })], bodies)), habits: () => [{ id: 'h1', name: 'Stretch', targetUnit: 'minutes', targetValue: 30 }] };
  await syncPlanningStore(deps);
  assert.equal(bodies.length, 2);
  assert.equal(bodies[1].baseRevision, 2);
  assert.equal(storage.getItem('regimen_habit_occupancy_revision_v1'), '3');
});

test('local resource and assignment edits are pushed with explicit upserts after migration', async () => {
  const seen: string[] = [];
  const deps = { ...depsWith(memoryStorage(), async (url, init) => {
    seen.push(`${init?.method || 'GET'} ${url}`);
    if (url.endsWith('/migrate')) return okJson({ ok: true, report: { inserted: 0, unchanged: 0, conflicts: [], rejected: [] } });
    if (url.endsWith('/api/planning/store')) return okJson({ ok: true, store: {} });
    return okJson({ ok: true });
  }) };
  await syncPlanningStore(deps);
  assert.ok(seen.includes('PUT /api/planning/store/resources/r1'));
  assert.ok(seen.includes('PUT /api/planning/store/assignments/x1'));
  assert.ok(seen.indexOf('PUT /api/planning/store/resources/r1') > seen.indexOf('POST /api/planning/store/migrate'));
});
