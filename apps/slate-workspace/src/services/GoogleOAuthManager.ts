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
  // Authoritative multi-account registry served (token-free) by the root host
  activeAccountId: string | null;
  accounts: BackendGoogleAccount[];
}

type AuthListener = (state: OAuthState) => void;

const SLATE_API_BASE = ((import.meta as any).env?.VITE_SLATE_API_BASE || 'http://127.0.0.1:3002').replace(/\/$/, '');
const slateApiUrl = (path: string) => `${SLATE_API_BASE}${path.startsWith('/') ? path : `/${path}`}`;

export const GOOGLE_SERVICE_SCOPES: Record<string, string[]> = {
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
};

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
  return url;
}

// Global fetch interceptor (safe against getter-only or non-configurable window.fetch)
const originalFetch = typeof window.fetch === 'function' ? window.fetch.bind(window) : window.fetch;
const slateWrappedFetch = function (input: RequestInfo | URL, init?: RequestInit) {
  let url = '';
  if (typeof input === 'string') {
    url = input;
  } else if (input instanceof URL) {
    url = input.toString();
  } else {
    url = input.url;
  }

  if (url.includes('googleapis.com')) {
    const proxyUrl = mapGoogleUrlToProxy(url);
    const newInit = init ? { ...init } : {};
    
    // Remove client-side Authorization header to let the backend proxy inject the fresh tokens
    if (newInit.headers) {
      if (newInit.headers instanceof Headers) {
        newInit.headers.delete('Authorization');
      } else if (Array.isArray(newInit.headers)) {
        newInit.headers = newInit.headers.filter(h => h[0].toLowerCase() !== 'authorization');
      } else {
        const newHeaders = { ...newInit.headers } as Record<string, string>;
        delete newHeaders['Authorization'];
        delete newHeaders['authorization'];
        newInit.headers = newHeaders;
      }
    }
    
    return originalFetch(proxyUrl, newInit);
  }
  
  return originalFetch(input, init);
};
try {
  Object.defineProperty(window, 'fetch', {
    configurable: true,
    writable: true,
    value: slateWrappedFetch,
  });
} catch {
  try {
    window.fetch = slateWrappedFetch;
  } catch {
    // window.fetch is read-only/non-configurable in this host
  }
}

