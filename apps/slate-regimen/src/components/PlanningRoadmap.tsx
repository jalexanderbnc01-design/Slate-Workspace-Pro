import React, { useEffect, useMemo } from 'react';
import { DailyContext } from '../hooks/useSlateDailyContext';
import { Habit, HabitLog } from '../types';
import { getSlateBusinessReadModel } from '../business/businessReadModel';
import { buildTimelineRows, TimelineRow } from './WorkflowTimelineView';
import './planningViews.css';

export interface PlanningRoadmapProps {
  selectedDate: string;
  dailyContext: DailyContext | null;
  habits: Habit[];
  logs: Record<string, HabitLog>;
  selectedId: string | null;
  onSelectId: (id: string | null) => void;
  onSelectedChange: (row: TimelineRow | null) => void;
}

const formatDue = (value: string) => {
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

/**
 * Roadmap lists project milestones from the business read model. Only projects with a
 * valid due date become milestones, so nothing is given an invented date.
 */
export const PlanningRoadmap: React.FC<PlanningRoadmapProps> = ({ selectedDate, dailyContext, habits, logs, selectedId, onSelectId, onSelectedChange }) => {
  const business = useMemo(() => getSlateBusinessReadModel(dailyContext), [dailyContext]);
  const milestones = useMemo(
    () => buildTimelineRows(dailyContext, habits, logs, selectedDate, business.projects)
      .filter((row) => row.kind === 'project')
      .sort((a, b) => a.start.localeCompare(b.start)),
    [business.projects, dailyContext, habits, logs, selectedDate],
  );
  const undatedProjects = business.projects.filter((project) => !/^\d{4}-\d{2}-\d{2}/.test(project.dueDate)).length;
  const selected = milestones.find((row) => row.id === selectedId) || null;
  useEffect(() => { onSelectedChange(selected); }, [onSelectedChange, selected]);

  const today = selectedDate.slice(0, 10);
  const overdue = milestones.filter((row) => row.start.slice(0, 10) < today && (row.progress ?? 0) < 100).length;

  return (
    <section className="planningView" aria-label="Roadmap">
      <header className="planningViewHead">
        <div>
          <span className="planningViewEyebrow">Roadmap</span>
          <h3>Project milestones</h3>
        </div>
        <dl className="planningViewStats">
          <div><dt>Milestones</dt><dd>{milestones.length}</dd></div>
          <div><dt>Overdue</dt><dd>{overdue}</dd></div>
          <div><dt>No due date</dt><dd>{undatedProjects}</dd></div>
        </dl>
      </header>

      {milestones.length === 0 ? (
        <div className="wsState">
          <strong>No dated project milestones</strong>
          {business.projects.length
            ? `${business.projects.length} project record${business.projects.length === 1 ? '' : 's'} found, none with a valid due date.`
            : 'No project records are available from the live projects feed.'}
        </div>
      ) : (
        <div className="wsTable planningViewTable" role="table" aria-label="Milestones">
          <div className="planningViewRow planningViewRow-head" role="row">
            <span role="columnheader">Milestone</span>
            <span role="columnheader">Due</span>
            <span role="columnheader">Status</span>
            <span role="columnheader">Progress</span>
            <span role="columnheader">Owner</span>
          </div>
          {milestones.map((row) => {
            const overdueRow = row.start.slice(0, 10) < today && (row.progress ?? 0) < 100;
            return (
              <button
                type="button"
                key={row.id}
                role="row"
                className={`planningViewRow ${selectedId === row.id ? 'selected' : ''}`}
                onClick={() => onSelectId(row.id)}
                aria-selected={selectedId === row.id}
              >
                <span role="cell" className="planningViewTitle">{row.title}</span>
                <span role="cell" className={overdueRow ? 'planningViewOverdue' : undefined}>{formatDue(row.start)}</span>
                <span role="cell">{row.status}</span>
                <span role="cell" className="planningViewProgress">
                  <i style={{ width: `${Math.max(0, Math.min(100, row.progress ?? 0))}%` }} />
                  <b>{row.progress == null ? '—' : `${row.progress}%`}</b>
                </span>
                <span role="cell">{row.meta.split(' · ')[0]}</span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};
