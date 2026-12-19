/**
 * GoogleOAuthManager.ts
 * Manages Google OAuth 2.0 Token Client (Google Identity Services) for personal Google Accounts.
 * Never stores or requests passwords. Manages access tokens, expiration, and incremental scopes.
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

export interface OAuthState {
  accessToken: string | null;
  expiresAt: number | null;
  grantedScopes: string[];
  clientId: string;
  hasValidToken: boolean;
}

type AuthListener = (state: OAuthState) => void;

export const GOOGLE_SERVICE_SCOPES: Record<string, string[]> = {
  gmail: ['https://www.googleapis.com/auth/gmail.readonly'],
  calendar: [
    'https://www.googleapis.com/auth/calendar.readonly',
    'https://www.googleapis.com/auth/calendar.events',
  ],
  drive: ['https://www.googleapis.com/auth/drive.readonly'],
  docs: ['https://www.googleapis.com/auth/documents.readonly'],
  sheets: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
  tasks: ['https://www.googleapis.com/auth/tasks.readonly'],
  contacts: ['https://www.googleapis.com/auth/contacts.readonly'],
};

export class GoogleOAuthManagerService {
  private static instance: GoogleOAuthManagerService;
  private tokenClient: GoogleTokenClient | null = null;
  private accessToken: string | null = null;
  private expiresAt: number | null = null;
  private grantedScopes: string[] = [];
  private listeners: Set<AuthListener> = new Set();
  private tokenRefreshTimer: any = null;

  // Default fallback client ID from project provisioning or environment
  private clientId: string =
    (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID ||
    localStorage.getItem('slate_google_client_id') ||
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
    'https://www.googleapis.com/auth/drive.readonly',
    'https://www.googleapis.com/auth/documents.readonly',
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
      this.tokenClient = null; // Re-initialize token client with new ID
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
      hasValidToken: Boolean(this.accessToken && !isExpired),
    };
  }

  public getAccessToken(): string | null {
    if (this.expiresAt && Date.now() >= this.expiresAt) {
      return null;
    }
    return this.accessToken;
  }

  public hasScope(scope: string): boolean {
    return this.grantedScopes.includes(scope);
  }

  public hasServicePermission(service: keyof typeof GoogleOAuthManagerService.SCOPE_MAP): boolean {
    const required = GoogleOAuthManagerService.SCOPE_MAP[service];
    if (!required) return false;
    return required.every((s) => this.grantedScopes.includes(s));
  }

  private pendingAuth: {
    resolve: (token: string) => void;
    reject: (err: Error) => void;
    timer: any;
  } | null = null;

  /**
   * Initializes Google Identity Services Token Client
   */
  private async ensureTokenClient(scopes: string[] = GoogleOAuthManagerService.DEFAULT_SCOPES): Promise<GoogleTokenClient> {
    // Wait for window.google to be available if script is loading
    let attempts = 0;
    while (!window.google?.accounts?.oauth2 && attempts < 30) {
      await new Promise((res) => setTimeout(res, 100));
      attempts++;
    }

    if (!window.google?.accounts?.oauth2) {
      throw new Error(
        'Google Identity Services client is not available. Please check your network connection and reload.'
      );
    }

    // Always re-initialize with current clientId & active scopes callback to support dynamic requests
    this.tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: this.clientId,
      scope: scopes.join(' '),
      callback: (tokenResponse: GoogleTokenResponse) => {
        if (tokenResponse.error) {
          const errDetail = tokenResponse.error_description || tokenResponse.error;
          console.error('Google OAuth error response:', tokenResponse.error, tokenResponse.error_description);
          if (this.pendingAuth) {
            clearTimeout(this.pendingAuth.timer);
            this.pendingAuth.reject(new Error(`Google authorization error: ${errDetail}`));
            this.pendingAuth = null;
          }
          return;
        }

        this.handleTokenSuccess(tokenResponse);

        if (this.pendingAuth) {
          clearTimeout(this.pendingAuth.timer);
          this.pendingAuth.resolve(tokenResponse.access_token);
          this.pendingAuth = null;
        }
      },
      error_callback: (err: any) => {
        console.warn('Google OAuth popup event/error:', err);
        if (this.pendingAuth) {
          clearTimeout(this.pendingAuth.timer);
          let message = 'Google authorization was cancelled or closed.';
          if (err?.type === 'popup_closed') {
            message = 'Google sign-in popup was closed before completing authorization. (If you see "Google hasn\'t verified this app", click "Advanced" > "Go to app (unsafe)" to continue).';
          } else if (err?.type === 'popup_blocked') {
            message = 'Google sign-in popup was blocked by your browser. Please allow popups for this site and click Connect again.';
          } else if (err?.type === 'access_denied') {
            message = 'Access was denied. Please approve the requested permissions to connect your Google Account.';
          } else if (err?.message) {
            message = err.message;
          }
          this.pendingAuth.reject(new Error(message));
          this.pendingAuth = null;
        }
      },
    });

    return this.tokenClient;
  }

  /**
   * Triggers the real Google OAuth 2.0 account sign-in popup
   */
  public async requestAuthorization(options?: {
    prompt?: string;
    scopes?: string[];
  }): Promise<string> {
    const requestedScopes = options?.scopes || GoogleOAuthManagerService.DEFAULT_SCOPES;
    const client = await this.ensureTokenClient(requestedScopes);

    // Cancel existing pending request if any
    if (this.pendingAuth) {
      clearTimeout(this.pendingAuth.timer);
      this.pendingAuth.reject(new Error('A newer Google authorization request was started.'));
      this.pendingAuth = null;
    }

    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        if (this.pendingAuth) {
          this.pendingAuth = null;
          reject(new Error('Google Authorization window timed out after 2 minutes. Click Connect to try again.'));
        }
      }, 120000);

      this.pendingAuth = {
        resolve,
        reject,
        timer,
      };

      try {
        client.requestAccessToken({
          prompt: options?.prompt || 'consent',
          scope: requestedScopes.join(' '),
        });
      } catch (err: any) {
        if (this.pendingAuth) {
          clearTimeout(this.pendingAuth.timer);
          this.pendingAuth = null;
        }
        reject(err);
      }
    });
  }

  /**
   * Request additional individual scopes dynamically
   */
  public async requestAdditionalScopes(scopes: string[]): Promise<string> {
    const combined = Array.from(new Set([...this.grantedScopes, ...scopes]));
    return this.requestAuthorization({
      prompt: 'consent',
      scopes: combined,
    });
  }

  /**
   * Refreshes / renews the access token for current granted scopes
   * Uses prompt: '' for smooth token renewal, falling back if user action is required.
   */
  public async refreshToken(prompt: string = ''): Promise<string> {
    const targetScopes =
      this.grantedScopes.length > 0
        ? this.grantedScopes
        : GoogleOAuthManagerService.DEFAULT_SCOPES;

    return this.requestAuthorization({
      prompt,
      scopes: targetScopes,
    });
  }

  private handleTokenSuccess(response: GoogleTokenResponse) {
    if (response.error) {
      console.error('Google OAuth error response:', response.error, response.error_description);
      return;
    }

    this.accessToken = response.access_token;
    // Calculate expiration timestamp (subtract 60 seconds buffer)
    const expiresInSec = Number(response.expires_in) || 3599;
    this.expiresAt = Date.now() + expiresInSec * 1000;
    this.grantedScopes = response.scope ? response.scope.split(' ') : [];

    // Save in sessionStorage (persists across reloads during same session, protected from localStorage leaks)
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
      // Storage unavailable or disabled
    }

    // Schedule auto refresh notification
    if (this.tokenRefreshTimer) {
      clearTimeout(this.tokenRefreshTimer);
    }
    const timeUntilWarning = Math.max(1000, (expiresInSec - 120) * 1000);
    this.tokenRefreshTimer = setTimeout(() => {
      console.warn('Google Access Token will expire soon. Prompting silent refresh.');
      this.notify();
    }, timeUntilWarning);

    this.notify();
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
        if (parsed.token && parsed.expiresAt && Date.now() < parsed.expiresAt) {
          this.accessToken = parsed.token;
          this.expiresAt = parsed.expiresAt;
          this.grantedScopes = parsed.scopes || [];
        }
      }
    } catch {
      // Ignore
    }
  }

  /**
   * Log out / Revoke Google Authorization
   */
  public async disconnect(): Promise<void> {
    const currentToken = this.accessToken;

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

    if (currentToken && window.google?.accounts?.oauth2?.revoke) {
      try {
        window.google.accounts.oauth2.revoke(currentToken, () => {
          console.log('Google OAuth token revoked successfully.');
        });
      } catch (err) {
        console.warn('Failed to revoke Google token:', err);
      }
    }
  }
}

export const GoogleOAuthManager = GoogleOAuthManagerService.getInstance();

