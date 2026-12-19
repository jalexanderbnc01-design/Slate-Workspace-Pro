/**
 * Activity relationships for Phase 14. Pure logic only: validation, and a critical path
 * pass over the four standard link types with lag. Persistence lives in dependencyStore.ts.
 */

export type DependencyType = 'FS' | 'SS' | 'FF' | 'SF';

export interface ActivityDependency {
  /** Stable identifier, generated once when the link is created. */
  id: string;
  fromId: string;
  toId: string;
  type: DependencyType;
  lagMinutes: number;
}

export interface SchedulableActivity {
  id: string;
  /** ISO date-time, or a YYYY-MM-DD all-day key. */
  start: string;
  durationMinutes: number | null;
}

export const DEPENDENCY_TYPE_LABEL: Record<DependencyType, string> = {
  FS: 'Finish → Start',
  SS: 'Start → Start',
  FF: 'Finish → Finish',
  SF: 'Start → Finish',
};

const MINUTE = 60_000;

const toMs = (value: string): number | null => {
  const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (day) return new Date(Number(day[1]), Number(day[2]) - 1, Number(day[3])).getTime();
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? null : parsed;
};

export type LinkCheck =
  | { ok: true }
  | { ok: false; reason: 'self' | 'duplicate' | 'cycle' | 'broken' | 'lag' };

export const LINK_REASON: Record<Exclude<LinkCheck, { ok: true }>['reason'], string> = {
  self: 'An activity cannot depend on itself.',
  duplicate: 'This relationship already exists.',
  cycle: 'This link would create a circular dependency.',
  broken: 'One of the activities no longer exists in the planner.',
  lag: 'Lag must be a whole number of minutes.',
};

/** True when `target` is reachable from `origin` following existing links forward. */
const reachable = (links: ActivityDependency[], origin: string, target: string): boolean => {
  const next = new Map<string, string[]>();
  links.forEach((link) => next.set(link.fromId, [...(next.get(link.fromId) || []), link.toId]));
  const seen = new Set<string>([origin]);
  const stack = [origin];
  while (stack.length) {
    const current = stack.pop()!;
    if (current === target) return true;
    (next.get(current) || []).forEach((id) => {
      if (!seen.has(id)) { seen.add(id); stack.push(id); }
    });
  }
  return false;
};

/** Validates a candidate link before it is stored. Checks are ordered: the first failure wins. */
/** Checks a type/lag change to an existing link. Endpoints stay fixed; the other links are the context. */
export const validateLinkUpdate = (
  links: ActivityDependency[],
  id: string,
  type: ActivityDependency['type'],
  lagMinutes: number,
  knownIds: Set<string>,
): LinkCheck => {
  const existing = links.find((link) => link.id === id);
  if (!existing) return { ok: false, reason: 'broken' };
  return validateLink(links.filter((link) => link.id !== id), { fromId: existing.fromId, toId: existing.toId, type, lagMinutes }, knownIds);
};

export const validateLink = (
  links: ActivityDependency[],
  candidate: Omit<ActivityDependency, 'id'>,
  knownIds: Set<string>,
): LinkCheck => {
  if (!Number.isInteger(candidate.lagMinutes)) return { ok: false, reason: 'lag' };
  if (candidate.fromId === candidate.toId) return { ok: false, reason: 'self' };
  if (!knownIds.has(candidate.fromId) || !knownIds.has(candidate.toId)) return { ok: false, reason: 'broken' };
  if (links.some((link) => link.fromId === candidate.fromId && link.toId === candidate.toId && link.type === candidate.type)) {
    return { ok: false, reason: 'duplicate' };
  }
  if (reachable(links, candidate.toId, candidate.fromId)) return { ok: false, reason: 'cycle' };
  return { ok: true };
};

/** Links that point at an activity that is no longer present. Shown in Diagnostics, never silently used. */
export const brokenLinks = (links: ActivityDependency[], knownIds: Set<string>): ActivityDependency[] =>
  links.filter((link) => !knownIds.has(link.fromId) || !knownIds.has(link.toId));

export type CriticalPathResult =
  | { status: 'incomplete'; missing: string[] }
  | { status: 'ok'; critical: string[]; slackMinutes: Record<string, number>; projectEnd: number };

