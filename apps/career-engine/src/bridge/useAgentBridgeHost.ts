/**
 * Wires the agent bridge to the live CareerContext store.
 * Mounts exactly ONE bridge (singleton) for the document lifetime and
 * broadcasts context snapshots on document/module/target-job changes.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { useCareer } from '../store/CareerContext';
import {
  initAgentBridge,
  subscribeProgress,
  type AgentBridgeController,
  type BridgeProgressState,
} from './agentBridge';
import {
  approveDraft,
  discardDraft,
  subscribe as subscribeDrafts,
  type AgentDraft,
} from './draftStore';
import { toPreview } from './draftStore';
import { registerSectionReporter } from './bridgeRuntime';
import type { BridgeDraftPreview } from './protocol';

export interface AgentBridgeHostState {
  connected: boolean;
  progress: BridgeProgressState | null;
  drafts: BridgeDraftPreview[];
  lastEvent: { type: string; ok?: boolean; message?: string; at: string } | null;
  approve: (draftId: string) => void;
  discard: (draftId: string) => void;
}

const EMPTY_STATE: AgentBridgeHostState = {
  connected: false,
  progress: null,
  drafts: [],
  lastEvent: null,
  approve: () => {},
  discard: () => {},
};

let lastEventRef: AgentBridgeHostState['lastEvent'] = null;

export function useAgentBridgeHost(): AgentBridgeHostState {
  const career = useCareer();
  const [connected, setConnected] = useState(false);
  const [progress, setProgress] = useState<BridgeProgressState | null>(null);
  const [drafts, setDrafts] = useState<AgentDraft[]>([]);
  const [lastEvent, setLastEvent] = useState<AgentBridgeHostState['lastEvent']>(lastEventRef);
  const careerRef = useRef(career);
  careerRef.current = career;
  const sectionRef = useRef<string | null>(null);

  const controllerRef = useRef<AgentBridgeController | null>(null);

  // Mount the bridge once per document.
  useEffect(() => {
    const controller = initAgentBridge({
      getStore: () => careerRef.current as unknown as never,
    }) as AgentBridgeController;
    controllerRef.current = controller;
    setConnected(controller.ready);
    registerSectionReporter((section) => {
      sectionRef.current = section;
      controller.setSelectedSection(section);
    });
    return () => {
      controller.dispose();
      controllerRef.current = null;
      setConnected(false);
      void registerSectionReporter(null);
    };
  }, []);

  // Progress + draft subscriptions (single subscription each).
  useEffect(() => {
    const unsubProgress = subscribeProgress(setProgress);
    const unsubDrafts = subscribeDrafts(setDrafts);
    const onDone = (event: Event) => {
      const detail = (event as CustomEvent).detail ?? {};
      lastEventRef = {
        type: String(detail.command ?? 'unknown'),
        ok: Boolean(detail.ok),
        message: detail.message ? String(detail.message) : undefined,
        at: new Date().toISOString(),
      };
      setLastEvent(lastEventRef);
    };
    window.addEventListener('career-docs:bridge-done', onDone);
    return () => {
      unsubProgress();
      unsubDrafts();
      window.removeEventListener('career-docs:bridge-done', onDone);
    };
  }, []);

  // Context sync on navigation / active document / target job changes.
  const {
    activeModule,
    activeResumeId,
    activeCoverLetterId,
    selectedJobId,
    activeResume,
    activeCoverLetter,
  } = career;
  useEffect(() => {
    controllerRef.current?.broadcastContext(true);
  }, [activeModule, activeResumeId, activeCoverLetterId, selectedJobId]);

  // Push context when document contents change (unsaved/status refresh).
  useEffect(() => {
    if (!activeResume && !activeCoverLetter) return;
    const timer = window.setTimeout(() => controllerRef.current?.broadcastContext(), 400);
    return () => window.clearTimeout(timer);
  }, [activeResume?.updatedAt, activeCoverLetter?.updatedAt]);

  // Push context when the server-side snapshot lands (unsaved status flips).
  useEffect(() => {
    controllerRef.current?.broadcastContext();
  }, [career.serverSavedAt]);

  return useMemo(
    () => ({
      connected,
      progress,
      drafts: drafts.map(toPreview),
      lastEvent,
      approve: (draftId: string) => {
        approveDraft(draftId);
      },
      discard: (draftId: string) => {
        discardDraft(draftId);
      },
    }),
    [connected, progress, drafts, lastEvent]
  );
}
