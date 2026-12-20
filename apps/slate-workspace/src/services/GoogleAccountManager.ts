/**
 * GoogleAccountManager.ts
 * Manages Google User Account Profile, connection lifecycle, and synchronization status.
 */

import { ConnectedGoogleAccount, GoogleAuthStatus, GoogleUserProfile } from '../types/slate';
import { GoogleOAuthManager, GoogleOAuthManagerService, OAuthState } from './GoogleOAuthManager';
import { PermissionManager } from './PermissionManager';

export interface AccountState {
  status: GoogleAuthStatus;
  profile: GoogleUserProfile | null;
  accounts: ConnectedGoogleAccount[];
  activeAccountId: string | null;
  lastSyncTime: Date | null;
  errorMessage: string | null;
  isDemoMode: boolean;
}

type AccountListener = (state: AccountState) => void;

const ACCOUNTS_STORAGE_KEY = 'slate_google_connected_accounts';
const ACTIVE_ACCOUNT_KEY = 'slate_google_active_account_id';

class GoogleAccountManagerService {
  private static instance: GoogleAccountManagerService;
  private status: GoogleAuthStatus = 'NOT_CONNECTED';
  private profile: GoogleUserProfile | null = null;
  private accounts: ConnectedGoogleAccount[] = [];
  private activeAccountId: string | null = null;
  private lastSyncTime: Date | null = null;
  private errorMessage: string | null = null;
  private isDemoMode: boolean = false;
  private listeners: Set<AccountListener> = new Set();

  private constructor() {
    this.restoreStoredAccounts();
    // Listen for OAuth token state changes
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

  private restoreStoredAccounts() {
    try {
      const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        this.accounts = Array.isArray(parsed)
          ? parsed.filter((a) => a && typeof a === 'object' && typeof a.id === 'string')
          : [];
      } else {
        this.accounts = [];
      }
      const active = localStorage.getItem(ACTIVE_ACCOUNT_KEY);
      if (active && this.accounts.some((a) => a.id === active)) {
        this.activeAccountId = active;
      } else if (this.accounts.length > 0) {
        this.activeAccountId = this.accounts[0].id;
      }
    } catch {
      this.accounts = [];
      this.activeAccountId = null;
    }
  }

  private persistAccounts() {
    try {
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(this.accounts));
      if (this.activeAccountId) {
        localStorage.setItem(ACTIVE_ACCOUNT_KEY, this.activeAccountId);
      } else {
        localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
      }
    } catch {
      // storage unavailable
    }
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

    // Legacy records may still carry the email as id; resolve the canonical
    // backend registry id before asking the root host to switch.
    const backendId = GoogleOAuthManager.resolveBackendAccountId(target.email) || target.id;
    target.id = backendId;

    this.activeAccountId = backendId;
    this.persistAccounts();
    const switched = await GoogleOAuthManager.switchAccount(backendId);
    if (!switched) {
      this.errorMessage = `Slate could not activate ${target.email}. The host rejected the account switch.`;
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
      ? (GoogleOAuthManager.resolveBackendAccountId(target.email) || target.id)
      : accountId;
    this.accounts = this.accounts.filter((a) => a.id !== accountId);
    await GoogleOAuthManager.disconnectAccount(backendId);
    if (this.activeAccountId === accountId) {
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
      this.notify();
    }
  }

  /**
   * Fetches real user profile from Google UserInfo API
   */
  public async fetchUserProfile(
    accessToken: string | undefined,
    oauthState?: OAuthState
  ): Promise<GoogleUserProfile | null> {
    try {
      const res = await fetch('http://127.0.0.1:3002/api/google/openidconnect/v1/userinfo');

      if (res.status === 503) {
        this.status = 'NOT_CONNECTED';
        this.profile = null;
        this.errorMessage = null;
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

      // Resolve the canonical backend registry id for this account. The root
      // host keys accounts as `account_<slug>`; the email is display data only.
      await GoogleOAuthManager.syncWithBackend();
      const backendAccount = GoogleOAuthManager.resolveBackendAccountId(profile.email);
      const accountId = backendAccount
        || ('account_' + profile.email.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase());
      this.activeAccountId = accountId;

      // Update multi-account registry
      const existingIdx = this.accounts.findIndex((a) => a.email === profile.email);
      const accRecord: ConnectedGoogleAccount = {
        id: accountId,
        email: profile.email,
        name: profile.name,
        picture: profile.picture,
        accessToken: '',
        expiresAt: oauthState?.expiresAt || Date.now() + 3600 * 1000,
        grantedScopes: oauthState?.grantedScopes || [],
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
      this.notify();
      return this.profile;
    } catch (err: any) {
      console.error('Failed to fetch Google user profile:', err);
      this.status = 'API_ERROR';
      this.errorMessage = err.message || 'Could not load Google account profile';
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

  /**
   * Connect personal Google Account via GoogleOAuthManager
   */
  public async connectGoogleAccount(scopes?: string[]): Promise<boolean> {
    try {
      this.status = 'CONNECTING';
      this.errorMessage = null;
      this.notify();

      const token = await GoogleOAuthManager.requestAuthorization({
        scopes: scopes || GoogleOAuthManagerService.DEFAULT_SCOPES,
      });
      if (token) {
        await this.fetchUserProfile(token);
        return true;
      }
      return false;
    } catch (err: any) {
      console.error('Connect Google Account failed:', err);
      this.status = 'AUTH_ERROR';
      this.errorMessage = err.message || 'Failed to authenticate with Google Account';
      this.notify();
      return false;
    }
  }

  /**
   * Proactively refreshes the current Google Access Token
   */
  public async refreshGoogleToken(): Promise<boolean> {
    try {
      this.status = 'CONNECTING';
      this.errorMessage = null;
      this.notify();

      // Try renewal
      let token: string | null = null;
      try {
        token = await GoogleOAuthManager.refreshToken('');
      } catch {
        // Retry with consent prompt if silent renewal is restricted by browser
        token = await GoogleOAuthManager.refreshToken('consent');
      }

      if (token) {
        await this.fetchUserProfile(token);
        return true;
      }
      return false;
    } catch (err: any) {
      console.error('Refresh Google Token failed:', err);
      this.status = 'AUTH_ERROR';
      this.errorMessage = err.message || 'Failed to refresh Google session';
      this.notify();
      return false;
    }
  }

  /**
   * Disconnect active or all accounts
   */
  public async disconnect(disconnectAll: boolean = false): Promise<void> {
    if (disconnectAll || this.accounts.length <= 1) {
      await GoogleOAuthManager.disconnect();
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
