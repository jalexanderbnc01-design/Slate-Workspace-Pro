import React, { useMemo, useState } from 'react';
import { DailyContext } from '../hooks/useSlateDailyContext';
import { TimelineRow } from './WorkflowTimelineView';
import { durationMinutes } from '../core/activityInspector';
import {
  ActivityLike,
  CATEGORY_LABEL,
  ResourceAssignment,
  ResourceCategory,
  ResourceSummary,
  ResourceUnit,
  resourceWarnings,
  summarizeResources,
  unassignedActivities,
  unitFor,
} from '../core/resourceModel';
import { useResourceState } from './resourceStore';
import { Button } from './regimen-ui';
import './planningViews.css';

export interface PlanningResourcesProps {
  selectedDate: string;
  dailyContext: DailyContext | null;
  /** Every activity in the planning workspace. Resources are assigned only to Slate tasks and habits. */
  activities: TimelineRow[];
}

const HORIZON_DAYS = 7;
const CATEGORY_OPTIONS = Object.keys(CATEGORY_LABEL) as ResourceCategory[];

const addDays = (date: string, days: number) => {
  const d = new Date(`${date}T12:00:00`);
  d.setDate(d.getDate() + days);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
};
const dayLabel = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });
const hours = (minutes: number) => (minutes >= 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : `${minutes}m`);
const amount = (value: number, unit: ResourceUnit) => (unit === 'minutes' ? hours(value) : `${value} units`);

