/**
 * GoogleSyncManager.ts
 * Manages synchronization workflows, incremental delta syncing, sync modes,
 * background scheduling, rate-limiting, offline detection, and per-account
 * local persistence for Google service settings.
 *
 * Persistence policy:
 * - Reuses `slate_google_sync_config` (upgraded in place to schema version 2).
 * - Stores ONLY non-secret, per-account settings:
 *   enabledServices, consentMetadata (requested scopes + timestamp, informational only),
 *   and preferences (sync mode, intervals, offline toggle, dailyApiThreshold, lastApiOperation).
 * - Strict account separation: every accountId has its own isolated settings bucket.
 * - NEVER stores tokens, secrets, credentials, or live authorization/connection status.
 */

import { GoogleAccountManager } from './GoogleAccountManager';
import { GoogleApiManager } from './GoogleApiManager';
import { GoogleChangeTracker } from './GoogleChangeTracker';
import { GoogleMirrorManager } from './GoogleMirrorManager';
import { PermissionManager } from './PermissionManager';
import { CoreGoogleServiceId, GoogleServiceId, PersistenceStatus } from '../types/slate';

export type SyncMode = 'LIGHT' | 'STANDARD' | 'DEEP' | 'CUSTOM';

export interface CustomSyncPreferences {
  gmail: { metadata: boolean; messageText: boolean; attachments: boolean };
  calendar: { allCalendars: boolean; events: boolean };
  drive: { metadata: boolean; binaryFiles: boolean; selectedDocs: boolean };
  docs: { textContent: boolean };
  sheets: { metadata: boolean; cellData: boolean };
  tasks: { allLists: boolean };
  contacts: { allPeople: boolean };
}

export interface SyncManagerConfig {
  mode: SyncMode;
  autoSyncEnabled: boolean;
  offlineMode: boolean; // Explicit toggle to force mirror-only mode & disable network sync
  fastIntervalSec: number; // For Mail/Calendar
  normalIntervalSec: number; // For Tasks/Contacts
  slowIntervalSec: number; // For Drive metadata
  customPreferences: CustomSyncPreferences;
}

export interface ConsentMetadataEntry {
  requestedScopes: string[];
  updatedAt: string | null;
}

export interface LastApiOperationPreference {
  serviceId: string;
  operationId: string;
  label?: string;
  at?: string;
}

export interface AccountGooglePreferences extends SyncManagerConfig {
  dailyApiThreshold: number;
  lastApiOperation: LastApiOperationPreference | null;
}

export interface AccountGoogleSettings {
  enabledServices: Record<CoreGoogleServiceId, boolean>;
  consentMetadata: Partial<Record<CoreGoogleServiceId, ConsentMetadataEntry>>;
  preferences: AccountGooglePreferences;
}

interface StoredSyncConfigV2 {
  version: 2;
  accounts: Record<string, AccountGoogleSettings>;
}

export interface SyncStatusState {
  isSyncing: boolean;
  isOnline: boolean;
  offlineMode: boolean;
  lastSyncTime: number | null;
  storageStatus: PersistenceStatus;
  storageMessage: string | null;
}

type SyncStateListener = (state: SyncStatusState) => void;
type StorageStatusListener = (status: { status: PersistenceStatus; message: string | null }) => void;

const CONFIG_STORAGE_KEY = 'slate_google_sync_config';
const UNASSIGNED_ACCOUNT_KEY = 'unassigned';

const CORE_SERVICE_IDS: CoreGoogleServiceId[] = [
  'drive',
  'docs',
  'sheets',
  'calendar',
  'meet',
  'contacts',
  'gmail',
  'tasks',
];

const FORBIDDEN_CREDENTIAL_KEYS = new Set([
  'accessToken',
  'access_token',
  'refreshToken',
  'refresh_token',
  'clientSecret',
  'client_secret',
  'idToken',
  'id_token',
  'password',
  'authorization',
  'token',
  'secret',
  'apiKey',
  'api_key',
  'status',
  'connected',
  'authorized',
  'expiresAt',
]);

