/**
 * Career Docs Agent Bridge — typed postMessage protocol (v1).
 *
 * Namespace: 'career-docs'. Only the Career Engine shell (the iframe parent)
 * may send requests; XELIME reaches this API exclusively through the shell's
 * parent-side client. No provider keys, Firebase credentials, or auth tokens
 * ever travel through this protocol.
 */

import type { ResumeSectionKey, ReviewScope } from '../types/career';

export const BRIDGE_NAMESPACE = 'career-docs';
export const BRIDGE_VERSION = 1;

export type BridgeMessageType =
  // lifecycle
  | 'bridge:hello'
  // context (read-only)
  | 'career-docs:get-context'
  // generate-only commands (return proposals, never mutate documents)
  | 'career-docs:analyze-job'
  | 'career-docs:improve-section'
  | 'career-docs:rewrite-selection'
  | 'career-docs:generate-cover-letter'
  | 'career-docs:review-application'
  // context mutation (app metadata only — never document text)
  | 'career-docs:set-target-job'
  // draft workflow
  | 'career-docs:prepare-draft'
  | 'career-docs:apply-approved-draft';

export type BridgeEventType =
  | 'context'
  | 'progress'
  | 'completed'
  | 'cancelled'
  | 'validation'
  | 'failure';

export interface BridgeRequest {
  v: number;
  ns: typeof BRIDGE_NAMESPACE;
  kind: 'request';
  type: BridgeMessageType;
  requestId: string;
  payload?: unknown;
}

export interface BridgeErrorShape {
  code: BridgeErrorCode;
  message: string;
}

export type BridgeErrorCode =
  | 'bad_envelope'
  | 'unknown_type'
  | 'invalid_payload'
  | 'untrusted_origin'
  | 'bridge_disabled'
  | 'ai_unreachable'
  | 'ai_error'
  | 'timeout'
  | 'no_document'
  | 'no_selection'
  | 'no_target_job'
  | 'draft_not_found'
  | 'draft_expired'
  | 'draft_applied'
  | 'approval_required'
  | 'document_conflict'
  | 'internal_error';

export interface BridgeResponse {
  v: number;
  ns: typeof BRIDGE_NAMESPACE;
  kind: 'response';
  type: BridgeMessageType;
  requestId: string;
  ok: boolean;
  status: 'ok' | 'error';
  result?: unknown;
  error?: BridgeErrorShape;
}

export interface BridgeEvent {
  v: number;
  ns: typeof BRIDGE_NAMESPACE;
  kind: 'event';
  type: BridgeEventType;
  requestId?: string;
  payload?: unknown;
}

export type BridgeEnvelope = BridgeRequest | BridgeResponse | BridgeEvent;

// ---------------------------------------------------------------------------
// Context payload (get-context result + 'context' events)
// ---------------------------------------------------------------------------

export interface BridgeTargetJob {
  jobId: string;
  title: string;
  company: string;
  location?: string;
}

export interface BridgeActiveDocument {
  kind: 'resume' | 'cover-letter';
  id: string;
  name: string;
  version: number;
  updatedAt: string;
}

export interface BridgeContextPayload {
  activeModule: string;
  activeDocument: BridgeActiveDocument | null;
  selectedSection: string | null;
  selectedSectionLabel: string | null;
  targetJob: BridgeTargetJob | null;
  unsavedChanges: boolean;
  counts: {
    resumes: number;
    coverLetters: number;
    jobs: number;
  };
  bridgeProtocolVersion: number;
}

// ---------------------------------------------------------------------------
// Draft workflow payloads
// ---------------------------------------------------------------------------

export interface BridgeDraftChange {
  /** Stable target identifier, e.g. 'summary.content' or 'experience:exp-1:achievements[0]' */
  target: string;
  label: string;
  before: string;
  after: string;
}

/** Serializable subset delivered to the parent/UI. The apply closures stay inside the app. */
export interface BridgeDraftPreview {
  draftId: string;
  kind: 'resume-section' | 'cover-letter-paragraph' | 'cover-letter-full' | 'selection-replacement';
  documentKind: 'resume' | 'cover-letter';
  documentId: string;
  documentName?: string;
  title: string;
  rationale?: string;
  createdAt: string;
  expiresAt: string;
  status: 'pending' | 'approved';
  changes: BridgeDraftChange[];
}

export interface DraftWorkflowResult {
  draftId: string;
  status: 'pending';
  preview: BridgeDraftPreview;
  message: string;
}

