/**
 * Phase 16 resource model. Pure rules: resource records, assignments, per-day load and
 * overallocation. Nothing here is invented: a resource exists only when the user creates it.
 *
 * Measurement rules:
 * - Time resources (personal time, people, AI agents, computers) are measured in minutes.
 *   An assignment's demand is the activity's duration.
 * - Count resources (equipment, software seats) are measured in units. An assignment's demand
 *   is a unit count (default 1) for each day the activity is scheduled. Units are not minutes
 *   and are never added to time loads.
 * - Load is attributed to the day an activity starts. Overlapping multi-day activities are not
 *   split across days in this phase.
 */

export type ResourceCategory = 'personal' | 'human' | 'ai-agent' | 'computer' | 'equipment' | 'software' | 'user-defined';
export type ResourceUnit = 'minutes' | 'units';

export const CATEGORY_LABEL: Record<ResourceCategory, string> = {
  personal: 'Personal time',
  human: 'Person',
  'ai-agent': 'AI agent',
  computer: 'Computer',
  equipment: 'Equipment',
  software: 'Software seats',
  'user-defined': 'User-defined',
};

export const CATEGORY_UNIT: Record<Exclude<ResourceCategory, 'user-defined'>, ResourceUnit> = {
  personal: 'minutes',
  human: 'minutes',
  'ai-agent': 'minutes',
  computer: 'minutes',
  equipment: 'units',
  software: 'units',
};

export interface Resource {
  id: string;
  name: string;
  category: ResourceCategory;
  unit: ResourceUnit;
  /** Available minutes per day (time) or concurrent units per day (count). */
  dailyCapacity: number;
  createdAt: string;
}

export interface ResourceAssignment {
  id: string;
  resourceId: string;
  activityId: string;
  /** Unit count per scheduled day. Only used by count resources. Defaults to 1. */
  units?: number;
}

export interface ActivityLike {
  id: string;
  title: string;
  kind: string;
  status: string;
  start: string;
  /** Minutes from core/activityDuration; null when missing. */
  durationMinutes: number | null;
}

export interface DayUsage {
  date: string;
  load: number;
  capacity: number;
  overloaded: boolean;
}

export interface ResourceSummary {
  resource: Resource;
  days: DayUsage[];
  capacityTotal: number;
  loadTotal: number;
  remaining: number;
  overloadDays: DayUsage[];
  assignedCount: number;
  /** Assigned activities with no usable duration. Not counted as zero load. */
  missingDuration: string[];
  /** Assigned activities without a date. Not counted in any day. */
  unscheduled: string[];
}

export interface ResourceWarning {
  resourceId: string;
  message: string;
}

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export const isResourceUnit = (unit: unknown): unit is ResourceUnit => unit === 'minutes' || unit === 'units';

/** Validate a new resource. Returns an error message, or null when it is valid. */
export const validateResource = (input: { name: string; dailyCapacity: number; category: ResourceCategory; unit?: ResourceUnit }): string | null => {
  if (!input.name.trim()) return 'Give the resource a name.';
  if (!Number.isFinite(input.dailyCapacity) || input.dailyCapacity <= 0) return 'Daily capacity must be a positive number.';
  if (input.category === 'user-defined' && !input.unit) return 'Choose minutes or units for a user-defined resource.';
  return null;
};

export const unitFor = (resource: Pick<Resource, 'category' | 'unit'>): ResourceUnit =>
  resource.category === 'user-defined' ? resource.unit : CATEGORY_UNIT[resource.category];

const isScheduled = (activity: ActivityLike) => activity.status !== 'unscheduled' && DAY_PATTERN.test(activity.start.slice(0, 10));

/** Activities a resource can be assigned to. Calendar time is occupancy, not a resource demand. */
export const isAssignable = (activity: ActivityLike) => activity.kind === 'task' || activity.kind === 'habit';

