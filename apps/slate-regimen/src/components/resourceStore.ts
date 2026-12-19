import { useCallback, useEffect, useState } from 'react';
import { Resource, ResourceAssignment, ResourceCategory, ResourceUnit, unitFor, validateAssignment, validateResource } from '../core/resourceModel';
import type { ActivityLike } from '../core/resourceModel';
import { enqueueRemoval, syncPlanningStore } from './planningStoreSync';

/**
 * Persistent authority for resources and their assignments. Local to this browser profile under
 * one key, mirroring the dependency store. Local-only: not shared across devices yet. Migrate to
 * the shared Slate authority before production, preserving existing records.
 */
export const RESOURCE_KEY = 'regimen_planning_resources_v1';
const CHANGED_EVENT = 'regimen-resources-changed';

export interface ResourceState {
  resources: Resource[];
  assignments: ResourceAssignment[];
}

const EMPTY: ResourceState = { resources: [], assignments: [] };
const CATEGORIES: ResourceCategory[] = ['personal', 'human', 'ai-agent', 'computer', 'equipment', 'software', 'user-defined'];
const UNITS: ResourceUnit[] = ['minutes', 'units'];

const isResource = (value: unknown): value is Resource => {
  const v = value as Resource;
  return !!v && typeof v.id === 'string' && typeof v.name === 'string' && CATEGORIES.includes(v.category)
    && UNITS.includes(v.unit) && Number.isFinite(v.dailyCapacity) && v.dailyCapacity > 0;
};

const isAssignment = (value: unknown): value is ResourceAssignment => {
  const v = value as ResourceAssignment;
  return !!v && typeof v.id === 'string' && typeof v.resourceId === 'string' && typeof v.activityId === 'string';
};

export const loadResourceState = (): ResourceState => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(RESOURCE_KEY) || 'null');
    if (!parsed || typeof parsed !== 'object') return EMPTY;
    const resources = Array.isArray(parsed.resources) ? parsed.resources.filter(isResource) : [];
    const ids = new Set(resources.map((r: Resource) => r.id));
    const assignments = Array.isArray(parsed.assignments) ? parsed.assignments.filter(isAssignment).filter((a: ResourceAssignment) => ids.has(a.resourceId)) : [];
    return { resources, assignments };
  } catch {
    return EMPTY;
  }
};

const save = (state: ResourceState) => {
  window.localStorage.setItem(RESOURCE_KEY, JSON.stringify(state));
  window.dispatchEvent(new Event(CHANGED_EVENT));
};

/** Replaces the local resource state (used when merging the shared store). Invalid entries are dropped. */
export const replaceResourceState = (state: ResourceState) => {
  const resources = state.resources.filter(isResource);
  const ids = new Set(resources.map((r) => r.id));
  save({ resources, assignments: state.assignments.filter(isAssignment).filter((a) => ids.has(a.resourceId)) });
};

const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export interface ResourceInput {
  name: string;
  category: ResourceCategory;
  unit?: ResourceUnit;
  dailyCapacity: number;
}

/** Live resource state. Every write passes its validation rules first and returns an error string on failure. */
export const useResourceState = (activities: ActivityLike[]) => {
  const [state, setState] = useState<ResourceState>(() => loadResourceState());

  useEffect(() => {
    void syncPlanningStore();
    const refresh = () => setState(loadResourceState());
    window.addEventListener(CHANGED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(CHANGED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const addResource = useCallback((input: ResourceInput): string | null => {
    const error = validateResource(input);
    if (error) return error;
    const current = loadResourceState();
    const resource: Resource = {
      id: newId('res'),
      name: input.name.trim(),
      category: input.category,
      unit: input.category === 'user-defined' ? (input.unit as ResourceUnit) : unitFor({ category: input.category, unit: 'minutes' }),
      dailyCapacity: input.dailyCapacity,
      createdAt: new Date().toISOString(),
    };
    save({ resources: [...current.resources, resource], assignments: current.assignments });
    void syncPlanningStore();
    return null;
  }, []);

  const removeResource = useCallback((resourceId: string) => {
    enqueueRemoval({ kind: 'resource', id: resourceId });
    const current = loadResourceState();
    save({
      resources: current.resources.filter((r) => r.id !== resourceId),
      assignments: current.assignments.filter((a) => a.resourceId !== resourceId),
    });
    void syncPlanningStore();
  }, []);

  const assign = useCallback((resourceId: string, activityId: string, units?: number): string | null => {
    const current = loadResourceState();
    const error = validateAssignment({ resourceId, activityId }, current.resources, current.assignments, activities);
    if (error) return error;
    save({ resources: current.resources, assignments: [...current.assignments, { id: newId('asg'), resourceId, activityId, units: units && units > 0 ? units : undefined }] });
    void syncPlanningStore();
    return null;
  }, [activities]);

  const unassign = useCallback((assignmentId: string) => {
    enqueueRemoval({ kind: 'assignment', id: assignmentId });
    const current = loadResourceState();
    save({ resources: current.resources, assignments: current.assignments.filter((a) => a.id !== assignmentId) });
    void syncPlanningStore();
  }, []);

  return { ...state, addResource, removeResource, assign, unassign };
};