export class GoogleOAuthManagerService {
  private static instance: GoogleOAuthManagerService;
  private tokenClient: GoogleTokenClient | null = null;
  private accessToken: string | null = null;
  private expiresAt: number | null = null;
  private grantedScopes: string[] = [];
  private serverConnected = false;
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
  ];

  public static readonly SCOPE_MAP: Record<string, string[]> = {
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
  };

  private constructor() {
    this.restoreSessionToken();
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
    const isExpired = this.expiresAt ? Date.now() >= this.expiresAt : true;
    return {
      accessToken: this.accessToken,
      expiresAt: this.expiresAt,
      grantedScopes: [...this.grantedScopes],
      clientId: this.clientId,
      hasValidToken: Boolean((this.accessToken && !isExpired) || this.serverConnected),
      serverConnected: this.serverConnected,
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

  public async syncWithBackend(): Promise<boolean> {
    try {
      const res = await originalFetch(slateApiUrl('/api/google/status'));
      if (res.ok) {
        const data = await res.json();
        this.pkceSupported = Boolean(data.pkceSupported);
        this.accounts = Array.isArray(data.accounts) ? data.accounts : [];
        this.activeAccountId = typeof data.activeAccountId === 'string' ? data.activeAccountId : null;
        if (data.status === 'CONNECTED') {
          this.serverConnected = true;
          this.expiresAt = data.expiresAt || null;
          this.grantedScopes = data.scopes || [];
          this.notify();
          return true;
        } else {
          this.serverConnected = false;
          this.accessToken = null;
          this.expiresAt = null;
          this.grantedScopes = [];
          // Browser-session access tokens are intentionally not a fallback for
          // a persistent Slate connection. The root host is the only OAuth
          // authority and returns a refreshed status after restart.
          try { sessionStorage.removeItem('slate_google_oauth'); } catch {}
          this.notify();
        }
      } else if (res.status === 503) {
        this.pkceSupported = false;
        this.serverConnected = false;
        this.accessToken = null;
        this.expiresAt = null;
        this.grantedScopes = [];
        try { sessionStorage.removeItem('slate_google_oauth'); } catch {}
        this.notify();
      }
    } catch (err) {
      console.warn('Failed to sync OAuth with backend:', err);
    }
    return false;
  }

  /** Resolves the canonical backend registry id for a connected email. */
  public resolveBackendAccountId(email: string): string | null {
    return this.accounts.find((a) => a.email === email)?.id || null;
  }

  public async switchAccount(accountId: string): Promise<boolean> {
    try {
      const res = await originalFetch(slateApiUrl('/api/google/accounts/switch'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountId }),
      });
      if (res.ok) {
        await this.syncWithBackend();
        return true;
      }
    } catch (err) {
      console.warn('Failed to switch account on backend:', err);
    }
    return false;
  }

  public async disconnectAccount(accountId?: string): Promise<boolean> {
    try {
      const endpoint = accountId ? '/api/google/accounts/disconnect' : '/api/google/disconnect';
      const res = await originalFetch(slateApiUrl(endpoint), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountId }),
      });
      if (res.ok) {
        await this.syncWithBackend();
        return true;
      }
    } catch (err) {
      console.warn('Failed to disconnect account on backend:', err);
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
          console.error('Google OAuth error:', tokenResponse.error);
          return;
        }
        
        // Save token to client session
        const expiresAt = Date.now() + (Number(tokenResponse.expires_in) || 3599) * 1000;
        const scopesList = tokenResponse.scope ? tokenResponse.scope.split(' ') : [];
        this.setRestoredSession(tokenResponse.access_token, expiresAt, scopesList);

        // Persist token to backend disk
        try {
          await originalFetch(slateApiUrl('/api/google/save-token'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              access_token: tokenResponse.access_token,
              expires_in: tokenResponse.expires_in,
              scopes: scopesList
            })
          });
          console.log('Saved token to backend.');
        } catch (e) {
          console.warn('Failed to save token to backend:', e);
        }
      }
    });

    return this.tokenClient;
  }

  public async requestAuthorization(options?: {
    prompt?: string;
    scopes?: string[];
    accountId?: string;
    loginHint?: string;
  }): Promise<string> {
    // 1. Sync with backend first to check PKCE availability
    await this.syncWithBackend();

    const requestedScopes = options?.scopes || GoogleOAuthManagerService.DEFAULT_SCOPES;

    // 2. The root host owns the authorization-code + refresh-token flow.
    // A Google Identity Services browser token expires when Slate closes and
    // must never be shown as a durable Workspace connection.
    if (this.pkceSupported) {
      console.log('Backend supports PKCE. Launching popup redirect.');
      const width = 500;
      const height = 650;
      const left = window.screen.width / 2 - width / 2;
      const top = window.screen.height / 2 - height / 2;

      const url = new URL(slateApiUrl('/api/google/auth/start'));
      if (options?.prompt) url.searchParams.set('prompt', options.prompt);
      if (options?.accountId) url.searchParams.set('accountId', options.accountId);
      if (options?.loginHint) url.searchParams.set('login_hint', options.loginHint);

      const popup = window.open(
        url.toString(),
        'google_oauth_popup',
        `width=${width},height=${height},left=${left},top=${top},status=no,resizable=yes`
      );

      if (!popup) {
        throw new Error('Popup blocked. Please enable popups.');
      }

      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          clearInterval(poll);
          try { popup.close(); } catch {}
          reject(new Error('Google Authorization timed out. Please try again.'));
        }, 120000);

        const poll = setInterval(async () => {
          const connected = await this.syncWithBackend();
          if (connected) {
            clearTimeout(timeout);
            clearInterval(poll);
            try { popup.close(); } catch {}
            resolve(this.accessToken || 'server-managed');
          } else if (popup.closed) {
            clearTimeout(timeout);
            clearInterval(poll);
            reject(new Error('Sign-In popup closed.'));
          }
        }, 1000);
      });
    }

    throw new Error('Persistent Google connection is not configured on this Slate host. Configure the server OAuth client, then reconnect.');
  }

  public async requestAdditionalScopes(scopes: string[]): Promise<string> {
    return this.requestAuthorization({
      prompt: 'consent',
      scopes,
    });
  }

  public async refreshToken(prompt: string = ''): Promise<string> {
    const synced = await this.syncWithBackend();
    if (synced && this.accessToken) {
      return this.accessToken;
    }
    return this.requestAuthorization({ prompt });
  }

  public setRestoredSession(token: string, expiresAt: number, scopes: string[]) {
    this.accessToken = token;
    this.expiresAt = expiresAt;
    this.grantedScopes = [...scopes];
    try {
      sessionStorage.setItem(
        'slate_google_oauth',
        JSON.stringify({
          token: this.accessToken,
          expiresAt: this.expiresAt,
          scopes: this.grantedScopes,
        })
      );
    } catch {
      // ignore
    }
    this.notify();
  }

  private restoreSessionToken() {
    try {
      const raw = sessionStorage.getItem('slate_google_oauth');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && parsed.token && parsed.expiresAt && Date.now() < parsed.expiresAt) {
          this.accessToken = parsed.token;
          this.expiresAt = parsed.expiresAt;
          this.grantedScopes = Array.isArray(parsed.scopes) ? parsed.scopes : [];
        }
      }
    } catch {
      // Ignore
    }
  }

  public async disconnect(): Promise<void> {
    this.serverConnected = false;
    this.accessToken = null;
    this.expiresAt = null;
    this.grantedScopes = [];
    try {
      sessionStorage.removeItem('slate_google_oauth');
    } catch {
      // Ignore
    }

    if (this.tokenRefreshTimer) {
      clearTimeout(this.tokenRefreshTimer);
      this.tokenRefreshTimer = null;
    }

    this.notify();

    try {
      await originalFetch(slateApiUrl('/api/google/disconnect'), { method: 'POST' });
    } catch (err) {
      console.warn('Failed to notify backend of disconnect:', err);
    }
  }
}

export const GoogleOAuthManager = GoogleOAuthManagerService.getInstance();