/**
 * Forward and backward pass over the link graph. Returns the activities with zero slack.
 * Incomplete when any linked activity lacks a valid start or duration: the spec forbids
 * guessing, so no activity is marked critical in that case.
 */
export const criticalPath = (activities: SchedulableActivity[], links: ActivityDependency[]): CriticalPathResult => {
  const linkedIds = new Set(links.flatMap((link) => [link.fromId, link.toId]));
  const byId = new Map(activities.map((a) => [a.id, a]));
  const missing = [...linkedIds].filter((id) => {
    const a = byId.get(id);
    return !a || toMs(a.start) === null || a.durationMinutes == null || a.durationMinutes < 0;
  });
  if (missing.length) return { status: 'incomplete', missing };
  if (!links.length) return { status: 'ok', critical: [], slackMinutes: {}, projectEnd: 0 };

  const dur = new Map<string, number>();
  const ownStart = new Map<string, number>();
  linkedIds.forEach((id) => {
    const a = byId.get(id)!;
    dur.set(id, a.durationMinutes! * MINUTE);
    ownStart.set(id, toMs(a.start)!);
  });

  // Kahn topological order; a cycle here means stored data bypassed validation.
  const indegree = new Map<string, number>([...linkedIds].map((id) => [id, 0]));
  links.forEach((link) => indegree.set(link.toId, (indegree.get(link.toId) || 0) + 1));
  const queue = [...linkedIds].filter((id) => indegree.get(id) === 0);
  const order: string[] = [];
  while (queue.length) {
    const id = queue.shift()!;
    order.push(id);
    links.filter((link) => link.fromId === id).forEach((link) => {
      indegree.set(link.toId, indegree.get(link.toId)! - 1);
      if (indegree.get(link.toId) === 0) queue.push(link.toId);
    });
  }
  if (order.length !== linkedIds.size) return { status: 'incomplete', missing: [...linkedIds] };

  const lag = (link: ActivityDependency) => link.lagMinutes * MINUTE;
  const es = new Map<string, number>(ownStart);
  order.forEach((id) => {
    links.filter((link) => link.toId === id).forEach((link) => {
      const f = link.fromId;
      const candidate = (() => {
        switch (link.type) {
          case 'FS': return es.get(f)! + dur.get(f)! + lag(link);
          case 'SS': return es.get(f)! + lag(link);
          case 'FF': return es.get(f)! + dur.get(f)! + lag(link) - dur.get(id)!;
          case 'SF': return es.get(f)! + lag(link) - dur.get(id)!;
        }
      })();
      es.set(id, Math.max(es.get(id)!, candidate));
    });
  });
  const ef = (id: string) => es.get(id)! + dur.get(id)!;
  const projectEnd = Math.max(...[...linkedIds].map(ef));

  // Latest finish, from the end backward. Each link bounds its predecessor.
  const lf = new Map<string, number>([...linkedIds].map((id) => [id, projectEnd]));
  [...order].reverse().forEach((id) => {
    links.filter((link) => link.fromId === id).forEach((link) => {
      const t = link.toId;
      // Latest finish of the predecessor permitted by each successor's latest start or finish.
      const bound = (() => {
        switch (link.type) {
          case 'FS': return lf.get(t)! - dur.get(t)! - lag(link);
          case 'SS': return lf.get(t)! - dur.get(t)! - lag(link) + dur.get(id)!;
          case 'FF': return lf.get(t)! - lag(link);
          case 'SF': return lf.get(t)! - lag(link) + dur.get(id)!;
        }
      })();
      lf.set(id, Math.min(lf.get(id)!, bound));
    });
  });

  const slackMinutes: Record<string, number> = {};
  const critical: string[] = [];
  linkedIds.forEach((id) => {
    const latestStart = lf.get(id)! - dur.get(id)!;
    const slack = Math.round((latestStart - es.get(id)!) / MINUTE);
    slackMinutes[id] = slack;
    if (slack <= 0) critical.push(id);
  });
  return { status: 'ok', critical: critical.sort(), slackMinutes, projectEnd };
};
