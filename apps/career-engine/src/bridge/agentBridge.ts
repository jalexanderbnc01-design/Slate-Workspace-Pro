/**
 * Career Docs Agent Bridge host (iframe side).
 *
 * Runs INSIDE the Career Docs app. Accepts typed requests ONLY from the
 * Career Engine shell document (the iframe parent), validates envelope +
 * schema + requestId, and answers every request with a same-requestId ack.
 * Context/progress/completion events are broadcast to the parent.
 *
 * Guarantees:
 * - Exactly ONE window 'message' listener per document (singleton init guard).
 * - Fail-closed on unknown origins: nothing is parsed, nothing is replied.
 * - Never exposes provider keys, Firebase credentials, or auth tokens.
 */

import {
  BRIDGE_NAMESPACE,
  BRIDGE_VERSION,
  BridgeValidationError,
  isBridgeRequest,
  isKnownRequestType,
  isValidRequestId,
  type BridgeEnvelope,
  type BridgeEvent,
  type BridgeErrorShape,
  type BridgeErrorCode,
  type BridgeEventType,
  type BridgeMessageType,
  type BridgeRequest,
  type BridgeResponse,
} from './protocol';
import {
  buildContext,
  handleAnalyzeJob,
  handleApplyApprovedDraft,
  handleGenerateCoverLetter,
  handleGetContext,
  handleImproveSection,
  handlePrepareDraft,
  handleReviewApplication,
  handleRewriteSelection,
  handleSetTargetJob,
  normalizeAiFailure,
} from './agentCommandHandlers';
import type { CareerStore } from './agentCommandHandlers';

export interface AgentBridgeController {
  ready: boolean;
  dispose: () => void;
  /** Emit an event envelope to the Career Engine parent. No-op when the parent origin is unknown. */
  broadcast: (type: BridgeEventType, payload: unknown, requestId?: string) => void;
  /** Emit a context snapshot to the parent. */
  broadcastContext: (forced?: boolean) => void;
  /** Update the currently selected section (wired to the editor UI). */
  setSelectedSection: (section: string | null) => void;
}

interface StoreProvider {
  getStore: () => CareerStore;
}

const DISPOSABLE: AgentBridgeController = {
  ready: false,
  dispose: () => {},
  broadcast: () => {},
  broadcastContext: () => {},
  setSelectedSection: () => {},
};

let activeController: AgentBridgeController | null = null;

/** Resolve the parent (Career Engine shell) origin once, fail-closed if unknown. */
function resolveParentOrigin(): string | null {
  try {
    if (window.parent === window) return null; // not embedded in Slate — bridge disabled
    const referrer = document.referrer;
    if (!referrer) return null;
    const origin = new URL(referrer).origin;
    if (!origin || origin === 'null') return null;
    return origin;
  } catch {
    return null;
  }
}

function buildResponse(
  request: BridgeRequest,
  ok: boolean,
  status: 'ok' | 'error',
  result?: unknown,
  error?: BridgeErrorShape
): BridgeResponse {
  return {
    v: BRIDGE_VERSION,
    ns: BRIDGE_NAMESPACE,
    kind: 'response',
    type: request.type,
    requestId: request.requestId,
    ok,
    status,
    ...(ok ? { result } : { error }),
  };
}

function buildEvent(type: BridgeEventType, payload: unknown, requestId?: string): BridgeEvent {
  return {
    v: BRIDGE_VERSION,
    ns: BRIDGE_NAMESPACE,
    kind: 'event',
    type,
    ...(requestId ? { requestId } : {}),
    payload,
  };
}

function postToParent(target: Window, origin: string, envelope: BridgeEnvelope): void {
  try {
    target.postMessage(envelope, origin);
  } catch {
    // parent may be gone (window closed); nothing to do
  }
}

async function dispatchCommand(
  store: CareerStore,
  type: BridgeMessageType,
  payload: unknown,
  selectedSection: string | null
): Promise<unknown> {
  switch (type) {
    case 'bridge:hello':
      return { ready: true, protocolVersion: BRIDGE_VERSION };
    case 'career-docs:get-context':
      return handleGetContext(store, payload, selectedSection);
    case 'career-docs:analyze-job':
      return handleAnalyzeJob(store, payload);
    case 'career-docs:improve-section':
      return handleImproveSection(store, payload);
    case 'career-docs:rewrite-selection':
      return handleRewriteSelection(store, payload);
    case 'career-docs:generate-cover-letter':
      return handleGenerateCoverLetter(store, payload);
    case 'career-docs:review-application':
      return handleReviewApplication(store, payload);
    case 'career-docs:set-target-job':
      return handleSetTargetJob(store, payload);
    case 'career-docs:prepare-draft':
      return handlePrepareDraft(store, payload);
    case 'career-docs:apply-approved-draft':
      return handleApplyApprovedDraft(store, payload);
    default:
      throw new BridgeValidationError('unknown_type', `Unknown bridge command '${type}'.`);
  }
}

