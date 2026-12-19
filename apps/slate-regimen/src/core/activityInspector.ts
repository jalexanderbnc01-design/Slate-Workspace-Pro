import { classifyDuration } from './activityDuration';

/**
 * Pure rules behind the universal activity inspector. Kept free of React so the
 * classification can be regression-tested. Inputs are the timeline row shape.
 */

export type AccessState = 'editable' | 'locked' | 'read-only';

export interface InspectorRowLike {
  kind: string;
  status: string;
  locked: boolean;
  start: string;
  end: string;
  estimateMinutes?: number;
}

/**
 * Locked: a fixed record owned by another source (Calendar events, presets, money, focus, automations).
 * Read-only: business feed records that Regimen displays but does not write.
 * Editable: Slate tasks and habits, including unscheduled tasks awaiting placement.
 */
export const accessState = (row: InspectorRowLike): AccessState => {
  if (row.locked) return 'locked';
  if (row.kind === 'project') return 'read-only';
  return 'editable';
};

export const ACCESS_LABEL: Record<AccessState, string> = {
  editable: 'Editable',
  locked: 'Locked by source',
  'read-only': 'Read-only',
};

/** Minutes the activity occupies, from the shared duration classification. Null when missing. */
export const durationMinutes = (row: InspectorRowLike & { allDay?: boolean; milestone?: boolean }): number | null =>
  classifyDuration({ kind: row.kind, start: row.start, end: row.end, allDay: row.allDay, milestone: row.milestone, estimateMinutes: row.estimateMinutes }).minutes;

/**
 * Share of the daily workload target this activity contributes. Only Slate tasks and
 * habits count toward workload; calendar time is occupancy, not workload.
 */
export const workloadShare = (row: InspectorRowLike, workloadTargetMinutes: number): number | null => {
  if (row.kind !== 'task' && row.kind !== 'habit') return null;
  const minutes = durationMinutes(row);
  if (minutes == null || !workloadTargetMinutes || workloadTargetMinutes <= 0) return null;
  return Math.round((minutes / workloadTargetMinutes) * 100);
};
