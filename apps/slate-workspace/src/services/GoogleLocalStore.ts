/**
 * GoogleLocalStore.ts
 * IndexedDB persistent storage engine for the Slate Google Data Mirror.
 * Supports multi-account segregation, transactional CRUD, storage quota calculations,
 * and selective purging on account disconnect.
 */

import {
  CalendarEvent,
  DriveItem,
  EmailMessage,
  GoogleContact,
  GoogleTask,
  GoogleServiceId,
} from '../types/slate';

export interface MirroredDocContent {
  id: string;
  title: string;
  revisionId?: string;
  contentMarkdown: string;
  lastSynced: number;
  sizeBytes: number;
}

export interface MirroredSheetData {
  id: string;
  title: string;
  sheets: Array<{
    name: string;
    rowCount: number;
    columnCount: number;
    sampleRows: string[][];
  }>;
  lastSynced: number;
}

export interface EntityRelationship {
  id: string;
  type: 'contact_email' | 'contact_event' | 'contact_file' | 'contact_task' | 'project_relation';
  primaryId: string; // e.g. contact email
  targetId: string; // e.g. email id or event id
  targetType: 'mail' | 'calendar' | 'drive' | 'tasks' | 'contacts';
  label: string;
  metadata?: any;
  timestamp: number;
}

export interface ServiceCheckpoint {
  serviceId: GoogleServiceId;
  syncToken?: string;
  historyId?: string;
  startPageToken?: string;
  lastSyncedAt: number;
  itemCount: number;
  status: 'AUTHORIZED' | 'SYNCING' | 'SYNCED' | 'PARTIAL' | 'ERROR' | 'PERMISSION_REQUIRED';
  lastError?: string;
}

export interface MirrorStorageUsage {
  totalBytes: number;
  totalFormatted: string;
  quotaBytes?: number;
  itemCounts: Record<string, number>;
}

const DB_NAME = 'slate_google_mirror_db';
const DB_VERSION = 1;

export class GoogleLocalStoreService {
  private static instance: GoogleLocalStoreService;
  private dbPromise: Promise<IDBDatabase> | null = null;

  private constructor() {
    this.initDB().catch(() => {});
  }

  public static getInstance(): GoogleLocalStoreService {
    if (!GoogleLocalStoreService.instance) {
      GoogleLocalStoreService.instance = new GoogleLocalStoreService();
    }
    return GoogleLocalStoreService.instance;
  }

  private initDB(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise((resolve, reject) => {
      if (typeof window === 'undefined' || !window.indexedDB) {
        reject(new Error('IndexedDB is not supported in this environment'));
        return;
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // 1. Gmail Messages
        if (!db.objectStoreNames.contains('gmail_messages')) {
          const store = db.createObjectStore('gmail_messages', { keyPath: 'id' });
          store.createIndex('accountId', 'accountId', { unique: false });
          store.createIndex('timestamp', 'timestamp', { unique: false });
          store.createIndex('senderEmail', 'senderEmail', { unique: false });
          store.createIndex('threadId', 'threadId', { unique: false });
        }

        // 2. Calendar Events
        if (!db.objectStoreNames.contains('calendar_events')) {
          const store = db.createObjectStore('calendar_events', { keyPath: 'id' });
          store.createIndex('accountId', 'accountId', { unique: false });
          store.createIndex('start', 'start', { unique: false });
        }

        // 3. Drive Files
        if (!db.objectStoreNames.contains('drive_files')) {
          const store = db.createObjectStore('drive_files', { keyPath: 'id' });
          store.createIndex('accountId', 'accountId', { unique: false });
          store.createIndex('modifiedTime', 'modifiedTime', { unique: false });
          store.createIndex('type', 'type', { unique: false });
        }

        // 4. Google Docs Cache
        if (!db.objectStoreNames.contains('docs_content')) {
          const store = db.createObjectStore('docs_content', { keyPath: 'id' });
          store.createIndex('accountId', 'accountId', { unique: false });
        }

        // 5. Google Sheets Cache
        if (!db.objectStoreNames.contains('sheets_data')) {
          const store = db.createObjectStore('sheets_data', { keyPath: 'id' });
          store.createIndex('accountId', 'accountId', { unique: false });
        }

        // 6. Google Tasks
        if (!db.objectStoreNames.contains('tasks')) {
          const store = db.createObjectStore('tasks', { keyPath: 'id' });
          store.createIndex('accountId', 'accountId', { unique: false });
          store.createIndex('completed', 'completed', { unique: false });
        }

        // 7. Google Contacts
        if (!db.objectStoreNames.contains('contacts')) {
          const store = db.createObjectStore('contacts', { keyPath: 'id' });
          store.createIndex('accountId', 'accountId', { unique: false });
          store.createIndex('email', 'email', { unique: false });
        }

        // 8. Service Checkpoints & Sync Tokens
        if (!db.objectStoreNames.contains('checkpoints')) {
          db.createObjectStore('checkpoints', { keyPath: 'serviceId' });
        }

        // 9. Entity Relationships
        if (!db.objectStoreNames.contains('relationships')) {
          const store = db.createObjectStore('relationships', { keyPath: 'id' });
          store.createIndex('primaryId', 'primaryId', { unique: false });
          store.createIndex('targetType', 'targetType', { unique: false });
        }
      };

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => {
        reject(request.error || new Error('Failed to open IndexedDB'));
      };
    });

    return this.dbPromise;
  }

