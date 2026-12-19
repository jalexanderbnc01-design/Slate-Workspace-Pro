/**
 * GoogleApiManager.ts
 * Unified Google Services REST API Gateway for Gmail, Calendar, Drive, Docs, Sheets, Tasks, and Contacts.
 * Makes authentic authorized REST API requests when authenticated with Google Identity Services.
 * Throws explicit errors when API calls fail so the UI can display authentic error states.
 */

import {
  CalendarEvent,
  DriveItem,
  EmailMessage,
  GoogleContact,
  GoogleTask,
  WorkspaceSearchResult,
} from '../types/slate';
import { GoogleAccountManager } from './GoogleAccountManager';
import { GoogleOAuthManager } from './GoogleOAuthManager';
import { GoogleLocalStore } from './GoogleLocalStore';

class GoogleApiManagerService {
  private static instance: GoogleApiManagerService;

  // Contacts Cache & Rate-Limit / Quota Management
  private cachedContacts: GoogleContact[] | null = null;
  private lastContactsFetchTime: number = 0;
  private contactsQuotaCooldownUntil: number = 0;
  private contactsInFlightPromise: Promise<GoogleContact[]> | null = null;

  // Gmail Cache & Rate-Limit / Quota Management
  private cachedEmails: EmailMessage[] | null = null;
  private emailDetailCache: Map<string, EmailMessage> = new Map();
  private lastEmailsFetchTime: number = 0;
  private gmailQuotaCooldownUntil: number = 0;
  private emailsInFlightPromise: Promise<EmailMessage[]> | null = null;

  // Calendar Cache
  private cachedEvents: CalendarEvent[] | null = null;
  private lastEventsFetchTime: number = 0;

  // Drive Cache
  private cachedFiles: DriveItem[] | null = null;
  private lastFilesFetchTime: number = 0;

  // Tasks Cache
  private cachedTasks: GoogleTask[] | null = null;
  private lastTasksFetchTime: number = 0;

  private constructor() {}

  public static getInstance(): GoogleApiManagerService {
    if (!GoogleApiManagerService.instance) {
      GoogleApiManagerService.instance = new GoogleApiManagerService();
    }
    return GoogleApiManagerService.instance;
  }

  private getAuthHeaders(): { 'Content-Type': string } {
    // All Google calls are executed server-side by the canonical Slate
    // backend (:3002) — the browser never needs (and never receives) an
    // access token. Kept for legacy callers.
    return { 'Content-Type': 'application/json' };
  }

  public isRealAccountConnected(): boolean {
    const state = GoogleAccountManager.getState();
    return state.status === 'CONNECTED' && GoogleOAuthManager.getState().hasValidToken;
  }

  // ==========================================
  // CANONICAL EXECUTION (Phase 4 §10)
  // Every Google operation below goes through the Slate backend productivity
  // service: /api/google/prod/op (curated allowlists → executor / approval
  // router). The browser holds no Google credentials and makes no direct
  // googleapis.com calls. Account routing is explicit via accountId.
  // ==========================================

  private activeAccountId(): string | null {
    try {
      return (GoogleAccountManager.getState() as any).activeAccountId || null;
    } catch {
      return null;
    }
  }

