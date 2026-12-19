import React, { useEffect, useMemo, useState } from 'react';
import { DailyContext } from '../hooks/useSlateDailyContext';
import { TimelineRow } from './WorkflowTimelineView';
import { durationMinutes } from '../core/activityInspector';
import { buildPlacementProposal, ConstraintCheck, habitBlockRows, PlacementProposal, PlacementRow, proposalFromAiPlacements, scheduleHealthWarnings, validatePlacements, verifyExecution } from '../core/planningProposals';
import { habitOccupancyRecords } from './planningStoreSync';
import { deriveProposalStatus, STATUS_META } from '../core/proposalLifecycle';
import { applyProposal, ApplyResult, createPlacementProposal, PlanningRefusal, ProposalApproval, rejectProposal, requestAiDraft, UnverifiedConstraint, ValidationReason } from './planningProposalApi';
import { Button } from './regimen-ui';
import './planningViews.css';

export interface PlanningProposalsProps {
  selectedDate: string;
  dailyContext: DailyContext | null;
  allRows: TimelineRow[];
  /** Ghost bars for the Gantt. The panel owns them; they are previews, not records. */
  onGhostsChange: (ghosts: TimelineRow[]) => void;
}

type Phase = 'idle' | 'drafted' | 'requesting' | 'awaiting' | 'applying' | 'applied' | 'rejected';

const clock = (iso: string) => {
  const match = /T(\d{2}):(\d{2})/.exec(iso);
  return match ? `${match[1]}:${match[2]}` : '—';
};
const dayLabel = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
const hours = (minutes: number) => (minutes >= 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : `${minutes}m`);

const REASON_LABEL: Record<string, string> = {
  CALENDAR_CONFLICT: 'Calendar conflict',
  PROPOSAL_OVERLAP: 'Overlaps another change',
  LOCKED_RECORD: 'Locked record',
  STALE_RECORD: 'Changed since proposed',
  DUPLICATE_CHANGE: 'Duplicate change',
  OUTSIDE_WORKING_WINDOW: 'Outside working window',
  CROSSES_MIDNIGHT: 'Crosses midnight',
  INVALID_TIME: 'Invalid time',
  INVALID_DURATION: 'Invalid length',
  OVER_DAILY_CAPACITY: 'Over daily capacity',
  PROPOSAL_EXPIRED: 'Proposal expired',
  DUPLICATE_EXECUTION: 'Already applied',
  PROPOSAL_REJECTED: 'Proposal rejected',
  RESOURCE_OVERALLOCATED: 'Resource over-allocated',
  RESOURCE_UNAVAILABLE: 'Resource unavailable',
  RESOURCE_CONFLICT: 'Resource conflict',
  DEPENDENCY_VIOLATION: 'Dependency violated',
  DEPENDENCY_UNVERIFIABLE: 'Dependency not verifiable',
  OVER_WORKLOAD_TARGET: 'Over workload target',
  WORKLOAD_TARGET_MISSING: 'Workload target missing',
  HABIT_CONFLICT: 'Habit conflict',
};

const PHASE_NOTE: Record<Phase, string> = {
  idle: 'Draft a proposal to place unscheduled tasks. Drafting writes nothing.',
  drafted: '',
  requesting: 'Opening the proposal in the approval ledger…',
  awaiting: '',
  applying: 'Writing approved blocks…',
  applied: '',
  rejected: '',
};

/** Compact status pill. The tone maps to the Regimen semantic colours in planningViews.css. */
const StatusBadge: React.FC<{ status: keyof typeof STATUS_META }> = ({ status }) => {
  const meta = STATUS_META[status];
  return <span className="planningStatus" data-tone={meta.tone} data-status={status}>{meta.label}</span>;
};

interface StageRow { stage: string; check: string; passed: boolean | null; detail: string }

const checkRows = (stage: string, checks: ConstraintCheck[]): StageRow[] =>
  checks.map((c) => ({ stage, check: c.label, passed: c.passed, detail: c.detail }));