function createDefaultSyncConfig(): SyncManagerConfig {
  return {
    mode: 'STANDARD',
    autoSyncEnabled: true,
    offlineMode: false,
    fastIntervalSec: 90,
    normalIntervalSec: 300,
    slowIntervalSec: 900,
    customPreferences: {
      gmail: { metadata: true, messageText: true, attachments: false },
      calendar: { allCalendars: true, events: true },
      drive: { metadata: true, binaryFiles: false, selectedDocs: true },
      docs: { textContent: true },
      sheets: { metadata: true, cellData: false },
      tasks: { allLists: true },
      contacts: { allPeople: true },
    },
  };
}

function createDefaultEnabledServices(): Record<CoreGoogleServiceId, boolean> {
  return {
    drive: true,
    docs: true,
    sheets: true,
    calendar: true,
    meet: true,
    contacts: true,
    gmail: true,
    tasks: true,
  };
}

function createDefaultAccountSettings(): AccountGoogleSettings {
  return {
    enabledServices: createDefaultEnabledServices(),
    consentMetadata: {},
    preferences: {
      ...createDefaultSyncConfig(),
      dailyApiThreshold: 250,
      lastApiOperation: null,
    },
  };
}

function stripForbiddenDeep(value: unknown): { clean: unknown; stripped: boolean } {
  let stripped = false;
  if (Array.isArray(value)) {
    const cleanArr = value.map((item) => {
      const res = stripForbiddenDeep(item);
      if (res.stripped) stripped = true;
      return res.clean;
    });
    return { clean: cleanArr, stripped };
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (FORBIDDEN_CREDENTIAL_KEYS.has(k)) {
        stripped = true;
        continue;
      }
      const res = stripForbiddenDeep(v);
      if (res.stripped) stripped = true;
      out[k] = res.clean;
    }
    return { clean: out, stripped };
  }
  return { clean: value, stripped };
}

function sanitizeSyncPreferences(raw: unknown): AccountGooglePreferences {
  const defaults: AccountGooglePreferences = {
    ...createDefaultSyncConfig(),
    dailyApiThreshold: 250,
    lastApiOperation: null,
  };
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return defaults;
  const obj = raw as Record<string, unknown>;
  const validModes: SyncMode[] = ['LIGHT', 'STANDARD', 'DEEP', 'CUSTOM'];
  const mode = typeof obj.mode === 'string' && validModes.includes(obj.mode as SyncMode)
    ? (obj.mode as SyncMode)
    : defaults.mode;

  const customRaw =
    obj.customPreferences && typeof obj.customPreferences === 'object' && !Array.isArray(obj.customPreferences)
      ? (obj.customPreferences as Record<string, any>)
      : {};

  const lastOpRaw =
    obj.lastApiOperation && typeof obj.lastApiOperation === 'object' && !Array.isArray(obj.lastApiOperation)
      ? (obj.lastApiOperation as Record<string, any>)
      : null;

  return {
    mode,
    autoSyncEnabled: typeof obj.autoSyncEnabled === 'boolean' ? obj.autoSyncEnabled : defaults.autoSyncEnabled,
    offlineMode: typeof obj.offlineMode === 'boolean' ? obj.offlineMode : defaults.offlineMode,
    fastIntervalSec:
      typeof obj.fastIntervalSec === 'number' && obj.fastIntervalSec >= 15
        ? obj.fastIntervalSec
        : defaults.fastIntervalSec,
    normalIntervalSec:
      typeof obj.normalIntervalSec === 'number' && obj.normalIntervalSec >= 30
        ? obj.normalIntervalSec
        : defaults.normalIntervalSec,
    slowIntervalSec:
      typeof obj.slowIntervalSec === 'number' && obj.slowIntervalSec >= 60
        ? obj.slowIntervalSec
        : defaults.slowIntervalSec,
    dailyApiThreshold:
      typeof obj.dailyApiThreshold === 'number' && Number.isFinite(obj.dailyApiThreshold) && obj.dailyApiThreshold > 0
        ? Math.min(1000000, Math.round(obj.dailyApiThreshold))
        : defaults.dailyApiThreshold,
    lastApiOperation:
      lastOpRaw && typeof lastOpRaw.serviceId === 'string' && typeof lastOpRaw.operationId === 'string'
        ? {
            serviceId: lastOpRaw.serviceId,
            operationId: lastOpRaw.operationId,
            label: typeof lastOpRaw.label === 'string' ? lastOpRaw.label : undefined,
            at: typeof lastOpRaw.at === 'string' ? lastOpRaw.at : undefined,
          }
        : null,
    customPreferences: {
      gmail: { ...defaults.customPreferences.gmail, ...(customRaw.gmail || {}) },
      calendar: { ...defaults.customPreferences.calendar, ...(customRaw.calendar || {}) },
      drive: { ...defaults.customPreferences.drive, ...(customRaw.drive || {}) },
      docs: { ...defaults.customPreferences.docs, ...(customRaw.docs || {}) },
      sheets: { ...defaults.customPreferences.sheets, ...(customRaw.sheets || {}) },
      tasks: { ...defaults.customPreferences.tasks, ...(customRaw.tasks || {}) },
      contacts: { ...defaults.customPreferences.contacts, ...(customRaw.contacts || {}) },
    },
  };
}

