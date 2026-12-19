import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { DailyContext, PLAN_APPLIED_EVENT } from '../hooks/useSlateDailyContext';
import { SegmentedControl, Button } from './regimen-ui';
import { eventsOnDay, formatMinutesHm as hm, planningWarnings } from '../core/planningWarnings';
import { ActivityDependency, brokenLinks, CriticalPathResult, DEPENDENCY_TYPE_LABEL } from '../core/activityDependencies';
import { durationMinutes } from '../core/activityInspector';
import { ActivityLike, resourceWarnings, summarizeResources, unitFor, CATEGORY_LABEL } from '../core/resourceModel';
import { buildPlacementProposal, PlacementRow } from '../core/planningProposals';
import { diagnostics, findScheduleConflicts, IntelRow, unscheduledItems } from '../core/planningIntelligence';
import { TimelineRow } from './WorkflowTimelineView';
import { useResourceState } from './resourceStore';
import { applyProposal, PlanningRefusal, rejectProposal } from './planningProposalApi';
import './planningViews.css';

/**
 * Planning intelligence dock. Only tabs backed by implemented data appear here. Activity Log,
 * a separate Navigator and a dedicated automation module are not implemented and are not listed.
 */
export type DockTab = 'overview' | 'capacity' | 'conflicts' | 'dependencies' | 'critical' | 'unscheduled' | 'resources' | 'ai' | 'approvals' | 'automation' | 'diagnostics';

export type DockTargetView = 'timeline' | 'gantt' | 'proposals' | 'resources';

const TAB_LABEL: Record<DockTab, string> = {
  overview: 'Overview',
  capacity: 'Capacity',
  conflicts: 'Conflicts',
  dependencies: 'Dependencies',
  critical: 'Critical Path',
  unscheduled: 'Unscheduled',
  resources: 'Resources',
  ai: 'AI Planning',
  approvals: 'Approvals',
  automation: 'Automation',
  diagnostics: 'Diagnostics',
};
const TAB_ORDER: DockTab[] = ['overview', 'capacity', 'conflicts', 'dependencies', 'critical', 'unscheduled', 'resources', 'ai', 'approvals', 'automation', 'diagnostics'];

const PREFS_KEY = 'regimen_planning_dock_prefs_v1';
const PLANNING_TOOL = 'regimen.planning.apply';
const RESOURCE_WINDOW_DAYS = 7;

interface DockPrefs { tab: DockTab; selectedOnly: boolean }
const DEFAULT_PREFS: DockPrefs = { tab: 'overview', selectedOnly: false };

const loadPrefs = (): DockPrefs => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(PREFS_KEY) || 'null');
    if (!parsed || !TAB_ORDER.includes(parsed.tab)) return DEFAULT_PREFS;
    return { tab: parsed.tab, selectedOnly: !!parsed.selectedOnly };
  } catch {
    return DEFAULT_PREFS;
  }
};

interface PlanningApproval {
  approvalId: string;
  status: string;
  reason?: string;
  argumentSummary?: string;
  createdAt?: number;
  expiresAt?: number;
  args?: { title?: string; changes?: unknown[] };
}

/** View of the shared approval ledger, filtered to planning proposals. Approve applies the proposal (the operator grant); Deny records a refusal. Both go through the server. */
const useApprovalLedger = () => {
  const [state, setState] = useState<{ pending: PlanningApproval[]; history: PlanningApproval[]; error: string | null; loading: boolean }>({ pending: [], history: [], error: null, loading: true });
  const refresh = useCallback(async () => {
    setState((current) => ({ ...current, loading: true }));
    try {
      const response = await fetch('/api/slate/tools/approvals');
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.error || `Ledger returned ${response.status}.`);
      const planning = (list: PlanningApproval[] = []) => list.filter((item) => (item as unknown as { toolId?: string }).toolId === PLANNING_TOOL);
      setState({
        pending: planning(data.pending),
        history: planning(data.history).slice(-20).reverse(),
        error: null,
        loading: false,
      });
    } catch (cause) {
      setState((current) => ({ ...current, error: cause instanceof Error ? cause.message : 'Ledger unavailable.', loading: false }));
    }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);
  return { ...state, refresh };
};

