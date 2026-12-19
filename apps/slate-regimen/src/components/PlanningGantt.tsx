import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { DailyContext } from '../hooks/useSlateDailyContext';
import { Habit, HabitLog } from '../types';
import { getSlateBusinessReadModel } from '../business/businessReadModel';
import { buildTimelineRows, TimelineRow } from './WorkflowTimelineView';
import { timelinePosition, visibleTimelineGeometry, TimelineRange } from '../core/timelineRange';
import {
  dateAtNavigatorPercent,
  dayCount,
  fitRange,
  navigatorGeometry,
  periodRange,
  shiftPeriod,
  TimelineScale,
  zoomScale,
} from '../core/timelineNavigation';
import { ActivityDependency, CriticalPathResult, DEPENDENCY_TYPE_LABEL } from '../core/activityDependencies';
import './planningGantt.css';

export interface PlanningGanttProps {
  selectedDate: string;
  dailyContext: DailyContext | null;
  habits: Habit[];
  logs: Record<string, HabitLog>;
  selectedId: string | null;
  onSelectId: (id: string | null) => void;
  onSelectedChange: (row: TimelineRow | null) => void;
  /** Phase 14: relationships and their critical path analysis, computed by the workspace. */
  links?: ActivityDependency[];
  analysis?: CriticalPathResult;
  titles?: TimelineRow[];
  /** Phase 15: proposed placements shown as ghost bars. Previews only; never persisted here. */
  ghosts?: TimelineRow[];
}

const SCALE_LABEL: Record<TimelineScale, string> = { day: 'Day', week: 'Week', month: 'Month', quarter: 'Quarter', year: 'Year' };
const SCALE_ORDER: TimelineScale[] = ['year', 'quarter', 'month', 'week', 'day'];

const NO_LINKS: ActivityDependency[] = [];
const NO_TITLES: TimelineRow[] = [];

const parseDate = (value: string) => new Date(`${value.slice(0, 10)}T12:00:00`);
const formatMinutes = (value?: number) => (value == null ? '—' : value >= 60 ? `${Math.floor(value / 60)}h ${value % 60}m` : `${value}m`);
const isDated = (row: TimelineRow) => row.status !== 'unscheduled';
const groupKey = (row: TimelineRow) => (row.kind === 'project' ? 'Milestones' : row.group);

const axisLabel = (day: string, spanDays: number) => {
  const date = parseDate(day);
  if (spanDays <= 7) return date.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });
  if (spanDays <= 31) return String(date.getDate());
  return date.getDate() === 1 ? date.toLocaleDateString('en-US', { month: 'short' }) : '';
};

// Smallest scale whose period, containing the fit start, also reaches the fit end.
const scaleForFit = (range: TimelineRange): TimelineScale => {
  const finestFirst: TimelineScale[] = ['day', 'week', 'month', 'quarter', 'year'];
  return finestFirst.find((scale) => {
    const period = periodRange(range.start, scale);
    return period !== null && period.endExclusive >= range.endExclusive;
  }) ?? 'year';
};

