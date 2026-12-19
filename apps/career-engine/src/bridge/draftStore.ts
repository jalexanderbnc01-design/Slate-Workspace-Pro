/**
 * Agent proposal draft store.
 *
 * Drafts are AI-generated *proposals*. They never touch document state until
 * the user explicitly approves the preview in the Career Docs UI and an
 * apply-approved-draft command is received. Mutation descriptors live only in
 * this module and are never serialized over postMessage.
 */

import type {
  ApplyDraftResult,
  BridgeDraftChange,
  BridgeDraftPreview,
} from './protocol';
import type { CoverLetterContent, CoverLetterDocument, ResumeDocument } from '../types/career';

export type DraftMutation =
  | { type: 'resume-patch'; documentId: string; patch: (doc: ResumeDocument) => ResumeDocument }
  | { type: 'cover-letter-patch'; documentId: string; patch: (doc: CoverLetterDocument) => CoverLetterDocument }
  | { type: 'cover-letter-create'; title: string; content: CoverLetterContent; linkedJobId?: string; linkedResumeId?: string };

export interface AgentDraft {
  draftId: string;
  kind: BridgeDraftPreview['kind'];
  documentKind: 'resume' | 'cover-letter';
  /** Empty string when the approved draft creates a new document (never overwrites). */
  documentId: string;
  documentName?: string;
  documentVersionAtPreview: number;
  documentUpdatedAtAtPreview: string;
  title: string;
  rationale?: string;
  createdAt: string;
  expiresAt: string;
  status: 'pending' | 'approved' | 'applied' | 'discarded' | 'expired';
  changes: BridgeDraftChange[];
  mutation: DraftMutation;
}

const MAX_DRAFTS = 20;
const DRAFT_TTL_MS = 30 * 60 * 1000;

type DraftListener = (drafts: AgentDraft[]) => void;

const drafts = new Map<string, AgentDraft>();
const listeners = new Set<DraftListener>();

function isTerminal(draft: AgentDraft): boolean {
  return draft.status === 'applied' || draft.status === 'discarded';
}

function isExpired(draft: AgentDraft): boolean {
  return draft.status === 'expired' || Date.parse(draft.expiresAt) <= Date.now();
}

function notify(): void {
  const active = Array.from(drafts.values())
    .filter((d) => !isExpired(d) && !isTerminal(d))
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  listeners.forEach((listener) => {
    try {
      listener(active);
    } catch {
      // listener errors must never break the store
    }
  });
}

function prune(): void {
  for (const [id, draft] of drafts) {
    if (draft.status === 'expired' || isTerminal(draft) || Date.parse(draft.expiresAt) <= Date.now()) {
      drafts.delete(id);
    }
  }
  while (drafts.size > MAX_DRAFTS) {
    const oldest = Array.from(drafts.values())
      .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt))[0];
    if (!oldest) break;
    drafts.delete(oldest.draftId);
  }
}

export function createDraft(input: {
  kind: AgentDraft['kind'];
  documentKind: 'resume' | 'cover-letter';
  documentId: string;
  documentName?: string;
  documentVersionAtPreview: number;
  documentUpdatedAtAtPreview: string;
  title: string;
  rationale?: string;
  changes: BridgeDraftChange[];
  mutation: DraftMutation;
}): AgentDraft {
  const draftId = `ad-${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
  const createdAt = new Date().toISOString();
  const draft: AgentDraft = {
    ...input,
    draftId,
    status: 'pending',
    createdAt,
    expiresAt: new Date(Date.parse(createdAt) + DRAFT_TTL_MS).toISOString(),
  };
  drafts.set(draftId, draft);
  prune();
  notify();
  return draft;
}

export function getDraft(draftId: string): AgentDraft | undefined {
  return drafts.get(draftId);
}

/** Expire a draft deterministically (used when a command touches a stale draft). */
export function expireDraft(draftId: string): void {
  const draft = drafts.get(draftId);
  if (draft) {
    draft.status = 'expired';
    drafts.delete(draftId);
    notify();
  }
}

export function approveDraft(draftId: string): boolean {
  const draft = drafts.get(draftId);
  if (!draft || draft.status !== 'pending' || isExpired(draft)) return false;
  draft.status = 'approved';
  notify();
  return true;
}

export function discardDraft(draftId: string): boolean {
  const draft = drafts.get(draftId);
  if (!draft || draft.status === 'applied') return false;
  draft.status = 'discarded';
  drafts.delete(draftId);
  notify();
  return true;
}

export function markApplied(draftId: string): void {
  const draft = drafts.get(draftId);
  if (draft) {
    draft.status = 'applied';
    drafts.delete(draftId);
    notify();
  }
}

export function subscribe(listener: DraftListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function toPreview(draft: AgentDraft): BridgeDraftPreview {
  return {
    draftId: draft.draftId,
    kind: draft.kind,
    documentKind: draft.documentKind,
    documentId: draft.documentId,
    documentName: draft.documentName,
    title: draft.title,
    rationale: draft.rationale,
    createdAt: draft.createdAt,
    expiresAt: draft.expiresAt,
    status: draft.status === 'approved' ? 'approved' : 'pending',
    changes: draft.changes.map(({ target, label, before, after }) => ({ target, label, before, after })),
  };
}

/**
 * Validate that a draft is applyable exactly once:
 * user-approved, unexpired, and the target document is at the exact revision
 * captured when the draft was prepared (create-mutations skip the revision
 * guard because they never overwrite an existing document).
 * Throws a coded error on any violated precondition; does NOT mutate.
 */
export function assertApplyable(
  draftId: string,
  revisionOf: (documentKind: 'resume' | 'cover-letter', documentId: string) => { version: number; updatedAt: string } | undefined
): AgentDraft {
  const draft = drafts.get(draftId);
  if (!draft) {
    throw coded('draft_not_found', 'Draft not found, already applied, or expired.');
  }
  if (isExpired(draft)) {
    expireDraft(draftId);
    throw coded('draft_expired', 'Draft expired (30 minute lifetime).');
  }
  if (draft.status === 'applied') {
    throw coded('draft_applied', 'Draft was already applied exactly once.');
  }
  if (draft.status !== 'approved') {
    throw coded('approval_required', 'This proposal has not been approved by the user in the Career Docs UI yet.');
  }
  if (draft.mutation.type === 'cover-letter-create') {
    return draft;
  }
  const doc = revisionOf(draft.documentKind, draft.documentId);
  if (!doc) {
    throw coded('document_conflict', 'Target document no longer exists.');
  }
  if (doc.version !== draft.documentVersionAtPreview || doc.updatedAt !== draft.documentUpdatedAtAtPreview) {
    expireDraft(draftId);
    throw coded('document_conflict', 'Document changed since this draft was prepared. Rejecting stale draft.');
  }
  return draft;
}

function coded(code: string, message: string): Error & { code: string } {
  const err = new Error(message) as Error & { code: string };
  err.code = code;
  return err;
}

export function pendingDraftCount(): number {
  let count = 0;
  drafts.forEach((d) => {
    if (!isExpired(d) && !isTerminal(d) && (d.status === 'pending' || d.status === 'approved')) count += 1;
  });
  return count;
}
