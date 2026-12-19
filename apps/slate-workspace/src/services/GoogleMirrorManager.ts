/**
 * GoogleMirrorManager.ts
 * Central coordinator for Slate's local Google data mirror.
 * Normalizes data into GoogleLocalStore, builds cross-service relationship graphs,
 * and powers cross-app search queries.
 */

import {
  CalendarEvent,
  DriveItem,
  EmailMessage,
  GoogleContact,
  GoogleTask,
  WorkspaceSearchResult,
  GoogleServiceId,
} from '../types/slate';
import {
  GoogleLocalStore,
  EntityRelationship,
  MirrorStorageUsage,
} from './GoogleLocalStore';
import { GoogleChangeTracker, ServiceTrackInfo } from './GoogleChangeTracker';

export interface ContactRelationshipGraph {
  contact: GoogleContact;
  relatedEmails: EmailMessage[];
  relatedEvents: CalendarEvent[];
  relatedFiles: DriveItem[];
  relatedTasks: GoogleTask[];
}

export interface CrossSearchSummary {
  query: string;
  totalResults: number;
  counts: {
    mail: number;
    drive: number;
    docs: number;
    sheets: number;
    calendar: number;
    contacts: number;
    tasks: number;
  };
  results: WorkspaceSearchResult[];
}

export interface MirrorState {
  emails: EmailMessage[];
  events: CalendarEvent[];
  files: DriveItem[];
  tasks: GoogleTask[];
  contacts: GoogleContact[];
  lastSyncTimestamp: number | null;
}

type MirrorUpdateListener = (state: MirrorState) => void;

class GoogleMirrorManagerService {
  private static instance: GoogleMirrorManagerService;
  private memoryEmails: EmailMessage[] = [];
  private memoryEvents: CalendarEvent[] = [];
  private memoryFiles: DriveItem[] = [];
  private memoryTasks: GoogleTask[] = [];
  private memoryContacts: GoogleContact[] = [];
  private lastSyncTimestamp: number | null = null;

  private listeners: Set<MirrorUpdateListener> = new Set();
  private initialized: boolean = false;

  private constructor() {
    this.hydrateFromStore();
  }

  public static getInstance(): GoogleMirrorManagerService {
    if (!GoogleMirrorManagerService.instance) {
      GoogleMirrorManagerService.instance = new GoogleMirrorManagerService();
    }
    return GoogleMirrorManagerService.instance;
  }

  public getState(): MirrorState {
    return {
      emails: [...this.memoryEmails],
      events: [...this.memoryEvents],
      files: [...this.memoryFiles],
      tasks: [...this.memoryTasks],
      contacts: [...this.memoryContacts],
      lastSyncTimestamp: this.lastSyncTimestamp,
    };
  }

