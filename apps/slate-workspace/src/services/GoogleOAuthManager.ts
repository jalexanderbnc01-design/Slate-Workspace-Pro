/**
 * GoogleOAuthManager.ts
 * Manages Google OAuth 2.0 Token Client for personal Google Accounts via Slate Backend proxy.
 */

declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: GoogleTokenResponse) => void;
            error_callback?: (error: any) => void;
            prompt?: string;
          }) => GoogleTokenClient;
          revoke: (accessToken: string, done: () => void) => void;
        };
      };
    };
  }
}

export interface GoogleTokenResponse {
  access_token: string;
  expires_in: number;
  scope: string;
  token_type: string;
  error?: string;
  error_description?: string;
  error_uri?: string;
}

export interface GoogleTokenClient {
  requestAccessToken: (overrideConfig?: { prompt?: string; scope?: string }) => void;
}

export interface BackendGoogleAccount {
  id: string;
  email: string;
  name: string;
  picture: string | null;
  scopes: string[];
  expiresAt: number | null;
  hasRefreshToken: boolean;
  status: string;
  isActive: boolean;
}

export interface OAuthState {
  accessToken: string | null;
  expiresAt: number | null;
  grantedScopes: string[];
  clientId: string;
  hasValidToken: boolean;
  serverConnected: boolean;
  lastError: string | null;
  lastCheckedAt: number | null;
  // Authoritative multi-account registry served (token-free) by the root host
  activeAccountId: string | null;
  accounts: BackendGoogleAccount[];
}

type AuthListener = (state: OAuthState) => void;

import type { CoreGoogleServiceId } from '../types/slate';
import { GoogleConnectionProgress } from './GoogleConnectionProgress';

const RAW_SLATE_API_BASE = (import.meta as any).env?.VITE_SLATE_API_BASE;
export const SLATE_API_BASE = typeof RAW_SLATE_API_BASE === 'string' ? RAW_SLATE_API_BASE.trim().replace(/\/$/, '') : '';
export const slateApiUrl = (path: string) => {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return SLATE_API_BASE ? `${SLATE_API_BASE}${normalized}` : normalized;
};
export const resolveSlateApiUrlObject = (path: string): URL => {
  const target = slateApiUrl(path);
  return new URL(target, typeof window !== 'undefined' ? window.location.origin : 'http://127.0.0.1');
};

export const GOOGLE_SERVICE_SCOPES: Record<CoreGoogleServiceId, string[]> = {
  gmail: ['https://www.googleapis.com/auth/gmail.readonly'],
  calendar: [
    'https://www.googleapis.com/auth/calendar.readonly',
    'https://www.googleapis.com/auth/calendar.events',
  ],
  drive: ['https://www.googleapis.com/auth/drive'],
  docs: ['https://www.googleapis.com/auth/documents'],
  sheets: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
  tasks: ['https://www.googleapis.com/auth/tasks.readonly'],
  contacts: ['https://www.googleapis.com/auth/contacts.readonly'],
  meet: [
    'https://www.googleapis.com/auth/meetings.space.readonly',
    'https://www.googleapis.com/auth/meetings.space.created',
  ],
};

export interface CoreGoogleServiceDefinition {
  id: CoreGoogleServiceId;
  name: string;
  description: string;
  destination: string;
  destinationNote: string;
  catalogId: string;
  backendServiceId: string;
  readScopes: string[];
  writeScopes: string[];
}

