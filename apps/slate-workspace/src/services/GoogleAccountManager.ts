/**
 * GoogleAccountManager.ts
 * Manages Google User Account Profile, connection lifecycle, and synchronization status.
 *
 * Persistence policy:
 * - Reuses `slate_google_connected_accounts` and `slate_google_active_account_id`.
 * - Persists ONLY non-secret account references (id, email, name, picture, lastUsed, isPrimary).
 * - NEVER stores access tokens, refresh tokens, client secrets, or stale live auth status/expiry.
 * - Live connection status, token validity, and granted scopes are always revalidated at runtime.
 */

import {
  ConnectedGoogleAccount,
  GoogleAuthStatus,
  GoogleUserProfile,
  PersistenceStatus,
} from '../types/slate';
import {
  GoogleOAuthManager,
  GoogleOAuthManagerService,
  OAuthState,
  slateApiUrl,
  slateFetch,
} from './GoogleOAuthManager';
import { PermissionManager } from './PermissionManager';
import { ConfirmedConnectedService, GoogleConnectionProgress } from './GoogleConnectionProgress';

export interface AccountState {
  status: GoogleAuthStatus;
  profile: GoogleUserProfile | null;
  accounts: ConnectedGoogleAccount[];
  activeAccountId: string | null;
  lastSyncTime: Date | null;
  errorMessage: string | null;
  isDemoMode: boolean;
  storageStatus: PersistenceStatus;
  storageMessage: string | null;
}

type AccountListener = (state: AccountState) => void;
type AccountRemovedListener = (accountId: string) => void;

const ACCOUNTS_STORAGE_KEY = 'slate_google_connected_accounts';
const ACTIVE_ACCOUNT_KEY = 'slate_google_active_account_id';

interface StoredAccountRef {
  id: string;
  email: string;
  name: string;
  picture?: string;
  lastUsed: number;
  isPrimary?: boolean;
}

function sanitizeStoredAccountRef(raw: unknown): StoredAccountRef | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.id !== 'string' || !obj.id.trim()) return null;
  if (typeof obj.email !== 'string' || !obj.email.trim()) return null;
  return {
    id: obj.id.trim(),
    email: obj.email.trim(),
    name: typeof obj.name === 'string' && obj.name.trim() ? obj.name.trim() : obj.email.trim(),
    picture: typeof obj.picture === 'string' ? obj.picture : '',
    lastUsed: typeof obj.lastUsed === 'number' && Number.isFinite(obj.lastUsed) ? obj.lastUsed : Date.now(),
    isPrimary: Boolean(obj.isPrimary),
  };
}

function hasForbiddenKeys(raw: unknown): boolean {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
  const obj = raw as Record<string, unknown>;
  const forbidden = [
    'accessToken',
    'access_token',
    'refreshToken',
    'refresh_token',
    'clientSecret',
    'client_secret',
    'idToken',
    'id_token',
    'token',
    'secret',
    'authorization',
    'expiresAt',
    'grantedScopes',
    'status',
    'connected',
  ];
  return forbidden.some((k) => k in obj && obj[k] !== '' && obj[k] !== null && obj[k] !== undefined);
}

class GoogleAccountManagerService {
  private static instance: GoogleAccountManagerService;
  private status: GoogleAuthStatus = 'NOT_CONNECTED';
  private profile: GoogleUserProfile | null = null;
  private accounts: ConnectedGoogleAccount[] = [];
  private activeAccountId: string | null = null;
  private lastSyncTime: Date | null = null;
  private errorMessage: string | null = null;
  private isDemoMode: boolean = false;
  private storageStatus: PersistenceStatus = 'loading';
  private storageMessage: string | null = null;
  private listeners: Set<AccountListener> = new Set();
  private accountRemovedListeners: Set<AccountRemovedListener> = new Set();

  private constructor() {
    this.restoreStoredAccounts();
    GoogleOAuthManager.subscribe((oauthState) => {
      this.handleOAuthStateChange(oauthState);
    });
  }

