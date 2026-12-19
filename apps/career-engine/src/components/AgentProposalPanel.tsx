/**
 * AgentProposalPanel — the explicit human-approval surface for XELIME
 * (Career Engine agent) proposals inside Career Docs.
 *
 * Document-changing agent commands can ONLY produce drafts here. The user
 * reviews the exact before/after diff and must click "Approve & queue apply"
 * before the parent can ever apply the change via apply-approved-draft.
 * Nothing is applied silently, ever.
 */

import React, { useMemo, useState } from 'react';
import { Bot, Check, Loader2, ShieldAlert, Trash2, X } from 'lucide-react';
import { useAgentBridgeHost } from '../bridge/useAgentBridgeHost';

const COMMAND_LABELS: Record<string, string> = {
  'career-docs:get-context': 'Reading Career Docs context',
  'career-docs:analyze-job': 'Analyzing job posting',
  'career-docs:improve-section': 'Preparing section improvement',
  'career-docs:rewrite-selection': 'Preparing selection rewrite',
  'career-docs:generate-cover-letter': 'Drafting cover letter',
  'career-docs:review-application': 'Reviewing application',
};

export function AgentProposalPanel() {
  const { connected, progress, drafts, lastEvent, approve, discard } = useAgentBridgeHost();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [dismissedSignal, setDismissedSignal] = useState<string | null>(null);

  const visibleDrafts = drafts;
  const activeProgress = progress && progress.command !== 'career-docs:get-context' ? progress : null;
  const signalKey = lastEvent ? `${lastEvent.at}|${lastEvent.type}` : null;
  const signal = signalKey && signalKey !== dismissedSignal ? lastEvent : null;

  const title = useMemo(() => {
    if (activeProgress) return COMMAND_LABELS[activeProgress.command] ?? 'Working with XELIME…';
    return 'Agent Proposals';
  }, [activeProgress]);

  if (!connected && visibleDrafts.length === 0 && !activeProgress) return null;

  return (
    <div
      data-agent-bridge-panel
      className="fixed bottom-4 right-4 z-40 w-[380px] max-w-[calc(100vw-2rem)] rounded-lg border border-slate-300 bg-white shadow-xl shadow-slate-900/10 overflow-hidden"
      role="region"
      aria-label="Agent proposals requiring approval"
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <Bot className="w-4 h-4 text-indigo-600 shrink-0" />
          <span className="text-xs font-semibold text-slate-800 truncate">{title}</span>
          {activeProgress && <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-500 shrink-0" />}
        </div>
        <span
          className={`shrink-0 inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold font-mono ${
            connected ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-500 border border-slate-200'
          }`}
        >
          {connected ? 'BRIDGE ON' : 'BRIDGE OFF'}
        </span>
      </div>

      {signal && (
        <div
          role="status"
          className={`px-3 py-1.5 text-[11px] flex items-center justify-between gap-2 border-b ${
            signal.ok
              ? 'bg-emerald-50 border-emerald-100 text-emerald-800'
              : 'bg-rose-50 border-rose-100 text-rose-800'
          }`}
        >
          <span className="truncate">
            {signal.ok ? '✓' : '✕'} {signal.type.replace('career-docs:', '')}
            {signal.message ? ` — ${signal.message}` : ''}
          </span>
          <button
            type="button"
            onClick={() => setDismissedSignal(signalKey)}
            className="shrink-0 opacity-60 hover:opacity-100 cursor-pointer"
            aria-label="Dismiss status"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {visibleDrafts.length === 0 ? (
        <div className="px-3 py-3 text-[11px] text-slate-500">
          {activeProgress
            ? 'The agent is preparing a proposal. Your document will not change until you review and approve it.'
            : 'No pending agent proposals. The agent can prepare edits here for your review before anything is applied.'}
        </div>
      ) : (
        <ul className="max-h-[320px] overflow-y-auto divide-y divide-slate-100">
          {visibleDrafts.map((draft) => {
            const isOpen = expanded === draft.draftId;
            return (
              <li key={draft.draftId} className="px-3 py-2.5">
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setExpanded(isOpen ? null : draft.draftId)}
                    className="text-left min-w-0 flex-1 cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <span className="block text-xs font-semibold text-slate-800 truncate">{draft.title}</span>
                    <span className="block text-[11px] text-slate-500 truncate">
                      {draft.changes.length} change{draft.changes.length === 1 ? '' : 's'} ·{' '}
                      {draft.documentKind === 'resume' ? 'Resume' : 'Cover letter'}
                      {draft.documentName ? ` — ${draft.documentName}` : ''}
                      {draft.status === 'approved' ? ' · APPROVED' : ''}
                    </span>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    {draft.status === 'pending' && (
                      <button
                        type="button"
                        data-agent-approve={draft.draftId}
                        onClick={() => approve(draft.draftId)}
                        className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold bg-indigo-600 text-white hover:bg-indigo-500 cursor-pointer"
                      >
                        <Check className="w-3 h-3" /> Approve
                      </button>
                    )}
                    {draft.status === 'approved' && (
                      <span className="inline-flex items-center gap-1 rounded px-2 py-1 text-[10px] font-semibold font-mono bg-indigo-50 text-indigo-700 border border-indigo-200">
                        <ShieldAlert className="w-3 h-3" /> APPROVED — awaiting apply
                      </span>
                    )}
                    <button
                      type="button"
                      data-agent-discard={draft.draftId}
                      onClick={() => discard(draft.draftId)}
                      className="inline-flex items-center rounded px-1.5 py-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      aria-label="Discard proposal"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                {draft.rationale && (
                  <p className="mt-1 text-[11px] text-slate-600 line-clamp-2">{draft.rationale}</p>
                )}
                {isOpen && (
                  <div className="mt-2 space-y-2">
                    {draft.changes.map((change) => (
                      <div key={change.target} className="rounded border border-slate-200 overflow-hidden">
                        <div className="bg-slate-50 px-2 py-1 text-[10px] font-mono font-semibold text-slate-600 uppercase tracking-wide">
                          {change.label}
                        </div>
                        <div className="grid grid-cols-2 text-[11px] leading-snug">
                          <div className="px-2 py-1.5 bg-rose-50/60 text-rose-900 whitespace-pre-wrap break-words border-r border-slate-200">
                            {change.before || '(empty)'}
                          </div>
                          <div className="px-2 py-1.5 bg-emerald-50/60 text-emerald-900 whitespace-pre-wrap break-words">
                            {change.after || '(empty)'}
                          </div>
                        </div>
                      </div>
                    ))}
                    <p className="text-[10px] text-slate-400 font-mono">
                      draft {draft.draftId} · expires {new Date(draft.expiresAt).toLocaleTimeString()}
                    </p>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