export interface ApplyDraftResult {
  draftId: string;
  applied: true;
  documentKind: 'resume' | 'cover-letter';
  documentId: string;
  appliedChanges: Array<{ target: string; label: string }>;
  undoSnapshotId: string | null;
}

// ---------------------------------------------------------------------------
// Per-command payload shapes
// ---------------------------------------------------------------------------

export interface GetContextPayload {
  /** reserved */
}

export interface AnalyzeJobPayload {
  jobTitle?: string;
  company?: string;
  jobDescription: string;
}

export interface ImproveSectionPayload {
  documentKind?: 'resume' | 'cover-letter';
  section?: ResumeSectionKey | 'personal';
  experienceId?: string;
  instruction?: string;
}

export interface RewriteSelectionPayload {
  /** Explicit text to rewrite; falls back to the in-app text selection */
  text?: string;
  documentKind?: 'resume' | 'cover-letter';
  instruction?: string;
}

export interface GenerateCoverLetterPayload {
  resumeId?: string;
  jobId?: string;
  writingStyle?: string;
  length?: string;
}

export interface ReviewApplicationPayload {
  scope?: ReviewScope;
}

export interface SetTargetJobPayload {
  jobId?: string;
  title?: string;
  company?: string;
  location?: string;
  jobDescription?: string;
}

export type PrepareDraftPayload =
  | { kind: 'improve-section'; params: ImproveSectionPayload }
  | { kind: 'rewrite-selection'; params: RewriteSelectionPayload }
  | { kind: 'generate-cover-letter'; params: GenerateCoverLetterPayload };

export interface ApplyApprovedDraftPayload {
  draftId: string;
  /** Must be explicitly true — the user approved the preview in the Career Docs UI. */
  approved: boolean;
}

// ---------------------------------------------------------------------------
// Validation helpers (dependency-free schema checks)
// ---------------------------------------------------------------------------

export class BridgeValidationError extends Error {
  code: BridgeErrorCode;
  constructor(code: BridgeErrorCode, message: string) {
    super(message);
    this.code = code;
    this.name = 'BridgeValidationError';
  }
}

export function isBridgeEnvelope(value: unknown): value is BridgeEnvelope {
  return (
    typeof value === 'object' &&
    value !== null &&
    (value as Record<string, unknown>).ns === BRIDGE_NAMESPACE &&
    (value as Record<string, unknown>).v === BRIDGE_VERSION
  );
}

export function isBridgeRequest(value: unknown): value is BridgeRequest {
  return (
    isBridgeEnvelope(value) &&
    (value as BridgeEnvelope).kind === 'request' &&
    typeof (value as BridgeRequest).requestId === 'string'
  );
}

const KNOWN_REQUEST_TYPES: BridgeMessageType[] = [
  'bridge:hello',
  'career-docs:get-context',
  'career-docs:analyze-job',
  'career-docs:improve-section',
  'career-docs:rewrite-selection',
  'career-docs:generate-cover-letter',
  'career-docs:review-application',
  'career-docs:set-target-job',
  'career-docs:prepare-draft',
  'career-docs:apply-approved-draft',
];

export function isKnownRequestType(type: string): type is BridgeMessageType {
  return (KNOWN_REQUEST_TYPES as string[]).includes(type);
}

/** requestId: 8-128 chars of URL-safe token characters. */
export function isValidRequestId(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{8,128}$/.test(value);
}

export function clampText(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value.length > max ? value.slice(0, max) : value;
}

export function requireString(
  value: unknown,
  field: string,
  min = 1,
  max = 20000
): string {
  if (typeof value !== 'string' || value.trim().length < min) {
    throw new BridgeValidationError('invalid_payload', `${field} is required (string, min ${min} chars).`);
  }
  const clamped = clampText(value, max);
  if (clamped.length === 0) {
    throw new BridgeValidationError('invalid_payload', `${field} must not be empty.`);
  }
  return clamped;
}

export function optionalString(value: unknown, field: string, max = 2000): string | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value !== 'string') {
    throw new BridgeValidationError('invalid_payload', `${field} must be a string.`);
  }
  return clampText(value, max);
}

export function optionalEnum<T extends string>(
  value: unknown,
  field: string,
  allowed: readonly T[]
): T | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value !== 'string' || !(allowed as readonly string[]).includes(value)) {
    throw new BridgeValidationError(
      'invalid_payload',
      `${field} must be one of: ${allowed.join(', ')}.`
    );
  }
  return value as T;
}

export function requirePlainObject(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new BridgeValidationError('invalid_payload', 'payload must be an object.');
  }
  return value as Record<string, unknown>;
}