export const PlanningProposals: React.FC<PlanningProposalsProps> = ({ selectedDate, dailyContext, allRows, onGhostsChange }) => {
  const target = dailyContext?.capacity.workloadTargetMinutes ?? 0;
  // Habit occupancy comes from the same derivation the server stores, so the local check and the
  // authoritative check see the same habit minutes and intervals.
  const habitRecords = useMemo(() => {
    try { return habitOccupancyRecords(JSON.parse(window.localStorage.getItem('habit_tracker_habits_v1') || '[]')).records; } catch { return []; }
  }, [allRows]);
  const placementRows: PlacementRow[] = useMemo(
    () => [
      ...allRows.filter((row) => row.kind !== 'habit').map((row) => ({
        id: row.id, title: row.title, kind: row.kind, status: row.status, start: row.start, end: row.end,
        locked: row.locked, allDay: row.allDay, availability: row.availability, durationMinutes: durationMinutes(row), priority: row.priority,
      })),
      ...habitBlockRows(habitRecords, selectedDate),
    ],
    [allRows, habitRecords, selectedDate],
  );

  const [excluded, setExcluded] = useState<string[]>([]);
  const [proposal, setProposal] = useState<PlacementProposal | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [approval, setApproval] = useState<ProposalApproval | null>(null);
  const [results, setResults] = useState<ApplyResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [reasons, setReasons] = useState<ValidationReason[]>([]);
  const [refusalCode, setRefusalCode] = useState<string | null>(null);
  const [unverified, setUnverified] = useState<UnverifiedConstraint[]>([]);
  const [aiProvider, setAiProvider] = useState<string>('ollama');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiSource, setAiSource] = useState<{ provider: string; model: string | null; summary: string } | null>(null);
  const [aiFallback, setAiFallback] = useState<{ code: string; message: string } | null>(null);
  /** Local checks re-run at the moment of Request approval. Frozen until the proposal is redrafted. */
  const [requestChecks, setRequestChecks] = useState<ConstraintCheck[] | null>(null);

  const ghosts = useMemo<TimelineRow[]>(() => {
    if (!proposal || phase === 'applied' || phase === 'rejected') return [];
    return proposal.changes.map((change) => ({
      id: `ghost:${change.taskId}`,
      title: change.title,
      kind: 'task',
      group: 'Proposed',
      start: change.start,
      end: change.end,
      status: 'proposed',
      progress: null,
      locked: false,
      meta: `${change.minutes} min · proposed`,
      priority: change.priority,
      estimateMinutes: change.minutes,
      source: 'proposal',
    }));
  }, [proposal, phase]);

  useEffect(() => {
    onGhostsChange(ghosts);
  }, [ghosts, onGhostsChange]);
  useEffect(() => () => onGhostsChange([]), [onGhostsChange]);

  const dates = useMemo(() => proposal?.before.map((day) => day.date) ?? [], [proposal]);

  // Post-execution verification. Only this proposal's own records are excluded; everything else
  // still counts. Runs once the server has written the blocks.
  const verification = useMemo(() => {
    if (!proposal || phase !== 'applied' || results.length === 0) return null;
    return verifyExecution({ changes: proposal.changes, results, rows: placementRows, workloadTargetMinutes: target, dates });
  }, [proposal, phase, results, placementRows, target, dates]);

  // Current schedule health. A warning here is about the schedule as it is now, not about the
  // execution, so it never changes the Applied status.
  const currentWarnings = useMemo(() => {
    if (!verification) return [];
    return scheduleHealthWarnings(placementRows, verification.owned);
  }, [verification, placementRows]);

  const draftChecksPass = !!proposal && proposal.checks.every((c) => c.passed);
  const requestChecksPass = requestChecks ? requestChecks.every((c) => c.passed) : true;
  const status = deriveProposalStatus({
    hasProposal: !!proposal,
    unplacedCount: proposal?.unplaced.length ?? 0,
    draftChecksPass: draftChecksPass && requestChecksPass,
    phase,
    approvalStatus: approval?.status ?? null,
    refusal: refusalCode || reasons.length ? { code: refusalCode, reasonCodes: reasons.map((r) => r.code) } : null,
    results,
  });

  const draft = (nextExcluded: string[]) => {
    setError(null);
    setNotice(null);
    setExcluded(nextExcluded);
    const next = buildPlacementProposal({ rows: placementRows, workloadTargetMinutes: target, startDate: selectedDate, excludeIds: nextExcluded });
    setProposal(next);
    setApproval(null);
    setResults([]);
    setReasons([]);
    setRefusalCode(null);
    setUnverified([]);
    setRequestChecks(null);
    setAiSource(null);
    setAiFallback(null);
    setPhase(next ? 'drafted' : 'idle');
    if (!next) setNotice('Nothing to place. Unscheduled Slate tasks with a duration are the only items this proposal can place.');
  };

  // Provider-backed draft. Any refusal, unavailable provider or invalid reply falls back to the
  // deterministic planner, and the panel says so. Nothing is approved or written here.
  const draftWithAi = async () => {
    setError(null);
    setNotice(null);
    setAiBusy(true);
    const tasks = placementRows
      .filter((r) => r.kind === 'task' && r.status === 'unscheduled' && r.durationMinutes != null && r.durationMinutes > 0)
      .map((r) => ({ taskId: r.id.replace(/^task:/, ''), title: r.title, durationMinutes: r.durationMinutes as number }));
    try {
      const result = await requestAiDraft({ tasks, date: selectedDate, provider: aiProvider });
      if (result.source === 'ai' && result.placements && result.placements.length > 0) {
        const next = proposalFromAiPlacements({ placements: result.placements, summary: result.summary || '', rows: placementRows, workloadTargetMinutes: target, startDate: selectedDate });
        setExcluded([]);
        setProposal(next);
        setApproval(null);
        setResults([]);
        setReasons([]);
        setRefusalCode(null);
        setUnverified([]);
        setRequestChecks(null);
        setPhase('drafted');
        setAiSource({ provider: result.provider, model: result.model, summary: result.summary || '' });
        setAiFallback(null);
      } else {
        draft([]);
        setAiFallback({ code: result.code || 'NO_AI_DRAFT', message: result.message || 'The provider did not produce a draft.' });
      }
    } catch (cause) {
      draft([]);
      setAiFallback({ code: 'AI_DRAFT_FAILED', message: cause instanceof Error ? cause.message : 'The AI draft could not run.' });
    } finally {
      setAiBusy(false);
    }
  };

  const dropChange = (taskId: string) => {
    if (!proposal) return;
    draft([...excluded, `task:${taskId}`]);
  };

  const revise = async () => {
    if (approval && approval.status === 'PENDING') {
      try {
        await rejectProposal(approval.approvalId, 'Revised by operator before approval.');
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : 'Could not close the previous proposal.');
        return;
      }
    }
    draft(excluded);
  };

  const request = async () => {
    if (!proposal) return;
    setError(null);
    setReasons([]);
    setRefusalCode(null);
    // Pre-approval validation against the schedule as it is now.
    const pre = validatePlacements({ changes: proposal.changes, rows: placementRows, workloadTargetMinutes: target, dates });
    setRequestChecks(pre);
    if (!pre.every((c) => c.passed)) {
      setError('A local check failed. Drop or revise the flagged changes before requesting approval.');
      return;
    }
    setPhase('requesting');
    try {
      const opened = await createPlacementProposal({ title: proposal.title, reasoning: proposal.reasoning, changes: proposal.changes, source: aiSource ? 'ai' : 'deterministic', provider: aiSource?.provider });
      setApproval(opened);
      setUnverified(opened.unverified);
      setPhase('awaiting');
    } catch (cause) {
      setPhase('drafted');
      if (cause instanceof PlanningRefusal) {
        setReasons(cause.reasons);
        setRefusalCode(cause.code);
        setUnverified(cause.unverified);
        setError('The server refused this proposal. Drop or revise the flagged changes, then request approval again.');
      } else {
        setError(cause instanceof Error ? cause.message : 'The proposal could not be opened.');
      }
    }
  };

  const approve = async () => {
    if (!approval) return;
    setPhase('applying');
    setError(null);
    setReasons([]);
    setRefusalCode(null);
    try {
      const outcome = await applyProposal(approval.approvalId);
      setResults(outcome.results);
      setUnverified(outcome.unverified);
      if (outcome.approvalStatus) setApproval({ ...approval, status: outcome.approvalStatus });
      setPhase('applied');
      if (!outcome.ok) setError(`${outcome.results.filter((r) => !r.ok).length} change(s) failed. The others were written.`);
    } catch (cause) {
      if (cause instanceof PlanningRefusal) {
        // The server refused before writing anything. The proposal stays open for revision or rejection.
        setReasons(cause.reasons);
        setRefusalCode(cause.code);
        setUnverified(cause.unverified);
        setPhase('awaiting');
        setError(cause.code === 'APPLY_ROLLED_BACK'
          ? 'Nothing was applied. A write failed and the calendar was restored to its previous state.'
          : 'The server refused to apply this proposal. Nothing was written.');
        return;
      }
      setPhase('awaiting');
      setError(cause instanceof Error ? cause.message : 'Apply failed. Nothing was confirmed.');
    }
  };

  const titleFor = (taskId?: string) => proposal?.changes.find((c) => c.taskId === taskId)?.title || taskId || 'Proposal';

  const reject = async () => {
    if (!approval) return;
    setError(null);
    try {
      await rejectProposal(approval.approvalId, 'Rejected by operator.');
      setPhase('rejected');
      setApproval({ ...approval, status: 'DENIED' });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Rejection failed.');
    }
  };

  // Stage table: every validation stage in its own labelled group.
  const stageRows: StageRow[] = useMemo(() => {
    if (!proposal) return [];
    const rows: StageRow[] = checkRows('Draft (local)', proposal.checks);
    if (requestChecks) rows.push(...checkRows('Pre-approval (local)', requestChecks));
    if (results.length > 0) {
      rows.push({
        stage: 'Authoritative pre-Apply (server)',
        check: 'Server re-validated every change',
        passed: true,
        detail: 'Checked against the current calendar and planning records before any write.',
      });
    } else if (refusalCode || reasons.length) {
      rows.push({
        stage: 'Authoritative pre-Apply (server)',
        check: 'Server validation',
        passed: false,
        detail: `Refused${refusalCode ? ` (${refusalCode})` : ''}: ${reasons.length} reason(s). Nothing was written.`,
      });
    }
    if (verification) {
      rows.push(...verification.checks.map((c) => ({ stage: 'Post-execution', check: c.label, passed: c.passed, detail: c.detail })));
    }
    if (phase === 'applied') {
      if (currentWarnings.length === 0) {
        rows.push({ stage: 'Current schedule', check: 'No overlapping records', passed: true, detail: 'No overlaps in the schedule loaded in this view.' });
      } else {
        currentWarnings.forEach((w) => rows.push({ stage: 'Current schedule', check: w.label, passed: null, detail: w.detail }));
      }
    }
    return rows;
  }, [proposal, requestChecks, results, refusalCode, reasons, verification, phase, currentWarnings]);

  const changeOwner = (taskId: string) => proposal?.changes.find((c) => c.taskId === taskId);
  const hasOpenStage = phase === 'drafted' || phase === 'awaiting';

  return (
    <section className="planningProposals" aria-label="AI and rules proposals">
      <header className="planningProposalsHead">
        <div>
          <span className="planningViewEyebrow">Proposals</span>
          <h3>Place unscheduled tasks</h3>
          <p className="planningInspectorMuted">Rules-based by default. Draft with AI asks the chosen provider; the server then checks every placement before anything can be approved.</p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => draft([])} disabled={phase === 'requesting' || phase === 'applying'}>
          {proposal ? 'Redraft' : 'Draft proposal'}
        </Button>
        <div className="planningAiControls">
          <label className="planningAiProvider">
            <span className="planningInspectorMuted">Provider</span>
            <select value={aiProvider} onChange={(e) => setAiProvider(e.target.value)} disabled={aiBusy || phase === 'requesting' || phase === 'applying'}>
              <option value="ollama">Ollama (local)</option>
              <option value="lmstudio">LM Studio (local)</option>
              <option value="openai">OpenAI</option>
              <option value="anthropic">Anthropic</option>
              <option value="gemini">Gemini</option>
            </select>
          </label>
          <Button variant="secondary" size="sm" onClick={draftWithAi} disabled={aiBusy || phase === 'requesting' || phase === 'applying'}>
            {aiBusy ? 'Drafting…' : 'Draft with AI'}
          </Button>
        </div>
      </header>

      {status && (
        <div className="planningProposalStatusBar">
          <StatusBadge status={status} />
          <p className="planningProposalPhase" role="status">{STATUS_META[status].summary}</p>
        </div>
      )}
      {!status && <p className="planningProposalPhase" role="status">{PHASE_NOTE[phase]}</p>}
      {aiSource && (
        <p className="planningAiSource" role="status">
          AI draft from {aiSource.provider}{aiSource.model ? ` · ${aiSource.model}` : ''}. The model proposed these placements and the server checked them. Nothing is written until you approve.
        </p>
      )}
      {aiFallback && (
        <p className="planningAiFallback" role="status">
          Deterministic fallback ({aiFallback.code}). {aiFallback.message}
        </p>
      )}
      {notice && <p className="planningInspectorMuted">{notice}</p>}
      {error && <p className="planningInspectorError" role="alert">{error}</p>}
      {reasons.length > 0 && (
        <ul className="planningProposalReasons" aria-label="Server validation reasons">
          {reasons.map((reason, index) => (
            <li key={`${reason.code}-${reason.taskId || index}-${index}`}>
              <strong>{REASON_LABEL[reason.code] || reason.code}</strong>
              <span>{titleFor(reason.taskId)}: {reason.message}</span>
            </li>
          ))}
        </ul>
      )}

      {proposal && (
        <article className="planningProposalCard">
          <h4>{proposal.title}</h4>
          <p className="planningProposalReasoning">{proposal.reasoning}</p>

          <table className="planningProposalTable">
            <caption className="visually-hidden">Proposed placements</caption>
            <thead>
              <tr><th>Activity</th><th>Day</th><th>Time</th><th>Length</th><th aria-label="Actions" /></tr>
            </thead>
            <tbody>
              {proposal.changes.map((change) => (
                <tr key={change.taskId}>
                  <td>{change.title}</td>
                  <td>{dayLabel(change.date)}</td>
                  <td>{clock(change.start)}–{clock(change.end)}</td>
                  <td>{hours(change.minutes)}</td>
                  <td>
                    {hasOpenStage && (
                      <button type="button" className="wsButton ghost" onClick={() => dropChange(change.taskId)} aria-label={`Drop ${change.title} from this proposal`}>Drop</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {proposal.unplaced.length > 0 && (
            <ul className="planningProposalUnplaced">
              {proposal.unplaced.map((item) => <li key={item.title}><strong>{item.title}</strong>: {item.reason}</li>)}
            </ul>
          )}

          <h4 className="planningProposalSub">Capacity before and after</h4>
          <table className="planningProposalTable planningProposalCapacity">
            <thead><tr><th>Day</th><th>Before</th><th>After</th><th>Target</th></tr></thead>
            <tbody>
              {proposal.after.map((day, index) => {
                const before = proposal.before[index].workloadMinutes;
                const pct = Math.min(100, (day.workloadMinutes / Math.max(1, day.targetMinutes)) * 100);
                return (
                  <tr key={day.date}>
                    <td>{dayLabel(day.date)}</td>
                    <td>{hours(before)}</td>
                    <td>
                      <span className="planningProposalMeter"><i style={{ width: `${pct}%` }} /></span>
                      {hours(day.workloadMinutes)}
                    </td>
                    <td>{target ? hours(target) : '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <h4 className="planningProposalSub">Validation by stage</h4>
          <table className="planningProposalTable planningValidationTable" aria-label="Validation by stage">
            <thead><tr><th>Stage</th><th>Check</th><th>Result</th><th>Detail</th></tr></thead>
            <tbody>
              {stageRows.map((row, index) => (
                <tr key={`${row.stage}-${row.check}-${index}`} data-result={row.passed === null ? 'warning' : row.passed ? 'pass' : 'fail'}>
                  <td>{row.stage}</td>
                  <td>{row.check}</td>
                  <td>
                    <span className="planningResult" data-result={row.passed === null ? 'warning' : row.passed ? 'pass' : 'fail'}>
                      {row.passed === null ? 'Warning' : row.passed ? 'Pass' : 'Fail'}
                    </span>
                  </td>
                  <td>{row.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="planningProposalActions">
            {phase === 'drafted' && (
              <>
                <Button variant="primary" size="sm" onClick={request} disabled={!proposal.changes.length || !draftChecksPass}>Request approval</Button>
                <Button variant="ghost" size="sm" onClick={() => draft(excluded)}>Revise</Button>
              </>
            )}
            {phase === 'requesting' && <Button variant="primary" size="sm" disabled>Opening…</Button>}
            {phase === 'awaiting' && (
              <>
                <Button variant="primary" size="sm" onClick={approve}>Approve and apply</Button>
                <Button variant="secondary" size="sm" onClick={reject}>Reject</Button>
                <Button variant="ghost" size="sm" onClick={revise}>Revise</Button>
              </>
            )}
            {phase === 'applying' && <Button variant="primary" size="sm" disabled>Applying…</Button>}
            {(phase === 'applied' || phase === 'rejected') && (
              <Button variant="ghost" size="sm" onClick={() => draft([])}>New proposal</Button>
            )}
          </div>

          {approval && (
            <p className="planningInspectorMuted">Ledger record <code>{approval.approvalId}</code> · ledger status {phase === 'rejected' ? 'DENIED' : approval.status}</p>
          )}

          {unverified.length > 0 && (phase === 'awaiting' || phase === 'applied') && (
            <div className="planningProposalUnverified" aria-label="Constraints not checked by the server">
              <strong>Not checked by the server</strong>
              <ul>
                {unverified.map((item) => <li key={item.constraint}>{item.reason}</li>)}
              </ul>
            </div>
          )}

          {results.length > 0 && (
            <>
              <h4 className="planningProposalSub">Execution record</h4>
              <table className="planningProposalTable planningExecutionTable" aria-label="Execution record">
                <thead><tr><th>Activity</th><th>Block</th><th>Result</th><th>Record</th></tr></thead>
                <tbody>
                  {results.map((result) => {
                    const change = changeOwner(result.taskId);
                    return (
                      <tr key={result.taskId} data-result={result.ok ? 'pass' : 'fail'}>
                        <td>{change?.title || result.taskId}</td>
                        <td>{change ? `${dayLabel(change.date)} ${clock(change.start)}–${clock(change.end)}` : '—'}</td>
                        <td>
                          <span className="planningResult" data-result={result.ok ? 'pass' : 'fail'}>
                            {result.ok ? `Written (${result.action || 'saved'})` : `Failed: ${result.error || 'unknown error'}`}
                          </span>
                        </td>
                        <td>{result.eventId ? <code>{result.eventId}</code> : '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </>
          )}
        </article>
      )}
    </section>
  );
};