function sanitizeAccountSettings(raw: unknown): AccountGoogleSettings {
  const defaults = createDefaultAccountSettings();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return defaults;
  const obj = raw as Record<string, unknown>;

  const enabledRaw =
    obj.enabledServices && typeof obj.enabledServices === 'object' && !Array.isArray(obj.enabledServices)
      ? (obj.enabledServices as Record<string, unknown>)
      : {};
  const enabledServices = createDefaultEnabledServices();
  for (const id of CORE_SERVICE_IDS) {
    if (typeof enabledRaw[id] === 'boolean') {
      enabledServices[id] = enabledRaw[id] as boolean;
    }
  }

  const consentRaw =
    obj.consentMetadata && typeof obj.consentMetadata === 'object' && !Array.isArray(obj.consentMetadata)
      ? (obj.consentMetadata as Record<string, any>)
      : {};
  const consentMetadata: Partial<Record<CoreGoogleServiceId, ConsentMetadataEntry>> = {};
  for (const id of CORE_SERVICE_IDS) {
    const entry = consentRaw[id];
    if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
      consentMetadata[id] = {
        requestedScopes: Array.isArray(entry.requestedScopes)
          ? entry.requestedScopes.filter((s: unknown) => typeof s === 'string')
          : [],
        updatedAt: typeof entry.updatedAt === 'string' ? entry.updatedAt : null,
      };
    }
  }

  return {
    enabledServices,
    consentMetadata,
    preferences: sanitizeSyncPreferences(obj.preferences ?? obj),
  };
}

class GoogleSyncManagerService {
  private static instance: GoogleSyncManagerService;

  private store: StoredSyncConfigV2 = {
    version: 2,
    accounts: {},
  };

  private storageStatus: PersistenceStatus = 'loading';
  private storageMessage: string | null = null;
  private isSyncing: boolean = false;
  private fastTimer: any = null;
  private normalTimer: any = null;
  private slowTimer: any = null;
  private isOnline: boolean = typeof navigator !== 'undefined' ? navigator.onLine : true;
  private lastGlobalSyncAt: number | null = null;
  private isRunning: boolean = false;
  private listeners: Set<SyncStateListener> = new Set();
  private storageListeners: Set<StorageStatusListener> = new Set();
  private quotaStats = {
    usedUnitsToday: 0,
    maxDailyUnits: 1000000,
  };

  private constructor() {
    this.loadConfig();
    this.setupNetworkListeners();
    // Automatically purge removed account buckets to maintain strict isolation
    GoogleAccountManager.onAccountRemoved((accountId) => {
      this.purgeAccountSettings(accountId);
    });
  }

  public static getInstance(): GoogleSyncManagerService {
    if (!GoogleSyncManagerService.instance) {
      GoogleSyncManagerService.instance = new GoogleSyncManagerService();
    }
    return GoogleSyncManagerService.instance;
  }