export const summarizeResource = (
  resource: Resource,
  assignments: ResourceAssignment[],
  activities: ActivityLike[],
  dates: string[],
): ResourceSummary => {
  const unit = unitFor(resource);
  const byId = new Map(activities.map((activity) => [activity.id, activity]));
  const days: Record<string, DayUsage> = Object.fromEntries(
    dates.map((date) => [date, { date, load: 0, capacity: resource.dailyCapacity, overloaded: false }]),
  );
  const missingDuration: string[] = [];
  const unscheduled: string[] = [];
  let assignedCount = 0;

  assignments
    .filter((assignment) => assignment.resourceId === resource.id)
    .forEach((assignment) => {
      const activity = byId.get(assignment.activityId);
      if (!activity) return;
      assignedCount += 1;
      if (!isScheduled(activity)) {
        unscheduled.push(activity.id);
        return;
      }
      const day = activity.start.slice(0, 10);
      if (!(day in days)) return;
      if (unit === 'minutes') {
        if (activity.durationMinutes == null || activity.durationMinutes <= 0) {
          missingDuration.push(activity.id);
          return;
        }
        days[day].load += activity.durationMinutes;
      } else {
        days[day].load += assignment.units && assignment.units > 0 ? assignment.units : 1;
      }
    });

  const list = dates.map((date) => {
    const usage = days[date];
    usage.overloaded = usage.load > usage.capacity;
    return usage;
  });
  const capacityTotal = resource.dailyCapacity * dates.length;
  const loadTotal = list.reduce((sum, day) => sum + day.load, 0);
  return {
    resource,
    days: list,
    capacityTotal,
    loadTotal,
    remaining: Math.max(0, capacityTotal - loadTotal),
    overloadDays: list.filter((day) => day.overloaded),
    assignedCount,
    missingDuration,
    unscheduled,
  };
};

export const summarizeResources = (
  resources: Resource[],
  assignments: ResourceAssignment[],
  activities: ActivityLike[],
  dates: string[],
): ResourceSummary[] => resources.map((resource) => summarizeResource(resource, assignments, activities, dates));

/** Human-readable warnings for overloaded days and activities whose duration is missing. */
export const resourceWarnings = (summaries: ResourceSummary[]): ResourceWarning[] => {
  const warnings: ResourceWarning[] = [];
  summaries.forEach((summary) => {
    const suffix = unitFor(summary.resource) === 'minutes' ? 'min' : 'units';
    summary.overloadDays.forEach((day) => {
      warnings.push({
        resourceId: summary.resource.id,
        message: `${summary.resource.name} is overallocated on ${day.date}: ${day.load} of ${day.capacity} ${suffix}.`,
      });
    });
    if (summary.missingDuration.length) {
      warnings.push({
        resourceId: summary.resource.id,
        message: `${summary.missingDuration.length} assigned activit${summary.missingDuration.length === 1 ? 'y has' : 'ies have'} no duration and ${summary.missingDuration.length === 1 ? 'is' : 'are'} not counted.`,
      });
    }
  });
  return warnings;
};

/** Assignable activities that no resource is assigned to. */
export const unassignedActivities = (activities: ActivityLike[], assignments: ResourceAssignment[]): ActivityLike[] => {
  const assigned = new Set(assignments.map((assignment) => assignment.activityId));
  return activities.filter((activity) => isAssignable(activity) && !assigned.has(activity.id));
};

/** Ensure a user-supplied assignment points at a real resource and a new activity pairing. */
export const validateAssignment = (
  input: { resourceId: string; activityId: string },
  resources: Resource[],
  assignments: ResourceAssignment[],
  activities: ActivityLike[],
): string | null => {
  if (!resources.some((resource) => resource.id === input.resourceId)) return 'That resource no longer exists.';
  const activity = activities.find((item) => item.id === input.activityId);
  if (!activity) return 'That activity is not in this planning view.';
  if (!isAssignable(activity)) return 'Only Slate tasks and habits can be assigned to resources.';
  if (assignments.some((item) => item.resourceId === input.resourceId && item.activityId === input.activityId)) return 'This activity is already assigned to that resource.';
  return null;
};