  public static getInstance(): GoogleAccountManagerService {
    if (!GoogleAccountManagerService.instance) {
      GoogleAccountManagerService.instance = new GoogleAccountManagerService();
    }
    return GoogleAccountManagerService.instance;
  }

  public onAccountRemoved(listener: AccountRemovedListener): () => void {
    this.accountRemovedListeners.add(listener);
    return () => {
      this.accountRemovedListeners.delete(listener);
    };
  }

  private emitAccountRemoved(accountId: string) {
    this.accountRemovedListeners.forEach((listener) => {
      try {
        listener(accountId);
      } catch (err) {
        console.error('Error in account removed listener:', err);
      }
    });
  }

  private restoreStoredAccounts() {
    try {
      const probeKey = '__slate_storage_probe__';
      localStorage.setItem(probeKey, '1');
      localStorage.removeItem(probeKey);
    } catch {
      this.accounts = [];
      this.activeAccountId = null;
      this.storageStatus = 'unavailable';
      this.storageMessage = 'Local storage is unavailable. Account references will not persist across reloads.';
      return;
    }

    let hadCorruptOrLegacy = false;
    try {
      const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const cleanRefs: StoredAccountRef[] = [];
          for (const item of parsed) {
            if (hasForbiddenKeys(item)) {
              hadCorruptOrLegacy = true;
            }
            const ref = sanitizeStoredAccountRef(item);
            if (ref) {
              cleanRefs.push(ref);
            } else {
              hadCorruptOrLegacy = true;
            }
          }
          // Hydrate strictly as non-secret references with empty runtime credential/scope fields
          this.accounts = cleanRefs.map((ref) => ({
            ...ref,
            accessToken: '',
            expiresAt: 0,
            grantedScopes: [],
          }));
        } else {
          hadCorruptOrLegacy = true;
          this.accounts = [];
        }
      } else {
        this.accounts = [];
      }

      const active = localStorage.getItem(ACTIVE_ACCOUNT_KEY);
      if (active && this.accounts.some((a) => a.id === active)) {
        this.activeAccountId = active;
      } else if (this.accounts.length > 0) {
        this.activeAccountId = this.accounts[0].id;
      } else {
        this.activeAccountId = null;
      }