const formatDay = (value: string) =>
  new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });
const dayShort = (value: string) => new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });
const clock = (iso: string) => (/T(\d{2}:\d{2})/.exec(iso)?.[1] ?? '—');
const percent = (value: number | null | undefined) => (value == null ? '—' : `${Math.round(value)}%`);
const addDays = (date: string, days: number) => {
  const d = new Date(`${date.slice(0, 10)}T12:00:00`);
  d.setDate(d.getDate() + days);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
};

/** One measure, with a stacked bar. Scheduling and workload are never merged into one figure. */
const Measure: React.FC<{ label: string; description: string; value: string; segments: Array<{ key: string; width: number; className: string; caption: string }>; footnote: string }> = ({ label, description, value, segments, footnote }) => (
  <section className="plannerDockMeasure" aria-label={label}>
    <header className="plannerDockMeasureHead">
      <b>{label}</b>
      <strong>{value}</strong>
    </header>
    <p className="plannerDockMeasureDesc">{description}</p>
    <div className="plannerDockStack" role="img" aria-label={segments.map((segment) => `${segment.caption} ${Math.round(segment.width)}%`).join(', ')}>
      {segments.map((segment) => <i key={segment.key} className={segment.className} style={{ width: `${Math.min(100, Math.max(0, segment.width))}%` }} />)}
    </div>
    <small className="plannerDockFoot">{footnote}</small>
  </section>
);

const Empty: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="plannerDockEmpty">{children}</p>;

export interface PlanningDockProps {
  selectedDate: string;
  dailyContext: DailyContext | null;
  rows: TimelineRow[];
  selectedId: string | null;
  links: ActivityDependency[];
  analysis?: CriticalPathResult;
  onOpenView: (view: DockTargetView) => void;
}

