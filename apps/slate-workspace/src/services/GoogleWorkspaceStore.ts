/**
 * GoogleWorkspaceStore.ts
 * Centralized, reactive State Manager and Single Source of Truth for all Google Workspace tabs.
 * Enforces strictly REAL Google Account data when connected (NO mock data or sampleData fallback).
 * Tracks per-service connection states, errors, pagination, and sync lifecycles.
 */

import {
  CalendarEvent,
  DriveItem,
  EmailMessage,
  GoogleAuthStatus,
  GoogleContact,
  GoogleServiceId,
  GoogleTask,
  GoogleUserProfile,
  ServiceConnectionStatus,
} from '../types/slate';
import { GoogleAccountManager } from './GoogleAccountManager';
import { GoogleApiManager } from './GoogleApiManager';
import { GoogleLocalStore } from './GoogleLocalStore';
import { GoogleOAuthManager } from './GoogleOAuthManager';
import { PermissionManager } from './PermissionManager';
import { GoogleSyncManager } from './GoogleSyncManager';
import { isDocExplorerItem, isSheetExplorerItem } from './GoogleDriveFileRouter';

export interface ServiceState<T> {
  items: T[];
  status: ServiceConnectionStatus;
  error: string | null;
  isSyncing: boolean;
  lastSyncedAt: number | null;
  nextPageToken?: string | null;
}

export interface WorkspaceStoreState {
  authStatus: GoogleAuthStatus;
  userProfile: GoogleUserProfile | null;
  isOnline: boolean;
  isGlobalSyncing: boolean;
  lastGlobalSyncTime: number | null;
  globalError: string | null;
  services: {
    gmail: ServiceState<EmailMessage>;
    calendar: ServiceState<CalendarEvent>;
    drive: ServiceState<DriveItem>;
    docs: ServiceState<DriveItem>;
    sheets: ServiceState<DriveItem>;
    tasks: ServiceState<GoogleTask>;
    contacts: ServiceState<GoogleContact>;
  };
}

type WorkspaceStoreListener = (state: WorkspaceStoreState) => void;

class GoogleWorkspaceStoreService {
  private static instance: GoogleWorkspaceStoreService;

  private state: WorkspaceStoreState = {
    authStatus: 'NOT_CONNECTED',
    userProfile: null,
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    isGlobalSyncing: false,
    lastGlobalSyncTime: null,
    globalError: null,
    services: {
      gmail: {
        items: [],
        status: 'READY',
        error: null,
        isSyncing: false,
        lastSyncedAt: null,
      },
      calendar: {
        items: [],
        status: 'READY',
        error: null,
        isSyncing: false,
        lastSyncedAt: null,
      },
      drive: {
        items: [],
        status: 'READY',
        error: null,
        isSyncing: false,
        lastSyncedAt: null,
      },
      docs: {
        items: [],
        status: 'READY',
        error: null,
        isSyncing: false,
        lastSyncedAt: null,
      },
      sheets: {
        items: [],
        status: 'READY',
        error: null,
        isSyncing: false,
        lastSyncedAt: null,
      },
      tasks: {
        items: [],
        status: 'READY',
        error: null,
        isSyncing: false,
        lastSyncedAt: null,
      },
      contacts: {
        items: [],
        status: 'READY',
        error: null,
        isSyncing: false,
        lastSyncedAt: null,
      },
    },
  };

  private listeners: Set<WorkspaceStoreListener> = new Set();

  private constructor() {
    this.init();
  }

  public static getInstance(): GoogleWorkspaceStoreService {
    if (!GoogleWorkspaceStoreService.instance) {
      GoogleWorkspaceStoreService.instance = new GoogleWorkspaceStoreService();
    }
    return GoogleWorkspaceStoreService.instance;
  }

