import React, { useState } from 'react';
import { DailyContext } from '../hooks/useSlateDailyContext';
import { TimelineRow } from './WorkflowTimelineView';
import { ACCESS_LABEL, accessState, durationMinutes, workloadShare } from '../core/activityInspector';
import { ActivityDependency, DEPENDENCY_TYPE_LABEL, DependencyType, LINK_REASON, LinkCheck } from '../core/activityDependencies';
import { Button } from './regimen-ui';
import { CATEGORY_LABEL } from '../core/resourceModel';
import { useResourceState } from './resourceStore';
import './planningViews.css';

export interface PlanningInspectorProps {
  row: TimelineRow | null;
  dailyContext: DailyContext | null;
  onClear: () => void;
  onOpenTasks: () => void;
  /** Every activity in the planning workspace, used for relationship targets and labels. */
  allRows: TimelineRow[];
  links: ActivityDependency[];
  onAddLink: (fromId: string, toId: string, type: DependencyType, lagMinutes: number) => LinkCheck;
  onRemoveLink: (id: string) => void;
  /** Edits the type and lag of an existing link; validated like an add. */
  onUpdateLink?: (id: string, type: DependencyType, lagMinutes: number) => LinkCheck;
}

const LinkEditor: React.FC<{
  link: ActivityDependency;
  other: string;
  onSave: PlanningInspectorProps['onUpdateLink'];
  onDone: () => void;
}> = ({ link, other, onSave, onDone }) => {
  const [type, setType] = useState<DependencyType>(link.type);
  const [lag, setLag] = useState(String(link.lagMinutes));
  const [error, setError] = useState<string | null>(null);
  const save = () => {
    if (!onSave) return;
    const result = onSave(link.id, type, Number(lag));
    if (!result.ok) { setError(LINK_REASON[result.reason]); return; }
    onDone();
  };
  return (
    <div className="planningInspectorLink">
      <span>{other}</span>
      <select value={type} onChange={(event) => setType(event.target.value as DependencyType)} aria-label={`Type for link to ${other}`}>
        {(Object.keys(DEPENDENCY_TYPE_LABEL) as DependencyType[]).map((key) => <option key={key} value={key}>{DEPENDENCY_TYPE_LABEL[key]}</option>)}
      </select>
      <input type="number" step={1} value={lag} onChange={(event) => setLag(event.target.value)} aria-label={`Lag in minutes for link to ${other}`} />
      <button type="button" className="wsButton" onClick={save}>Save</button>
      <button type="button" className="wsButton ghost" onClick={onDone}>Cancel</button>
      {error && <small role="alert">{error}</small>}
    </div>
  );
};

