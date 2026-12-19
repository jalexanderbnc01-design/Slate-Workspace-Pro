import type { PlacementChange } from '../core/planningProposals';

/**
 * Client for the Phase 15 proposal routes. Proposals are opened in the shared approval ledger;
 * nothing is written until the apply route runs after an explicit operator Approve.
 */

export interface ProposalApproval {
  approvalId: string;
  status: string;
  lifecycle?: string;
  toolId: string;
  reason?: string;
  createdAt?: number;
  expiresAt?: number;
}

export interface ApplyResult {
  taskId: string;
  ok: boolean;
  action?: string | null;
  eventId?: string | null;
  error?: string;
}

let cachedToken: string | null = null;

const localToken = async (): Promise<string> => {
  if (cachedToken) return cachedToken;
  const response = await fetch('/api/auth/local-token', { credentials: 'same-origin' });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.ok || !data.token) throw new Error(data.error || 'Local approval credentials are unavailable.');
  cachedToken = data.token;
  return cachedToken as string;
};

export const decisionHeaders = async (): Promise<Record<string, string>> => ({
  'Content-Type': 'application/json',
  'x-slate-local-token': await localToken(),
});

/** A server refusal with structured reasons. The server validates every change; the client shows the reasons. */
export interface ValidationReason {
  taskId?: string;
  assignmentId?: string;
  changeIndex?: number;
  code: string;
  message: string;
}

export interface UnverifiedConstraint {
  constraint: string;
  reason: string;
}

export class PlanningRefusal extends Error {
  code: string | null;
  reasons: ValidationReason[];
  unverified: UnverifiedConstraint[];
  constructor(message: string, code: string | null, reasons: ValidationReason[] = [], unverified: UnverifiedConstraint[] = []) {
    super(message);
    this.name = 'PlanningRefusal';
    this.code = code;
    this.reasons = reasons;
    this.unverified = unverified;
  }
}

/** Builds a refusal from a response. Pass the body if it was already read; a body can be read only once. */
export const refusalFromBody = (status: number, data: Record<string, unknown>, fallback: string): PlanningRefusal => {
  const reasons: ValidationReason[] = Array.isArray(data.errors) ? data.errors : [];
  const unverified: UnverifiedConstraint[] = Array.isArray(data.unverified) ? data.unverified : [];
  return new PlanningRefusal(String(data.error || data.code || `${fallback} (${status}).`), (data.code as string) || null, reasons, unverified);
};

const refusalFrom = async (response: Response, fallback: string, body?: Record<string, unknown>): Promise<PlanningRefusal> => {
  const data = body ?? await response.json().catch(() => ({}));
  return refusalFromBody(response.status, data, fallback);
};

export const createPlacementProposal = async (input: { title: string; reasoning: string; changes: PlacementChange[]; source?: 'ai' | 'deterministic'; provider?: string }): Promise<ProposalApproval & { unverified: UnverifiedConstraint[] }> => {
  const response = await fetch('/api/planning/proposals', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: input.title,
      reasoning: input.reasoning,
      changes: input.changes.map((c) => ({ taskId: c.taskId, assignmentId: c.assignmentId, title: c.title, start: c.start, end: c.end, category: c.category || 'WORK' })),
      source: input.source ?? 'deterministic',
      provider: input.provider ?? null,
    }),
  });
  if (!response.ok) throw await refusalFrom(response, 'Proposal could not be opened');
  const data = await response.json();
  return { ...(data.approval as ProposalApproval), unverified: Array.isArray(data.unverified) ? data.unverified : [] };
};

export const rejectProposal = async (approvalId: string, reason: string): Promise<void> => {
  const response = await fetch(`/api/slate/tools/approvals/${encodeURIComponent(approvalId)}/deny`, {
    method: 'POST',
    headers: await decisionHeaders(),
    body: JSON.stringify({ reason }),
  });
  if (!response.ok) throw await refusalFrom(response, 'Rejection failed');
};

export const applyProposal = async (approvalId: string): Promise<{ ok: boolean; results: ApplyResult[]; unverified: UnverifiedConstraint[]; approvalStatus: string | null }> => {
  const response = await fetch(`/api/planning/proposals/${encodeURIComponent(approvalId)}/apply`, {
    method: 'POST',
    headers: await decisionHeaders(),
    body: JSON.stringify({}),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw refusalFromBody(response.status, data, 'Apply failed');
  return {
    ok: !!data.ok,
    results: Array.isArray(data.results) ? data.results : [],
    unverified: Array.isArray(data.unverified) ? data.unverified : [],
    approvalStatus: typeof data.approval?.status === 'string' ? data.approval.status : null,
  };
};

export interface AiDraftPlacement { taskId: string; title: string; day: string; start: string; end: string; durationMinutes: number; reasoning: string }

/** Result of a provider-backed draft. A fallback carries a code and message; nothing was proposed. */
export interface AiDraftResult {
  ok: boolean;
  source: 'ai' | 'deterministic-fallback';
  fallback: boolean;
  provider: string;
  model: string | null;
  code?: string;
  message?: string;
  summary?: string;
  placements?: AiDraftPlacement[];
}

/** Asks the server for a provider-backed draft. The server validates it; this never approves or writes. */
export const requestAiDraft = async (input: { tasks: { taskId: string; title: string; durationMinutes: number }[]; date: string; provider: string; model?: string }): Promise<AiDraftResult> => {
  const response = await fetch('/api/planning/ai-draft', {
    method: 'POST',
    headers: await decisionHeaders(),
    body: JSON.stringify(input),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.draft) throw new Error(String(data.error || 'The AI draft could not run.'));
  return data.draft as AiDraftResult;
};