export const PlanningResources: React.FC<PlanningResourcesProps> = ({ selectedDate, dailyContext, activities }) => {
  const activityLikes: ActivityLike[] = useMemo(
    () => activities.map((row) => ({ id: row.id, title: row.title, kind: row.kind, status: row.status, start: row.start, durationMinutes: durationMinutes(row) })),
    [activities],
  );
  const store = useResourceState(activityLikes);
  const dates = useMemo(() => Array.from({ length: HORIZON_DAYS }, (_, i) => addDays(selectedDate, i)), [selectedDate]);
  const summaries = useMemo(() => summarizeResources(store.resources, store.assignments, activityLikes, dates), [store.resources, store.assignments, activityLikes, dates]);
  const warnings = useMemo(() => resourceWarnings(summaries), [summaries]);
  const unassigned = useMemo(() => unassignedActivities(activityLikes, store.assignments), [activityLikes, store.assignments]);
  const [selectedResourceId, setSelectedResourceId] = useState<string | null>(null);
  const selected = summaries.find((s) => s.resource.id === selectedResourceId) || null;

  // Canonical capacity for the selected day: target, scheduled effort, utilization, remaining, occupied, coverage.
  const target = dailyContext?.capacity.workloadTargetMinutes ?? 0;
  const dayRows = activities.filter((row) => row.start.slice(0, 10) === selectedDate);
  const scheduledEffort = dayRows.filter((row) => (row.kind === 'task' || row.kind === 'habit') && row.status !== 'unscheduled').reduce((sum, row) => sum + (durationMinutes(row) ?? 0), 0);
  const occupied = dayRows.filter((row) => row.kind === 'calendar' && !row.allDay).reduce((sum, row) => sum + (durationMinutes(row) ?? 0), 0);
  const missingCoverage = activities.filter((row) => (row.kind === 'task' || row.kind === 'habit') && row.status !== 'unscheduled' && durationMinutes(row) == null).length;
  const utilization = target ? Math.round((scheduledEffort / target) * 100) : null;

  return (
    <section className="planningView planningResources" aria-label="Resources">
      <header className="planningViewHead">
        <div>
          <span className="planningViewEyebrow">Resources</span>
          <h3>Capacity and allocation</h3>
        </div>
        <dl className="planningViewStats">
          <div><dt>Resources</dt><dd>{store.resources.length}</dd></div>
          <div><dt>Overallocated</dt><dd>{summaries.filter((s) => s.overloadDays.length).length}</dd></div>
          <div><dt>Unassigned</dt><dd>{unassigned.length}</dd></div>
        </dl>
      </header>

      <div className="planningResourcesCapacity" aria-label="Capacity summary">
        <dl className="planningInspectorList">
          <div><dt>Workload target</dt><dd>{target ? hours(target) : 'Not set'}</dd></div>
          <div><dt>Scheduled effort</dt><dd>{hours(scheduledEffort)}</dd></div>
          <div><dt>Utilization</dt><dd>{utilization == null ? 'No target' : `${utilization}%`}</dd></div>
          <div><dt>Remaining</dt><dd>{target ? hours(Math.max(0, target - scheduledEffort)) : '—'}</dd></div>
          <div><dt>Calendar occupied</dt><dd>{hours(occupied)}</dd></div>
          <div><dt>Data coverage</dt><dd>{missingCoverage ? `${missingCoverage} without duration (not counted as zero)` : 'Complete'}</dd></div>
        </dl>
      </div>

      {store.resources.length === 0 ? (
        <div className="wsState">
          <strong>No resources yet</strong>
          Add a resource you actually have (your time, a person, an AI agent, a computer, equipment or a software seat). Nothing is created for you.
        </div>
      ) : (
        <div className="wsTable planningViewTable planningResourceGrid" role="table" aria-label="Allocation by resource">
          <div className="planningViewRow planningViewRow-head" role="row">
            <span role="columnheader">Resource</span>
            {dates.map((date) => <span key={date} role="columnheader">{dayLabel(date)}</span>)}
          </div>
          {summaries.map((summary) => (
            <button
              key={summary.resource.id}
              type="button"
              role="row"
              className={`planningViewRow planningResourceRow ${selectedResourceId === summary.resource.id ? 'selected' : ''}`}
              onClick={() => setSelectedResourceId(summary.resource.id)}
              aria-pressed={selectedResourceId === summary.resource.id}
            >
              <span role="cell" className="planningViewTitle">
                {summary.resource.name}
                <small>{CATEGORY_LABEL[summary.resource.category]} · {amount(summary.resource.dailyCapacity, unitFor(summary.resource))}/day</small>
              </span>
              {summary.days.map((day) => {
                const pct = Math.min(100, (day.load / Math.max(1, day.capacity)) * 100);
                return (
                  <span key={day.date} role="cell" className={`planningResourceCell ${day.overloaded ? 'over' : ''}`} title={`${day.load} of ${day.capacity}`}>
                    <i style={{ width: `${pct}%` }} />
                    <b>{day.load ? amount(day.load, unitFor(summary.resource)) : '—'}</b>
                  </span>
                );
              })}
            </button>
          ))}
        </div>
      )}

      {warnings.length > 0 && (
        <ul className="planningResourceWarnings" aria-label="Resource conflict warnings">
          {warnings.map((warning, index) => <li key={`${warning.resourceId}-${index}`}>{warning.message}</li>)}
        </ul>
      )}

      <ResourceInspector
        selected={selected}
        assignments={store.assignments}
        activities={activityLikes}
        unassigned={unassigned}
        onAssign={store.assign}
        onUnassign={store.unassign}
        onRemove={(id) => { store.removeResource(id); setSelectedResourceId(null); }}
      />

      <AddResourceForm onAdd={store.addResource} />
    </section>
  );
};