export function initAgentBridge(storeProvider: StoreProvider): AgentBridgeController {
  // Singleton guard: never register a second listener in the same document.
  if (activeController) return activeController;

  const parentOrigin = resolveParentOrigin();
  if (!parentOrigin) return DISPOSABLE;

  let selectedSection: string | null = null;
  let lastContextSignature = '';

  const broadcast = (type: BridgeEventType, payload: unknown, requestId?: string) => {
    postToParent(window.parent, parentOrigin, buildEvent(type, payload, requestId));
  };

  const broadcastContext = (forced = false) => {
    try {
      const context = buildContext(storeProvider.getStore(), selectedSection);
      const signature = JSON.stringify(context);
      if (!forced && signature === lastContextSignature) return;
      lastContextSignature = signature;
      broadcast('context', context);
    } catch {
      // context snapshots are best-effort
    }
  };

  const onMessage = (event: MessageEvent) => {
    // Hard origin gate: parse nothing from unknown senders.
    if (event.origin !== parentOrigin) return;
    if (event.source !== window.parent) return;

    const data: unknown = event.data;
    if (!isBridgeRequest(data)) return; // silently ignore malformed/foreign envelopes

    const request = data as BridgeRequest;
    if (!isKnownRequestType(request.type) || !isValidRequestId(request.requestId)) {
      postToParent(
        event.source as Window,
        event.origin,
        buildResponse(request, false, 'error', undefined, {
          code: request.type && isKnownRequestType(String(request.type)) ? 'bad_envelope' : 'unknown_type',
          message: 'Malformed bridge request (unknown type or invalid requestId).',
        })
      );
      return;
    }

    const store = storeProvider.getStore();

    // In-progress state in Career Docs itself (visible banner via DOM event).
    announceProgress(request.type, request.requestId);

    dispatchCommand(store, request.type, request.payload, selectedSection)
      .then((result) => {
        postToParent(event.source as Window, event.origin, buildResponse(request, true, 'ok', result));
        announceDone(request.type, request.requestId, true);
        // Context may have changed (set-target-job); push a fresh snapshot.
        broadcastContext();
      })
      .catch((error) => {
        const normalized = normalizeAiFailure(error);
        postToParent(
          event.source as Window,
          event.origin,
          buildResponse(request, false, 'error', undefined, normalized as { code: BridgeErrorCode; message: string })
        );
        broadcast('failure', {
          command: request.type,
          requestId: request.requestId,
          code: normalized.code,
          message: normalized.message,
        }, request.requestId);
        announceDone(request.type, request.requestId, false, normalized.message);
      });
  };

  window.addEventListener('message', onMessage);

  const controller: AgentBridgeController = {
    ready: true,
    dispose: () => {
      window.removeEventListener('message', onMessage);
      if (activeController === controller) activeController = null;
    },
    broadcast,
    broadcastContext,
    setSelectedSection: (section) => {
      selectedSection = section;
      broadcastContext();
    },
  };
  activeController = controller;

  // Announce readiness to the parent.
  broadcast('context', buildContext(storeProvider.getStore(), selectedSection), undefined);

  return controller;
}

// ---------------------------------------------------------------------------
// In-progress state inside Career Docs (banner consumed by AgentProposalPanel)
// ---------------------------------------------------------------------------

export interface BridgeProgressState {
  command: BridgeMessageType;
  requestId: string;
  startedAt: number;
}

type ProgressListener = (state: BridgeProgressState | null) => void;

const progressListeners = new Set<ProgressListener>();

export function subscribeProgress(listener: ProgressListener): () => void {
  progressListeners.add(listener);
  return () => {
    progressListeners.delete(listener);
  };
}

function announceProgress(command: BridgeMessageType, requestId: string): void {
  const state: BridgeProgressState = { command, requestId, startedAt: Date.now() };
  progressListeners.forEach((l) => l(state));
}

function announceDone(command: BridgeMessageType, requestId: string, ok: boolean, message?: string): void {
  progressListeners.forEach((l) => l(null));
  const done = new CustomEvent('career-docs:bridge-done', {
    detail: { command, requestId, ok, message: message ?? null },
  });
  try {
    window.dispatchEvent(done);
  } catch {
    // ignored
  }
}
