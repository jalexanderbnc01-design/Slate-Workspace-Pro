import type { ActivityDependency } from '../core/activityDependencies';
import type { Resource, ResourceAssignment } from '../core/resourceModel';
import type { ResourceState } from './resourceStore';
import { loadDependencies, replaceDependencies } from './dependencyStore';
import { loadResourceState, replaceResourceState } from './resourceStore';
import { decisionHeaders } from './planningProposalApi';

/**
 * Keeps the shared planning store (server) in step with the browser-local records.
 *
 * - Migration: every load sends the local dependencies, resources, assignments and workload target.
 *   The server inserts only what it lacks, reports conflicts, and never overwrites or deletes.
 *   Browser copies are kept, so this is safe to repeat.
 * - Removals: the server cannot infer a deletion from a missing record, so each removal is queued
 *   locally and retried until the server confirms it.
 * - Failures never change the local records. The next sync repeats the migration and retries the queue.
 *
 * Dependency injection keeps this testable: the browser implementation is built by browserDeps().
 */

const PENDING_KEY = 'regimen_planning_store_pending_removals_v1';
const LAST_SYNC_KEY = 'regimen_planning_store_last_sync_v1';
const LAST_TARGET_KEY = 'regimen_planning_store_last_target_v1';
const TODO_SETTINGS_KEY = 'slate_todo_settings_v1';
const HABITS_KEY = 'habit_tracker_habits_v1';
/** The client planner has no stored work window of its own; this target window is the working day used for scheduling. */
export const TARGET_WINDOW = { workStart: '08:00', workEnd: '22:00' } as const;
/** Matches the planner's default when no capacity has been saved (useSlateDailyContext). */
const DEFAULT_CAPACITY_HOURS = 6;

export type PendingRemoval =
  | { kind: 'dependency'; id: string }
  | { kind: 'resource'; id: string }
  | { kind: 'assignment'; id: string };

export interface MigrationPayload {
  source: string;
  dependencies: ActivityDependency[];
  resources: Resource[];
  assignments: ResourceAssignment[];
  workloadTarget: { dailyMinutes: number; workStart: string; workEnd: string } | null;
}

export interface MigrationReport {
  inserted: number;
  unchanged: number;
  conflicts: Array<{ kind: string; id: string | null }>;
  rejected: Array<{ kind: string; id: string | null; reason: string }>;
}

export interface HabitOccupancyRecord { id: string; title: string; minutes: number; startTime?: string; days: number[] }

/**
 * Habit occupancy the server validates against. Minutes follow the planner's own habit estimate
 * (useSlateDailyContext): minute and hour targets use their value, every other unit counts 15 minutes.
 * A reminder time becomes the occupied start. Habits without a usable estimate are skipped and counted.
 */
export const habitOccupancyRecords = (habits: unknown[]): { records: HabitOccupancyRecord[]; skipped: number } => {
  const records: HabitOccupancyRecord[] = [];
  let skipped = 0;
  (Array.isArray(habits) ? habits : []).forEach((raw) => {
    const habit = raw as { id?: unknown; name?: unknown; archived?: unknown; targetUnit?: unknown; targetValue?: unknown; reminderTime?: unknown };
    if (!habit || habit.archived || habit.id === undefined || habit.id === null) return;
    const value = Number(habit.targetValue || 0);
    const estimate = habit.targetUnit === 'hours' ? value * 60 : habit.targetUnit === 'minutes' ? value : 15;
    const minutes = Math.round(estimate);
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 24 * 60) { skipped += 1; return; }
    const reminder = typeof habit.reminderTime === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(habit.reminderTime) ? habit.reminderTime : undefined;
    records.push({
      id: `habit:${String(habit.id)}`,
      title: typeof habit.name === 'string' ? habit.name.slice(0, 200) : 'Habit',
      minutes,
      ...(reminder ? { startTime: reminder } : {}),
      days: [0, 1, 2, 3, 4, 5, 6],
    });
  });
  return { records, skipped };
};

export type SyncOutcome =
  | { status: 'synced'; report: MigrationReport; removalsPending: number }
  | { status: 'refused' | 'unavailable'; error: string };