  public subscribe(listener: MirrorUpdateListener): () => void {
    this.listeners.add(listener);
    if (this.initialized) {
      listener(this.getState());
    }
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
        console.error('Error in MirrorManager listener:', err);
      }
    });
  }

  /**
   * Hydrates memory caches from IndexedDB for instant UI rendering
   */
  public async hydrateFromStore(): Promise<void> {
    try {
      const [emails, events, files, tasks, contacts] = await Promise.all([
        GoogleLocalStore.getAllEmails(),
        GoogleLocalStore.getAllEvents(),
        GoogleLocalStore.getAllDriveFiles(),
        GoogleLocalStore.getAllTasks(),
        GoogleLocalStore.getAllContacts(),
      ]);

      this.memoryEmails = emails;
      this.memoryEvents = events;
      this.memoryFiles = files;
      this.memoryTasks = tasks;
      this.memoryContacts = contacts;
      this.initialized = true;
      this.notify();
    } catch (err) {
      console.warn('Failed to hydrate mirror from IndexedDB:', err);
    }
  }

  // --- MIRROR INGESTION & UPDATE METHODS ---

  public async ingestFullDataset(data: {
    emails: EmailMessage[];
    events: CalendarEvent[];
    files: DriveItem[];
    tasks: GoogleTask[];
    contacts: GoogleContact[];
  }): Promise<void> {
    this.memoryEmails = data.emails;
    this.memoryEvents = data.events;
    this.memoryFiles = data.files;
    this.memoryTasks = data.tasks;
    this.memoryContacts = data.contacts;
    this.lastSyncTimestamp = Date.now();

    await Promise.all([
      GoogleLocalStore.saveEmails(data.emails),
      GoogleLocalStore.saveEvents(data.events),
      GoogleLocalStore.saveDriveFiles(data.files),
      GoogleLocalStore.saveTasks(data.tasks),
      GoogleLocalStore.saveContacts(data.contacts),
    ]);

    await this.rebuildRelationships();
    this.notify();
  }

  public async ingestEmails(emails: EmailMessage[]): Promise<void> {
    const map = new Map<string, EmailMessage>();
    this.memoryEmails.forEach((m) => map.set(m.id, m));
    emails.forEach((m) => map.set(m.id, m));
    this.memoryEmails = Array.from(map.values()).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    this.lastSyncTimestamp = Date.now();

    await GoogleLocalStore.saveEmails(this.memoryEmails);
    await this.rebuildRelationships();
    this.notify();
  }

  public async ingestEvents(events: CalendarEvent[]): Promise<void> {
    const map = new Map<string, CalendarEvent>();
    this.memoryEvents.forEach((e) => map.set(e.id, e));
    events.forEach((e) => map.set(e.id, e));
    this.memoryEvents = Array.from(map.values()).sort(
      (a, b) => new Date(a.start).getTime() - new Date(b.start).getTime()
    );
    this.lastSyncTimestamp = Date.now();

    await GoogleLocalStore.saveEvents(this.memoryEvents);
    await this.rebuildRelationships();
    this.notify();
  }

  public async ingestDriveFiles(files: DriveItem[]): Promise<void> {
    const map = new Map<string, DriveItem>();
    this.memoryFiles.forEach((f) => map.set(f.id, f));
    files.forEach((f) => map.set(f.id, f));
    this.memoryFiles = Array.from(map.values()).sort(
      (a, b) => new Date(b.modifiedTime || 0).getTime() - new Date(a.modifiedTime || 0).getTime()
    );
    this.lastSyncTimestamp = Date.now();

    await GoogleLocalStore.saveDriveFiles(this.memoryFiles);
    await this.rebuildRelationships();
    this.notify();
  }

  public async ingestTasks(tasks: GoogleTask[]): Promise<void> {
    const map = new Map<string, GoogleTask>();
    this.memoryTasks.forEach((t) => map.set(t.id, t));
    tasks.forEach((t) => map.set(t.id, t));
    this.memoryTasks = Array.from(map.values());
    this.lastSyncTimestamp = Date.now();

    await GoogleLocalStore.saveTasks(this.memoryTasks);
    await this.rebuildRelationships();
    this.notify();
  }

  public async ingestContacts(contacts: GoogleContact[]): Promise<void> {
    const map = new Map<string, GoogleContact>();
    this.memoryContacts.forEach((c) => map.set(c.id, c));
    contacts.forEach((c) => map.set(c.id, c));
    this.memoryContacts = Array.from(map.values());
    this.lastSyncTimestamp = Date.now();

    await GoogleLocalStore.saveContacts(this.memoryContacts);
    await this.rebuildRelationships();
    this.notify();
  }

  // --- RELATIONSHIP GRAPH ENGINE ---

  public async rebuildRelationships(): Promise<void> {
    const relationships: EntityRelationship[] = [];

    for (const contact of this.memoryContacts) {
      const email = contact.email.toLowerCase();
      const name = contact.name.toLowerCase();

      // Related emails
      for (const msg of this.memoryEmails) {
        if (
          msg.sender.toLowerCase().includes(email) ||
          msg.sender.toLowerCase().includes(name) ||
          msg.bodyText?.toLowerCase().includes(email)
        ) {
          relationships.push({
            id: `rel-c-em-${contact.id}-${msg.id}`,
            type: 'contact_email',
            primaryId: contact.email,
            targetId: msg.id,
            targetType: 'mail',
            label: 'participated_in',
            timestamp: msg.timestamp || Date.now(),
          });
        }
      }

      // Related calendar events
      for (const ev of this.memoryEvents) {
        const attendeeMatch = ev.attendees?.some((att) => att.email?.toLowerCase().includes(email) || (att.name && att.name.toLowerCase().includes(name)));
        const descMatch = ev.description?.toLowerCase().includes(email) || ev.description?.toLowerCase().includes(name);
        if (attendeeMatch || descMatch) {
          relationships.push({
            id: `rel-c-ev-${contact.id}-${ev.id}`,
            type: 'contact_event',
            primaryId: contact.email,
            targetId: ev.id,
            targetType: 'calendar',
            label: 'attended_event',
            timestamp: new Date(ev.start).getTime() || Date.now(),
          });
        }
      }

      // Related files
      for (const f of this.memoryFiles) {
        if (f.owner?.toLowerCase().includes(email) || f.name.toLowerCase().includes(name)) {
          relationships.push({
            id: `rel-c-f-${contact.id}-${f.id}`,
            type: 'contact_file',
            primaryId: contact.email,
            targetId: f.id,
            targetType: 'drive',
            label: 'authored_file',
            timestamp: new Date(f.modifiedTime || 0).getTime() || Date.now(),
          });
        }
      }
    }

    await GoogleLocalStore.saveRelationships(relationships);
  }

  public getContactRelationships(contactEmail: string): ContactRelationshipGraph | null {
    const email = contactEmail.toLowerCase();
    const contact = this.memoryContacts.find((c) => c.email.toLowerCase() === email);
    if (!contact) return null;

    const relatedEmails = this.memoryEmails.filter(
      (m) =>
        m.sender.toLowerCase().includes(email) ||
        m.sender.toLowerCase().includes(contact.name.toLowerCase()) ||
        m.bodyText?.toLowerCase().includes(email)
    );

    const relatedEvents = this.memoryEvents.filter((ev) => {
      const attMatch = ev.attendees?.some((a) => a.email?.toLowerCase().includes(email) || (a.name && a.name.toLowerCase().includes(contact.name.toLowerCase())));
      const descMatch = ev.description?.toLowerCase().includes(email);
      return attMatch || descMatch;
    });

    const relatedFiles = this.memoryFiles.filter(
      (f) =>
        f.owner?.toLowerCase().includes(email) ||
        f.name.toLowerCase().includes(contact.name.toLowerCase())
    );

    const relatedTasks = this.memoryTasks.filter((t) =>
      t.title.toLowerCase().includes(contact.name.toLowerCase())
    );

    return {
      contact,
      relatedEmails,
      relatedEvents,
      relatedFiles,
      relatedTasks,
    };
  }

  // --- CROSS-SERVICE SEARCH ENGINE ---

  public searchMirroredData(query: string): CrossSearchSummary {
    const q = query.toLowerCase().trim();
    if (!q) {
      return {
        query: '',
        totalResults: 0,
        counts: { mail: 0, drive: 0, docs: 0, sheets: 0, calendar: 0, contacts: 0, tasks: 0 },
        results: [],
      };
    }

    const results: WorkspaceSearchResult[] = [];

    // Search Mail
    this.memoryEmails.forEach((m) => {
      if (
        m.subject.toLowerCase().includes(q) ||
        m.sender.toLowerCase().includes(q) ||
        m.snippet.toLowerCase().includes(q) ||
        m.bodyText?.toLowerCase().includes(q)
      ) {
        results.push({
          id: `sr-mail-${m.id}`,
          title: m.subject,
          subtitle: `From: ${m.sender} • ${m.date}`,
          snippet: m.snippet,
          category: 'mail',
          targetSection: 'mail',
          itemData: m,
        });
      }
    });

    // Search Drive & Docs / Sheets
    this.memoryFiles.forEach((f) => {
      if (f.name.toLowerCase().includes(q) || f.snippet?.toLowerCase().includes(q) || f.owner?.toLowerCase().includes(q)) {
        let cat: 'drive' | 'docs' | 'sheets' = 'drive';
        let target: 'drive' | 'docs' | 'sheets' = 'drive';

        if (f.type === 'doc') {
          cat = 'docs';
          target = 'docs';
        } else if (f.type === 'sheet') {
          cat = 'sheets';
          target = 'sheets';
        }

        results.push({
          id: `sr-file-${f.id}`,
          title: f.name,
          subtitle: `${f.type.toUpperCase()} • Modified ${f.modifiedTime || 'Recently'} • Owner: ${f.owner || 'You'}`,
          snippet: f.snippet,
          category: cat,
          targetSection: target,
          itemData: f,
        });
      }
    });

    // Search Calendar
    this.memoryEvents.forEach((ev) => {
      if (
        ev.title.toLowerCase().includes(q) ||
        ev.description?.toLowerCase().includes(q) ||
        ev.location?.toLowerCase().includes(q)
      ) {
        results.push({
          id: `sr-cal-${ev.id}`,
          title: ev.title,
          subtitle: `${new Date(ev.start).toLocaleString()} • ${ev.calendar || 'Primary'}`,
          snippet: ev.location ? `Location: ${ev.location}` : ev.description,
          category: 'calendar',
          targetSection: 'calendar',
          itemData: ev,
        });
      }
    });

    // Search Contacts
    this.memoryContacts.forEach((c) => {
      if (
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.organization?.toLowerCase().includes(q) ||
        c.jobTitle?.toLowerCase().includes(q)
      ) {
        results.push({
          id: `sr-cnt-${c.id}`,
          title: c.name,
          subtitle: `${c.email} • ${c.jobTitle || 'Contact'} (${c.organization || ''})`,
          category: 'contacts',
          targetSection: 'contacts',
          itemData: c,
        });
      }
    });

    // Search Tasks
    this.memoryTasks.forEach((t) => {
      if (t.title.toLowerCase().includes(q) || t.notes?.toLowerCase().includes(q)) {
        results.push({
          id: `sr-tsk-${t.id}`,
          title: t.title,
          subtitle: `Task • ${t.completed ? 'Completed' : 'Pending'} • Due: ${t.due || 'No due date'}`,
          snippet: t.notes,
          category: 'tasks',
          targetSection: 'tasks',
          itemData: t,
        });
      }
    });

    const counts = {
      mail: results.filter((r) => r.category === 'mail').length,
      drive: results.filter((r) => r.category === 'drive').length,
      docs: results.filter((r) => r.category === 'docs').length,
      sheets: results.filter((r) => r.category === 'sheets').length,
      calendar: results.filter((r) => r.category === 'calendar').length,
      contacts: results.filter((r) => r.category === 'contacts').length,
      tasks: results.filter((r) => r.category === 'tasks').length,
    };

    return {
      query,
      totalResults: results.length,
      counts,
      results,
    };
  }

  // --- MEMORY GETTERS ---

  public getEmails(): EmailMessage[] {
    return this.memoryEmails;
  }

  public getEvents(): CalendarEvent[] {
    return this.memoryEvents;
  }

  public getFiles(): DriveItem[] {
    return this.memoryFiles;
  }

  public getDriveFiles(): DriveItem[] {
    return this.memoryFiles;
  }

  public getTasks(): GoogleTask[] {
    return this.memoryTasks;
  }

  public getContacts(): GoogleContact[] {
    return this.memoryContacts;
  }

  public async deleteDriveFile(fileId: string): Promise<void> {
    this.memoryFiles = this.memoryFiles.filter((f) => f.id !== fileId && f.id !== `file-${fileId}` && f.id !== `doc-${fileId}` && f.id !== `sheet-${fileId}`);
    await GoogleLocalStore.saveDriveFiles(this.memoryFiles);
    this.notify();
  }

  public async deleteItem(itemId: string): Promise<void> {
    await this.deleteDriveFile(itemId);
  }

  public async getStorageUsage(): Promise<MirrorStorageUsage> {
    return GoogleLocalStore.calculateStorageUsage();
  }

  public async clearAll(): Promise<void> {
    this.memoryEmails = [];
    this.memoryEvents = [];
    this.memoryFiles = [];
    this.memoryTasks = [];
    this.memoryContacts = [];
    this.lastSyncTimestamp = null;
    await GoogleLocalStore.clearAll();
    await GoogleChangeTracker.clearAll();
    this.notify();
  }
}

export const GoogleMirrorManager = GoogleMirrorManagerService.getInstance();