export const CORE_GOOGLE_SERVICES: CoreGoogleServiceDefinition[] = [
  {
    id: 'drive',
    name: 'Google Drive',
    description: 'Browse, search, and inspect Drive files, folders, and quotas.',
    destination: 'File Browser',
    destinationNote: 'File work remains in File Browser.',
    catalogId: 'drive',
    backendServiceId: 'drive',
    readScopes: ['https://www.googleapis.com/auth/drive.readonly'],
    writeScopes: ['https://www.googleapis.com/auth/drive.file', 'https://www.googleapis.com/auth/drive'],
  },
  {
    id: 'docs',
    name: 'Google Docs',
    description: 'Read and update Google Docs content through authorized proxy routes.',
    destination: 'File Browser',
    destinationNote: 'Document work remains in File Browser.',
    catalogId: 'docs',
    backendServiceId: 'docs',
    readScopes: ['https://www.googleapis.com/auth/documents.readonly'],
    writeScopes: ['https://www.googleapis.com/auth/documents'],
  },
  {
    id: 'sheets',
    name: 'Google Sheets',
    description: 'Read spreadsheet metadata and edit ranges with explicit approval.',
    destination: 'File Browser',
    destinationNote: 'Spreadsheet work remains in File Browser.',
    catalogId: 'sheets',
    backendServiceId: 'sheets',
    readScopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
    writeScopes: ['https://www.googleapis.com/auth/spreadsheets'],
  },
  {
    id: 'calendar',
    name: 'Google Calendar',
    description: 'Manage calendar events and schedules. Calendar owns event records.',
    destination: 'Calendar',
    destinationNote: 'Events remain in Calendar (no Meet interview workflows here).',
    catalogId: 'calendar',
    backendServiceId: 'calendar',
    readScopes: ['https://www.googleapis.com/auth/calendar.readonly'],
    writeScopes: ['https://www.googleapis.com/auth/calendar.events', 'https://www.googleapis.com/auth/calendar'],
  },
  {
    id: 'meet',
    name: 'Google Meet',
    description: 'Inspect meeting spaces and create interview Meet spaces when authorized.',
    destination: 'Interview Workspace',
    destinationNote: 'Meet interview links and notes belong in Interview Workspace only.',
    catalogId: 'meet',
    backendServiceId: 'meet',
    readScopes: ['https://www.googleapis.com/auth/meetings.space.readonly'],
    writeScopes: ['https://www.googleapis.com/auth/meetings.space.created'],
  },
  {
    id: 'contacts',
    name: 'Google Contacts',
    description: 'Read personal address book contacts via Google People API.',
    destination: 'Contacts',
    destinationNote: 'Contact management stays in Slate Contacts.',
    catalogId: 'people',
    backendServiceId: 'people',
    readScopes: ['https://www.googleapis.com/auth/contacts.readonly'],
    writeScopes: ['https://www.googleapis.com/auth/contacts'],
  },
  {
    id: 'gmail',
    name: 'Gmail',
    description: 'Read messages, labels, and threads; send/modify requires explicit approval.',
    destination: 'Mail',
    destinationNote: 'Email work remains in Mail.',
    catalogId: 'gmail',
    backendServiceId: 'gmail',
    readScopes: ['https://www.googleapis.com/auth/gmail.readonly'],
    writeScopes: ['https://www.googleapis.com/auth/gmail.send', 'https://www.googleapis.com/auth/gmail.modify'],
  },
  {
    id: 'tasks',
    name: 'Google Tasks',
    description: 'Read task lists and sync checklist updates with explicit approval.',
    destination: 'Regimen',
    destinationNote: 'Task work remains in Regimen.',
    catalogId: 'tasks',
    backendServiceId: 'tasks',
    readScopes: ['https://www.googleapis.com/auth/tasks.readonly'],
    writeScopes: ['https://www.googleapis.com/auth/tasks'],
  },
];