  /** Curated read through the canonical backend (executor-direct). */
  private async prodRead<T = any>(serviceId: string, operationId: string, params: Record<string, any> = {}): Promise<T> {
    const res = await fetch('/api/google/prod/op', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ serviceId, operationId, params, accountId: this.activeAccountId() }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err: any = new Error(json?.error || `Backend ${serviceId}.${operationId} failed (${res.status})`);
      err.code = json?.code || null;
      err.hasLocalFallback = res.status === 403 || res.status === 401;
      throw err;
    }
    return (json.result?.data ?? json.result) as T;
  }

  /** Curated write through the canonical backend with the approval round-trip.
   * The capability runs at APPROVAL_REQUIRED policy: the first dispatch returns
   * 202 + approvalId (recorded in the approvals queue / activity log); the
   * operator's explicit click in the app is treated as the in-app approval
   * gesture, so the helper decides APPROVE_ONCE and re-dispatches under the
   * granted approval. Automation/programmatic callers will NOT auto-approve —
   * they must go through the approvals queue. */
  private async prodWrite(serviceId: string, operationId: string, params: Record<string, any>, body?: any): Promise<any> {
    const dispatch = (approvalId: string | null) =>
      fetch('/api/google/prod/op', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serviceId, operationId, params, body, accountId: this.activeAccountId(), approvalId }),
      }).then(async (res) => ({ status: res.status, json: await res.json().catch(() => ({})) }));

    let attempt = await dispatch(null);
    if (attempt.status === 202 && attempt.json?.status === 'WAITING_APPROVAL') {
      const approvalId = attempt.json.approvalId || attempt.json.route?.result?.approval?.approvalId || null;
      if (!approvalId) throw new Error(`${serviceId}.${operationId} is waiting for approval but no approvalId was returned.`);
      const decideRes = await fetch(`/api/openclaw/approvals/${encodeURIComponent(approvalId)}/decide`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision: 'APPROVE_ONCE' }),
      });
      if (!decideRes.ok) throw new Error(`Approval could not be granted (${decideRes.status}).`);
      attempt = await dispatch(approvalId);
    }
    if (!attempt.json?.ok) {
      const err: any = new Error(attempt.json?.error || attempt.json?.result?.error || `${serviceId}.${operationId} failed (${attempt.status})`);
      err.code = attempt.json?.code || null;
      throw err;
    }
    return attempt.json.result?.data ?? attempt.json.result;
  }

  /** Binary passthrough (Drive export / media) via the canonical backend. */
  private async prodBlob(path: string, fallbackError: string): Promise<Blob> {
    const params = new URLSearchParams({ ...(this.activeAccountId() ? { accountId: this.activeAccountId()! } : {}) });
    const res = await fetch(`${path}${path.includes('?') ? '&' : '?'}${params.toString()}`);
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      const errorMsg = errBody?.error || fallbackError;
      if (res.status === 401 || res.status === 403) {
        throw new Error(`GOOGLE PERMISSION REQUIRED: ${errorMsg}`);
      }
      if (res.status === 404) {
        throw new Error(`FILE NOT FOUND: ${errorMsg}`);
      }
      throw new Error(errorMsg);
    }
    return await res.blob();
  }

  // ==========================================
  // GMAIL API
  // ==========================================
  public async getEmails(
    options?: {
      query?: string;
      maxResults?: number;
      labelIds?: string[];
      pageToken?: string;
    },
    forceRefresh: boolean = false
  ): Promise<EmailMessage[]> {
    const isDefaultQuery =
      !options?.query && !options?.pageToken && (!options?.labelIds || options.labelIds.length === 0);

    // 1. Return in-flight promise if a default fetch is already running
    if (isDefaultQuery && this.emailsInFlightPromise) {
      return this.emailsInFlightPromise;
    }

    // 2. Serve fresh in-memory cache if queried within 90s and not forced
    if (
      isDefaultQuery &&
      !forceRefresh &&
      this.cachedEmails &&
      this.cachedEmails.length > 0 &&
      Date.now() - this.lastEmailsFetchTime < 90_000
    ) {
      return this.cachedEmails;
    }

    // 3. If currently in quota cooldown window, return cached or IndexedDB emails
    if (Date.now() < this.gmailQuotaCooldownUntil) {
      if (this.cachedEmails && this.cachedEmails.length > 0) {
        return this.cachedEmails;
      }
      try {
        const local = await GoogleLocalStore.getAllEmails();
        if (local && local.length > 0) {
          this.cachedEmails = local;
          return local;
        }
      } catch {
        // ignore
      }
      return this.cachedEmails || [];
    }

    const fetchWorker = async (): Promise<EmailMessage[]> => {
      try {
        const qParams: Record<string, any> = { maxResults: options?.maxResults || 15 };
        if (options?.query) qParams.q = options.query;
        if (options?.pageToken) qParams.pageToken = options.pageToken;
        if (options?.labelIds?.length) qParams.labelIds = options.labelIds.join(',');

        const listData = await this.prodRead('gmail', 'gmail.users.messages.list', qParams);
        const messageSummaries: { id: string; threadId: string }[] = (listData as any)?.messages || [];

        if (messageSummaries.length === 0) {
          return [];
        }

        // Fetch message details, checking cache first to avoid exhausting Gmail per-user query units
        const resolvedMessages: EmailMessage[] = [];
        const messagesToFetch: string[] = [];

        for (const item of messageSummaries.slice(0, 15)) {
          if (this.emailDetailCache.has(item.id)) {
            resolvedMessages.push(this.emailDetailCache.get(item.id)!);
          } else {
            messagesToFetch.push(item.id);
          }
        }

        // Fetch remaining messages in controlled chunks of 4
        for (let i = 0; i < messagesToFetch.length; i += 4) {
          const chunk = messagesToFetch.slice(i, i + 4);
          const chunkResults = await Promise.all(
            chunk.map(async (msgId) => {
              try {
                const msgData = await this.prodRead('gmail', 'gmail.users.messages.get', { id: msgId, format: 'full' });
                const parsed = this.parseGmailMessage(msgData);
                this.emailDetailCache.set(parsed.id, parsed);
                return parsed;
              } catch {
                return null;
              }
            })
          );

          chunkResults.forEach((msg) => {
            if (msg) resolvedMessages.push(msg);
          });
        }

        // Sort by timestamp descending
        resolvedMessages.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

        if (isDefaultQuery) {
          this.cachedEmails = resolvedMessages;
          this.lastEmailsFetchTime = Date.now();
          this.gmailQuotaCooldownUntil = 0;

          // Save to local store asynchronously
          GoogleLocalStore.saveEmails(resolvedMessages).catch(() => {});
        }

        return resolvedMessages;
      } catch (err: any) {
        if (
          err?.message?.includes('Quota exceeded') ||
          err?.message?.includes('rateLimitExceeded') ||
          err?.message?.includes('quota')
        ) {
          this.gmailQuotaCooldownUntil = Date.now() + 65_000;
          if (this.cachedEmails && this.cachedEmails.length > 0) {
            return this.cachedEmails;
          }
          const local = await GoogleLocalStore.getAllEmails().catch(() => []);
          if (local && local.length > 0) {
            this.cachedEmails = local;
            return local;
          }
          return [];
        }
        throw err;
      } finally {
        if (isDefaultQuery) {
          this.emailsInFlightPromise = null;
        }
      }
    };

    if (isDefaultQuery) {
      this.emailsInFlightPromise = fetchWorker();
      return this.emailsInFlightPromise;
    }

    return fetchWorker();
  }

  private parseGmailMessage(raw: any): EmailMessage {
    const headers = raw.payload?.headers || [];
    const getHeader = (name: string) =>
      headers.find((h: any) => h.name?.toLowerCase() === name.toLowerCase())?.value || '';

    const sender = getHeader('From') || 'Unknown Sender';
    const subject = getHeader('Subject') || '(No Subject)';
    const dateStr = getHeader('Date');
    const recipient = getHeader('To') || 'me';

    let dateFormatted = dateStr;
    const timestamp = Number(raw.internalDate) || Date.now();
    try {
      const d = new Date(timestamp);
      dateFormatted = d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch {
      // keep dateStr
    }

    const isRead = !raw.labelIds?.includes('UNREAD');
    const isStarred = raw.labelIds?.includes('STARRED') || false;

    // Body parsing
    let bodyText = raw.snippet || '';
    let bodyHtml = '';

    if (raw.payload?.body?.data) {
      bodyText = this.decodeBase64Url(raw.payload.body.data);
    } else if (raw.payload?.parts) {
      for (const part of raw.payload.parts) {
        if (part.mimeType === 'text/html' && part.body?.data) {
          bodyHtml = this.decodeBase64Url(part.body.data);
        } else if (part.mimeType === 'text/plain' && part.body?.data && !bodyText) {
          bodyText = this.decodeBase64Url(part.body.data);
        }
      }
    }

    return {
      id: raw.id,
      threadId: raw.threadId,
      sender: sender.replace(/<.*?>/, '').trim() || sender,
      senderEmail: sender.match(/<([^>]+)>/)?.[1] || sender,
      recipient,
      subject,
      snippet: raw.snippet || bodyText.slice(0, 120),
      bodyHtml: bodyHtml || `<p>${bodyText.replace(/\n/g, '<br/>')}</p>`,
      bodyText,
      date: dateFormatted,
      timestamp,
      isRead,
      isStarred,
      labels: raw.labelIds || ['INBOX'],
      hasAttachment: raw.payload?.parts?.some((p: any) => p.filename && p.filename.length > 0),
    };
  }

  private decodeBase64Url(input: string): string {
    try {
      const base64 = input.replace(/-/g, '+').replace(/_/g, '/');
      return decodeURIComponent(
        Array.prototype.map
          .call(atob(base64), (c: string) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
    } catch {
      try {
        return atob(input.replace(/-/g, '+').replace(/_/g, '/'));
      } catch {
        return input;
      }
    }
  }

  /**
   * Sends an email via Gmail API users.messages.send
   */
  public async sendEmail(data: {
    to: string;
    subject: string;
    body: string;
  }): Promise<boolean> {
    const headers = this.getAuthHeaders();

    const utf8Subject = `=?utf-8?B?${btoa(unescape(encodeURIComponent(data.subject)))}?=`;
    const messageParts = [
      `To: ${data.to}`,
      'Content-Type: text/html; charset=utf-8',
      'MIME-Version: 1.0',
      `Subject: ${utf8Subject}`,
      '',
      data.body.replace(/\n/g, '<br/>'),
    ];
    const message = messageParts.join('\r\n');

    const encodedMessage = btoa(unescape(encodeURIComponent(message)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');

    await this.prodWrite('gmail', 'gmail.users.messages.send', {}, { raw: encodedMessage });
    return true;
  }

  // ==========================================
  // CALENDAR API
  // ==========================================
  public async getCalendarEvents(
    options?: {
      timeMin?: string;
      maxResults?: number;
    },
    forceRefresh: boolean = false
  ): Promise<CalendarEvent[]> {
    if (
      !forceRefresh &&
      this.cachedEvents &&
      this.cachedEvents.length > 0 &&
      Date.now() - this.lastEventsFetchTime < 60_000 &&
      !options?.timeMin
    ) {
      return this.cachedEvents;
    }

    try {
      const data = await this.prodRead('calendar', 'calendar.events.list', {
        calendarId: 'primary',
        maxResults: options?.maxResults || 50,
        singleEvents: true,
        orderBy: 'startTime',
        timeMin: options?.timeMin || new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
      });
      const events: CalendarEvent[] = ((data as any)?.items || []).map((item: any) => ({
        id: item.id,
        title: item.summary || '(Untitled Event)',
        description: item.description || '',
        start: item.start?.dateTime || item.start?.date || new Date().toISOString(),
        end: item.end?.dateTime || item.end?.date || new Date().toISOString(),
        location: item.location || '',
        calendar: 'Personal Calendar',
        color: item.colorId ? '#4285F4' : '#34A853',
        attendees: (item.attendees || []).map((a: any) => ({
          name: a.displayName || a.email,
          email: a.email,
          responseStatus: a.responseStatus,
        })),
        hangoutLink: item.hangoutLink || item.conferenceData?.entryPoints?.[0]?.uri,
        htmlLink: item.htmlLink,
        isAllDay: Boolean(item.start?.date && !item.start?.dateTime),
      }));

      this.cachedEvents = events;
      this.lastEventsFetchTime = Date.now();
      return events;
    } catch (err) {
      if (this.cachedEvents && this.cachedEvents.length > 0) {
        return this.cachedEvents;
      }
      const local = await GoogleLocalStore.getAllEvents().catch(() => []);
      if (local && local.length > 0) {
        this.cachedEvents = local;
        return local;
      }
      throw err;
    }
  }

  public async createCalendarEvent(eventData: {
    title: string;
    description?: string;
    start: string;
    end: string;
    location?: string;
  }): Promise<CalendarEvent> {
    const headers = this.getAuthHeaders();

    const body: any = {
      summary: eventData.title,
      description: eventData.description,
      location: eventData.location,
      start: {
        dateTime: new Date(eventData.start).toISOString(),
      },
      end: {
        dateTime: new Date(eventData.end).toISOString(),
      },
    };

    const item = await this.prodWrite('calendar', 'calendar.events.insert', { calendarId: 'primary' }, body);
    return {
      id: item.id,
      title: item.summary || eventData.title,
      description: item.description || '',
      start: item.start?.dateTime || item.start?.date || eventData.start,
      end: item.end?.dateTime || item.end?.date || eventData.end,
      location: item.location || eventData.location || '',
      calendar: 'Personal Calendar',
      color: '#4285F4',
      htmlLink: item.htmlLink,
    };
  }

  // ==========================================
  // DRIVE & DOCS & SHEETS API
  // ==========================================
  private mapDriveItem(file: any): DriveItem {
    const mime = (file.mimeType || '').toLowerCase();
    let type: DriveItem['type'] = 'generic';
    if (mime === 'application/vnd.google-apps.document' || mime.includes('wordprocessingml') || mime.includes('msword')) type = 'doc';
    else if (mime === 'application/vnd.google-apps.spreadsheet' || mime.includes('spreadsheetml') || mime.includes('ms-excel')) type = 'sheet';
    else if (mime === 'application/vnd.google-apps.presentation' || mime.includes('presentationml') || mime.includes('powerpoint')) type = 'slide';
    else if (mime === 'application/pdf') type = 'pdf';
    else if (mime === 'application/vnd.google-apps.folder') type = 'folder';
    else if (mime.startsWith('image/')) type = 'image';
    return {
      id: file.id,
      provider: 'google-drive',
      providerFileId: file.id,
      name: file.name || 'Untitled',
      mimeType: file.mimeType || 'application/octet-stream',
      type,
      owner: file.owners?.[0]?.displayName || 'Me',
      ownerEmail: file.owners?.[0]?.emailAddress,
      ownerAvatar: file.owners?.[0]?.photoLink,
      modifiedTime: file.modifiedTime || new Date().toISOString(),
      createdTime: file.createdTime,
      parentIds: file.parents || [],
      size: file.size ? `${Math.round(Number(file.size) / 1024)} KB` : undefined,
      iconLink: file.iconLink,
      webViewLink: file.webViewLink,
      starred: file.starred,
      shared: file.shared,
      trashed: file.trashed,
      snippet: file.description,
      capabilities: {
        canOpen: type !== 'generic',
        canPreview: type !== 'folder',
        canDownload: type !== 'folder',
        canEdit: Boolean(file.capabilities?.canEdit),
      },
      metadata: {
        driveCategory: file.driveCategory,
        thumbnailLink: file.thumbnailLink,
      },
    };
  }

  public async getDriveFiles(
    options?: {
      typeFilter?: 'all' | 'doc' | 'sheet' | 'slide' | 'pdf';
      query?: string;
      starredOnly?: boolean;
      trashed?: boolean;
      pageSize?: number;
    },
    forceRefresh: boolean = false
  ): Promise<DriveItem[]> {
    if (
      !forceRefresh &&
      !options?.query &&
      !options?.typeFilter &&
      !options?.starredOnly &&
      !options?.trashed &&
      this.cachedFiles &&
      this.cachedFiles.length > 0 &&
      Date.now() - this.lastFilesFetchTime < 60_000
    ) {
      return this.cachedFiles;
    }

    try {
      const qParts: string[] = ['trashed = false'];
      if (options?.trashed) {
        qParts[0] = 'trashed = true';
      }
      if (options?.starredOnly) {
        qParts.push('starred = true');
      }
      if (options?.typeFilter === 'doc') {
        qParts.push("mimeType = 'application/vnd.google-apps.document'");
      } else if (options?.typeFilter === 'sheet') {
        qParts.push("mimeType = 'application/vnd.google-apps.spreadsheet'");
      } else if (options?.typeFilter === 'slide') {
        qParts.push("mimeType = 'application/vnd.google-apps.presentation'");
      } else if (options?.typeFilter === 'pdf') {
        qParts.push("mimeType = 'application/pdf'");
      }
      if (options?.query) {
        qParts.push(`name contains '${options.query.replace(/'/g, "\\'")}'`);
      }

      const data = await this.prodRead('drive', 'drive.files.list', {
        pageSize: options?.pageSize || 50,
        fields:
          'files(id, name, mimeType, modifiedTime, createdTime, parents, size, owners, iconLink, thumbnailLink, webViewLink, starred, shared, trashed, description, capabilities)',
        q: qParts.join(' and '),
        orderBy: 'modifiedTime desc',
      });

      const files: DriveItem[] = ((data as any)?.files || []).map((file: any) => this.mapDriveItem(file));

      if (!options?.query && !options?.typeFilter) {
        this.cachedFiles = files;
        this.lastFilesFetchTime = Date.now();
      }

      return files;
    } catch (err) {
      if (this.cachedFiles && this.cachedFiles.length > 0) {
        return this.cachedFiles;
      }
      const local = await GoogleLocalStore.getAllDriveFiles().catch(() => []);
      if (local && local.length > 0) {
        this.cachedFiles = local;
        return local;
      }
      throw err;
    }
  }

  /**
   * Exports a native Google Workspace file (Doc, Sheet, Slide) to a specified binary MIME format
   * using the Google Drive files.export API endpoint.
   */
  public async exportFileContent(fileId: string, mimeType: string): Promise<Blob> {
    return await this.prodBlob(
      `/api/google/prod/drive/export?fileId=${encodeURIComponent(fileId)}&mimeType=${encodeURIComponent(mimeType)}`,
      'Export failed'
    );
  }

  /**
   * Downloads an original Drive file using Google Drive media download (alt=media).
   * Retains the original binary format without unnecessary conversion.
   */
  public async downloadFileContent(fileId: string): Promise<Blob> {
    return await this.prodBlob(
      `/api/google/prod/drive/media?fileId=${encodeURIComponent(fileId)}`,
      'Download failed'
    );
  }

  /**
   * Lists all direct children of a given Google Drive folder ID
   */
  public async listFolderContents(folderId: string): Promise<DriveItem[]> {
    const cleanId = folderId.replace(/^folder-/, '');

    const data = await this.prodRead('drive', 'drive.files.list', {
      pageSize: 100,
      fields: 'files(id, name, mimeType, modifiedTime, createdTime, parents, size, owners, iconLink, thumbnailLink, webViewLink, starred, shared, trashed, description, capabilities)',
      q: `'${cleanId}' in parents and trashed = false`,
      orderBy: 'folder,name',
    });

    return ((data as any)?.files || []).map((file: any) => this.mapDriveItem(file));
  }

  // ==========================================
  // DRIVE CHANGES API (DELTA SYNC)
  // ==========================================
  public async getDriveStartPageToken(): Promise<string> {
    const data = await this.prodRead('drive', 'drive.changes.getStartPageToken', {});
    return (data as any)?.startPageToken;
  }

  public async getDriveChanges(savedPageToken: string): Promise<{
    changes: Array<{ fileId: string; removed: boolean; time: string; file?: DriveItem }>;
    newStartPageToken: string;
    nextPageToken?: string;
  }> {
    const data = await this.prodRead('drive', 'drive.changes.list', {
      pageToken: savedPageToken,
      fields: 'newStartPageToken,nextPageToken,changes(fileId,removed,time,file(id,name,mimeType,modifiedTime,size,owners,iconLink,webViewLink,trashed))',
      pageSize: 100,
    });

    const changes = ((data as any)?.changes || []).map((ch: any) => ({
      fileId: ch.fileId,
      removed: ch.removed || ch.file?.trashed,
      time: ch.time || new Date().toISOString(),
      file: ch.file
        ? {
            id: ch.file.id,
            name: ch.file.name || 'Untitled',
            mimeType: ch.file.mimeType,
            type: ch.file.mimeType?.includes('document')
              ? 'doc'
              : ch.file.mimeType?.includes('spreadsheet')
              ? 'sheet'
              : ch.file.mimeType?.includes('presentation')
              ? 'slide'
              : 'generic',
            owner: ch.file.owners?.[0]?.displayName || 'Me',
            modifiedTime: ch.file.modifiedTime || new Date().toISOString(),
            webViewLink: ch.file.webViewLink,
          }
        : undefined,
    }));

    return {
      changes,
      newStartPageToken: data.newStartPageToken || savedPageToken,
      nextPageToken: data.nextPageToken,
    };
  }

  // ==========================================
  // GOOGLE DOCS REST API (NATIVE IN-APP EDITING)
  // ==========================================
  public async getDocStructure(docId: string): Promise<{
    provider: 'google-docs';
    documentId: string;
    title: string;
    bodyText: string;
    revisionId?: string;
    blocks: Array<{ type: 'HEADING' | 'PARAGRAPH' | 'LIST_ITEM' | 'TABLE'; level?: number; text?: string; rows?: string[][] }>;
    links: Array<{ url: string; text: string }>;
    metadata: { revisionId?: string; documentId: string };
  }> {
    const cleanId = docId.replace(/^doc-/, '');

    const data = await this.prodRead('docs', 'docs.documents.get', { documentId: cleanId });
    let fullText = '';
    const blocks: Array<{ type: 'HEADING' | 'PARAGRAPH' | 'LIST_ITEM' | 'TABLE'; level?: number; text?: string; rows?: string[][] }> = [];
    const links: Array<{ url: string; text: string }> = [];

    const readElements = (elements: any[]) => {
      for (const el of elements || []) {
        if (el.paragraph) {
          let paragraphText = '';
          for (const pEl of el.paragraph.elements || []) {
            if (pEl.textRun?.content) {
              fullText += pEl.textRun.content;
              paragraphText += pEl.textRun.content;
              const link = pEl.textRun.textStyle?.link?.url;
              if (link) links.push({ url: link, text: pEl.textRun.content.trim() });
            }
          }
          const style = el.paragraph.paragraphStyle?.namedStyleType || 'NORMAL_TEXT';
          const levelMatch = style.match(/^HEADING_(\d)$/);
          blocks.push({
            type: levelMatch ? 'HEADING' : el.paragraph.bullet ? 'LIST_ITEM' : 'PARAGRAPH',
            ...(levelMatch ? { level: Number(levelMatch[1]) } : {}),
            text: paragraphText.replace(/\n$/, ''),
          });
        } else if (el.table) {
          const rows: string[][] = [];
          for (const row of el.table.tableRows || []) {
            const values: string[] = [];
            for (const cell of row.tableCells || []) {
              const before = fullText.length;
              readElements(cell.content);
              values.push(fullText.slice(before).trim());
            }
            rows.push(values);
          }
          blocks.push({ type: 'TABLE', rows });
        }
      }
    };

    if (data.body?.content) {
      readElements(data.body.content);
    }

    return {
      provider: 'google-docs',
      documentId: cleanId,
      title: data.title || 'Untitled Document',
      bodyText: fullText.trim(),
      revisionId: data.revisionId,
      blocks,
      links,
      metadata: { revisionId: data.revisionId, documentId: cleanId },
    };
  }

  public async insertDocText(docId: string, text: string, index: number = 1): Promise<void> {
    const cleanId = docId.replace(/^doc-/, '');
    const headers = this.getAuthHeaders();

    const body = {
      requests: [
        {
          insertText: {
            location: { index },
            text,
          },
        },
      ],
    };

    await this.prodWrite('docs', 'docs.documents.batchUpdate', { documentId: cleanId }, body);
  }

  // ==========================================
  // GOOGLE SHEETS REST API (NATIVE IN-APP CELL EDITING)
  // ==========================================
  public async getSheetGridData(
    spreadsheetId: string,
    range: string = 'Sheet1!A1:Z50'
  ): Promise<{
    title: string;
    sheetNames: string[];
    activeSheet: string;
    headers: string[];
    rows: string[][];
  }> {
    const cleanId = spreadsheetId.replace(/^sheet-/, '');

    // 1. Fetch metadata (sheet names)
    let sheetNames = ['Sheet1'];
    let title = 'Spreadsheet';
    const meta = await this.prodRead('sheets', 'sheets.spreadsheets.get', { spreadsheetId: cleanId }).catch(() => null);
    if (meta) {
      title = (meta as any)?.properties?.title || title;
      if ((meta as any)?.sheets?.length) {
        sheetNames = (meta as any).sheets.map((s: any) => s.properties?.title || 'Sheet');
      }
    }

    const activeSheet = sheetNames[0] || 'Sheet1';
    const effectiveRange = range.includes('!') ? range : `${activeSheet}!A1:Z50`;

    // 2. Fetch cell values
    const valData = await this.prodRead('sheets', 'sheets.spreadsheets.values.get', {
      spreadsheetId: cleanId,
      range: effectiveRange,
    });

    const rawValues: string[][] = (valData as any)?.values || [];

    const headersList: string[] = rawValues.length > 0 ? rawValues[0].map(String) : ['A', 'B', 'C', 'D', 'E'];
    const rowData: string[][] = rawValues.length > 1 ? rawValues.slice(1) : [];

    return {
      title,
      sheetNames,
      activeSheet,
      headers: headersList,
      rows: rowData,
    };
  }

  public async updateSheetCellValue(
    spreadsheetId: string,
    range: string,
    value: string
  ): Promise<void> {
    const cleanId = spreadsheetId.replace(/^sheet-/, '');

    await this.prodWrite(
      'sheets',
      'sheets.spreadsheets.values.update',
      { spreadsheetId: cleanId, range, valueInputOption: 'USER_ENTERED' },
      { values: [[value]] }
    );
  }

  // ==========================================
  // EXPONENTIAL BACKOFF & RETRY WRAPPER
  // ==========================================
  private async fetchWithRetry(
    url: string,
    options: RequestInit,
    maxRetries: number = 3
  ): Promise<Response> {
    let attempt = 0;
    let delay = 500;

    while (attempt <= maxRetries) {
      try {
        const response = await fetch(url, options);

        // Retry on 429 (Rate Limit) or 503 (Unavailable) or 500 (Internal Server)
        if ((response.status === 429 || response.status === 503 || response.status === 500) && attempt < maxRetries) {
          const jitter = Math.random() * 200;
          await new Promise((res) => setTimeout(res, delay + jitter));
          delay *= 2;
          attempt++;
          continue;
        }

        return response;
      } catch (err) {
        if (attempt >= maxRetries) throw err;
        const jitter = Math.random() * 200;
        await new Promise((res) => setTimeout(res, delay + jitter));
        delay *= 2;
        attempt++;
      }
    }

    return fetch(url, options);
  }

  // ==========================================
  // TASKS API
  // ==========================================
  public async getTasks(forceRefresh: boolean = false): Promise<GoogleTask[]> {
    if (
      !forceRefresh &&
      this.cachedTasks &&
      this.cachedTasks.length > 0 &&
      Date.now() - this.lastTasksFetchTime < 60_000
    ) {
      return this.cachedTasks;
    }

    try {
      // 1. Fetch task lists
      const listsData = await this.prodRead('tasks', 'tasks.tasklists.list', {});
      const lists = ((listsData as any)?.items || []);
      if (lists.length === 0) return [];

      const primaryList = lists[0];
      const tasksData = await this.prodRead('tasks', 'tasks.tasks.list', {
        tasklist: primaryList.id,
        showCompleted: true,
        showHidden: true,
        maxResults: 100,
      });

      const parsedTasks: GoogleTask[] = (((tasksData as any)?.items || [])).map((t: any) => ({
        id: t.id,
        title: t.title || '(Untitled Task)',
        notes: t.notes,
        due: t.due,
        completed: t.status === 'completed',
        completedAt: t.completed,
        listId: primaryList.id,
        listTitle: primaryList.title || 'My Tasks',
      }));

      this.cachedTasks = parsedTasks;
      this.lastTasksFetchTime = Date.now();
      return parsedTasks;
    } catch (err) {
      if (this.cachedTasks && this.cachedTasks.length > 0) {
        return this.cachedTasks;
      }
      const local = await GoogleLocalStore.getAllTasks().catch(() => []);
      if (local && local.length > 0) {
        this.cachedTasks = local;
        return local;
      }
      throw err;
    }
  }

  public async updateTaskStatus(
    listId: string,
    taskId: string,
    completed: boolean
  ): Promise<void> {
    await this.prodWrite(
      'tasks',
      'tasks.tasks.patch',
      { tasklist: listId, task: taskId },
      {
        status: completed ? 'completed' : 'needsAction',
      }
    );
  }

  public async createTask(taskData: {
    title: string;
    due?: string;
    listId?: string;
  }): Promise<GoogleTask> {
    const listId = taskData.listId || '@default';

    const body: any = {
      title: taskData.title,
    };
    if (taskData.due) {
      body.due = new Date(taskData.due).toISOString();
    }

    const t = await this.prodWrite('tasks', 'tasks.tasks.insert', { tasklist: listId }, body);
    return {
      id: (t as any).id,
      title: (t as any).title,
      notes: (t as any).notes,
      due: (t as any).due,
      completed: (t as any).status === 'completed',
      listId: listId,
      listTitle: 'My Tasks',
    };
  }

  // ==========================================
  // CONTACTS / PEOPLE API
  // ==========================================
  public async getContacts(forceRefresh: boolean = false): Promise<GoogleContact[]> {
    // 1. If a request is currently already in flight, return that promise to avoid duplicate bursts
    if (this.contactsInFlightPromise) {
      return this.contactsInFlightPromise;
    }

    // 2. Return fresh in-memory cache if requested recently (< 3 minutes) and not forced
    if (
      !forceRefresh &&
      this.cachedContacts &&
      this.cachedContacts.length > 0 &&
      Date.now() - this.lastContactsFetchTime < 180_000
    ) {
      return this.cachedContacts;
    }

    // 3. If currently in quota cooldown, return cached/local data gracefully
    if (Date.now() < this.contactsQuotaCooldownUntil) {
      if (this.cachedContacts && this.cachedContacts.length > 0) {
        return this.cachedContacts;
      }
      try {
        const local = await GoogleLocalStore.getAllContacts();
        if (local && local.length > 0) {
          this.cachedContacts = local;
          return local;
        }
      } catch {
        // ignore
      }
      return this.cachedContacts || [];
    }

    // 4. Perform the API call with deduplication wrapper
    this.contactsInFlightPromise = (async () => {
      try {
        const data = await this.prodRead('people', 'people.people.connections.list', {
          personFields: 'names,emailAddresses,photos,phoneNumbers,organizations',
          pageSize: 100,
        });

        const parsedContacts: GoogleContact[] = (((data as any)?.connections || [])).map((p: any) => {
          const name = p.names?.[0]?.displayName || 'Unnamed Contact';
          const email = p.emailAddresses?.[0]?.value || '';
          const phone = p.phoneNumbers?.[0]?.value;
          const avatar = p.photos?.[0]?.url;
          const org = p.organizations?.[0]?.name;
          const jobTitle = p.organizations?.[0]?.title;

          return {
            id: p.resourceName || Math.random().toString(),
            name,
            email,
            phone,
            avatar,
            organization: org,
            jobTitle,
          };
        });

        this.cachedContacts = parsedContacts;
        this.lastContactsFetchTime = Date.now();
        this.contactsQuotaCooldownUntil = 0;

        // Persist to local mirror asynchronously
        GoogleLocalStore.saveContacts(parsedContacts).catch(() => {});

        return parsedContacts;
      } catch (err: any) {
        if (
          err?.message?.includes('Quota exceeded') ||
          err?.message?.includes('quota') ||
          err?.message?.includes('per minute')
        ) {
          this.contactsQuotaCooldownUntil = Date.now() + 65_000;
          if (this.cachedContacts && this.cachedContacts.length > 0) {
            return this.cachedContacts;
          }
          const local = await GoogleLocalStore.getAllContacts().catch(() => []);
          if (local && local.length > 0) {
            this.cachedContacts = local;
            return local;
          }
          return [];
        }
        throw err;
      } finally {
        this.contactsInFlightPromise = null;
      }
    })();

    return this.contactsInFlightPromise;
  }

  // ==========================================
  // UNIFIED GLOBAL SEARCH
  // ==========================================
  public async globalSearch(query: string): Promise<WorkspaceSearchResult[]> {
    if (!query.trim()) return [];
    const q = query.toLowerCase();

    try {
      // Use cached/local contacts and tasks to prevent rate limit spikes during search
      const [emails, files, events, contacts, tasks] = await Promise.all([
        this.getEmails({ query: q }).catch(() => []),
        this.getDriveFiles({ query: q }).catch(() => []),
        this.getCalendarEvents().catch(() => []),
        this.getContacts(false).catch(() => this.cachedContacts || []),
        this.getTasks().catch(() => []),
      ]);

      const results: WorkspaceSearchResult[] = [];

      // Filter emails
      emails.forEach((email) => {
        if (
          email.subject.toLowerCase().includes(q) ||
          email.sender.toLowerCase().includes(q) ||
          email.snippet.toLowerCase().includes(q)
        ) {
          results.push({
            category: 'mail',
            id: email.id,
            title: email.subject,
            subtitle: `From: ${email.sender} • ${email.date}`,
            snippet: email.snippet,
            date: email.date,
            metadata: email.labels.join(', '),
            targetSection: 'mail',
            itemData: email,
          });
        }
      });

      // Filter drive files
      files.forEach((file) => {
        if (file.name.toLowerCase().includes(q) || file.snippet?.toLowerCase().includes(q)) {
          let cat: WorkspaceSearchResult['category'] = 'drive';
          let target: any = 'drive';
          if (file.type === 'doc') {
            cat = 'docs';
            target = 'docs';
          } else if (file.type === 'sheet') {
            cat = 'sheets';
            target = 'sheets';
          }

          results.push({
            category: cat,
            id: file.id,
            title: file.name,
            subtitle: `${file.type.toUpperCase()} • Modified ${new Date(file.modifiedTime).toLocaleDateString()}`,
            snippet: file.snippet || `Owned by ${file.owner}`,
            date: new Date(file.modifiedTime).toLocaleDateString(),
            metadata: file.size,
            targetSection: target,
            itemData: file,
          });
        }
      });

      // Filter calendar events
      events.forEach((ev) => {
        if (
          ev.title.toLowerCase().includes(q) ||
          ev.description?.toLowerCase().includes(q) ||
          ev.location?.toLowerCase().includes(q)
        ) {
          results.push({
            category: 'calendar',
            id: ev.id,
            title: ev.title,
            subtitle: `${new Date(ev.start).toLocaleDateString()} ${new Date(ev.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • ${ev.location || 'No location'}`,
            snippet: ev.description,
            targetSection: 'calendar',
            itemData: ev,
          });
        }
      });

      // Filter contacts
      contacts.forEach((contact) => {
        if (
          contact.name.toLowerCase().includes(q) ||
          contact.email.toLowerCase().includes(q) ||
          contact.organization?.toLowerCase().includes(q)
        ) {
          results.push({
            category: 'contacts',
            id: contact.id,
            title: contact.name,
            subtitle: `${contact.email} ${contact.phone ? '• ' + contact.phone : ''}`,
            snippet: `${contact.jobTitle || ''} ${contact.organization ? 'at ' + contact.organization : ''}`,
            targetSection: 'contacts',
            itemData: contact,
          });
        }
      });

      // Filter tasks
      tasks.forEach((task) => {
        if (task.title.toLowerCase().includes(q) || task.notes?.toLowerCase().includes(q)) {
          results.push({
            category: 'tasks',
            id: task.id,
            title: task.title,
            subtitle: `Task List: ${task.listTitle} • ${task.completed ? 'Completed' : 'Pending'}`,
            snippet: task.notes,
            targetSection: 'tasks',
            itemData: task,
          });
        }
      });

      return results;
    } catch (err) {
      console.warn('Global search error:', err);
      return [];
    }
  }
}

export const GoogleApiManager = GoogleApiManagerService.getInstance();
