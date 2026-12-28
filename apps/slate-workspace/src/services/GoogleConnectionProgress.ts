/**
 * GoogleConnectionProgress.ts
 * Ephemeral, attempt-scoped progress tracker for Google account connect / reconnect flows.
 * Tracks live steps emitted by GoogleOAuthManager, GoogleAccountManager, and the Google service registry.
 * Never persists credentials or secrets, never exposes tokens/codes, and isolates entries per attempt.
 */

export type ConnectionProgressStepId =
  | 'starting_authorization'
  | 'waiting_consent'
  | 'returning_to_slate'
  | 'checking_scopes'
  | 'loading_services'
  | 'final_result';

export type ConnectionProgressStepStatus =
  | 'pending'
  | 'active'
  | 'completed'
  | 'error'
  | 'cancelled'
  | 'skipped';

export type ConnectionAttemptMode = 'connect' | 'reconnect' | 'refresh' | 'grant_scopes';

export type ConnectionAttemptOutcome = 'in_progress' | 'succeeded' | 'failed' | 'cancelled';

export interface ConnectionProgressStep {
  id: ConnectionProgressStepId;
  label: string;
  status: ConnectionProgressStepStatus;
  detail?: string;
  timestamp?: string;
}

export interface ConfirmedConnectedService {
  serviceId: string;
  serviceName: string;
  connectionStatus: string;
}

export interface ConnectionProgressAttemptState {
  attemptId: string | null;
  mode: ConnectionAttemptMode;
  accountId: string | null;
  isOpen: boolean;
  status: ConnectionAttemptOutcome;
  startedAt: string | null;
  finishedAt: string | null;
  errorMessage: string | null;
  accountEmail: string | null;
  grantedScopeCount: number;
  confirmedServices: ConfirmedConnectedService[];
  steps: ConnectionProgressStep[];
}

const STEP_DEFINITIONS: Array<{ id: ConnectionProgressStepId; label: string }> = [
  { id: 'starting_authorization', label: 'Starting authorization' },
  { id: 'waiting_consent', label: 'Waiting for Google consent' },
  { id: 'returning_to_slate', label: 'Returning to Slate' },
  { id: 'checking_scopes', label: 'Checking granted scopes' },
  { id: 'loading_services', label: 'Loading available services' },
  { id: 'final_result', label: 'Final result' },
];

export function redactConnectionText(raw: string | null | undefined): string {
  if (!raw || typeof raw !== 'string') return '';
  let cleaned = raw;
  // Strip Bearer tokens, Google OAuth access tokens (ya29.*), refresh tokens (1//*), and JSON/query secret values
  cleaned = cleaned.replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, 'Bearer [REDACTED]');
  cleaned = cleaned.replace(/\bya29\.[A-Za-z0-9\-._~+/]+=*/g, '[REDACTED_TOKEN]');
  cleaned = cleaned.replace(/\b1\/\/[A-Za-z0-9\-._~+/]+=*/g, '[REDACTED_REFRESH_TOKEN]');
  cleaned = cleaned.replace(
    /([?&"\s,])(access_token|refresh_token|id_token|client_secret|code|authorization|secret|token)\s*([:=])\s*(["']?)[^"'\s,&}\]]+\4/gi,
    '$1$2$3$4[REDACTED]$4'
  );
  return cleaned;
}

function createInitialSteps(): ConnectionProgressStep[] {
  return STEP_DEFINITIONS.map((def) => ({
    id: def.id,
    label: def.label,
    status: 'pending',
  }));
}

function nowTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

type ProgressListener = (state: ConnectionProgressAttemptState) => void;

class GoogleConnectionProgressService {
  private static instance: GoogleConnectionProgressService;
  private seq = 0;
  private listeners = new Set<ProgressListener>();
  private state: ConnectionProgressAttemptState = {
    attemptId: null,
    mode: 'connect',
    accountId: null,
    isOpen: false,
    status: 'succeeded',
    startedAt: null,
    finishedAt: null,
    errorMessage: null,
    accountEmail: null,
    grantedScopeCount: 0,
    confirmedServices: [],
    steps: createInitialSteps(),
  };

  private constructor() {}

  public static getInstance(): GoogleConnectionProgressService {
    if (!GoogleConnectionProgressService.instance) {
      GoogleConnectionProgressService.instance = new GoogleConnectionProgressService();
    }
    return GoogleConnectionProgressService.instance;
  }

  public getState(): ConnectionProgressAttemptState {
    return {
      ...this.state,
      confirmedServices: [...this.state.confirmedServices],
      steps: this.state.steps.map((s) => ({ ...s })),
    };
  }

  public subscribe(listener: ProgressListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    const snapshot = this.getState();
    this.listeners.forEach((listener) => {
      try {
        listener(snapshot);
      } catch (err) {
        console.error('Error in connection progress listener', err);
      }
    });
  }

  public startAttempt(mode: ConnectionAttemptMode, accountId?: string | null, detail?: string): string {
    this.seq += 1;
    const attemptId = `google-conn-${Date.now()}-${this.seq}`;
    const steps = createInitialSteps();
    steps[0] = {
      ...steps[0],
      status: 'active',
      detail: redactConnectionText(detail || 'Preparing same-origin Google authorization request…'),
      timestamp: nowTime(),
    };
    this.state = {
      attemptId,
      mode,
      accountId: accountId || null,
      isOpen: true,
      status: 'in_progress',
      startedAt: nowTime(),
      finishedAt: null,
      errorMessage: null,
      accountEmail: null,
      grantedScopeCount: 0,
      confirmedServices: [],
      steps,
    };
    this.notify();
    return attemptId;
  }