const ResourceInspector: React.FC<{
  selected: ResourceSummary | null;
  assignments: ResourceAssignment[];
  activities: ActivityLike[];
  unassigned: ActivityLike[];
  onAssign: (resourceId: string, activityId: string, units?: number) => string | null;
  onUnassign: (assignmentId: string) => void;
  onRemove: (resourceId: string) => void;
}> = ({ selected, assignments, activities, unassigned, onAssign, onUnassign, onRemove }) => {
  const [activityId, setActivityId] = useState('');
  const [units, setUnits] = useState('1');
  const [error, setError] = useState<string | null>(null);
  if (!selected) return <p className="planningInspectorMuted">Select a resource to see its assignments and availability.</p>;

  const resource = selected.resource;
  const unit = unitFor(resource);
  const mine = assignments.filter((a) => a.resourceId === resource.id);
  const label = (id: string) => activities.find((a) => a.id === id)?.title || 'Removed activity';

  return (
    <aside className="planningResourceInspector" aria-label="Resource inspector">
      <header>
        <span className="planningViewEyebrow">{CATEGORY_LABEL[resource.category]}</span>
        <h4>{resource.name}</h4>
        <p className="planningInspectorMuted">Measured in {unit === 'minutes' ? 'minutes' : 'units'}. Capacity {amount(resource.dailyCapacity, unit)} per day.</p>
      </header>
      <dl className="planningInspectorList">
        <div><dt>Scheduled in period</dt><dd>{amount(selected.loadTotal, unit)}</dd></div>
        <div><dt>Remaining</dt><dd>{amount(selected.remaining, unit)}</dd></div>
        <div><dt>Overallocated days</dt><dd>{selected.overloadDays.length}</dd></div>
        <div><dt>Assigned</dt><dd>{selected.assignedCount}</dd></div>
      </dl>
      <ul className="planningResourceAssigned" aria-label="Assigned activities">
        {mine.length === 0 && <li className="planningInspectorMuted">No activities assigned.</li>}
        {mine.map((a) => (
          <li key={a.id}>
            <span>{label(a.activityId)}</span>
            <button type="button" className="wsButton ghost" onClick={() => onUnassign(a.id)} aria-label={`Unassign ${label(a.activityId)}`}>Remove</button>
          </li>
        ))}
      </ul>
      {unassigned.length > 0 && (
        <div className="planningInspectorForm">
          <select value={activityId} onChange={(e) => setActivityId(e.target.value)} aria-label="Activity to assign">
            <option value="">Choose unassigned activity…</option>
            {unassigned.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
          </select>
          {unit === 'units' && (
            <input type="number" min={1} step={1} value={units} onChange={(e) => setUnits(e.target.value)} aria-label="Units per day" />
          )}
          <Button variant="secondary" size="sm" disabled={!activityId} onClick={() => {
            const result = onAssign(resource.id, activityId, unit === 'units' ? Number(units) : undefined);
            setError(result);
            if (!result) setActivityId('');
          }}>Assign</Button>
          {error && <p className="planningInspectorError" role="alert">{error}</p>}
        </div>
      )}
      <Button variant="danger" size="sm" onClick={() => onRemove(resource.id)}>Delete resource</Button>
    </aside>
  );
};

const AddResourceForm: React.FC<{ onAdd: (input: { name: string; category: ResourceCategory; unit?: ResourceUnit; dailyCapacity: number }) => string | null }> = ({ onAdd }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ResourceCategory>('personal');
  const [unit, setUnit] = useState<ResourceUnit>('minutes');
  const [capacity, setCapacity] = useState('240');
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    const result = onAdd({ name, category, unit: category === 'user-defined' ? unit : undefined, dailyCapacity: Number(capacity) });
    setError(result);
    if (!result) { setName(''); }
  };

  return (
    <form className="planningResourceAdd" onSubmit={(e) => { e.preventDefault(); submit(); }} aria-label="Add resource">
      <h4>Add a resource</h4>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" aria-label="Resource name" />
      <select value={category} onChange={(e) => setCategory(e.target.value as ResourceCategory)} aria-label="Resource category">
        {CATEGORY_OPTIONS.map((key) => <option key={key} value={key}>{CATEGORY_LABEL[key]}</option>)}
      </select>
      {category === 'user-defined' && (
        <select value={unit} onChange={(e) => setUnit(e.target.value as ResourceUnit)} aria-label="Unit">
          <option value="minutes">Minutes</option>
          <option value="units">Units</option>
        </select>
      )}
      <input type="number" min={1} value={capacity} onChange={(e) => setCapacity(e.target.value)} aria-label={unitFor({ category, unit }) === 'minutes' ? 'Minutes available per day' : 'Units available per day'} />
      <Button variant="primary" size="sm" type="submit">Add resource</Button>
      {error && <p className="planningInspectorError" role="alert">{error}</p>}
    </form>
  );
};
