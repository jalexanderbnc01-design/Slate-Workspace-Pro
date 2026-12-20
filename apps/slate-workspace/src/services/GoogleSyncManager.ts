/**
 * GoogleSyncManager.ts
 * Manages synchronization workflows, incremental delta syncing, sync modes,
 * background scheduling, rate-limiting, and offline detection.
 */

import { GoogleAccountManager } from './GoogleAccountManager';
import { GoogleApiManager } from './GoogleApiManager';
import { GoogleChangeTracker } from './GoogleChangeTracker';
import { GoogleMirrorManager } from './GoogleMirrorManager';
import { PermissionManager } from './PermissionManager';
import { GoogleServiceId } from '../types/slate';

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

export interface SyncStatusState {
  isSyncing: boolean;
  isOnline: boolean;
  offlineMode: boolean;
  lastSyncTime: number | null;
}

type SyncStateListener = (state: SyncStatusState) => void;

const CONFIG_STORAGE_KEY = 'slate_google_sync_config';

class GoogleSyncManagerService {
  private static instance: GoogleSyncManagerService;

  private config: SyncManagerConfig = {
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

  private isSyncing: boolean = false;
  private fastTimer: any = null;
  private normalTimer: any = null;
  private slowTimer: any = null;
  private isOnline: boolean = typeof navigator !== 'undefined' ? navigator.onLine : true;
  private lastGlobalSyncAt: number | null = null;
  private isRunning: boolean = false;
  private listeners: Set<SyncStateListener> = new Set();
  private quotaStats = {
    usedUnitsToday: 140,
    maxDailyUnits: 1000000,
  };

  private constructor() {
    this.loadConfig();
    this.setupNetworkListeners();
  }

  public static getInstance(): GoogleSyncManagerService {
    if (!GoogleSyncManagerService.instance) {
      GoogleSyncManagerService.instance = new GoogleSyncManagerService();
    }
    return GoogleSyncManagerService.instance;
  }

  public getState(): SyncStatusState {
    const effectiveOnline = !this.config.offlineMode && this.isOnline;
    return {
      isSyncing: this.isSyncing,
      isOnline: effectiveOnline,
      offlineMode: this.config.offlineMode,
      lastSyncTime: this.lastGlobalSyncAt,
    };
  }

  public isOfflineMode(): boolean {
    return !!this.config.offlineMode;
  }

  public setOfflineMode(enabled: boolean): void {
    this.config.offlineMode = enabled;
    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(this.config));
    } catch {
      // ignore
    }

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

  private loadConfig() {
    try {
      const saved = localStorage.getItem(CONFIG_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          this.config = {
            ...this.config,
            ...parsed,
            customPreferences:
              parsed.customPreferences && typeof parsed.customPreferences === 'object'
                ? { ...this.config.customPreferences, ...parsed.customPreferences }
                : this.config.customPreferences,
          };
        }
      }
    } catch {
      // use defaults
    }
  }

  public saveConfig(newConfig: Partial<SyncManagerConfig>) {
    this.config = { ...this.config, ...newConfig };
    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(this.config));
    } catch {
      // ignore
    }
    if (this.isRunning) {
      this.startBackgroundSchedulers();
    }
  }

  public getConfig(): SyncManagerConfig {
    return { ...this.config };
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
        if (!this.config.offlineMode) {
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

    if (!this.config.autoSyncEnabled || this.config.offlineMode || !this.isRunning) return;

    // Fast scheduler (Mail & Calendar)
    this.fastTimer = setInterval(() => {
      if (!this.config.offlineMode && this.isOnline && !this.isSyncing) {
        this.syncServiceDelta('gmail').catch(() => {});
        this.syncServiceDelta('calendar').catch(() => {});
      }
    }, this.config.fastIntervalSec * 1000);

    // Normal scheduler (Tasks & Contacts)
    this.normalTimer = setInterval(() => {
      if (!this.config.offlineMode && this.isOnline && !this.isSyncing) {
        this.syncServiceDelta('tasks').catch(() => {});
        this.syncServiceDelta('contacts').catch(() => {});
      }
    }, this.config.normalIntervalSec * 1000);

    // Slow scheduler (Drive metadata)
    this.slowTimer = setInterval(() => {
      if (!this.config.offlineMode && this.isOnline && !this.isSyncing) {
        this.syncServiceDelta('drive').catch(() => {});
      }
    }, this.config.slowIntervalSec * 1000);
  }

  public async triggerSync(): Promise<void> {
    if (this.config.offlineMode) {
      console.info('Manual sync skipped: Offline Mode (Mirror-Only) is enabled.');
      return;
    }
    await this.triggerIncrementalSync();
  }

  /**
   * Triggers full or delta sync across all authorized services
   */
  public async triggerIncrementalSync(): Promise<void> {
    if (this.config.offlineMode) return;
    if (this.isSyncing) return;
    if (!this.isOnline) return;

    this.isSyncing = true;
    this.notify();
    GoogleAccountManager.setStatus('SYNCING');

    const services: GoogleServiceId[] = [
      'gmail',
      'calendar',
      'drive',
      'tasks',
      'contacts',
    ];

    try {
      for (const svc of services) {
        await this.syncServiceDelta(svc);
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
                // Apply changes to mirror
                const updatedFiles = changes.filter(c => !c.removed && c.file).map(c => c.file!);
                const removedIds = changes.filter(c => c.removed).map(c => c.fileId);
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

          // Full fetch and initialize start page token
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
    await GoogleAccountManager.disconnect();
    if (purgeLocalMirror) {
      await GoogleMirrorManager.clearAll();
    }
  }
}

export const GoogleSyncManager = GoogleSyncManagerService.getInstance();