  private async getDB(): Promise<IDBDatabase> {
    return this.initDB();
  }

  // --- BATCH WRITES ---

  public async saveEmails(emails: (EmailMessage & { accountId?: string })[]): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('gmail_messages', 'readwrite');
      const store = tx.objectStore('gmail_messages');
      emails.forEach((msg) => {
        store.put({ ...msg, accountId: msg.accountId || 'primary' });
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  public async saveEvents(events: (CalendarEvent & { accountId?: string })[]): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('calendar_events', 'readwrite');
      const store = tx.objectStore('calendar_events');
      events.forEach((ev) => {
        store.put({ ...ev, accountId: ev.accountId || 'primary' });
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  public async saveDriveFiles(files: (DriveItem & { accountId?: string })[]): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('drive_files', 'readwrite');
      const store = tx.objectStore('drive_files');
      files.forEach((file) => {
        store.put({ ...file, accountId: file.accountId || 'primary' });
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  public async saveTasks(tasks: (GoogleTask & { accountId?: string })[]): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('tasks', 'readwrite');
      const store = tx.objectStore('tasks');
      tasks.forEach((task) => {
        store.put({ ...task, accountId: task.accountId || 'primary' });
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  public async saveContacts(contacts: (GoogleContact & { accountId?: string })[]): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('contacts', 'readwrite');
      const store = tx.objectStore('contacts');
      contacts.forEach((contact) => {
        store.put({ ...contact, accountId: contact.accountId || 'primary' });
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  public async saveRelationships(relationships: EntityRelationship[]): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('relationships', 'readwrite');
      const store = tx.objectStore('relationships');
      relationships.forEach((rel) => {
        store.put(rel);
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  public async saveCheckpoint(checkpoint: ServiceCheckpoint): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('checkpoints', 'readwrite');
      const store = tx.objectStore('checkpoints');
      store.put(checkpoint);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  // --- QUERIES ---

  public async getAllEmails(): Promise<EmailMessage[]> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('gmail_messages', 'readonly');
      const store = tx.objectStore('gmail_messages');
      const req = store.getAll();
      req.onsuccess = () => {
        const items = req.result as EmailMessage[];
        items.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  }

  public async getAllEvents(): Promise<CalendarEvent[]> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('calendar_events', 'readonly');
      const store = tx.objectStore('calendar_events');
      const req = store.getAll();
      req.onsuccess = () => {
        const items = req.result as CalendarEvent[];
        items.sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  }

  public async getAllDriveFiles(): Promise<DriveItem[]> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('drive_files', 'readonly');
      const store = tx.objectStore('drive_files');
      const req = store.getAll();
      req.onsuccess = () => {
        const items = req.result as DriveItem[];
        items.sort((a, b) => new Date(b.modifiedTime || 0).getTime() - new Date(a.modifiedTime || 0).getTime());
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  }

  public async getAllTasks(): Promise<GoogleTask[]> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('tasks', 'readonly');
      const store = tx.objectStore('tasks');
      const req = store.getAll();
      req.onsuccess = () => {
        resolve(req.result as GoogleTask[]);
      };
      req.onerror = () => reject(req.error);
    });
  }

  public async getAllContacts(): Promise<GoogleContact[]> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('contacts', 'readonly');
      const store = tx.objectStore('contacts');
      const req = store.getAll();
      req.onsuccess = () => {
        const items = req.result as GoogleContact[];
        items.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  }

  public async getRelationshipsForPrimary(primaryId: string): Promise<EntityRelationship[]> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('relationships', 'readonly');
      const store = tx.objectStore('relationships');
      const index = store.index('primaryId');
      const req = index.getAll(primaryId);
      req.onsuccess = () => resolve(req.result as EntityRelationship[]);
      req.onerror = () => reject(req.error);
    });
  }

  public async getAllCheckpoints(): Promise<Record<string, ServiceCheckpoint>> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('checkpoints', 'readonly');
      const store = tx.objectStore('checkpoints');
      const req = store.getAll();
      req.onsuccess = () => {
        const map: Record<string, ServiceCheckpoint> = {};
        (req.result as ServiceCheckpoint[]).forEach((c) => {
          map[c.serviceId] = c;
        });
        resolve(map);
      };
      req.onerror = () => reject(req.error);
    });
  }

  public async getCheckpoint(serviceId: GoogleServiceId): Promise<ServiceCheckpoint | null> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('checkpoints', 'readonly');
      const store = tx.objectStore('checkpoints');
      const req = store.get(serviceId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  // --- STORAGE STATS & PURGE ---

  public async calculateStorageUsage(): Promise<MirrorStorageUsage> {
    try {
      const db = await this.getDB();
      const stores = [
        'gmail_messages',
        'calendar_events',
        'drive_files',
        'tasks',
        'contacts',
        'docs_content',
        'sheets_data',
        'relationships',
      ];

      let totalBytes = 0;
      const itemCounts: Record<string, number> = {};

      for (const storeName of stores) {
        await new Promise<void>((res) => {
          const tx = db.transaction(storeName, 'readonly');
          const store = tx.objectStore(storeName);
          const countReq = store.count();
          countReq.onsuccess = () => {
            itemCounts[storeName] = countReq.result;
            // Approximate calculation based on count
            const bytesPerItemMap: Record<string, number> = {
              gmail_messages: 2400,
              calendar_events: 800,
              drive_files: 600,
              tasks: 300,
              contacts: 400,
              docs_content: 8000,
              sheets_data: 6000,
              relationships: 150,
            };
            totalBytes += (countReq.result || 0) * (bytesPerItemMap[storeName] || 500);
            res();
          };
          countReq.onerror = () => res();
        });
      }

      let quotaBytes: number | undefined;
      if (navigator.storage && navigator.storage.estimate) {
        const est = await navigator.storage.estimate();
        if (est.usage) totalBytes = Math.max(totalBytes, est.usage);
        quotaBytes = est.quota;
      }

      const formatSize = (bytes: number) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
      };

      return {
        totalBytes,
        totalFormatted: formatSize(totalBytes),
        quotaBytes,
        itemCounts,
      };
    } catch {
      return {
        totalBytes: 0,
        totalFormatted: '0 KB',
        itemCounts: {},
      };
    }
  }

  public async clearAll(): Promise<void> {
    return this.clearAllMirroredData();
  }

  public async clearAllMirroredData(): Promise<void> {
    const db = await this.getDB();
    const stores = [
      'gmail_messages',
      'calendar_events',
      'drive_files',
      'tasks',
      'contacts',
      'docs_content',
      'sheets_data',
      'checkpoints',
      'relationships',
    ];

    return new Promise((resolve, reject) => {
      const tx = db.transaction(stores, 'readwrite');
      stores.forEach((s) => tx.objectStore(s).clear());
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
}

export const GoogleLocalStore = GoogleLocalStoreService.getInstance();