// URL Mapping Helper for Google API Proxy
function mapGoogleUrlToProxy(url: string): string {
  if (url.startsWith('https://gmail.googleapis.com/')) {
    return slateApiUrl('/api/google/gmail/' + url.substring('https://gmail.googleapis.com/'.length));
  }
  if (url.startsWith('https://www.googleapis.com/')) {
    return slateApiUrl('/api/google/' + url.substring('https://www.googleapis.com/'.length));
  }
  if (url.startsWith('https://sheets.googleapis.com/')) {
    return slateApiUrl('/api/google/sheets/' + url.substring('https://sheets.googleapis.com/'.length));
  }
  if (url.startsWith('https://docs.googleapis.com/')) {
    return slateApiUrl('/api/google/docs/' + url.substring('https://docs.googleapis.com/'.length));
  }
  if (url.startsWith('https://tasks.googleapis.com/')) {
    return slateApiUrl('/api/google/tasks/' + url.substring('https://tasks.googleapis.com/'.length));
  }
  if (url.startsWith('https://people.googleapis.com/')) {
    return slateApiUrl('/api/google/people/' + url.substring('https://people.googleapis.com/'.length));
  }
  if (url.startsWith('https://meet.googleapis.com/')) {
    return slateApiUrl('/api/google/meet/' + url.substring('https://meet.googleapis.com/'.length));
  }
  return url;
}

function appendAccountIdParam(url: string, accountId?: string | null): string {
  if (!accountId || !url.includes('/api/google/')) return url;
  try {
    const resolved = new URL(url, typeof window !== 'undefined' ? window.location.origin : 'http://127.0.0.1');
    if (!resolved.searchParams.has('accountId')) {
      resolved.searchParams.set('accountId', accountId);
    }
    return SLATE_API_BASE || url.startsWith('http://') || url.startsWith('https://')
      ? resolved.toString()
      : `${resolved.pathname}${resolved.search}${resolved.hash}`;
  } catch {
    return url;
  }
}

function stripAuthorizationHeader(init?: RequestInit): RequestInit {
  const newInit = init ? { ...init } : {};
  if (newInit.headers) {
    if (newInit.headers instanceof Headers) {
      const cloned = new Headers(newInit.headers);
      cloned.delete('Authorization');
      cloned.delete('authorization');
      newInit.headers = cloned;
    } else if (Array.isArray(newInit.headers)) {
      newInit.headers = newInit.headers.filter((h) => h[0].toLowerCase() !== 'authorization');
    } else {
      const newHeaders = { ...newInit.headers } as Record<string, string>;
      delete newHeaders['Authorization'];
      delete newHeaders['authorization'];
      newInit.headers = newHeaders;
    }
  }
  return newInit;
}

// Capture native fetch safely without mutating read-only/getter-only window.fetch
export const originalFetch: typeof window.fetch =
  typeof window !== 'undefined' && typeof window.fetch === 'function'
    ? window.fetch.bind(window)
    : ((() => Promise.reject(new Error('Fetch API is unavailable in this environment.'))) as typeof window.fetch);

export const slateFetch = (
  input: RequestInfo | URL,
  init?: RequestInit,
  options?: { accountId?: string | null }
): Promise<Response> => {
  let url = '';
  if (typeof input === 'string') {
    url = input;
  } else if (input instanceof URL) {
    url = input.toString();
  } else {
    url = input.url;
  }

  if (url.includes('googleapis.com')) {
    const proxyUrl = appendAccountIdParam(mapGoogleUrlToProxy(url), options?.accountId);
    return originalFetch(proxyUrl, stripAuthorizationHeader(init));
  }

  if (options?.accountId && url.includes('/api/google/')) {
    const targetUrl = appendAccountIdParam(url, options.accountId);
    return originalFetch(targetUrl, init);
  }

  return originalFetch(input, init);
};

// Install a global wrapper ONLY when window.fetch is explicitly writable or configurable.
// Never assign directly to a getter-only window.fetch property.
if (typeof window !== 'undefined' && typeof originalFetch === 'function') {
  try {
    const descriptor = Object.getOwnPropertyDescriptor(window, 'fetch');
    const canSafelyPatch = !descriptor || Boolean(descriptor.writable) || Boolean(descriptor.configurable);
    if (canSafelyPatch) {
      Object.defineProperty(window, 'fetch', {
        configurable: true,
        writable: true,
        value: (input: RequestInfo | URL, init?: RequestInit) => slateFetch(input, init),
      });
    }
  } catch {
    // Host exposes a read-only/non-configurable window.fetch; keep native fetch unchanged and use slateFetch.
  }
}