export const PlanningGantt: React.FC<PlanningGanttProps> = ({ selectedDate, dailyContext, habits, logs, selectedId, onSelectId, onSelectedChange, links = NO_LINKS, analysis, titles = NO_TITLES, ghosts = NO_TITLES }) => {
  const criticalIds = useMemo(() => new Set(analysis && analysis.status === 'ok' ? analysis.critical : []), [analysis]);
  const titleOf = (id: string) => titles.find((row) => row.id === id)?.title || id;
  const [scale, setScale] = useState<TimelineScale>('week');
  const [anchor, setAnchor] = useState(selectedDate);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const business = useMemo(() => getSlateBusinessReadModel(dailyContext), [dailyContext]);
  const rows = useMemo(
    () => buildTimelineRows(dailyContext, habits, logs, selectedDate, business.projects),
    [business.projects, dailyContext, habits, logs, selectedDate],
  );

  const range: TimelineRange = periodRange(anchor, scale) ?? { start: selectedDate, endExclusive: selectedDate };
  const spanDays = dayCount(range);
  const dayColumns = Array.from({ length: spanDays }, (_, index) => {
    const d = parseDate(range.start);
    d.setDate(d.getDate() + index);
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  });

  const dated = useMemo(() => rows.filter(isDated), [rows]);
  const undated = useMemo(() => rows.filter((row) => !isDated(row)), [rows]);
  const geometryById = useMemo(
    () => new Map(dated.map((row) => [row.id, visibleTimelineGeometry(row, range)] as const)),
    [dated, range.start, range.endExclusive],
  );
  const visible = useMemo(() => dated.filter((row) => geometryById.get(row.id)), [dated, geometryById]);
  const ghostGeometry = useMemo(
    () => new Map(ghosts.map((row) => [row.id, visibleTimelineGeometry(row, range)] as const)),
    [ghosts, range.start, range.endExclusive],
  );
  const visibleGhosts = useMemo(() => ghosts.filter((row) => ghostGeometry.get(row.id)), [ghosts, ghostGeometry]);

  const groups = useMemo(() => {
    const map = new Map<string, TimelineRow[]>();
    visible.forEach((row) => map.set(groupKey(row), [...(map.get(groupKey(row)) || []), row]));
    return [...map.entries()];
  }, [visible]);

  const selected = visible.find((row) => row.id === selectedId) || null;
  useEffect(() => { onSelectedChange(selected); }, [onSelectedChange, selected]);

  // Connector geometry: measured from the rendered rows so the overlay follows the same
  // positions as the bars. X comes from the timeline geometry; Y from the row elements.
  const gridRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<{ rowTop: Record<string, { top: number; height: number }>; groupTop: Record<string, { top: number; height: number }>; canvasLeft: number; canvasWidth: number; height: number }>({ rowTop: {}, groupTop: {}, canvasLeft: 0, canvasWidth: 0, height: 0 });
  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return undefined;
    const measure = () => {
      const base = grid.getBoundingClientRect();
      const rowTop: Record<string, { top: number; height: number }> = {};
      grid.querySelectorAll<HTMLElement>('[data-row-id]').forEach((el) => {
        const r = el.getBoundingClientRect();
        rowTop[el.dataset.rowId!] = { top: r.top - base.top, height: r.height };
      });
      const groupTop: Record<string, { top: number; height: number }> = {};
      grid.querySelectorAll<HTMLElement>('[data-group-key]').forEach((el) => {
        const r = el.getBoundingClientRect();
        groupTop[el.dataset.groupKey!] = { top: r.top - base.top, height: r.height };
      });
      const canvas = grid.querySelector<HTMLElement>('.plannerGanttCanvas');
      const canvasRect = canvas?.getBoundingClientRect();
      setLayout({
        rowTop,
        groupTop,
        canvasLeft: canvasRect ? canvasRect.left - base.left : 0,
        canvasWidth: canvasRect ? canvasRect.width : 0,
        height: grid.scrollHeight,
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(grid);
    return () => observer.disconnect();
  }, [groups, collapsed, scale, anchor, links, spanDays]);

  // Connectors. Attachment side follows the dependency type: FS leaves the end and enters the start;
  // SS leaves and enters at the start; FF leaves and enters at the end; SF leaves the start and enters the end.
  const connectors = useMemo(() => {
    const paths: Array<{ link: ActivityDependency; d: string; related: boolean; critical: boolean }> = [];
    if (!layout.canvasWidth) return paths;
    const anchorOf = (id: string, rowGroup: string | null) => {
      const r = layout.rowTop[id];
      if (r) return r;
      return rowGroup ? layout.groupTop[rowGroup] ?? null : null;
    };
    links.forEach((link) => {
      const fromRow = visible.find((r) => r.id === link.fromId) || dated.find((r) => r.id === link.fromId);
      const toRow = visible.find((r) => r.id === link.toId) || dated.find((r) => r.id === link.toId);
      if (!fromRow || !toRow) return;
      const fromGeo = geometryById.get(fromRow.id);
      const toGeo = geometryById.get(toRow.id);
      if (!fromGeo || !toGeo) return;
      const fromAnchor = anchorOf(fromRow.id, groupKey(fromRow));
      const toAnchor = anchorOf(toRow.id, groupKey(toRow));
      if (!fromAnchor || !toAnchor) return;
      const sourceAtEnd = link.type === 'FS' || link.type === 'FF';
      const targetAtStart = link.type === 'FS' || link.type === 'SS';
      const sx = layout.canvasLeft + ((sourceAtEnd ? fromGeo.endPercent : fromGeo.leftPercent) / 100) * layout.canvasWidth;
      const tx = layout.canvasLeft + ((targetAtStart ? toGeo.leftPercent : toGeo.endPercent) / 100) * layout.canvasWidth;
      const sy = fromAnchor.top + fromAnchor.height / 2;
      const ty = toAnchor.top + toAnchor.height / 2;
      const midX = tx >= sx + 12 ? (sx + tx) / 2 : Math.max(sx, tx) + 12;
      paths.push({
        link,
        d: `M ${sx.toFixed(1)} ${sy.toFixed(1)} H ${midX.toFixed(1)} V ${ty.toFixed(1)} H ${tx.toFixed(1)}`,
        related: selectedId !== null && (link.fromId === selectedId || link.toId === selectedId),
        critical: analysis?.status === 'ok' && criticalIds.has(link.fromId) && criticalIds.has(link.toId),
      });
    });
    return paths;
  }, [analysis, criticalIds, dated, geometryById, layout, links, selectedId, visible]);

  // Extent of all dated activity drives the overview navigator and Fit all.
  const extent = useMemo(() => fitRange(dated) ?? range, [dated, range.start, range.endExclusive]);
  const thumb = navigatorGeometry(extent, range);
  const todayPosition = timelinePosition(selectedDate, range);

  // endExclusive is not visible; the last visible day is one calendar day before it.
  const lastVisibleDay = new Date(parseDate(range.endExclusive).getFullYear(), parseDate(range.endExclusive).getMonth(), parseDate(range.endExclusive).getDate() - 1, 12);
  const title = scale === 'day'
    ? parseDate(range.start).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })
    : `${parseDate(range.start).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${lastVisibleDay.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;

  const step = (direction: -1 | 1) => setAnchor((current) => shiftPeriod(current, scale, direction));
  const zoom = (direction: 'in' | 'out') => {
    const next = zoomScale(scale, direction);
    if (next) setScale(next);
  };
  const fitTo = (interval: TimelineRange | null) => {
    if (!interval) return;
    const next = scaleForFit(interval);
    setScale(next);
    setAnchor(interval.start);
  };
  const toggle = (group: string) => setCollapsed((current) => ({ ...current, [group]: !current[group] }));

  const renderLeft = (row: TimelineRow) => (
    <button
      type="button"
      className={`plannerGanttName ${selectedId === row.id ? 'selected' : ''}`}
      onClick={() => onSelectId(row.id)}
      aria-pressed={selectedId === row.id}
      title={row.title}
    >
      <span className={`plannerGanttKind plannerGanttKind-${row.kind}`} aria-hidden="true">{row.kind.slice(0, 1).toUpperCase()}</span>
      <span className="plannerGanttTitle">{row.title}</span>
      {row.locked && <span className="plannerGanttLock" title="Locked by source">LOCK</span>}
    </button>
  );

  const renderStats = (row: TimelineRow) => (
    <>
      <span className="plannerGanttCell">{row.status}</span>
      <span className="plannerGanttCell plannerGanttNum">{formatMinutes(row.estimateMinutes)}</span>
      <span className="plannerGanttCell plannerGanttNum">{row.progress == null ? '—' : `${row.progress}%`}</span>
    </>
  );

  const selectedInterval = selected ? { start: selected.start, end: selected.end } : null;

  return (
    <section className="plannerGantt" aria-label="Activity Gantt">
      <header className="plannerGanttToolbar">
        <div className="plannerGanttNav">
          <button type="button" className="wsButton ghost" onClick={() => step(-1)} aria-label="Previous period">‹</button>
          <button type="button" className="wsButton ghost" onClick={() => setAnchor(selectedDate)}>Today</button>
          <button type="button" className="wsButton ghost" onClick={() => step(1)} aria-label="Next period">›</button>
          <label className="plannerGanttJump">
            <span className="visually-hidden">Jump to date</span>
            <input
              type="date"
              value={anchor}
              onChange={(event) => { if (event.target.value) setAnchor(event.target.value); }}
              aria-label="Jump to date"
            />
          </label>
          <strong className="plannerGanttTitle">{title}</strong>
        </div>
        <div className="plannerGanttTools">
          <button type="button" className="wsButton ghost" onClick={() => zoom('out')} disabled={!zoomScale(scale, 'out')} aria-label="Zoom out">−</button>
          <button type="button" className="wsButton ghost" onClick={() => zoom('in')} disabled={!zoomScale(scale, 'in')} aria-label="Zoom in">+</button>
          <button type="button" className="wsButton ghost" onClick={() => fitTo(fitRange(dated))} disabled={!dated.length}>Fit all</button>
          <button type="button" className="wsButton ghost" onClick={() => fitTo(selectedInterval ? fitRange([selectedInterval]) : null)} disabled={!selectedInterval}>Fit selected</button>
          <div className="plannerGanttScale" role="group" aria-label="Scale">
            {SCALE_ORDER.slice().reverse().map((item) => (
              <button key={item} type="button" className={`wsButton ${scale === item ? 'primary' : 'ghost'}`} aria-pressed={scale === item} onClick={() => setScale(item)}>
                {SCALE_LABEL[item]}
              </button>
            ))}
          </div>
        </div>
      </header>

      {thumb && (
        <div
          className="plannerGanttNavigator"
          role="slider"
          aria-label="Timeline overview"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(thumb.leftPercent)}
          tabIndex={0}
          title={`${extent.start} – ${extent.endExclusive}`}
          onClick={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            const percent = ((event.clientX - rect.left) / Math.max(1, rect.width)) * 100;
            setAnchor(dateAtNavigatorPercent(extent, percent));
          }}
        >
          <span className="plannerGanttNavigatorExtent">{extent.start}</span>
          <span className="plannerGanttThumb" style={{ left: `${thumb.leftPercent}%`, width: `${thumb.widthPercent}%` }} />
          <span className="plannerGanttNavigatorExtent end">{extent.endExclusive}</span>
        </div>
      )}

      <div className="plannerGanttStatus" role="status">
        {!links.length && 'No relationships yet. Add one from the inspector to see the critical path.'}
        {links.length > 0 && analysis?.status === 'ok' && (
          analysis.critical.length
            ? `Critical path: ${analysis.critical.length} activit${analysis.critical.length === 1 ? 'y' : 'ies'} with zero slack. Outlined in red.`
            : 'No activity has zero slack.'
        )}
        {links.length > 0 && analysis?.status === 'incomplete' && (
          `Critical path unavailable. Missing a valid start or duration: ${analysis.missing.map(titleOf).join(', ')}.`
        )}
      </div>

      <div className="plannerGanttScroll" style={{ ['--gantt-days' as string]: spanDays }}>
        <div className="plannerGanttGrid" role="table" aria-label="Activities and timeline" ref={gridRef}>
          <svg className="plannerGanttLinks" width={layout.canvasLeft + layout.canvasWidth} height={layout.height || undefined} aria-hidden="true">
            <defs>
              <marker id="plannerGanttArrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M0 0 L8 4 L0 8 z" />
              </marker>
            </defs>
            {connectors.map(({ link, d, related, critical }) => (
              <path
                key={link.id}
                d={d}
                className={`plannerGanttLink ${related ? 'related' : ''} ${critical ? 'critical' : ''} ${selectedId !== null && !related ? 'dimmed' : ''}`}
                markerEnd="url(#plannerGanttArrow)"
              >
                <title>{`${DEPENDENCY_TYPE_LABEL[link.type]}${link.lagMinutes ? ` · lag ${link.lagMinutes}m` : ''}`}</title>
              </path>
            ))}
          </svg>
          <div className="plannerGanttHead" role="row">
            <div className="plannerGanttLeft" role="columnheader">
              <span className="plannerGanttHeadCell">Activity</span>
              <span className="plannerGanttHeadCell">Status</span>
              <span className="plannerGanttHeadCell plannerGanttNum">Duration</span>
              <span className="plannerGanttHeadCell plannerGanttNum">Progress</span>
            </div>
            <div className="plannerGanttAxis" style={{ gridTemplateColumns: `repeat(${Math.max(1, spanDays)}, minmax(0, 1fr))` }}>
              {dayColumns.map((day) => (
                <span key={day} className={day === selectedDate ? 'today' : undefined}>
                  {axisLabel(day, spanDays)}
                </span>
              ))}
            </div>
          </div>

          {groups.length === 0 && (
            <div className="plannerGanttEmpty">No dated activities in this period. Use Fit all, the overview, or the date field.</div>
          )}

          {groups.map(([group, groupRows]) => (
            <React.Fragment key={group}>
              <button type="button" className="plannerGanttGroup" data-group-key={group} onClick={() => toggle(group)} aria-expanded={!collapsed[group]}>
                <span aria-hidden="true">{collapsed[group] ? '▸' : '▾'}</span>
                <b>{group}</b>
                <small>{groupRows.length}</small>
              </button>
              {!collapsed[group] && groupRows.map((row) => {
                const geometry = geometryById.get(row.id);
                // Only an explicit milestone is drawn as a diamond. An unmarked zero-length record is a tick.
                const isMilestone = row.milestone === true;
                return (
                  <div key={row.id} className="plannerGanttRow" role="row" data-row-id={row.id}>
                    <div className="plannerGanttLeft" role="cell">
                      {renderLeft(row)}
                      {renderStats(row)}
                    </div>
                    <div className="plannerGanttCanvas" role="cell">
                      {todayPosition >= 0 && todayPosition <= 100 && (
                        <span className="plannerGanttToday" style={{ left: `${todayPosition}%` }} aria-hidden="true" />
                      )}
                      {geometry && (
                        isMilestone || geometry.point ? (
                          <span
                            className={`${isMilestone ? 'plannerGanttMilestone' : 'plannerGanttTick'} ${selectedId === row.id ? 'selected' : ''}`}
                            style={{ left: `${geometry.endPercent}%` }}
                            title={isMilestone ? `${row.title} · milestone ${row.start.slice(0, 10)}` : `${row.title} · zero-length, duration not set`}
                            onClick={() => onSelectId(row.id)}
                            role="button"
                            aria-label={isMilestone ? `${row.title} milestone` : `${row.title} zero-length`}
                          />
                        ) : (
                          <button
                            type="button"
                            className={`plannerGanttBar plannerGanttBar-${row.kind} ${selectedId === row.id ? 'selected' : ''} ${criticalIds.has(row.id) ? 'critical' : ''}`}
                            style={{ left: `${geometry.leftPercent}%`, width: `${Math.max(0.6, geometry.widthPercent)}%`, minWidth: 6 }}
                            onClick={() => onSelectId(row.id)}
                            title={`${row.title} · ${row.meta}`}
                          >
                            <i style={{ width: `${row.progress ?? 0}%` }} />
                            <span>{row.title}</span>
                          </button>
                        )
                      )}
                    </div>
                  </div>
                );
              })}
            </React.Fragment>
          ))}

          {visibleGhosts.length > 0 && (
            <>
              <div className="plannerGanttGroup plannerGanttGroup-proposed" role="presentation">
                <span aria-hidden="true">◇</span>
                <b>Proposed</b>
                <small>{visibleGhosts.length}</small>
                <em>Not applied</em>
              </div>
              {visibleGhosts.map((row) => {
                const geometry = ghostGeometry.get(row.id);
                return (
                  <div key={row.id} className="plannerGanttRow plannerGanttRow-ghost" role="row" data-row-id={row.id}>
                    <div className="plannerGanttLeft" role="cell">
                      <span className="plannerGanttName" aria-disabled="true" title={row.title}>
                        <span className="plannerGanttKind plannerGanttKind-task" aria-hidden="true">T</span>
                        <span className="plannerGanttTitle">{row.title}</span>
                      </span>
                      {renderStats(row)}
                    </div>
                    <div className="plannerGanttCanvas" role="cell">
                      {geometry && (
                        <span
                          className="plannerGanttBar plannerGanttBar-ghost"
                          style={{ left: `${geometry.leftPercent}%`, width: `${Math.max(0.6, geometry.widthPercent)}%`, minWidth: 6 }}
                          title={`${row.title} · proposed ${row.start.slice(0, 16).replace('T', ' ')}`}
                        >
                          <span>{row.title}</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </>
          )}

          {undated.length > 0 && (
            <>
              <div className="plannerGanttGroup plannerGanttGroup-undated" role="presentation">
                <span aria-hidden="true">◌</span>
                <b>Unscheduled</b>
                <small>{undated.length} · no date, not placed on the timeline</small>
              </div>
              {undated.map((row) => (
                <div key={row.id} className="plannerGanttRow plannerGanttRow-undated" role="row">
                  <div className="plannerGanttLeft" role="cell">
                    {renderLeft(row)}
                    {renderStats(row)}
                  </div>
                  <div className="plannerGanttCanvas plannerGanttCanvas-undated" role="cell">
                    <span>No date set</span>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </section>
  );
};