export interface PlanningSyncDeps {
  storage: Pick<Storage, 'getItem' | 'setItem'>;
  fetch: (input: string, init?: RequestInit) => Promise<Response>;
  headers: () => Promise<Record<string, string>>;
  dependencies: () => ActivityDependency[];
  resources: () => ResourceState;
  replaceDependencies: (links: ActivityDependency[]) => void;
  replaceResources: (state: ResourceState) => void;
  /** Writes the planner capacity in minutes, keeping every other settings field. */
  setLocalCapacity: (minutes: number) => void;
  /** Habit definitions as stored by the habit tracker. Optional so callers without habits skip occupancy. */
  habits?: () => unknown[];
}

const readPending = (storage: PlanningSyncDeps['storage']): PendingRemoval[] => {
  try {
    const parsed = JSON.parse(storage.getItem(PENDING_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter((p) => p && typeof p.id === 'string' && ['dependency', 'resource', 'assignment'].includes(p.kind)) : [];
  } catch {
    return [];
  }
};

const writePending = (storage: PlanningSyncDeps['storage'], items: PendingRemoval[]) => {
  storage.setItem(PENDING_KEY, JSON.stringify(items));
};

/** Queues a removal that the server must confirm. Duplicates are ignored. */
export const enqueueRemoval = (removal: PendingRemoval, storage: PlanningSyncDeps['storage'] = window.localStorage) => {
  const current = readPending(storage);
  if (current.some((p) => p.kind === removal.kind && p.id === removal.id)) return;
  writePending(storage, [...current, removal]);
};

/** The capacity last agreed with the server (minutes), or null before the first agreement. */
const readLastTarget = (storage: PlanningSyncDeps['storage']): number | null => {
  const raw = storage.getItem(LAST_TARGET_KEY);
  const value = raw === null ? NaN : Number(raw);
  return Number.isFinite(value) ? value : null;
};

/** Writes the capacity into the planner settings, keeping every other field. */
export const writeLocalCapacity = (storage: PlanningSyncDeps['storage'], minutes: number) => {
  let settings: Record<string, unknown> = {};
  try { settings = JSON.parse(storage.getItem(TODO_SETTINGS_KEY) || '{}') || {}; } catch { settings = {}; }
  storage.setItem(TODO_SETTINGS_KEY, JSON.stringify({ ...settings, dailyCapacity: minutes / 60 }));
};

export const pendingRemovals = (storage: PlanningSyncDeps['storage'] = window.localStorage): PendingRemoval[] => readPending(storage);

/** The planner's capacity setting as a workload target in minutes, or null when it is not usable. */
export const localWorkloadTarget = (storage: PlanningSyncDeps['storage']): MigrationPayload['workloadTarget'] => {
  try {
    const settings = JSON.parse(storage.getItem(TODO_SETTINGS_KEY) || '{}') || {};
    const hours = settings.dailyCapacity !== undefined && settings.dailyCapacity !== null ? Number(settings.dailyCapacity) : DEFAULT_CAPACITY_HOURS;
    const dailyMinutes = Math.round(hours * 60);
    if (!Number.isFinite(dailyMinutes) || dailyMinutes <= 0 || dailyMinutes > 24 * 60) return null;
    return { dailyMinutes, ...TARGET_WINDOW };
  } catch {
    return null;
  }
};

export const buildMigrationPayload = (deps: PlanningSyncDeps): MigrationPayload => {
  const { resources, assignments } = deps.resources();
  return {
    source: 'browser-local',
    dependencies: deps.dependencies(),
    resources,
    assignments,
    workloadTarget: localWorkloadTarget(deps.storage),
  };
};

const removalPath = (removal: PendingRemoval): string => {
  const segment = removal.kind === 'dependency' ? 'dependencies' : removal.kind === 'resource' ? 'resources' : 'assignments';
  return `/api/planning/store/${segment}/${encodeURIComponent(removal.id)}`;
};

/**
 * Merges server records into a local list. A server copy wins for the same id. Local-only records are
 * kept (the migration sends them). Ids with a queued removal are dropped from both sides, so a deletion
 * the server has not confirmed yet does not come back.
 */
export const mergeById = <T extends { id: string }>(local: T[], server: T[], excluded: Set<string>): T[] => {
  const byId = new Map<string, T>();
  local.forEach((item) => { if (!excluded.has(item.id)) byId.set(item.id, item); });
  server.forEach((item) => { if (!excluded.has(item.id)) byId.set(item.id, item); });
  return [...byId.values()];
};

const idsOf = (pending: PendingRemoval[], kind: PendingRemoval['kind']) => new Set(pending.filter((p) => p.kind === kind).map((p) => p.id));

/**
 * Three-way reconciliation of the workload target. The last agreed value is the common ancestor:
 * - no agreement yet: the server copy wins (the local value was never confirmed by it);
 * - only the server changed since the agreement: pull it;
 * - the local value changed (even if the server did too): push it, because the user edits capacity here.
 * The reconciled value is recorded as the new agreement.
 */
async function reconcileWorkloadTarget(deps: PlanningSyncDeps, server: { dailyMinutes: number; workStart: string; workEnd: string } | null): Promise<void> {
  if (!server) return;
  const local = localWorkloadTarget(deps.storage)?.dailyMinutes ?? null;
  const last = readLastTarget(deps.storage);
  if (local === null || local === server.dailyMinutes) {
    deps.storage.setItem(LAST_TARGET_KEY, String(server.dailyMinutes));
    return;
  }
  const localChanged = local !== last;
  if (last === null || (!localChanged && server.dailyMinutes !== last)) {
    deps.setLocalCapacity(server.dailyMinutes);
    deps.storage.setItem(LAST_TARGET_KEY, String(server.dailyMinutes));
    return;
  }
  try {
    const response = await deps.fetch('/api/planning/store/workload-target', {
      method: 'PUT',
      headers: await deps.headers(),
      body: JSON.stringify({ dailyMinutes: local, workStart: server.workStart, workEnd: server.workEnd }),
    });
    if (response.ok) deps.storage.setItem(LAST_TARGET_KEY, String(local));
  } catch {
    // Stays unagreed; the next sync tries again.
  }
}

/** Pulls the shared store and merges it into the local view. A missing or unreadable store leaves local records as they are. */
async function pullFromServer(deps: PlanningSyncDeps): Promise<void> {
  const response = await deps.fetch('/api/planning/store', { method: 'GET' });
  if (!response.ok) return;
  const data = await response.json().catch(() => null);
  const store = data?.store;
  if (!store || typeof store !== 'object') return;
  const pending = readPending(deps.storage);
  await reconcileWorkloadTarget(deps, store.workloadTarget ?? null);
  const local = deps.resources();
  deps.replaceDependencies(mergeById(deps.dependencies(), Object.values(store.dependencies || {}) as ActivityDependency[], idsOf(pending, 'dependency')));
  deps.replaceResources({
    resources: mergeById(local.resources, Object.values(store.resources || {}) as Resource[], idsOf(pending, 'resource')),
    assignments: mergeById(local.assignments, Object.values(store.assignments || {}) as ResourceAssignment[], idsOf(pending, 'assignment')),
  });
}

/** Replaces the server's derived habit occupancy with the current habit definitions. */
const HABIT_REVISION_KEY = 'regimen_habit_occupancy_revision_v1';
const HABIT_IDS_KEY = 'regimen_habit_occupancy_synced_ids_v1';

const readStoredJson = <T,>(storage: Pick<Storage, 'getItem'>, key: string, fallback: T): T => {
  try {
    const raw = storage.getItem(key);
    return raw == null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
};

/**
 * Sends the full derived habit set with the revision this client last saw and the ids it intentionally
 * removed since its last successful sync. The server refuses any snapshot that would drop a stored record
 * not named in removeIds, so an incomplete or empty local state cannot erase occupancy. A stale revision
 * is retried once with the server's current revision; every other refusal or failure keeps the last
 * confirmed state and is retried on the next sync.
 */
/**
 * Resources and assignments are edited in the browser. Migration is insert-only, so later edits are
 * pushed with explicit upserts. Each record is validated by the server; a refusal leaves it for the next sync.
 */
async function pushResourceEdits(deps: PlanningSyncDeps): Promise<void> {
  const { resources, assignments } = deps.resources();
  for (const resource of resources) {
    await deps.fetch(`/api/planning/store/resources/${encodeURIComponent(resource.id)}`, {
      method: 'PUT',
      headers: await deps.headers(),
      body: JSON.stringify(resource),
    });
  }
  for (const assignment of assignments) {
    await deps.fetch(`/api/planning/store/assignments/${encodeURIComponent(assignment.id)}`, {
      method: 'PUT',
      headers: await deps.headers(),
      body: JSON.stringify(assignment),
    });
  }
}

async function syncHabitOccupancy(deps: PlanningSyncDeps): Promise<void> {
  if (!deps.habits) return;
  const { records } = habitOccupancyRecords(deps.habits());
  const current = new Set(records.map((r) => r.id));
  const previouslySynced = readStoredJson<string[]>(deps.storage, HABIT_IDS_KEY, []);
  const removeIds = previouslySynced.filter((id) => !current.has(id));
  let baseRevision = readStoredJson<number | null>(deps.storage, HABIT_REVISION_KEY, null);
  if (baseRevision == null) {
    const response = await deps.fetch('/api/planning/store', { headers: await deps.headers() });
    if (!response.ok) return;
    const data = (await response.json()) as { store?: { habitOccupancyRevision?: number } };
    baseRevision = data.store?.habitOccupancyRevision ?? 0;
  }
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const response = await deps.fetch('/api/planning/store/habit-occupancy', {
      method: 'PUT',
      headers: await deps.headers(),
      body: JSON.stringify({ baseRevision, records, removeIds, mode: 'snapshot' }),
    });
    const data = (await response.json().catch(() => ({}))) as { revision?: number; code?: string; currentRevision?: number };
    if (response.ok) {
      deps.storage.setItem(HABIT_REVISION_KEY, JSON.stringify(data.revision ?? baseRevision));
      deps.storage.setItem(HABIT_IDS_KEY, JSON.stringify([...current]));
      return;
    }
    if (response.status === 409 && data.code === 'REVISION_CONFLICT' && typeof data.currentRevision === 'number' && attempt === 0) {
      baseRevision = data.currentRevision;
      continue;
    }
    return;
  }
}

async function runOnce(deps: PlanningSyncDeps): Promise<SyncOutcome> {
  // 1. Retry queued removals. Only confirmed removals leave the queue; anything queued meanwhile is kept.
  const confirmed = new Set<string>();
  for (const removal of readPending(deps.storage)) {
    try {
      const response = await deps.fetch(removalPath(removal), { method: 'DELETE', headers: await deps.headers() });
      if (response.ok) confirmed.add(`${removal.kind}:${removal.id}`);
    } catch {
      // Stays queued for the next sync.
    }
  }
  writePending(deps.storage, readPending(deps.storage).filter((p) => !confirmed.has(`${p.kind}:${p.id}`)));

  // 2. Idempotent migration of the current local records.
  try {
    const response = await deps.fetch('/api/planning/store/migrate', {
      method: 'POST',
      headers: await deps.headers(),
      body: JSON.stringify(buildMigrationPayload(deps)),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return { status: 'refused', error: data.error || `Migration refused (${response.status}).` };
    deps.storage.setItem(LAST_SYNC_KEY, new Date().toISOString());
    try { await pullFromServer(deps); } catch { /* a failed pull leaves the local view unchanged */ }
    try { await pushResourceEdits(deps); } catch { /* retried on the next sync */ }
    try { await syncHabitOccupancy(deps); } catch { /* occupancy is retried on the next sync */ }
    return { status: 'synced', report: data.report as MigrationReport, removalsPending: readPending(deps.storage).length };
  } catch (error) {
    return { status: 'unavailable', error: error instanceof Error ? error.message : 'Planning store is unreachable.' };
  }
}

let running: Promise<SyncOutcome> | null = null;
let rerunRequested = false;

/**
 * Runs one sync. Calls that arrive while a sync is running share its result, and one more pass
 * follows so that changes made mid-sync are not left behind.
 */
export const syncPlanningStore = (deps: PlanningSyncDeps = browserDeps()): Promise<SyncOutcome> => {
  if (running) {
    rerunRequested = true;
    return running;
  }
  running = (async () => {
    let outcome: SyncOutcome;
    do {
      rerunRequested = false;
      outcome = await runOnce(deps);
    } while (rerunRequested);
    return outcome;
  })().finally(() => {
    running = null;
  });
  return running;
};

/** Browser implementation: the real local records, the real local-token headers and window.fetch. */
export const browserDeps = (): PlanningSyncDeps => ({
  storage: window.localStorage,
  fetch: (input, init) => fetch(input, init),
  headers: decisionHeaders,
  dependencies: loadDependencies,
  resources: loadResourceState,
  replaceDependencies,
  replaceResources: replaceResourceState,
  setLocalCapacity: (minutes) => writeLocalCapacity(window.localStorage, minutes),
  habits: () => {
    try { return JSON.parse(window.localStorage.getItem(HABITS_KEY) || '[]'); } catch { return []; }
  },
});

export const lastSyncedAt = (storage: PlanningSyncDeps['storage'] = window.localStorage): string | null => storage.getItem(LAST_SYNC_KEY);