export class GoogleOAuthManagerService {
  private static instance: GoogleOAuthManagerService;
  private tokenClient: GoogleTokenClient | null = null;
  private accessToken: string | null = null;
  private expiresAt: number | null = null;
  private grantedScopes: string[] = [];
  private serverConnected = false;
  private lastError: string | null = null;
  private lastCheckedAt: number | null = null;
  private accounts: BackendGoogleAccount[] = [];
  private activeAccountId: string | null = null;
  private listeners: Set<AuthListener> = new Set();
  private tokenRefreshTimer: any = null;
  private pkceSupported: boolean = false;
  private clientId: string =
    (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID ||
    (() => {
      try {
        return localStorage.getItem('slate_google_client_id');
      } catch {
        return null;
      }
    })() ||
    '1087377485225-ri4da2ud8d7s695garc7ihoc9147a2c0.apps.googleusercontent.com';

  public static readonly BASIC_SCOPES = [
    'openid',
    'https://www.googleapis.com/auth/userinfo.profile',
    'https://www.googleapis.com/auth/userinfo.email',
  ];

  public static readonly DEFAULT_SCOPES = [
    'openid',
    'https://www.googleapis.com/auth/userinfo.profile',
    'https://www.googleapis.com/auth/userinfo.email',
    'https://www.googleapis.com/auth/gmail.readonly',
    'https://www.googleapis.com/auth/calendar.readonly',
    'https://www.googleapis.com/auth/calendar.events',
    'https://www.googleapis.com/auth/drive',
    'https://www.googleapis.com/auth/documents',
    'https://www.googleapis.com/auth/spreadsheets.readonly',
    'https://www.googleapis.com/auth/spreadsheets',
    'https://www.googleapis.com/auth/tasks',
    'https://www.googleapis.com/auth/contacts.readonly',
    'https://www.googleapis.com/auth/meetings.space.readonly',
    'https://www.googleapis.com/auth/meetings.space.created',
  ];

  public static readonly SCOPE_MAP: Record<CoreGoogleServiceId, string[]> = {
    gmail: ['https://www.googleapis.com/auth/gmail.readonly'],
    calendar: [
      'https://www.googleapis.com/auth/calendar.readonly',
      'https://www.googleapis.com/auth/calendar.events',
    ],
    drive: ['https://www.googleapis.com/auth/drive.readonly'],
    docs: [
      'https://www.googleapis.com/auth/documents.readonly',
      'https://www.googleapis.com/auth/documents',
    ],
    sheets: [
      'https://www.googleapis.com/auth/spreadsheets.readonly',
      'https://www.googleapis.com/auth/spreadsheets',
    ],
    tasks: ['https://www.googleapis.com/auth/tasks'],
    contacts: ['https://www.googleapis.com/auth/contacts.readonly'],
    meet: [
      'https://www.googleapis.com/auth/meetings.space.readonly',
      'https://www.googleapis.com/auth/meetings.space.created',
    ],
  };

  private constructor() {
    // Purge any legacy browser-persisted access token immediately (credentials are memory/backend only).
    this.clearLegacyStoredToken();
    this.syncWithBackend();
  }

  public static getInstance(): GoogleOAuthManagerService {
    if (!GoogleOAuthManagerService.instance) {
      GoogleOAuthManagerService.instance = new GoogleOAuthManagerService();
    }
    return GoogleOAuthManagerService.instance;
  }

  public setClientId(clientId: string) {
    if (clientId && clientId !== this.clientId) {
      this.clientId = clientId.trim();
      try {
        localStorage.setItem('slate_google_client_id', this.clientId);
      } catch {
        // storage disabled
      }
      this.tokenClient = null;
      this.notify();
    }
  }

  public isClientIdValid(): boolean {
    return Boolean(
      this.clientId &&
        this.clientId.includes('.apps.googleusercontent.com') &&
        this.clientId.length > 20
    );
  }

  public getClientId(): string {
    return this.clientId;
  }

  public subscribe(listener: AuthListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    const state = this.getState();
    this.listeners.forEach((listener) => {
      try {
        listener(state);
      } catch (err) {
        console.error('Error in OAuth listener', err);
      }
    });
  }

  public getState(): OAuthState {
    const isExpired = this.expiresAt ? Date.now() >= this.expiresAt : false;
    return {
      accessToken: this.accessToken,
      expiresAt: this.expiresAt,
      grantedScopes: [...this.grantedScopes],
      clientId: this.clientId,
      hasValidToken: Boolean((this.accessToken && !isExpired) || (this.serverConnected && !isExpired)),
      serverConnected: this.serverConnected,
      lastError: this.lastError,
      lastCheckedAt: this.lastCheckedAt,
      activeAccountId: this.activeAccountId,
      accounts: [...this.accounts],
    };
  }

  public getAccessToken(): string | null {
    if (this.expiresAt && Date.now() >= this.expiresAt) {
      return null;
    }
    return this.accessToken;
  }

  public isConnected(): boolean {
    return this.getState().hasValidToken;
  }

  public hasScope(scope: string): boolean {
    return this.grantedScopes.includes(scope);
  }

  public hasServicePermission(service: keyof typeof GoogleOAuthManagerService.SCOPE_MAP): boolean {
    const required = GoogleOAuthManagerService.SCOPE_MAP[service];
    if (!required) return false;
    return required.every((s) => this.grantedScopes.includes(s));
  }

  public async syncWithBackend(accountId?: string | null): Promise<boolean> {
    const targetAccountId = accountId !== undefined ? accountId : this.activeAccountId;
    this.lastCheckedAt = Date.now();
    try {
      const res = await slateFetch(slateApiUrl('/api/google/status'), undefined, {
        accountId: targetAccountId,
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        this.pkceSupported = Boolean(data.pkceSupported);
        this.accounts = Array.isArray(data.accounts) ? data.accounts : [];
        this.activeAccountId = typeof data.activeAccountId === 'string' ? data.activeAccountId : null;
        if (data.status === 'CONNECTED') {
          this.serverConnected = true;
          this.expiresAt = data.expiresAt || null;
          this.grantedScopes = Array.isArray(data.scopes) ? data.scopes : [];
          this.lastError = null;
          this.notify();
          return true;
        }
        this.serverConnected = false;
        this.accessToken = null;
        this.expiresAt = null;
        this.grantedScopes = [];
        this.lastError =
          typeof data.error === 'string' && data.error
            ? data.error
            : data.status === 'TOKEN_EXPIRED'
            ? 'Google authorization expired. Reconnect or refresh credentials.'
            : null;
        this.clearLegacyStoredToken();
        this.notify();
        return false;
      }

      this.pkceSupported = false;
      this.serverConnected = false;
      this.accessToken = null;
      this.expiresAt = null;
      this.grantedScopes = [];
      this.clearLegacyStoredToken();

      if (res.status === 503) {
        const payload = await res.json().catch(() => ({}));
        this.lastError =
          payload?.error || 'Google backend route is unavailable on this local-only Slate host (503).';
      } else if (res.status === 401) {
        this.lastError = 'Google authorization expired or missing (401). Please reconnect.';
      } else if (res.status === 403) {
        this.lastError = 'Permission denied by Google auth host (403). Check granted scopes.';
      } else {
        this.lastError = `Google status check returned HTTP ${res.status}.`;
      }
      this.notify();
    } catch (err: any) {
      this.serverConnected = false;
      this.accessToken = null;
      this.expiresAt = null;
      this.grantedScopes = [];
      this.lastError = err?.message || 'Unable to reach the Slate Google auth route.';
      this.notify();
    }
    return false;
  }

  /** Resolves the canonical backend registry id for a connected email. */
  public resolveBackendAccountId(email: string): string | null {
    return this.accounts.find((a) => a.email === email)?.id || null;
  }

  public async switchAccount(accountId: string): Promise<boolean> {
    try {
      const res = await slateFetch(
        slateApiUrl('/api/google/accounts/switch'),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ accountId }),
        },
        { accountId }
      );
      if (res.ok) {
        await this.syncWithBackend(accountId);
        return true;
      }
      this.lastError = `Account switch rejected (HTTP ${res.status}).`;
      this.notify();
    } catch (err: any) {
      this.lastError = err?.message || 'Failed to switch account on backend.';
      this.notify();
    }
    return false;
  }

  public async disconnectAccount(accountId?: string): Promise<boolean> {
    try {
      const endpoint = accountId ? '/api/google/accounts/disconnect' : '/api/google/disconnect';
      const res = await slateFetch(
        slateApiUrl(endpoint),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ accountId }),
        },
        { accountId: accountId || this.activeAccountId }
      );
      if (res.ok) {
        await this.syncWithBackend(null);
        return true;
      }
      this.lastError = `Disconnect rejected (HTTP ${res.status}).`;
      this.notify();
    } catch (err: any) {
      this.lastError = err?.message || 'Failed to disconnect account on backend.';
      this.notify();
    }
    return false;
  }

  private async ensureTokenClient(scopes: string[]): Promise<GoogleTokenClient> {
    let attempts = 0;
    while (!window.google?.accounts?.oauth2 && attempts < 30) {
      await new Promise((res) => setTimeout(res, 100));
      attempts++;
    }

    if (!window.google?.accounts?.oauth2) {
      throw new Error('Google Identity Services client is not available. Check your internet connection.');
    }

    this.tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: this.clientId,
      scope: scopes.join(' '),
      callback: async (tokenResponse: GoogleTokenResponse) => {
        if (tokenResponse.error) {
          this.lastError = tokenResponse.error_description || tokenResponse.error;
          this.notify();
          return;
        }

        // Hold token strictly in memory for the current view; never persist to browser storage.
        const expiresAt = Date.now() + (Number(tokenResponse.expires_in) || 3599) * 1000;
        const scopesList = tokenResponse.scope ? tokenResponse.scope.split(' ') : [];
        this.setRestoredSession(tokenResponse.access_token, expiresAt, scopesList);

        // Persist token to backend authority only
        try {
          await slateFetch(
            slateApiUrl('/api/google/save-token'),
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                access_token: tokenResponse.access_token,
                expires_in: tokenResponse.expires_in,
                scopes: scopesList,
                accountId: this.activeAccountId,
              }),
            },
            { accountId: this.activeAccountId }
          );
        } catch (e) {
          console.warn('Failed to save token to backend:', e);
        }
      },
    });

    return this.tokenClient;
  }

  public async requestAuthorization(options?: {
    prompt?: string;
    scopes?: string[];
    accountId?: string;
    loginHint?: string;
    _attemptId?: string;
  }): Promise<string> {
    const ownAttempt = !options?._attemptId;
    const attemptId =
      options?._attemptId ||
      GoogleConnectionProgress.startAttempt(
        options?.prompt === 'consent' ? 'reconnect' : 'connect',
        options?.accountId || this.activeAccountId,
        'Checking Slate Google authorization readiness…'
      );

    // 1. Sync with backend first to check PKCE availability
    await this.syncWithBackend(options?.accountId);

    const requestedScopes = options?.scopes || GoogleOAuthManagerService.DEFAULT_SCOPES;

    // 2. The root host owns the authorization-code + refresh-token flow.
    if (this.pkceSupported) {
      GoogleConnectionProgress.updateStep(
        attemptId,
        'starting_authorization',
        'completed',
        `Authorization request prepared (${requestedScopes.length} requested scope${requestedScopes.length === 1 ? '' : 's'}).`
      );
      GoogleConnectionProgress.updateStep(
        attemptId,
        'waiting_consent',
        'active',
        'Opening Google sign-in window. Waiting for Google consent…'
      );

      const width = 500;
      const height = 650;
      const left = window.screen.width / 2 - width / 2;
      const top = window.screen.height / 2 - height / 2;

      const url = resolveSlateApiUrlObject('/api/google/auth/start');
      if (options?.prompt) url.searchParams.set('prompt', options.prompt);
      if (options?.accountId) url.searchParams.set('accountId', options.accountId);
      if (options?.loginHint) url.searchParams.set('login_hint', options.loginHint);
      if (requestedScopes.length > 0) url.searchParams.set('scope', requestedScopes.join(' '));

      const popup = window.open(
        url.toString(),
        'google_oauth_popup',
        `width=${width},height=${height},left=${left},top=${top},status=no,resizable=yes`
      );

      if (!popup) {
        const msg = 'Popup blocked. Please enable popups.';
        GoogleConnectionProgress.completeFailed(attemptId, 'waiting_consent', msg);
        throw new Error(msg);
      }

      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          clearInterval(poll);
          try { popup.close(); } catch {}
          const msg = 'Google Authorization timed out. Please try again.';
          GoogleConnectionProgress.completeFailed(attemptId, 'waiting_consent', msg);
          reject(new Error(msg));
        }, 120000);

        const poll = setInterval(async () => {
          const connected = await this.syncWithBackend(options?.accountId);
          if (connected) {
            clearTimeout(timeout);
            clearInterval(poll);
            try { popup.close(); } catch {}
            GoogleConnectionProgress.updateStep(
              attemptId,
              'waiting_consent',
              'completed',
              'Google consent completed.'
            );
            GoogleConnectionProgress.updateStep(
              attemptId,
              'returning_to_slate',
              'completed',
              'Session returned to Slate backend authority.'
            );
            GoogleConnectionProgress.updateStep(
              attemptId,
              'checking_scopes',
              'active',
              `Verifying ${this.grantedScopes.length} granted OAuth scope${this.grantedScopes.length === 1 ? '' : 's'}…`
            );
            if (ownAttempt) {
              GoogleConnectionProgress.completeSuccess(attemptId, {
                accountId: this.activeAccountId,
                grantedScopeCount: this.grantedScopes.length,
                confirmedServices: [],
              });
            }
            resolve(this.accessToken || 'server-managed');
          } else if (popup.closed) {
            clearTimeout(timeout);
            clearInterval(poll);
            const msg = 'Google authorization window was closed before completing consent.';
            GoogleConnectionProgress.completeCancelled(attemptId, 'waiting_consent', msg);
            const cancelErr: any = new Error(msg);
            cancelErr.code = 'CONNECTION_CANCELLED';
            reject(cancelErr);
          }
        }, 1000);
      });
    }

    const configError =
      this.lastError ||
      'Persistent Google connection is not configured on this Slate host. Configure the server OAuth client, then reconnect.';
    GoogleConnectionProgress.completeFailed(attemptId, 'starting_authorization', configError);
    throw new Error(configError);
  }

  public async requestAdditionalScopes(
    scopes: string[],
    accountId?: string,
    _attemptId?: string
  ): Promise<string> {
    const attemptId =
      _attemptId ||
      GoogleConnectionProgress.startAttempt(
        'grant_scopes',
        accountId || this.activeAccountId,
        `Preparing scope authorization for ${scopes.length} requested scope${scopes.length === 1 ? '' : 's'}…`
      );
    const result = await this.requestAuthorization({
      prompt: 'consent',
      scopes,
      accountId: accountId || this.activeAccountId || undefined,
      _attemptId: attemptId,
    });
    if (!_attemptId) {
      GoogleConnectionProgress.updateStep(
        attemptId,
        'checking_scopes',
        'completed',
        `Confirmed ${this.grantedScopes.length} granted scope${this.grantedScopes.length === 1 ? '' : 's'}.`
      );
      GoogleConnectionProgress.updateStep(
        attemptId,
        'loading_services',
        'completed',
        'Updated authorized scopes on active account.'
      );
      GoogleConnectionProgress.completeSuccess(attemptId, {
        accountId: this.activeAccountId,
        grantedScopeCount: this.grantedScopes.length,
        confirmedServices: [],
      });
    }
    return result;
  }

  public async refreshToken(prompt: string = '', accountId?: string, _attemptId?: string): Promise<string> {
    const attemptId =
      _attemptId ||
      GoogleConnectionProgress.startAttempt(
        'refresh',
        accountId || this.activeAccountId,
        'Checking existing server-managed Google authorization…'
      );
    const synced = await this.syncWithBackend(accountId);
    if (synced && (this.accessToken || this.serverConnected)) {
      GoogleConnectionProgress.updateStep(
        attemptId,
        'starting_authorization',
        'completed',
        'Existing server-managed Google session found.'
      );
      GoogleConnectionProgress.updateStep(
        attemptId,
        'waiting_consent',
        'skipped',
        'Consent not needed; active session already valid.'
      );
      GoogleConnectionProgress.updateStep(
        attemptId,
        'returning_to_slate',
        'completed',
        'Session revalidated with Slate backend.'
      );
      GoogleConnectionProgress.updateStep(
        attemptId,
        'checking_scopes',
        'active',
        `Checking ${this.grantedScopes.length} granted OAuth scope${this.grantedScopes.length === 1 ? '' : 's'}…`
      );
      if (!_attemptId) {
        GoogleConnectionProgress.completeSuccess(attemptId, {
          accountId: this.activeAccountId,
          grantedScopeCount: this.grantedScopes.length,
          confirmedServices: [],
        });
      }
      return this.accessToken || 'server-managed';
    }
    return this.requestAuthorization({ prompt, accountId, _attemptId: attemptId });
  }

  /**
   * Stores an active session token strictly in memory — never in localStorage or sessionStorage.
   */
  public setRestoredSession(token: string, expiresAt: number, scopes: string[]) {
    this.accessToken = token;
    this.expiresAt = expiresAt;
    this.grantedScopes = [...scopes];
    this.lastError = null;
    this.lastCheckedAt = Date.now();
    this.clearLegacyStoredToken();
    this.notify();
  }

  /**
   * Removes any legacy credential entries from browser storage.
   */
  private clearLegacyStoredToken() {
    try {
      sessionStorage.removeItem('slate_google_oauth');
    } catch {
      // ignore
    }
    try {
      localStorage.removeItem('slate_google_oauth');
    } catch {
      // ignore
    }
  }

  public async disconnect(): Promise<void> {
    const previousAccountId = this.activeAccountId;
    this.serverConnected = false;
    this.accessToken = null;
    this.expiresAt = null;
    this.grantedScopes = [];
    this.lastError = null;
    this.lastCheckedAt = Date.now();
    this.clearLegacyStoredToken();

    if (this.tokenRefreshTimer) {
      clearTimeout(this.tokenRefreshTimer);
      this.tokenRefreshTimer = null;
    }

    this.notify();

    try {
      await slateFetch(
        slateApiUrl('/api/google/disconnect'),
        { method: 'POST' },
        { accountId: previousAccountId }
      );
    } catch (err) {
      console.warn('Failed to notify backend of disconnect:', err);
    }
  }
}

export const GoogleOAuthManager = GoogleOAuthManagerService.getInstance();