      if (hadCorruptOrLegacy) {
        // Immediately rewrite clean non-secret refs so legacy tokens/status are purged
        this.persistAccounts();
        this.storageStatus = 'error';
        this.storageMessage = 'Recovered account references and stripped legacy or invalid fields.';
      } else {
        this.storageStatus = 'saved';
        this.storageMessage = null;
      }
    } catch {
      this.accounts = [];
      this.activeAccountId = null;
      this.storageStatus = 'error';
      this.storageMessage = 'Corrupt saved account references were cleared so Slate could start safely.';
      try {
        localStorage.removeItem(ACCOUNTS_STORAGE_KEY);
        localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
      } catch {
        // ignore
      }
    }
  }

  private persistAccounts() {
    try {
      const sanitized: StoredAccountRef[] = this.accounts.map((acc) => ({
        id: acc.id,
        email: acc.email,
        name: acc.name,
        picture: acc.picture || '',
        lastUsed: typeof acc.lastUsed === 'number' ? acc.lastUsed : Date.now(),
        isPrimary: Boolean(acc.isPrimary),
      }));
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(sanitized));
      if (this.activeAccountId && sanitized.some((a) => a.id === this.activeAccountId)) {
        localStorage.setItem(ACTIVE_ACCOUNT_KEY, this.activeAccountId);
      } else {
        localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
      }
      this.storageStatus = 'saved';
      this.storageMessage = null;
    } catch {
      this.storageStatus = 'unavailable';
      this.storageMessage = 'Local storage write failed. Changes remain in memory for this session.';
    }
  }

  public getStorageStatus(): { status: PersistenceStatus; message: string | null } {
    return { status: this.storageStatus, message: this.storageMessage };
  }

  public subscribe(listener: AccountListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    const state = this.getState();
    PermissionManager.updateAccountInfo({
      authenticated: Boolean(this.profile || (this.status === 'CONNECTED' && !this.isDemoMode)),
      email: this.profile?.email || null,
      name: this.profile?.name || null,
      picture: this.profile?.picture || null,
      isDemoMode: this.isDemoMode,
    });

    this.listeners.forEach((listener) => {
      try {
        listener(state);
      } catch (err) {
        console.error('Error in Account listener', err);
      }
    });
  }

  public getState(): AccountState {
    const safeAccounts = Array.isArray(this.accounts) ? [...this.accounts] : [];
    return {
      status: this.status,
      profile: this.profile,
      accounts: safeAccounts,
      activeAccountId: this.activeAccountId,
      lastSyncTime: this.lastSyncTime,
      errorMessage: this.errorMessage,
      isDemoMode: this.isDemoMode,
      storageStatus: this.storageStatus,
      storageMessage: this.storageMessage,
    };
  }

  public setDemoMode(active: boolean) {
    this.isDemoMode = active;
    if (!active && this.status === 'NOT_CONNECTED') {
      this.profile = null;
    }
    this.notify();
  }

  public setStatus(status: GoogleAuthStatus, errorMsg?: string) {
    this.status = status;
    if (errorMsg !== undefined) {
      this.errorMessage = errorMsg;
    }
    this.notify();
  }

  public updateLastSyncTime() {
    this.lastSyncTime = new Date();
    this.notify();
  }

  public getAccounts(): ConnectedGoogleAccount[] {
    return Array.isArray(this.accounts) ? [...this.accounts] : [];
  }

  public getActiveAccount(): ConnectedGoogleAccount | null {
    return this.accounts.find((a) => a.id === this.activeAccountId) || null;
  }

  public async switchAccount(accountId: string): Promise<boolean> {
    const target = this.accounts.find((a) => a.id === accountId);
    if (!target) return false;

    const backendId = GoogleOAuthManager.resolveBackendAccountId(target.email) || target.id;
    target.id = backendId;
    target.lastUsed = Date.now();

    // Switch local active account reference so per-account settings isolate immediately
    this.activeAccountId = backendId;
    this.profile = null;
    this.persistAccounts();

    // Always revalidate live auth state via backend authority — never assume saved status is live
    const switched = await GoogleOAuthManager.switchAccount(backendId);
    if (!switched) {
      this.status = 'NOT_CONNECTED';
      this.errorMessage = `Switched local workspace profile to ${target.email}, but the Google host could not validate a live session.`;
      this.notify();
      return false;
    }

    this.profile = {
      id: target.id,
      email: target.email,
      name: target.name,
      picture: target.picture || '',
    };
    this.status = 'CONNECTED';
    this.errorMessage = null;
    this.notify();
    return true;
  }

  public async removeAccount(accountId: string): Promise<void> {
    const target = this.accounts.find((a) => a.id === accountId);
    const backendId = target
      ? GoogleOAuthManager.resolveBackendAccountId(target.email) || target.id
      : accountId;

    this.accounts = this.accounts.filter((a) => a.id !== accountId && a.id !== backendId);
    this.emitAccountRemoved(accountId);
    if (backendId !== accountId) {
      this.emitAccountRemoved(backendId);
    }

    await GoogleOAuthManager.disconnectAccount(backendId);
    if (this.activeAccountId === accountId || this.activeAccountId === backendId) {
      if (this.accounts.length > 0) {
        this.activeAccountId = this.accounts[0].id;
        await this.switchAccount(this.accounts[0].id);
      } else {
        this.activeAccountId = null;
        this.status = 'NOT_CONNECTED';
        this.profile = null;
      }
    }
    this.persistAccounts();
    this.notify();
  }

  private async handleOAuthStateChange(oauthState: OAuthState) {
    if (oauthState.hasValidToken) {
      this.isDemoMode = false;
      this.status = 'CONNECTED';
      this.errorMessage = null;
      await this.fetchUserProfile(oauthState.accessToken || undefined, oauthState);
    } else if (oauthState.accessToken && !oauthState.hasValidToken) {
      this.status = 'TOKEN_EXPIRED';
      this.errorMessage = 'Google authorization token has expired. Please re-authenticate.';
      this.notify();
    } else if (!this.isDemoMode) {
      this.status = 'NOT_CONNECTED';
      this.profile = null;
      if (oauthState.lastError) {
        this.errorMessage = oauthState.lastError;
      }
      this.notify();
    }
  }

  /**
   * Fetches real user profile from Google UserInfo API via the same-origin Slate proxy.
   */
  public async fetchUserProfile(
    _accessToken: string | undefined,
    oauthState?: OAuthState
  ): Promise<GoogleUserProfile | null> {
    const accountId = oauthState?.activeAccountId ?? this.activeAccountId;
    try {
      const res = await slateFetch(
        slateApiUrl('/api/google/openidconnect/v1/userinfo'),
        undefined,
        { accountId }
      );

      if (res.status === 503) {
        this.status = 'NOT_CONNECTED';
        this.profile = null;
        this.errorMessage = 'Google backend route is unavailable on this local-only host (503).';
        this.notify();
        return null;
      }

      if (res.status === 401) {
        this.status = 'TOKEN_EXPIRED';
        this.profile = null;
        this.errorMessage = 'Google authorization expired or unauthorized (401).';
        this.notify();
        return null;
      }

      if (res.status === 403) {
        this.status = 'AUTH_ERROR';
        this.errorMessage = 'Permission denied reading Google account profile (403).';
        this.notify();
        return null;
      }

      if (!res.ok) {
        throw new Error(`UserInfo API returned ${res.status}: ${res.statusText}`);
      }

      const data = await res.json();
      const profile: GoogleUserProfile = {
        id: data.sub || data.id,
        name: data.name || data.given_name || 'Google User',
        email: data.email,
        picture: data.picture || '',
        locale: data.locale,
        verifiedEmail: data.email_verified,
      };

      this.profile = profile;

      const backendAccount = GoogleOAuthManager.resolveBackendAccountId(profile.email);
      const resolvedAccountId =
        backendAccount ||
        'account_' + profile.email.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
      this.activeAccountId = resolvedAccountId;

      const existingIdx = this.accounts.findIndex((a) => a.email === profile.email);
      const accRecord: ConnectedGoogleAccount = {
        id: resolvedAccountId,
        email: profile.email,
        name: profile.name,
        picture: profile.picture,
        accessToken: '',
        expiresAt: 0,
        grantedScopes: [],
        lastUsed: Date.now(),
        isPrimary: existingIdx < 0 && this.accounts.length === 0,
      };

      if (existingIdx >= 0) {
        this.accounts[existingIdx] = accRecord;
      } else {
        this.accounts.push(accRecord);
      }

      this.persistAccounts();
      this.lastSyncTime = new Date();
      this.errorMessage = null;
      this.notify();
      return this.profile;
    } catch (err: any) {
      this.status = 'API_ERROR';
      this.errorMessage = err?.message || 'Could not load Google account profile';
      this.notify();
      return null;
    }
  }

  public clearError() {
    this.errorMessage = null;
    if (this.status === 'AUTH_ERROR') {
      this.status = this.profile ? 'CONNECTED' : 'NOT_CONNECTED';
    }
    this.notify();
  }

  private async finalizeAttemptProgress(attemptId: string, token: string): Promise<void> {
    const profile = await this.fetchUserProfile(token);
    const resolvedAccountId = this.activeAccountId || GoogleOAuthManager.getState().activeAccountId;
    const grantedScopes = GoogleOAuthManager.getState().grantedScopes;

    GoogleConnectionProgress.updateStep(
      attemptId,
      'checking_scopes',
      'completed',
      profile?.email
        ? `Account ${profile.email} confirmed (${grantedScopes.length} granted scope${grantedScopes.length === 1 ? '' : 's'}).`
        : `Confirmed ${grantedScopes.length} granted scope${grantedScopes.length === 1 ? '' : 's'}.`
    );

    GoogleConnectionProgress.updateStep(
      attemptId,
      'loading_services',
      'active',
      'Checking Google service registry against backend authority…'
    );

    const confirmedServices: ConfirmedConnectedService[] = [];
    try {
      const res = await slateFetch(slateApiUrl('/api/google/services'), undefined, {
        accountId: resolvedAccountId,
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok && Array.isArray(json.services)) {
        for (const svc of json.services) {
          if (svc?.connectionStatus === 'OPERATIONAL' || svc?.connectionStatus === 'AUTHORIZED') {
            confirmedServices.push({
              serviceId: String(svc.serviceId),
              serviceName: String(svc.serviceName || svc.serviceId),
              connectionStatus: String(svc.connectionStatus),
            });
          }
        }
        GoogleConnectionProgress.updateStep(
          attemptId,
          'loading_services',
          'completed',
          confirmedServices.length > 0
            ? `Confirmed ${confirmedServices.length} available service${confirmedServices.length === 1 ? '' : 's'}.`
            : 'Service registry loaded; no services confirmed connected yet.'
        );
      } else {
        const msg = json?.error || `Google service registry check returned HTTP ${res.status}.`;
        GoogleConnectionProgress.updateStep(attemptId, 'loading_services', 'error', msg);
      }
    } catch (err: any) {
      GoogleConnectionProgress.updateStep(
        attemptId,
        'loading_services',
        'error',
        err?.message || 'Unable to load available Google services.'
      );
    }

    GoogleConnectionProgress.completeSuccess(attemptId, {
      accountId: resolvedAccountId,
      accountEmail: profile?.email || null,
      grantedScopeCount: grantedScopes.length,
      confirmedServices,
    });
  }

  /**
   * Connect personal Google Account via GoogleOAuthManager
   */
  public async connectGoogleAccount(scopes?: string[]): Promise<boolean> {
    const attemptId = GoogleConnectionProgress.startAttempt(
      'connect',
      this.activeAccountId,
      'Starting Google account authorization…'
    );
    try {
      this.status = 'CONNECTING';
      this.errorMessage = null;
      this.notify();

      const token = await GoogleOAuthManager.requestAuthorization({
        scopes: scopes || GoogleOAuthManagerService.DEFAULT_SCOPES,
        accountId: this.activeAccountId || undefined,
        _attemptId: attemptId,
      });
      if (token) {
        await this.finalizeAttemptProgress(attemptId, token);
        return true;
      }
      GoogleConnectionProgress.completeFailed(attemptId, 'starting_authorization', 'Authorization returned no session.');
      return false;
    } catch (err: any) {
      if (err?.code === 'CONNECTION_CANCELLED') {
        this.status = this.profile ? 'CONNECTED' : 'NOT_CONNECTED';
        this.errorMessage = err?.message || 'Google authorization cancelled.';
        this.notify();
        return false;
      }
      this.status = 'AUTH_ERROR';
      this.errorMessage = err?.message || 'Failed to authenticate with Google Account';
      GoogleConnectionProgress.completeFailed(attemptId, 'starting_authorization', this.errorMessage || 'Authentication failed');
      this.notify();
      return false;
    }
  }

  /**
   * Request additional scopes for an existing or pending account while tracking the single connection log.
   */
  public async requestServiceScopes(scopes: string[], accountId?: string | null): Promise<boolean> {
    const targetAccountId = accountId !== undefined ? accountId : this.activeAccountId;
    const attemptId = GoogleConnectionProgress.startAttempt(
      'grant_scopes',
      targetAccountId,
      `Starting scope authorization (${scopes.length} scope${scopes.length === 1 ? '' : 's'})…`
    );
    try {
      this.status = 'CONNECTING';
      this.errorMessage = null;
      this.notify();

      const token = await GoogleOAuthManager.requestAdditionalScopes(
        scopes,
        targetAccountId || undefined,
        attemptId
      );
      if (token) {
        await this.finalizeAttemptProgress(attemptId, token);
        return true;
      }
      GoogleConnectionProgress.completeFailed(attemptId, 'checking_scopes', 'Scope authorization did not complete.');
      return false;
    } catch (err: any) {
      if (err?.code === 'CONNECTION_CANCELLED') {
        this.status = this.profile ? 'CONNECTED' : 'NOT_CONNECTED';
        this.errorMessage = err?.message || 'Google authorization cancelled.';
        this.notify();
        return false;
      }
      this.status = 'AUTH_ERROR';
      this.errorMessage = err?.message || 'Failed to grant Google scopes';
      GoogleConnectionProgress.completeFailed(attemptId, 'starting_authorization', this.errorMessage || 'Scope authorization failed');
      this.notify();
      return false;
    }
  }

  /**
   * Proactively refreshes or reconnects the current Google session
   */
  public async refreshGoogleToken(): Promise<boolean> {
    const isReconnect = this.status !== 'CONNECTED';
    const attemptId = GoogleConnectionProgress.startAttempt(
      isReconnect ? 'reconnect' : 'refresh',
      this.activeAccountId,
      isReconnect ? 'Starting Google account reconnection…' : 'Refreshing active Google session…'
    );
    try {
      this.status = 'CONNECTING';
      this.errorMessage = null;
      this.notify();

      let token: string | null = null;
      try {
        token = await GoogleOAuthManager.refreshToken('', this.activeAccountId || undefined, attemptId);
      } catch (firstErr: any) {
        if (firstErr?.code === 'CONNECTION_CANCELLED') {
          throw firstErr;
        }
        const retryAttemptId = GoogleConnectionProgress.startAttempt(
          'reconnect',
          this.activeAccountId,
          'Re-attempting authorization with explicit consent…'
        );
        try {
          token = await GoogleOAuthManager.refreshToken('consent', this.activeAccountId || undefined, retryAttemptId);
          if (token) {
            await this.finalizeAttemptProgress(retryAttemptId, token);
            return true;
          }
          GoogleConnectionProgress.completeFailed(retryAttemptId, 'starting_authorization', 'Reconnection did not return a session.');
          return false;
        } catch (retryErr: any) {
          if (retryErr?.code === 'CONNECTION_CANCELLED') {
            this.status = this.profile ? 'CONNECTED' : 'NOT_CONNECTED';
            this.errorMessage = retryErr?.message || 'Google reconnection cancelled.';
            this.notify();
            return false;
          }
          GoogleConnectionProgress.completeFailed(
            retryAttemptId,
            'starting_authorization',
            retryErr?.message || 'Failed to reconnect Google session.'
          );
          throw retryErr;
        }
      }

      if (token) {
        await this.finalizeAttemptProgress(attemptId, token);
        return true;
      }
      GoogleConnectionProgress.completeFailed(attemptId, 'starting_authorization', 'Refresh returned no session.');
      return false;
    } catch (err: any) {
      if (err?.code === 'CONNECTION_CANCELLED') {
        this.status = this.profile ? 'CONNECTED' : 'NOT_CONNECTED';
        this.errorMessage = err?.message || 'Google authorization cancelled.';
        this.notify();
        return false;
      }
      this.status = 'AUTH_ERROR';
      this.errorMessage = err?.message || 'Failed to refresh Google session';
      GoogleConnectionProgress.completeFailed(attemptId, 'starting_authorization', this.errorMessage || 'Failed to refresh Google session');
      this.notify();
      return false;
    }
  }

  /**
   * Disconnect active or all accounts
   */
  public async disconnect(disconnectAll: boolean = false): Promise<void> {
    if (disconnectAll || this.accounts.length <= 1) {
      const removedIds = this.accounts.map((a) => a.id);
      if (this.activeAccountId && !removedIds.includes(this.activeAccountId)) {
        removedIds.push(this.activeAccountId);
      }
      await GoogleOAuthManager.disconnect();
      removedIds.forEach((id) => this.emitAccountRemoved(id));
      this.profile = null;
      this.accounts = [];
      this.activeAccountId = null;
      this.status = 'NOT_CONNECTED';
      this.errorMessage = null;
      this.isDemoMode = false;
      this.persistAccounts();
      this.notify();
    } else if (this.activeAccountId) {
      await this.removeAccount(this.activeAccountId);
    }
  }
}

export const GoogleAccountManager = GoogleAccountManagerService.getInstance();
