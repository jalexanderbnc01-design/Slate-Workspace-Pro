/**
 * Proposal lifecycle status for the Proposals panel. Pure and React-free so the mapping can be
 * regression-tested. Each status says what happened; the stage tables say why.
 */

export type ProposalStatus =
  | 'draft'
  | 'validation_failed'
  | 'ready'
  | 'pending'
  | 'approved'
  | 'applying'
  | 'applied'
  | 'rejected'
  | 'execution_failed'
  | 'stale';

export type StatusTone = 'neutral' | 'info' | 'warning' | 'danger' | 'success';

export const STATUS_META: Record<ProposalStatus, { label: string; tone: StatusTone; summary: string }> = {
  draft: { label: 'Draft', tone: 'neutral', summary: 'Drafted locally. Some tasks could not be placed. Nothing is written.' },
  validation_failed: { label: 'Validation failed', tone: 'danger', summary: 'A check failed. Drop or revise the flagged changes. Nothing is written.' },
  ready: { label: 'Ready for approval', tone: 'info', summary: 'Every local check passes. Request approval to open it in the ledger. Nothing is written yet.' },
  pending: { label: 'Pending approval', tone: 'warning', summary: 'Waiting for your decision in the approval ledger. Nothing is written until you approve.' },
  approved: { label: 'Approved', tone: 'info', summary: 'Approved, not yet applied. Apply again to write the blocks, or reject it.' },
  applying: { label: 'Applying', tone: 'info', summary: 'The server is re-validating and writing the approved blocks.' },
  applied: { label: 'Applied successfully', tone: 'success', summary: 'The server wrote every change. The execution record and verification are below.' },
  rejected: { label: 'Rejected', tone: 'neutral', summary: 'Rejected. Nothing was written.' },
  execution_failed: { label: 'Execution failed', tone: 'danger', summary: 'The write did not complete. See the execution record. Nothing is confirmed as written.' },
  stale: { label: 'Stale proposal', tone: 'warning', summary: 'A block changed or the approval expired after this was drafted. Rebuild the proposal from the current schedule.' },
};

export interface LifecycleInput {
  hasProposal: boolean;
  unplacedCount: number;
  /** Local draft checks (frozen at draft time). */
  draftChecksPass: boolean;
  phase: 'drafted' | 'requesting' | 'awaiting' | 'applying' | 'applied' | 'rejected';
  /** Ledger status of the approval record, when one exists. */
  approvalStatus: string | null;
  /** The last server refusal, if the most recent request or apply was refused. */
  refusal: { code: string | null; reasonCodes: string[] } | null;
  /** Per-change results from the apply response. */
  results: { ok: boolean }[];
}

const STALE_CODES = new Set(['STALE_RECORD', 'PROPOSAL_EXPIRED']);

export const deriveProposalStatus = (input: LifecycleInput): ProposalStatus | null => {
  if (!input.hasProposal) return null;
  if (input.phase === 'rejected') return 'rejected';
  if (input.phase === 'applying') return 'applying';
  if (input.phase === 'applied') {
    if (input.results.length > 0 && input.results.every((r) => r.ok)) return 'applied';
    return 'execution_failed';
  }
  if (input.refusal) {
    if (input.refusal.code === 'APPLY_ROLLED_BACK') return 'execution_failed';
    if (input.refusal.reasonCodes.some((code) => STALE_CODES.has(code))) return 'stale';
    if (input.refusal.code === 'PROPOSAL_EXPIRED') return 'stale';
    return 'validation_failed';
  }
  if (input.phase === 'requesting') return 'pending';
  if (input.phase === 'awaiting') {
    if (input.approvalStatus === 'APPROVED_ONCE') return 'approved';
    return 'pending';
  }
  // Drafted, not yet requested.
  if (!input.draftChecksPass) return 'validation_failed';
  if (input.unplacedCount > 0) return 'draft';
  return 'ready';
};