  private resolveAccountKey(accountId?: string | null): string {
    if (typeof accountId === 'string' && accountId.trim()) {
      return accountId.trim();
    }
    try {
      const active = GoogleAccountManager.getState().activeAccountId;
      if (typeof active === 'string' && active.trim()) {
        return active.trim();
      }
    } catch {
      // ignore during early initialization
    }
    return UNASSIGNED_ACCOUNT_KEY;
  }

  private ensureBucket(accountId?: string | null): { key: string; settings: AccountGoogleSettings } {
    const key = this.resolveAccountKey(accountId);
    if (!this.store.accounts[key]) {
      this.store.accounts[key] = createDefaultAccountSettings();
    }
    return { key, settings: this.store.accounts[key] };
  }

  public getStorageStatus(): { status: PersistenceStatus; message: string | null } {
    return { status: this.storageStatus, message: this.storageMessage };
  }

  public subscribeStorageStatus(listener: StorageStatusListener): () => void {
    this.storageListeners.add(listener);
    listener(this.getStorageStatus());
    return () => {
      this.storageListeners.delete(listener);
    };
  }

  private notifyStorageStatus() {
    const payload = this.getStorageStatus();
    this.storageListeners.forEach((l) => {
      try {
        l(payload);
      } catch (err) {
        console.error('Error in storage status listener:', err);
      }
    });
  }