export const PlanningDock: React.FC<PlanningDockProps> = ({ selectedDate, dailyContext, rows, selectedId, links, analysis, onOpenView }) => {
  const [prefs, setPrefs] = useState<DockPrefs>(() => loadPrefs());
  const setTab = (tab: DockTab) => {
    const next = { ...prefs, tab };
    setPrefs(next);
    try { window.localStorage.setItem(PREFS_KEY, JSON.stringify(next)); } catch { /* storage unavailable: keep in memory */ }
  };
  const setSelectedOnly = (selectedOnly: boolean) => {
    const next = { ...prefs, selectedOnly };
    setPrefs(next);
    try { window.localStorage.setItem(PREFS_KEY, JSON.stringify(next)); } catch { /* keep in memory */ }
  };

  const capacity = dailyContext?.capacity;
  const titleOf = useMemo(() => new Map(rows.map((row) => [row.id, row.title])), [rows]);
  const selectedRow = rows.find((row) => row.id === selectedId) || null;
  const knownIds = useMemo(() => new Set(rows.map((row) => row.id)), [rows]);

  const intel: IntelRow[] = useMemo(() => rows.map((row) => ({
    id: row.id, title: row.title, kind: row.kind, status: row.status, start: row.start, end: row.end,
    allDay: row.allDay, availability: row.availability, durationMinutes: durationMinutes(row),
  })), [rows]);
  const activityLikes: ActivityLike[] = useMemo(() => intel.map((row) => ({ id: row.id, title: row.title, kind: row.kind, status: row.status, start: row.start, durationMinutes: row.durationMinutes })), [intel]);

  const dayConflicts = useMemo(() => findScheduleConflicts(intel, selectedDate.slice(0, 10)), [intel, selectedDate]);
  const scopedConflicts = prefs.selectedOnly && selectedId ? dayConflicts.filter((c) => c.first.id === selectedId || c.second.id === selectedId) : dayConflicts;
  const dayEvents = useMemo(() => eventsOnDay(dailyContext?.events || [], selectedDate), [dailyContext, selectedDate]);
  const warnings = useMemo(() => planningWarnings({
    day: selectedDate,
    events: dailyContext?.events || [],
    capacity: capacity && capacity.workloadTargetMinutes !== undefined && capacity.scheduledEffortMinutes !== undefined && capacity.workloadOvercapacityMinutes !== undefined
      ? { workloadTargetMinutes: capacity.workloadTargetMinutes, scheduledEffortMinutes: capacity.scheduledEffortMinutes, workloadOvercapacityMinutes: capacity.workloadOvercapacityMinutes }
      : null,
  }), [capacity, dailyContext, selectedDate]);

  const store = useResourceState(activityLikes);
  const windowDates = useMemo(() => Array.from({ length: RESOURCE_WINDOW_DAYS }, (_, i) => addDays(selectedDate, i)), [selectedDate]);
  const resourceSummaries = useMemo(() => summarizeResources(store.resources, store.assignments, activityLikes, windowDates), [store.resources, store.assignments, activityLikes, windowDates]);
  const resourceWarningList = useMemo(() => resourceWarnings(resourceSummaries), [resourceSummaries]);

  const ledger = useApprovalLedger();
  const [decision, setDecision] = useState<{ busy: string | null; message: string | null; problems: string[] }>({ busy: null, message: null, problems: [] });
  const decide = async (approvalId: string, action: 'approve' | 'deny') => {
    setDecision({ busy: approvalId, message: null, problems: [] });
    try {
      if (action === 'approve') {
        const outcome = await applyProposal(approvalId);
        const applied = outcome.results.filter((r) => r.ok).length;
        if (applied > 0) window.dispatchEvent(new Event(PLAN_APPLIED_EVENT));
        setDecision({ busy: null, message: `Applied ${applied} of ${outcome.results.length} change(s).`, problems: outcome.unverified.map((u) => `Not verified: ${u.constraint}. ${u.reason}`) });
      } else {
        await rejectProposal(approvalId, 'Denied from Approvals.');
        setDecision({ busy: null, message: 'Proposal denied. Nothing was written.', problems: [] });
      }
    } catch (cause) {
      const refusal = cause instanceof PlanningRefusal ? cause : null;
      const problems = refusal ? [...refusal.reasons.map((r) => r.message), ...refusal.unverified.map((u) => `Not verified: ${u.constraint}. ${u.reason}`)] : [];
      setDecision({ busy: null, message: cause instanceof Error ? cause.message : 'The decision failed.', problems });
    }
    ledger.refresh();
  };
  const broken = useMemo(() => brokenLinks(links, knownIds), [links, knownIds]);

  const placementRows: PlacementRow[] = useMemo(() => rows.map((row) => ({
    id: row.id, title: row.title, kind: row.kind, status: row.status, start: row.start, end: row.end,
    locked: row.locked, allDay: row.allDay, durationMinutes: durationMinutes(row), priority: row.priority,
  })), [rows]);
  const preview = useMemo(() => buildPlacementProposal({ rows: placementRows, workloadTargetMinutes: capacity?.workloadTargetMinutes || 0, startDate: selectedDate.slice(0, 10) }), [placementRows, capacity, selectedDate]);

  const workWindowMinutes = Math.max(1, capacity?.schedulingWindowMinutes || 0);
  const target = Math.max(1, capacity?.workloadTargetMinutes || 0);
  const unscheduled = unscheduledItems(intel).filter((item) => !prefs.selectedOnly || !selectedId || item.row.id === selectedId);
  const criticalIds = analysis && analysis.status === 'ok' ? analysis.critical : [];
  const scopedLinks = prefs.selectedOnly && selectedId ? links.filter((l) => l.fromId === selectedId || l.toId === selectedId) : links;
  const automations = rows.filter((row) => row.kind === 'automation' && row.start.slice(0, 10) === selectedDate.slice(0, 10));
  const diag = diagnostics({
    rows: intel,
    brokenLinkCount: broken.length,
    capacityAvailable: !!capacity,
    resourceWarningCount: resourceWarningList.length,
    approvalError: ledger.error,
  });

  const tab = prefs.tab;

  return (
    <div className="plannerDock" aria-label="Planning dock">
      <div className="plannerDockTabs plannerDockTabsScroll">
        <SegmentedControl
          size="sm"
          value={tab}
          onChange={(next) => setTab(next as DockTab)}
          items={TAB_ORDER.map((key) => ({ value: key, label: TAB_LABEL[key] }))}
        />
      </div>
      <div className="plannerDockContext">
        <span>{formatDay(selectedDate)}</span>
        {selectedRow ? <span>Selected: {selectedRow.title}</span> : <span>No activity selected</span>}
        <label className="plannerDockFilter">
          <input type="checkbox" checked={prefs.selectedOnly} disabled={!selectedId} onChange={(event) => setSelectedOnly(event.target.checked)} />
          Selected activity only
        </label>
      </div>

      {tab === 'overview' && (
        <div className="plannerDockPanel">
          <dl className="plannerDockStats">
            <div><dt>Activities</dt><dd>{rows.length}</dd></div>
            <div><dt>Scheduled</dt><dd>{rows.filter((r) => r.status !== 'unscheduled').length}</dd></div>
            <div><dt>Unscheduled</dt><dd>{unscheduledItems(intel).length}</dd></div>
            <div><dt>Conflicts today</dt><dd>{dayConflicts.length}</dd></div>
            <div><dt>Dependencies</dt><dd>{links.length}</dd></div>
            <div><dt>Critical activities</dt><dd>{analysis?.status === 'ok' ? criticalIds.length : 'Not computed'}</dd></div>
            <div><dt>Overallocated resources</dt><dd>{resourceSummaries.filter((s) => s.overloadDays.length).length}</dd></div>
            <div><dt>Pending approvals</dt><dd>{ledger.loading ? '…' : ledger.pending.length}</dd></div>
          </dl>
        </div>
      )}

      {tab === 'capacity' && (
        <div className="plannerDockPanel">
          {capacity ? (
            <div className="plannerDockMeasures">
              <Measure
                label="Scheduling"
                description="Calendar time occupied inside your work window."
                value={percent(capacity.schedulingUtilizationPercent)}
                segments={[{ key: 'occupied', width: ((capacity.occupiedMinutes || 0) / workWindowMinutes) * 100, className: 'calendar', caption: 'Calendar' }]}
                footnote={`${hm(capacity.occupiedMinutes || 0)} of ${hm(capacity.schedulingWindowMinutes || 0)} work window (${capacity.workStart || '08:00'}–${capacity.workEnd || '22:00'})`}
              />
              <Measure
                label="Workload"
                description="Tasks and habits planned against your daily capacity target."
                value={percent(capacity.workloadUtilizationPercent)}
                segments={[
                  { key: 'tasks', width: (capacity.taskMinutes / target) * 100, className: 'tasks', caption: 'Tasks' },
                  { key: 'habits', width: (capacity.habitMinutes / target) * 100, className: 'habits', caption: 'Habits' },
                ]}
                footnote={`${hm(capacity.scheduledEffortMinutes ?? capacity.taskMinutes + capacity.habitMinutes)} of ${hm(capacity.workloadTargetMinutes || 0)} daily target`}
              />
              <dl className="plannerDockStats">
                <div><dt>Calendar</dt><dd>{hm(capacity.calendarMinutes)}</dd></div>
                <div><dt>Tasks</dt><dd>{hm(capacity.taskMinutes)}</dd></div>
                <div><dt>Habits</dt><dd>{hm(capacity.habitMinutes)}</dd></div>
              </dl>
            </div>
          ) : <Empty>Planner data is unavailable for this day.</Empty>}
        </div>
      )}

      {tab === 'conflicts' && (
        <div className="plannerDockPanel">
          {scopedConflicts.length === 0 && warnings.length === 0 && <Empty>No scheduling conflicts for {formatDay(selectedDate)}.</Empty>}
          {scopedConflicts.length > 0 && (
            <ul className="plannerDockWarnings" aria-label="Schedule conflicts">
              {scopedConflicts.map((c) => (
                <li key={`${c.first.id}|${c.second.id}`}>
                  <strong>{c.first.title}</strong> ({clock(c.first.start)}–{clock(c.first.end)}) overlaps <strong>{c.second.title}</strong> ({clock(c.second.start)}–{clock(c.second.end)}) by {c.overlapMinutes} min.
                </li>
              ))}
            </ul>
          )}
          {warnings.length > 0 && (
            <ul className="plannerDockWarnings" aria-label="Planner warnings">
              {warnings.map((warning) => <li key={warning}>{warning}</li>)}
            </ul>
          )}
          <p className="plannerInspectorMuted">{dayEvents.length} calendar event{dayEvents.length === 1 ? '' : 's'} on this day.</p>
        </div>
      )}

      {tab === 'dependencies' && (
        <div className="plannerDockPanel">
          {scopedLinks.length === 0 && <Empty>{links.length ? 'No dependencies for the selected activity.' : 'No dependencies yet. Add one from the inspector.'}</Empty>}
          {scopedLinks.length > 0 && (
            <ul className="plannerDockList" aria-label="Dependencies">
              {scopedLinks.map((link) => (
                <li key={link.id}>
                  {titleOf.get(link.fromId) || 'Missing activity'} → {titleOf.get(link.toId) || 'Missing activity'} · {DEPENDENCY_TYPE_LABEL[link.type]}{link.lagMinutes ? ` · lag ${link.lagMinutes}m` : ''}
                </li>
              ))}
            </ul>
          )}
          {broken.length > 0 && <p className="plannerInspectorError">{broken.length} link{broken.length === 1 ? '' : 's'} point at a missing activity.</p>}
        </div>
      )}

      {tab === 'critical' && (
        <div className="plannerDockPanel">
          {links.length === 0 && <Empty>Add dependencies to compute the critical path.</Empty>}
          {links.length > 0 && analysis?.status === 'incomplete' && (
            <Empty>Critical path unavailable. Missing a valid start or duration: {analysis.missing.map((id) => titleOf.get(id) || id).join(', ')}.</Empty>
          )}
          {links.length > 0 && analysis?.status === 'ok' && (
            <>
              {criticalIds.length === 0 ? <Empty>No activity has zero slack.</Empty> : (
                <ul className="plannerDockList" aria-label="Critical path">
                  {criticalIds.map((id) => <li key={id}>{titleOf.get(id) || id} · zero slack</li>)}
                </ul>
              )}
              {selectedId && analysis.slackMinutes[selectedId] !== undefined && (
                <p className="plannerInspectorMuted">Selected activity slack: {analysis.slackMinutes[selectedId]} min.</p>
              )}
            </>
          )}
        </div>
      )}

      {tab === 'unscheduled' && (
        <div className="plannerDockPanel">
          {unscheduled.length === 0 && <Empty>Nothing is waiting for a date.</Empty>}
          {unscheduled.length > 0 && (
            <ul className="plannerDockList" aria-label="Unscheduled activities">
              {unscheduled.map(({ row, sizeMissing }) => (
                <li key={row.id}>{row.title} · {sizeMissing ? 'duration missing' : `${row.durationMinutes} min`}</li>
              ))}
            </ul>
          )}
          <Button variant="secondary" size="sm" onClick={() => onOpenView('proposals')}>Propose placements</Button>
        </div>
      )}

      {tab === 'resources' && (
        <div className="plannerDockPanel">
          {store.resources.length === 0 && <Empty>No resources yet. Add one in the Resources tab.</Empty>}
          {store.resources.length > 0 && (
            <ul className="plannerDockList" aria-label="Resource summary">
              {resourceSummaries.map((s) => (
                <li key={s.resource.id}>
                  {s.resource.name} ({CATEGORY_LABEL[s.resource.category]}): {s.loadTotal} of {s.capacityTotal} {unitFor(s.resource) === 'minutes' ? 'min' : 'units'} in {RESOURCE_WINDOW_DAYS} days{s.overloadDays.length ? `, ${s.overloadDays.length} overallocated day${s.overloadDays.length === 1 ? '' : 's'}` : ''}
                </li>
              ))}
            </ul>
          )}
          <Button variant="secondary" size="sm" onClick={() => onOpenView('resources')}>Open Resources</Button>
        </div>
      )}

      {tab === 'ai' && (
        <div className="plannerDockPanel">
          <p className="plannerDockNote">Draft preview from the current rules. Nothing is written from this tab.</p>
          {!preview && <Empty>Nothing to place for {dayShort(selectedDate)}.</Empty>}
          {preview && (
            <>
              <p className="plannerDockNote">{preview.title}: {preview.changes.length} placement{preview.changes.length === 1 ? '' : 's'}{preview.unplaced.length ? `, ${preview.unplaced.length} not placed` : ''}.</p>
              <ul className="plannerDockList">
                {preview.changes.map((c) => <li key={c.taskId}>{c.title} · {dayShort(c.date)} {clock(c.start)}–{clock(c.end)}</li>)}
              </ul>
            </>
          )}
          <Button variant="secondary" size="sm" onClick={() => onOpenView('proposals')}>Review in Proposals</Button>
        </div>
      )}

      {tab === 'approvals' && (
        <div className="plannerDockPanel">
          <div className="planningProposalActions">
            <Button variant="ghost" size="sm" onClick={ledger.refresh} disabled={ledger.loading}>Refresh</Button>
            <Button variant="secondary" size="sm" onClick={() => onOpenView('proposals')}>Review in Proposals</Button>
          </div>
          {ledger.error && <p className="plannerInspectorError" role="alert">{ledger.error}</p>}
          {!ledger.error && ledger.pending.length === 0 && <Empty>No planning proposals are waiting for approval.</Empty>}
          {ledger.pending.length > 0 && (
            <ul className="plannerDockList" aria-label="Pending planning approvals">
              {ledger.pending.map((item) => (
                <li key={item.approvalId}>
                  <span>{item.args?.title || item.reason || 'Planning proposal'} · {item.args?.changes?.length ?? 0} change(s) · {item.status}</span>
                  <div className="planningProposalActions">
                    <Button variant="primary" size="sm" onClick={() => decide(item.approvalId, 'approve')} disabled={decision.busy !== null}>Approve and apply</Button>
                    <Button variant="ghost" size="sm" onClick={() => decide(item.approvalId, 'deny')} disabled={decision.busy !== null}>Deny</Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {decision.message && <p className="plannerInspectorMuted" role="status">{decision.message}</p>}
          {decision.problems.length > 0 && (
            <ul className="plannerInspectorError" role="alert" aria-label="Refusal reasons">
              {decision.problems.map((p, i) => <li key={i}>{p}</li>)}
            </ul>
          )}
          {ledger.history.length > 0 && (
            <>
              <h4 className="planningProposalSub">Recent decisions</h4>
              <ul className="plannerDockList" aria-label="Planning approval history">
                {ledger.history.map((item) => <li key={item.approvalId}>{item.args?.title || 'Planning proposal'} · {item.status}</li>)}
              </ul>
            </>
          )}
        </div>
      )}

      {tab === 'automation' && (
        <div className="plannerDockPanel">
          {automations.length === 0 && <Empty>No automations are scheduled for this day.</Empty>}
          {automations.length > 0 && (
            <ul className="plannerDockList" aria-label="Automations for the day">
              {automations.map((row) => <li key={row.id}>{row.title} · {clock(row.start)} · {row.status}</li>)}
            </ul>
          )}
          <p className="plannerInspectorMuted">Read-only. Automations are managed in their own module; Planning shows when they run.</p>
        </div>
      )}

      {tab === 'diagnostics' && (
        <div className="plannerDockPanel">
          <ul className="plannerDockList" aria-label="Data coverage and issues">
            {diag.map((item) => <li key={item.text} className={`plannerDiag-${item.level}`}>{item.text}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
};