const DependencySection: React.FC<{
  row: TimelineRow;
  allRows: TimelineRow[];
  links: ActivityDependency[];
  onAddLink: PlanningInspectorProps['onAddLink'];
  onRemoveLink: PlanningInspectorProps['onRemoveLink'];
  onUpdateLink?: PlanningInspectorProps['onUpdateLink'];
}> = ({ row, allRows, links, onAddLink, onRemoveLink, onUpdateLink }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const titleOf = (id: string) => allRows.find((r) => r.id === id)?.title || 'Missing activity';
  const incoming = links.filter((link) => link.toId === row.id);
  const outgoing = links.filter((link) => link.fromId === row.id);
  const targets = allRows.filter((r) => r.id !== row.id);
  const [target, setTarget] = useState('');
  const [type, setType] = useState<DependencyType>('FS');
  const [direction, setDirection] = useState<'before' | 'after'>('before');
  const [lag, setLag] = useState('0');
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    if (!target) { setError('Choose an activity.'); return; }
    const lagMinutes = Number(lag);
    const result = direction === 'before'
      ? onAddLink(row.id, target, type, lagMinutes)
      : onAddLink(target, row.id, type, lagMinutes);
    if (!result.ok) { setError(LINK_REASON[result.reason]); return; }
    setError(null);
    setLag('0');
    setTarget('');
  };

  const linkLine = (link: ActivityDependency, other: string) => (
    editingId === link.id && onUpdateLink ? (
      <LinkEditor key={link.id} link={link} other={other} onSave={onUpdateLink} onDone={() => setEditingId(null)} />
    ) : (
      <div key={link.id} className="planningInspectorLink">
        <span>{other}</span>
        <small>{DEPENDENCY_TYPE_LABEL[link.type]}{link.lagMinutes ? ` · lag ${link.lagMinutes}m` : ''}</small>
        {onUpdateLink && <button type="button" className="wsButton ghost" onClick={() => setEditingId(link.id)} aria-label={`Edit link to ${other}`}>Edit</button>}
        <button type="button" className="wsButton ghost" onClick={() => onRemoveLink(link.id)} aria-label={`Remove link to ${other}`}>Remove</button>
      </div>
    )
  );

  return (
    <Section title="Dependencies">
      {incoming.length + outgoing.length === 0 && <p className="planningInspectorMuted">No relationships for this activity.</p>}
      {outgoing.map((link) => linkLine(link, `Precedes ${titleOf(link.toId)}`))}
      {incoming.map((link) => linkLine(link, `Follows ${titleOf(link.fromId)}`))}
      {targets.length > 0 && (
        <div className="planningInspectorForm">
          <select value={direction} onChange={(event) => setDirection(event.target.value as 'before' | 'after')} aria-label="Direction">
            <option value="before">This precedes</option>
            <option value="after">This follows</option>
          </select>
          <select value={target} onChange={(event) => setTarget(event.target.value)} aria-label="Other activity">
            <option value="">Choose activity…</option>
            {targets.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
          </select>
          <select value={type} onChange={(event) => setType(event.target.value as DependencyType)} aria-label="Dependency type">
            {(Object.keys(DEPENDENCY_TYPE_LABEL) as DependencyType[]).map((key) => <option key={key} value={key}>{DEPENDENCY_TYPE_LABEL[key]}</option>)}
          </select>
          <input type="number" step={1} value={lag} onChange={(event) => setLag(event.target.value)} aria-label="Lag in minutes" />
          <Button variant="secondary" size="sm" onClick={submit}>Add link</Button>
          {error && <p className="planningInspectorError" role="alert">{error}</p>}
        </div>
      )}
    </Section>
  );
};

/** Read-only view of this activity's resource assignments. Assignments are edited in the Resources tab. */
const ResourcesSection: React.FC<{ activityId: string }> = ({ activityId }) => {
  const { resources, assignments } = useResourceState([]);
  const mine = assignments.filter((a) => a.activityId === activityId);
  if (mine.length === 0) {
    return <Section title="Resources"><p className="planningInspectorMuted">No resources assigned. Assign one in the Resources tab.</p></Section>;
  }
  return (
    <Section title="Resources">
      <ul className="planningInspectorLinks">
        {mine.map((a) => {
          const resource = resources.find((r) => r.id === a.resourceId);
          return <li key={a.id}>{resource ? `${resource.name} (${CATEGORY_LABEL[resource.category]})` : 'Removed resource'}</li>;
        })}
      </ul>
    </Section>
  );
};

const formatMinutes = (value: number | null) => (value == null ? '—' : value >= 60 ? `${Math.floor(value / 60)}h ${value % 60}m` : `${value}m`);
const formatWhen = (value: string) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return /T\d{2}:\d{2}/.test(value)
    ? date.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
    : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

/** A section whose data this phase does not own. Says so instead of showing empty values. */
const Unavailable: React.FC<{ text: string }> = ({ text }) => <p className="planningInspectorMuted">{text}</p>;

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="planningInspectorSection" aria-label={title}>
    <h4>{title}</h4>
    {children}
  </section>
);