  private async init() {
    // 1. Hydrate from IndexedDB on startup
    await this.hydrateFromLocalStore();

    // 2. Listen to Account Manager
    GoogleAccountManager.subscribe((accState) => {
      this.state.authStatus = accState.status;
      this.state.userProfile = accState.profile;
      this.state.globalError = accState.errorMessage;

      if (accState.status === 'CONNECTED') {
        // Automatically sync all real services on connection
        this.syncAll(false);
      } else if (accState.status === 'NOT_CONNECTED') {
        // Clear real data on disconnect
        this.clearServiceData();
      }

      this.notify();
    });

    // 3. Online/Offline listeners
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        if (!GoogleSyncManager.isOfflineMode()) {
          this.state.isOnline = true;
          this.notify();
          if (this.state.authStatus === 'CONNECTED') {
            this.syncAll(true);
          }
        }
      });
      window.addEventListener('offline', () => {
        this.state.isOnline = false;
        this.notify();
      });
    }
  }

  public setOnlineState(isOnline: boolean) {
    this.state.isOnline = isOnline;
    this.notify();
  }

  public subscribe(listener: WorkspaceStoreListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getState(): WorkspaceStoreState {
    return {
      ...this.state,
      services: {
        gmail: { ...this.state.services.gmail },
        calendar: { ...this.state.services.calendar },
        drive: { ...this.state.services.drive },
        docs: { ...this.state.services.docs },
        sheets: { ...this.state.services.sheets },
        tasks: { ...this.state.services.tasks },
        contacts: { ...this.state.services.contacts },
      },
    };
  }

  private notify() {
    const currentState = this.getState();
    this.listeners.forEach((l) => {
      try {
        l(currentState);
      } catch (err) {
        console.error('Error in GoogleWorkspaceStore listener:', err);
      }
    });
  }

  private async hydrateFromLocalStore() {
    try {
      const [emails, events, files, tasks, contacts] = await Promise.all([
        GoogleLocalStore.getAllEmails(),
        GoogleLocalStore.getAllEvents(),
        GoogleLocalStore.getAllDriveFiles(),
        GoogleLocalStore.getAllTasks(),
        GoogleLocalStore.getAllContacts(),
      ]);

      if (emails.length > 0) this.state.services.gmail.items = emails;
      if (events.length > 0) this.state.services.calendar.items = events;
      if (files.length > 0) {
        this.state.services.drive.items = files;
        this.state.services.docs.items = files.filter(isDocExplorerItem);
        this.state.services.sheets.items = files.filter(isSheetExplorerItem);
      }
      if (tasks.length > 0) this.state.services.tasks.items = tasks;
      if (contacts.length > 0) this.state.services.contacts.items = contacts;

      this.notify();
    } catch (err) {
      console.warn('Failed to hydrate store from IndexedDB:', err);
    }
  }

  private clearServiceData() {
    const keys: GoogleServiceId[] = [
      'gmail',
      'calendar',
      'drive',
      'docs',
      'sheets',
      'tasks',
      'contacts',
    ];
    keys.forEach((k) => {
      this.state.services[k].items = [];
      this.state.services[k].error = null;
      this.state.services[k].status = 'READY';
      this.state.services[k].isSyncing = false;
    });
    this.notify();
  }

  // ==========================================
  // REAL DATA SYNC ENGINE
  // ==========================================

  public async syncAll(forceRefresh: boolean = false): Promise<void> {
    if (!GoogleOAuthManager.isConnected()) {
      return;
    }
    if (!this.state.isOnline || GoogleSyncManager.isOfflineMode()) {
      console.info('syncAll skipped: Offline mode active or network unavailable.');
      return;
    }

    this.state.isGlobalSyncing = true;
    this.notify();

    try {
      await Promise.allSettled([
        this.syncGmail(),
        this.syncCalendar(),
        this.syncDrive(),
        this.syncTasks(),
        this.syncContacts(),
      ]);

      this.state.lastGlobalSyncTime = Date.now();
      GoogleAccountManager.updateLastSyncTime();
    } finally {
      this.state.isGlobalSyncing = false;
      this.notify();
    }
  }

  public async syncGmail(options?: { query?: string; maxResults?: number }): Promise<void> {
    if (!GoogleOAuthManager.isConnected() || !this.state.isOnline || GoogleSyncManager.isOfflineMode()) return;

    this.state.services.gmail.isSyncing = true;
    this.state.services.gmail.error = null;
    this.notify();

    try {
      const emails = await GoogleApiManager.getEmails(options);
      this.state.services.gmail.items = emails;
      this.state.services.gmail.status = 'READY';
      this.state.services.gmail.lastSyncedAt = Date.now();
      this.state.services.gmail.error = null;

      // Persist real emails to IndexedDB
      if (emails && emails.length > 0) {
        await GoogleLocalStore.saveEmails(emails);
      }
    } catch (err: any) {
      console.warn('Gmail sync notice:', err);
      const existingItems = this.state.services.gmail.items;
      if (existingItems && existingItems.length > 0) {
        this.state.services.gmail.status = 'READY';
        this.state.services.gmail.error = null;
      } else {
        const local = await GoogleLocalStore.getAllEmails().catch(() => []);
        if (local && local.length > 0) {
          this.state.services.gmail.items = local;
          this.state.services.gmail.status = 'READY';
          this.state.services.gmail.error = null;
        } else {
          this.state.services.gmail.status = 'ERROR';
          this.state.services.gmail.error = err?.message || 'Gmail API request failed. Please check permissions.';
        }
      }
    } finally {
      this.state.services.gmail.isSyncing = false;
      this.notify();
    }
  }

  public async syncCalendar(): Promise<void> {
    if (!GoogleOAuthManager.isConnected() || !this.state.isOnline || GoogleSyncManager.isOfflineMode()) return;

    this.state.services.calendar.isSyncing = true;
    this.state.services.calendar.error = null;
    this.notify();

    try {
      const events = await GoogleApiManager.getCalendarEvents();
      this.state.services.calendar.items = events;
      this.state.services.calendar.status = 'READY';
      this.state.services.calendar.lastSyncedAt = Date.now();
      this.state.services.calendar.error = null;

      await GoogleLocalStore.saveEvents(events);
    } catch (err: any) {
      console.error('Calendar sync failed:', err);
      this.state.services.calendar.status = 'ERROR';
      this.state.services.calendar.error = err?.message || 'Google Calendar API request failed.';
    } finally {
      this.state.services.calendar.isSyncing = false;
      this.notify();
    }
  }

  public async syncDrive(options?: { query?: string }): Promise<void> {
    if (!GoogleOAuthManager.isConnected() || !this.state.isOnline || GoogleSyncManager.isOfflineMode()) return;

    this.state.services.drive.isSyncing = true;
    this.state.services.docs.isSyncing = true;
    this.state.services.sheets.isSyncing = true;
    this.state.services.drive.error = null;
    this.notify();

    try {
      const files = await GoogleApiManager.getDriveFiles(options);
      this.state.services.drive.items = files;
      this.state.services.docs.items = files.filter(isDocExplorerItem);
      this.state.services.sheets.items = files.filter(isSheetExplorerItem);

      this.state.services.drive.status = 'READY';
      this.state.services.docs.status = 'READY';
      this.state.services.sheets.status = 'READY';

      this.state.services.drive.lastSyncedAt = Date.now();
      this.state.services.docs.lastSyncedAt = Date.now();
      this.state.services.sheets.lastSyncedAt = Date.now();

      await GoogleLocalStore.saveDriveFiles(files);
    } catch (err: any) {
      console.error('Drive sync failed:', err);
      this.state.services.drive.status = 'ERROR';
      this.state.services.docs.status = 'ERROR';
      this.state.services.sheets.status = 'ERROR';
      const msg = err?.message || 'Google Drive API request failed.';
      this.state.services.drive.error = msg;
      this.state.services.docs.error = msg;
      this.state.services.sheets.error = msg;
    } finally {
      this.state.services.drive.isSyncing = false;
      this.state.services.docs.isSyncing = false;
      this.state.services.sheets.isSyncing = false;
      this.notify();
    }
  }

  public async syncTasks(): Promise<void> {
    if (!GoogleOAuthManager.isConnected() || !this.state.isOnline || GoogleSyncManager.isOfflineMode()) return;

    this.state.services.tasks.isSyncing = true;
    this.state.services.tasks.error = null;
    this.notify();

    try {
      const tasks = await GoogleApiManager.getTasks();
      this.state.services.tasks.items = tasks;
      this.state.services.tasks.status = 'READY';
      this.state.services.tasks.lastSyncedAt = Date.now();
      this.state.services.tasks.error = null;

      await GoogleLocalStore.saveTasks(tasks);
    } catch (err: any) {
      console.error('Tasks sync failed:', err);
      this.state.services.tasks.status = 'ERROR';
      this.state.services.tasks.error = err?.message || 'Google Tasks API request failed.';
    } finally {
      this.state.services.tasks.isSyncing = false;
      this.notify();
    }
  }

  public async syncContacts(forceRefresh: boolean = false): Promise<void> {
    if (!GoogleOAuthManager.isConnected() || !this.state.isOnline || GoogleSyncManager.isOfflineMode()) return;

    this.state.services.contacts.isSyncing = true;
    this.notify();

    try {
      const contacts = await GoogleApiManager.getContacts(forceRefresh);
      this.state.services.contacts.items = contacts;
      this.state.services.contacts.status = 'READY';
      this.state.services.contacts.lastSyncedAt = Date.now();
      this.state.services.contacts.error = null;

      await GoogleLocalStore.saveContacts(contacts);
    } catch (err: any) {
      console.warn('People / Contacts sync notice:', err);

      // Check if we already have local or cached contacts to preserve view continuity
      const existingItems = this.state.services.contacts.items;
      if (existingItems && existingItems.length > 0) {
        this.state.services.contacts.status = 'READY';
        this.state.services.contacts.error = null;
      } else {
        // Try to recover from IndexedDB
        const local = await GoogleLocalStore.getAllContacts().catch(() => []);
        if (local && local.length > 0) {
          this.state.services.contacts.items = local;
          this.state.services.contacts.status = 'READY';
          this.state.services.contacts.error = null;
        } else {
          this.state.services.contacts.status = 'ERROR';
          this.state.services.contacts.error =
            err?.message || 'People API returned an error loading contacts.';
        }
      }
    } finally {
      this.state.services.contacts.isSyncing = false;
      this.notify();
    }
  }

  // ==========================================
  // DIRECT MUTATIONS / ACTIONS
  // ==========================================

  public async toggleTaskCompletion(task: GoogleTask): Promise<void> {
    const updatedStatus = !task.completed;
    // Optimistic local update
    this.state.services.tasks.items = this.state.services.tasks.items.map((t) =>
      t.id === task.id ? { ...t, completed: updatedStatus } : t
    );
    this.notify();

    try {
      await GoogleApiManager.updateTaskStatus(task.listId, task.id, updatedStatus);
      await GoogleLocalStore.saveTasks(this.state.services.tasks.items);
    } catch (err) {
      console.error('Failed to update Google Task:', err);
      // Revert on error
      this.state.services.tasks.items = this.state.services.tasks.items.map((t) =>
        t.id === task.id ? { ...t, completed: !updatedStatus } : t
      );
      this.notify();
    }
  }

  public async createTask(title: string, due?: string): Promise<GoogleTask | null> {
    try {
      const created = await GoogleApiManager.createTask({ title, due });
      if (created) {
        this.state.services.tasks.items = [created, ...this.state.services.tasks.items];
        this.notify();
        await GoogleLocalStore.saveTasks(this.state.services.tasks.items);
      }
      return created;
    } catch (err) {
      console.error('Failed to create task:', err);
      throw err;
    }
  }

  public async createCalendarEvent(eventData: {
    title: string;
    description?: string;
    start: string;
    end: string;
    location?: string;
  }): Promise<CalendarEvent | null> {
    try {
      const created = await GoogleApiManager.createCalendarEvent(eventData);
      if (created) {
        this.state.services.calendar.items = [created, ...this.state.services.calendar.items];
        this.notify();
        await GoogleLocalStore.saveEvents(this.state.services.calendar.items);
      }
      return created;
    } catch (err) {
      console.error('Failed to create Calendar Event:', err);
      throw err;
    }
  }

  public async sendEmail(data: {
    to: string;
    subject: string;
    body: string;
  }): Promise<boolean> {
    return GoogleApiManager.sendEmail(data);
  }
}

export const GoogleWorkspaceStore = GoogleWorkspaceStoreService.getInstance();
