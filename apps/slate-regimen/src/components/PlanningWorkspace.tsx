import React, { ReactNode, useMemo, useState } from 'react';
import { getSlateBusinessReadModel } from '../business/businessReadModel';
import { buildTimelineRows } from './WorkflowTimelineView';
import { useActivityDependencies } from './dependencyStore';
import { criticalPath, SchedulableActivity } from '../core/activityDependencies';
import { durationMinutes } from '../core/activityInspector';
import { Button, Icon, SegmentedControl } from './regimen-ui';
import { TimelineRow, WorkflowTimelineView, WorkflowTimelineViewProps } from './WorkflowTimelineView';
import { useWorkspaceRegion } from './WorkspaceRegions';
import { PlanningDock } from './PlanningDock';
import { PlanningGantt } from './PlanningGantt';
import { PlanningRoadmap } from './PlanningRoadmap';
import { PlanningResources } from './PlanningResources';
import { PlanningInspector } from './PlanningInspector';
import { PlanningProposals } from './PlanningProposals';

// The shell tab decides Planner versus the workflow tab; Timeline and Gantt share that tab.
export type PlanningMode = 'planner' | 'timeline';
type WorkflowView = 'timeline' | 'gantt' | 'roadmap' | 'resources' | 'proposals';

const SUBTITLE: Record<'planner' | WorkflowView, string> = {
  planner: 'Day, week and inbox planning',
  timeline: 'Workflow sequence, duration and status',
  gantt: 'Activity bars, duration and progress',
  roadmap: 'Project milestones and progress',
  resources: 'Capacity, allocation and overload by resource',
  proposals: 'Suggested placements, approved before anything is written',
};

type TimelineProps = Omit<WorkflowTimelineViewProps, 'selectedId' | 'onSelectId' | 'onSelectedChange'>;

interface PlanningWorkspaceProps {
  mode: PlanningMode;
  selectedDate: string;
  onModeChange: (mode: PlanningMode) => void;
  planner: ReactNode;
  timelineProps: TimelineProps;
}

const formatDate = (value: string) =>
  new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

export const PlanningWorkspace: React.FC<PlanningWorkspaceProps> = ({ mode, selectedDate, onModeChange, planner, timelineProps }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedRow, setSelectedRow] = useState<TimelineRow | null>(null);
  const [workflowView, setWorkflowView] = useState<WorkflowView>('timeline');
  const [ghosts, setGhosts] = useState<TimelineRow[]>([]);

  // One activity list feeds the inspector's relationship targets and the critical path pass.
  const business = useMemo(() => getSlateBusinessReadModel(timelineProps.dailyContext), [timelineProps.dailyContext]);
  const allRows = useMemo(
    () => buildTimelineRows(timelineProps.dailyContext, timelineProps.habits, timelineProps.logs, selectedDate, business.projects),
    [business.projects, timelineProps.dailyContext, timelineProps.habits, timelineProps.logs, selectedDate],
  );
  const knownIds = useMemo(() => new Set(allRows.map((row) => row.id)), [allRows]);
  const { links, add: addLink, remove: removeLink, update: updateLink } = useActivityDependencies(knownIds);
  const analysis = useMemo(() => {
    const schedulable: SchedulableActivity[] = allRows
      .filter((row) => row.status !== 'unscheduled')
      .map((row) => ({ id: row.id, start: row.start, durationMinutes: durationMinutes(row) }));
    return criticalPath(schedulable, links);
  }, [allRows, links]);

  const view: 'planner' | WorkflowView = mode === 'planner' ? 'planner' : workflowView;

  // Planner mode renders its own selection-driven inspector inside the workspace,
  // so the shell inspector region stays hidden there. Timeline and Gantt share it.
  useWorkspaceRegion(
    'inspector',
    view !== 'planner' ? <PlanningInspector row={selectedRow} dailyContext={timelineProps.dailyContext} onClear={() => setSelectedId(null)} onOpenTasks={timelineProps.onOpenTasks} allRows={allRows} links={links} onAddLink={addLink} onRemoveLink={removeLink} onUpdateLink={updateLink} /> : null,
  );
  // The planner shows the same capacity figures in its toolbar and inspector, so the
  // shell dock is hidden there to give the canvas the full working height.
  useWorkspaceRegion('dock', view === 'planner' ? null : (
    <PlanningDock
      selectedDate={selectedDate}
      dailyContext={timelineProps.dailyContext}
      rows={allRows}
      selectedId={selectedId}
      links={links}
      analysis={analysis}
      onOpenView={(target) => (target === 'timeline' || target === 'gantt' || target === 'resources' || target === 'proposals' ? choose(target) : undefined)}
    />
  ));

  const choose = (next: 'planner' | WorkflowView) => {
    if (next === 'planner') {
      onModeChange('planner');
      return;
    }
    setWorkflowView(next);
    if (mode !== 'timeline') onModeChange('timeline');
  };

  return (
    <section className="slatePlanning" aria-label="Planning workspace">
      <header className="slatePlanningToolbar">
        <div className="slatePlanningTitle">
          {/* The planner heading already shows the day; repeating the date here duplicated it. */}
          <strong>{view === 'planner' ? 'Planner' : formatDate(selectedDate)}</strong>
          <small>{SUBTITLE[view]}</small>
        </div>
        <SegmentedControl
          size="sm"
          value={view}
          onChange={(next) => choose(next as 'planner' | WorkflowView)}
          items={[
            { value: 'planner', label: 'Planner', icon: <Icon name="planner" size={12} /> },
            { value: 'timeline', label: 'Timeline', icon: <Icon name="timeline" size={12} /> },
            { value: 'gantt', label: 'Gantt', icon: <Icon name="timeline" size={12} /> },
            { value: 'roadmap', label: 'Roadmap', icon: <Icon name="timeline" size={12} /> },
            { value: 'resources', label: 'Resources', icon: <Icon name="timeline" size={12} /> },
            { value: 'proposals', label: 'Proposals', icon: <Icon name="planner" size={12} /> },
          ]}
        />
      </header>
      <div className="slatePlanningBody">
        {view === 'planner' ? planner : view === 'gantt' ? (
          <PlanningGantt
            selectedDate={selectedDate}
            dailyContext={timelineProps.dailyContext}
            habits={timelineProps.habits}
            logs={timelineProps.logs}
            selectedId={selectedId}
            onSelectId={setSelectedId}
            onSelectedChange={setSelectedRow}
            links={links}
            analysis={analysis}
            titles={allRows}
            ghosts={ghosts}
          />
        ) : view === 'proposals' ? null : view === 'roadmap' ? (
          <PlanningRoadmap
            selectedDate={selectedDate}
            dailyContext={timelineProps.dailyContext}
            habits={timelineProps.habits}
            logs={timelineProps.logs}
            selectedId={selectedId}
            onSelectId={setSelectedId}
            onSelectedChange={setSelectedRow}
          />
        ) : view === 'resources' ? (
          <PlanningResources selectedDate={selectedDate} dailyContext={timelineProps.dailyContext} activities={allRows} />
        ) : (
          <WorkflowTimelineView {...timelineProps} selectedId={selectedId} onSelectId={setSelectedId} onSelectedChange={setSelectedRow} />
        )}
        {/* Kept mounted so a drafted proposal survives tab switches and its ghost bars stay in Gantt. */}
        {view !== 'planner' && (
          <div className="slatePlanningProposalsHost" hidden={view !== 'proposals'}>
            <PlanningProposals selectedDate={selectedDate} dailyContext={timelineProps.dailyContext} allRows={allRows} onGhostsChange={setGhosts} />
          </div>
        )}
      </div>
    </section>
  );
};