export const PlanningInspector: React.FC<PlanningInspectorProps> = ({ row, dailyContext, onClear, onOpenTasks, allRows, links, onAddLink, onRemoveLink, onUpdateLink }) => {
  if (!row) {
    return (
      <div className="slateInspectorEmpty">
        <strong>Nothing selected</strong>
        <p>Select an activity in Timeline, Gantt or Roadmap to inspect its status, scheduling, workload and source.</p>
      </div>
    );
  }

  const access = accessState(row);
  const minutes = durationMinutes(row);
  const target = dailyContext?.capacity.workloadTargetMinutes ?? 0;
  const share = workloadShare(row, target);
  const unscheduled = row.status === 'unscheduled';

  return (
    <div className="planningInspector">
      <header className="planningInspectorHead">
        <span className="planningViewEyebrow">{row.kind}</span>
        <h3>{row.title}</h3>
        <span className={`planningInspectorAccess planningInspectorAccess-${access}`}>{ACCESS_LABEL[access]}</span>
      </header>

      <Section title="General">
        <dl className="planningInspectorList">
          <div><dt>Kind</dt><dd>{row.kind}</dd></div>
          <div><dt>Status</dt><dd>{row.status}</dd></div>
          <div><dt>Group</dt><dd>{row.group}</dd></div>
          <div><dt>Details</dt><dd>{row.meta}</dd></div>
        </dl>
      </Section>

      <Section title="Scheduling">
        {unscheduled ? (
          <Unavailable text="No date set. This activity stays unscheduled until it is placed in the Planner." />
        ) : (
          <dl className="planningInspectorList">
            <div><dt>Start</dt><dd>{formatWhen(row.start)}</dd></div>
            <div><dt>Finish</dt><dd>{formatWhen(row.end)}</dd></div>
            <div><dt>Duration</dt><dd>{formatMinutes(minutes)}</dd></div>
          </dl>
        )}
      </Section>

      <Section title="Priority and progress">
        <dl className="planningInspectorList">
          <div><dt>Priority</dt><dd>{row.priority || '—'}</dd></div>
          <div>
            <dt>Progress</dt>
            <dd className="planningViewProgress">
              <i style={{ width: `${Math.max(0, Math.min(100, row.progress ?? 0))}%` }} />
              <b>{row.progress == null ? '—' : `${row.progress}%`}</b>
            </dd>
          </div>
        </dl>
      </Section>

      <Section title="Workload">
        {share != null ? (
          <p className="planningInspectorValue">{share}% of the daily workload target ({formatMinutes(target)})</p>
        ) : (
          <Unavailable text={row.kind === 'calendar' ? 'Calendar time is occupancy, not workload.' : 'No workload contribution for this activity.'} />
        )}
      </Section>

      <ResourcesSection activityId={row.id} />
      <DependencySection row={row} allRows={allRows} links={links} onAddLink={onAddLink} onRemoveLink={onRemoveLink} onUpdateLink={onUpdateLink} />
      <Section title="Conflicts"><Unavailable text="Conflicts with this activity are listed in the Conflicts dock tab, with the overlap length." /></Section>
      <Section title="Notes"><Unavailable text="This record type has no notes field in Regimen." /></Section>
      <Section title="Source">
        <dl className="planningInspectorList">
          <div><dt>Source</dt><dd>{row.source}</dd></div>
          <div><dt>Record</dt><dd className="planningInspectorId">{row.id}</dd></div>
        </dl>
      </Section>
      <Section title="History"><Unavailable text="Change history is not recorded for activities yet." /></Section>
      <Section title="AI proposals"><Unavailable text="Draft placements appear in the AI Planning dock tab. Applying one requires your approval in Proposals." /></Section>

      <div className="slateInspectorActions">
        {row.kind === 'task' && access === 'editable' && <Button variant="secondary" size="sm" onClick={onOpenTasks}>Edit in Tasks</Button>}
        {access === 'locked' && <span className="planningInspectorMuted">Edit this item in its source app.</span>}
        <Button variant="ghost" size="sm" onClick={onClear}>Clear selection</Button>
      </div>
    </div>
  );
};