  private matchesActiveAttempt(attemptId: string): boolean {
    return Boolean(attemptId && this.state.attemptId === attemptId && this.state.status === 'in_progress');
  }

  public updateStep(
    attemptId: string,
    stepId: ConnectionProgressStepId,
    status: ConnectionProgressStepStatus,
    detail?: string
  ): void {
    if (!this.matchesActiveAttempt(attemptId)) return;
    const idx = this.state.steps.findIndex((s) => s.id === stepId);
    if (idx === -1) return;
    this.state.steps[idx] = {
      ...this.state.steps[idx],
      status,
      detail: detail !== undefined ? redactConnectionText(detail) : this.state.steps[idx].detail,
      timestamp: nowTime(),
    };
    this.notify();
  }

  public completeSuccess(
    attemptId: string,
    summary: {
      accountEmail?: string | null;
      accountId?: string | null;
      grantedScopeCount: number;
      confirmedServices: ConfirmedConnectedService[];
      detail?: string;
    }
  ): void {
    if (!this.matchesActiveAttempt(attemptId)) return;
    const ts = nowTime();
    this.state.accountId = summary.accountId ?? this.state.accountId;
    this.state.accountEmail = summary.accountEmail ? redactConnectionText(summary.accountEmail) : null;
    this.state.grantedScopeCount = summary.grantedScopeCount;
    this.state.confirmedServices = summary.confirmedServices.map((s) => ({
      serviceId: s.serviceId,
      serviceName: s.serviceName,
      connectionStatus: s.connectionStatus,
    }));
    this.state.status = 'succeeded';
    this.state.finishedAt = ts;
    this.state.errorMessage = null;
    this.state.steps = this.state.steps.map((step) => {
      if (step.id === 'final_result') {
        return {
          ...step,
          status: 'completed',
          label: 'Connection succeeded',
          detail: redactConnectionText(
            summary.detail ||
              `Verified ${summary.confirmedServices.length} confirmed service${
                summary.confirmedServices.length === 1 ? '' : 's'
              } with ${summary.grantedScopeCount} granted scope${summary.grantedScopeCount === 1 ? '' : 's'}.`
          ),
          timestamp: ts,
        };
      }
      if (step.status === 'active' || step.status === 'pending') {
        return { ...step, status: 'completed', timestamp: step.timestamp || ts };
      }
      return step;
    });
    this.notify();
  }

  public completeCancelled(attemptId: string, stepId: ConnectionProgressStepId, reason: string): void {
    if (!this.matchesActiveAttempt(attemptId)) return;
    const ts = nowTime();
    const cleanReason = redactConnectionText(reason || 'Google authorization was cancelled before completion.');
    this.state.status = 'cancelled';
    this.state.finishedAt = ts;
    this.state.errorMessage = cleanReason;
    this.state.confirmedServices = [];

    let reachedFailedStep = false;
    this.state.steps = this.state.steps.map((step) => {
      if (step.id === 'final_result') {
        return {
          ...step,
          status: 'cancelled',
          label: 'Connection cancelled',
          detail: cleanReason,
          timestamp: ts,
        };
      }
      if (step.id === stepId) {
        reachedFailedStep = true;
        return { ...step, status: 'cancelled', detail: cleanReason, timestamp: ts };
      }
      if (!reachedFailedStep && step.status === 'active') {
        return { ...step, status: 'completed', timestamp: step.timestamp || ts };
      }
      if (reachedFailedStep || step.status === 'pending') {
        return { ...step, status: 'skipped' };
      }
      return step;
    });
    this.notify();
  }

  public completeFailed(attemptId: string, stepId: ConnectionProgressStepId, reason: string): void {
    if (!this.matchesActiveAttempt(attemptId)) return;
    const ts = nowTime();
    const cleanReason = redactConnectionText(reason || 'Google connection failed.');
    this.state.status = 'failed';
    this.state.finishedAt = ts;
    this.state.errorMessage = cleanReason;
    this.state.confirmedServices = [];

    let reachedFailedStep = false;
    this.state.steps = this.state.steps.map((step) => {
      if (step.id === 'final_result') {
        return {
          ...step,
          status: 'error',
          label: 'Connection failed',
          detail: cleanReason,
          timestamp: ts,
        };
      }
      if (step.id === stepId) {
        reachedFailedStep = true;
        return { ...step, status: 'error', detail: cleanReason, timestamp: ts };
      }
      if (!reachedFailedStep && step.status === 'active') {
        return { ...step, status: 'completed', timestamp: step.timestamp || ts };
      }
      if (reachedFailedStep || step.status === 'pending') {
        return { ...step, status: 'skipped' };
      }
      return step;
    });
    this.notify();
  }

  public closeWindow(): void {
    if (this.state.status === 'in_progress') return;
    this.state.isOpen = false;
    this.notify();
  }
}

export const GoogleConnectionProgress = GoogleConnectionProgressService.getInstance();