  private persistStore(): boolean {
    try {
      const { clean } = stripForbiddenDeep(this.store);
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(clean));
      this.storageStatus = 'saved';
      this.storageMessage = null;
      this.notifyStorageStatus();
      return true;
    } catch {
      this.storageStatus = 'unavailable';
      this.storageMessage = 'Local storage unavailable. Settings are kept in memory for this session.';
      this.notifyStorageStatus();
      return false;
    }
  }

  private loadConfig() {
    try {
      const probeKey = '__slate_sync_probe__';
      localStorage.setItem(probeKey, '1');
      localStorage.removeItem(probeKey);
    } catch {
      this.store = { version: 2, accounts: {} };
      this.storageStatus = 'unavailable';
      this.storageMessage = 'Local storage is unavailable. Settings will not persist across reloads.';
      this.notifyStorageStatus();
      return;
    }

    try {
      const saved = localStorage.getItem(CONFIG_STORAGE_KEY);
      if (!saved) {
        this.store = { version: 2, accounts: {} };
        this.storageStatus = 'saved';
        this.storageMessage = null;
        this.notifyStorageStatus();
        return;
      }

      const rawParsed = JSON.parse(saved);
      const { clean, stripped } = stripForbiddenDeep(rawParsed);
      if (!clean || typeof clean !== 'object' || Array.isArray(clean)) {
        throw new Error('Invalid config shape');
      }

      const obj = clean as Record<string, unknown>;
      if (obj.version === 2 && obj.accounts && typeof obj.accounts === 'object' && !Array.isArray(obj.accounts)) {
        const accounts: Record<string, AccountGoogleSettings> = {};
        for (const [key, val] of Object.entries(obj.accounts as Record<string, unknown>)) {
          if (key && typeof key === 'string') {
            accounts[key] = sanitizeAccountSettings(val);
          }
        }
        this.store = { version: 2, accounts };
        if (stripped) {
          this.persistStore();
          this.storageStatus = 'error';
          this.storageMessage = 'Recovered saved settings and removed forbidden credential or live-status fields.';
          this.notifyStorageStatus();
        } else {
          this.storageStatus = 'saved';
          this.storageMessage = null;
          this.notifyStorageStatus();
        }
        return;
      }

      // Migrate legacy v1 flat config into the unassigned bucket (or active account if known)
      const targetKey = this.resolveAccountKey();
      this.store = {
        version: 2,
        accounts: {
          [targetKey]: {
            enabledServices: createDefaultEnabledServices(),
            consentMetadata: {},
            preferences: sanitizeSyncPreferences(obj),
          },
        },
      };
      this.persistStore();
    } catch {
      this.store = { version: 2, accounts: {} };
      this.storageStatus = 'error';
      this.storageMessage = 'Corrupt saved Google settings were reset to defaults so Slate could start safely.';
      try {
        localStorage.removeItem(CONFIG_STORAGE_KEY);
      } catch {
        // ignore
      }
      this.notifyStorageStatus();
    }
  }

  public getAccountSettings(accountId?: string | null): AccountGoogleSettings {
    const key = this.resolveAccountKey(accountId);
    const existing = this.store.accounts[key];
    if (!existing) {
      return createDefaultAccountSettings();
    }
    return {
      enabledServices: { ...existing.enabledServices },
      consentMetadata: { ...existing.consentMetadata },
      preferences: {
        ...existing.preferences,
        customPreferences: { ...existing.preferences.customPreferences },
        lastApiOperation: existing.preferences.lastApiOperation
          ? { ...existing.preferences.lastApiOperation }
          : null,
      },
    };
  }

  public setServiceEnabled(serviceId: CoreGoogleServiceId, enabled: boolean, accountId?: string | null): void {
    const { settings } = this.ensureBucket(accountId);
    settings.enabledServices[serviceId] = Boolean(enabled);
    this.persistStore();
    this.notify();
  }

  public isServiceEnabled(serviceId: CoreGoogleServiceId, accountId?: string | null): boolean {
    const settings = this.getAccountSettings(accountId);
    return settings.enabledServices[serviceId] !== false;
  }

  public recordConsentMetadata(
    serviceId: CoreGoogleServiceId,
    requestedScopes: string[],
    accountId?: string | null
  ): void {
    const { settings } = this.ensureBucket(accountId);
    settings.consentMetadata[serviceId] = {
      requestedScopes: Array.from(new Set(requestedScopes.filter((s) => typeof s === 'string'))),
      updatedAt: new Date().toISOString(),
    };
    this.persistStore();
    this.notify();
  }

  public updateAccountPreferences(
    patch: Partial<AccountGooglePreferences>,
    accountId?: string | null
  ): void {
    const { settings } = this.ensureBucket(accountId);
    settings.preferences = sanitizeSyncPreferences({
      ...settings.preferences,
      ...patch,
    });
    this.persistStore();
    if (this.isRunning) {
      this.startBackgroundSchedulers();
    }
    this.notify();
  }

  public purgeAccountSettings(accountId: string): void {
    if (!accountId || !(accountId in this.store.accounts)) return;
    delete this.store.accounts[accountId];
    this.persistStore();
    this.notify();
  }

  public getState(): SyncStatusState {
    const activePrefs = this.getAccountSettings().preferences;
    const effectiveOnline = !activePrefs.offlineMode && this.isOnline;
    return {
      isSyncing: this.isSyncing,
      isOnline: effectiveOnline,
      offlineMode: activePrefs.offlineMode,
      lastSyncTime: this.lastGlobalSyncAt,
      storageStatus: this.storageStatus,
      storageMessage: this.storageMessage,
    };
  }

  public isOfflineMode(accountId?: string | null): boolean {
    return !!this.getAccountSettings(accountId).preferences.offlineMode;
  }

  public setOfflineMode(enabled: boolean, accountId?: string | null): void {
    this.updateAccountPreferences({ offlineMode: enabled }, accountId);

    if (enabled) {
      this.isOnline = false;
      if (this.fastTimer) clearInterval(this.fastTimer);
      if (this.normalTimer) clearInterval(this.normalTimer);
      if (this.slowTimer) clearInterval(this.slowTimer);
    } else {
      this.isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
      if (this.isRunning) {
        this.startBackgroundSchedulers();
      }
    }

    this.notify();
    if (!enabled && this.isOnline && GoogleAccountManager.getState().status === 'CONNECTED') {
      this.triggerIncrementalSync().catch(() => {});
    }
  }

  public subscribe(listener: SyncStateListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    const state = this.getState();
    this.listeners.forEach((l) => {
      try {
        l(state);
      } catch (err) {
        console.error('Error in sync listener:', err);
      }
    });
  }

  public saveConfig(newConfig: Partial<SyncManagerConfig>, accountId?: string | null) {
    this.updateAccountPreferences(newConfig, accountId);
  }

  public getConfig(accountId?: string | null): SyncManagerConfig {
    const prefs = this.getAccountSettings(accountId).preferences;
    return {
      mode: prefs.mode,
      autoSyncEnabled: prefs.autoSyncEnabled,
      offlineMode: prefs.offlineMode,
      fastIntervalSec: prefs.fastIntervalSec,
      normalIntervalSec: prefs.normalIntervalSec,
      slowIntervalSec: prefs.slowIntervalSec,
      customPreferences: { ...prefs.customPreferences },
    };
  }

  public getIsOnline(): boolean {
    return this.isOnline;
  }

  public getLastSyncTime(): number | null {
    return this.lastGlobalSyncAt;
  }

  public getQuotaStats() {
    return { ...this.quotaStats };
  }

  public start(): void {
    this.isRunning = true;
    this.startBackgroundSchedulers();
  }

  public stop(): void {
    this.isRunning = false;
    if (this.fastTimer) clearInterval(this.fastTimer);
    if (this.normalTimer) clearInterval(this.normalTimer);
    if (this.slowTimer) clearInterval(this.slowTimer);
  }

  private setupNetworkListeners() {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        if (!this.isOfflineMode()) {
          this.isOnline = true;
          this.notify();
          this.triggerIncrementalSync();
        }
      });
      window.addEventListener('offline', () => {
        this.isOnline = false;
        this.notify();
      });
    }
  }

  private startBackgroundSchedulers() {
    if (this.fastTimer) clearInterval(this.fastTimer);
    if (this.normalTimer) clearInterval(this.normalTimer);
    if (this.slowTimer) clearInterval(this.slowTimer);

    const cfg = this.getConfig();
    if (!cfg.autoSyncEnabled || cfg.offlineMode || !this.isRunning) return;

    this.fastTimer = setInterval(() => {
      if (!this.isOfflineMode() && this.isOnline && !this.isSyncing) {
        if (this.isServiceEnabled('gmail')) this.syncServiceDelta('gmail').catch(() => {});
        if (this.isServiceEnabled('calendar')) this.syncServiceDelta('calendar').catch(() => {});
      }
    }, cfg.fastIntervalSec * 1000);

    this.normalTimer = setInterval(() => {
      if (!this.isOfflineMode() && this.isOnline && !this.isSyncing) {
        if (this.isServiceEnabled('tasks')) this.syncServiceDelta('tasks').catch(() => {});
        if (this.isServiceEnabled('contacts')) this.syncServiceDelta('contacts').catch(() => {});
      }
    }, cfg.normalIntervalSec * 1000);

    this.slowTimer = setInterval(() => {
      if (!this.isOfflineMode() && this.isOnline && !this.isSyncing) {
        if (this.isServiceEnabled('drive')) this.syncServiceDelta('drive').catch(() => {});
      }
    }, cfg.slowIntervalSec * 1000);
  }

  public async triggerSync(): Promise<void> {
    if (this.isOfflineMode()) {
      console.info('Manual sync skipped: Offline Mode (Mirror-Only) is enabled.');
      return;
    }
    await this.triggerIncrementalSync();
  }

  /**
   * Triggers full or delta sync across all authorized and enabled services
   */
  public async triggerIncrementalSync(): Promise<void> {
    if (this.isOfflineMode()) return;
    if (this.isSyncing) return;
    if (!this.isOnline) return;

    this.isSyncing = true;
    this.notify();
    GoogleAccountManager.setStatus('SYNCING');

    const services: GoogleServiceId[] = ['gmail', 'calendar', 'drive', 'tasks', 'contacts'];

    try {
      for (const svc of services) {
        if (this.isServiceEnabled(svc)) {
          await this.syncServiceDelta(svc);
        }
      }
      this.lastGlobalSyncAt = Date.now();
      GoogleAccountManager.setStatus('CONNECTED');
      GoogleAccountManager.updateLastSyncTime();
    } catch (err: any) {
      console.warn('Sync completed with warnings:', err);
      if (
        !err?.message?.includes('Quota') &&
        !err?.message?.includes('quota') &&
        !err?.message?.includes('rate limit') &&
        !err?.message?.includes('per minute')
      ) {
        GoogleAccountManager.setStatus('API_ERROR', err?.message || 'Sync completed with warnings');
      }
    } finally {
      this.isSyncing = false;
      this.notify();
    }
  }

  /**
   * Syncs an individual service using incremental delta where supported
   */
  public async syncServiceDelta(serviceId: GoogleServiceId): Promise<void> {
    const isAuth = PermissionManager.isServiceAuthorized(serviceId);
    const accountState = GoogleAccountManager.getState();
    const isDemo = accountState.isDemoMode;

    if (!isAuth && !isDemo) {
      return;
    }

    try {
      switch (serviceId) {
        case 'gmail': {
          const emails = await GoogleApiManager.getEmails();
          await GoogleMirrorManager.ingestEmails(emails);
          GoogleChangeTracker.updateCheckpoint('gmail', `hist-${Date.now()}`);
          break;
        }
        case 'calendar': {
          const events = await GoogleApiManager.getCalendarEvents();
          await GoogleMirrorManager.ingestEvents(events);
          GoogleChangeTracker.updateCheckpoint('calendar', `syncToken-${Date.now()}`);
          break;
        }
        case 'drive': {
          const checkpoint = GoogleChangeTracker.getCheckpoint('drive');
          if (checkpoint?.lastPageToken && !checkpoint.lastPageToken.startsWith('pageToken-')) {
            try {
              const { changes, newStartPageToken } = await GoogleApiManager.getDriveChanges(checkpoint.lastPageToken);
              if (changes.length > 0) {
                const updatedFiles = changes.filter((c) => !c.removed && c.file).map((c) => c.file!);
                const removedIds = changes.filter((c) => c.removed).map((c) => c.fileId);
                if (updatedFiles.length > 0) {
                  await GoogleMirrorManager.ingestDriveFiles(updatedFiles);
                }
                for (const removeId of removedIds) {
                  await GoogleMirrorManager.deleteItem(removeId);
                }
              }
              if (newStartPageToken) {
                GoogleChangeTracker.updateCheckpoint('drive', newStartPageToken);
              }
              break;
            } catch (deltaErr) {
              console.warn('Drive delta sync fallback to full list:', deltaErr);
            }
          }

          const files = await GoogleApiManager.getDriveFiles();
          await GoogleMirrorManager.ingestDriveFiles(files);
          try {
            const startToken = await GoogleApiManager.getDriveStartPageToken();
            GoogleChangeTracker.updateCheckpoint('drive', startToken);
          } catch {
            GoogleChangeTracker.updateCheckpoint('drive', `pageToken-${Date.now()}`);
          }
          break;
        }
        case 'tasks': {
          const tasks = await GoogleApiManager.getTasks();
          await GoogleMirrorManager.ingestTasks(tasks);
          GoogleChangeTracker.updateCheckpoint('tasks', `taskSync-${Date.now()}`);
          break;
        }
        case 'contacts': {
          const contacts = await GoogleApiManager.getContacts(false);
          await GoogleMirrorManager.ingestContacts(contacts);
          GoogleChangeTracker.updateCheckpoint('contacts', `peopleSync-${Date.now()}`);
          break;
        }
      }
    } catch (err: any) {
      GoogleChangeTracker.recordError(serviceId, err?.message || 'Sync failed');
    }
  }

  public async handleAccountDisconnect(purgeLocalMirror: boolean = true): Promise<void> {
    const activeId = GoogleAccountManager.getState().activeAccountId;
    await GoogleAccountManager.disconnect();
    if (activeId) {
      this.purgeAccountSettings(activeId);
    }
    if (purgeLocalMirror) {
      await GoogleMirrorManager.clearAll();
    }
  }
}

export const GoogleSyncManager = GoogleSyncManagerService.getInstance();
