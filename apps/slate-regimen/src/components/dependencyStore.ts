import { useCallback, useEffect, useState } from 'react';
import { ActivityDependency, DependencyType, LinkCheck, validateLink, validateLinkUpdate } from '../core/activityDependencies';
import { enqueueRemoval, syncPlanningStore } from './planningStoreSync';

/**
 * Persistent authority for activity relationships. Stored locally in this browser profile
 * under one key; records carry stable identifiers so later sync can reference them.
 * Local-only: relationships are not shared across devices or with the hosted scheduler yet.
 */
export const DEPENDENCY_KEY = 'regimen_activity_dependencies_v1';
const CHANGED_EVENT = 'regimen-dependencies-changed';

const isLink = (value: unknown): value is ActivityDependency => {
  const v = value as ActivityDependency;
  return !!v && typeof v.id === 'string' && typeof v.fromId === 'string' && typeof v.toId === 'string'
    && ['FS', 'SS', 'FF', 'SF'].includes(v.type) && Number.isInteger(v.lagMinutes);
};

export const loadDependencies = (): ActivityDependency[] => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(DEPENDENCY_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter(isLink) : [];
  } catch {
    return [];
  }
};

const save = (links: ActivityDependency[]) => {
  window.localStorage.setItem(DEPENDENCY_KEY, JSON.stringify(links));
  window.dispatchEvent(new Event(CHANGED_EVENT));
};

/** Replaces the whole local list (used when merging the shared store). Invalid entries are dropped. */
export const replaceDependencies = (links: ActivityDependency[]) => {
  save(links.filter(isLink));
};

const newId = () => `dep-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

/** Live links with add and remove. Every add passes through validateLink. */
export const useActivityDependencies = (knownIds: Set<string>) => {
  const [links, setLinks] = useState<ActivityDependency[]>(() => loadDependencies());

  useEffect(() => {
    void syncPlanningStore();
    const refresh = () => setLinks(loadDependencies());
    window.addEventListener(CHANGED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(CHANGED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const add = useCallback((fromId: string, toId: string, type: DependencyType, lagMinutes: number): LinkCheck => {
    const current = loadDependencies();
    const check = validateLink(current, { fromId, toId, type, lagMinutes }, knownIds);
    if (!check.ok) return check;
    save([...current, { id: newId(), fromId, toId, type, lagMinutes }]);
    void syncPlanningStore();
    return check;
  }, [knownIds]);

  const remove = useCallback((id: string) => {
    enqueueRemoval({ kind: 'dependency', id });
    save(loadDependencies().filter((link) => link.id !== id));
    void syncPlanningStore();
  }, []);

  /** Changes the type and lag of an existing link. The endpoints stay fixed; the same validateLink rules apply, checked against the other links. */
  const update = useCallback((id: string, type: DependencyType, lagMinutes: number): LinkCheck => {
    const current = loadDependencies();
    const check = validateLinkUpdate(current, id, type, lagMinutes, knownIds);
    if (!check.ok) return check;
    save(current.map((link) => (link.id === id ? { ...link, type, lagMinutes } : link)));
    void syncPlanningStore();
    return check;
  }, [knownIds]);

  return { links, add, remove, update };
};
