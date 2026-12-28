/**
 * PermissionManager.ts
 * Manages granular Google permissions, scope requests, permission states, and the shared GoogleConnectionState.
 */

import {
  CoreGoogleServiceId,
  GoogleConnectionState,
  GoogleServiceId,
  GoogleServicePermissions,
  PermissionState,
  ServiceStateInfo,
} from '../types/slate';
import { GoogleOAuthManager, OAuthState, GOOGLE_SERVICE_SCOPES } from './GoogleOAuthManager';

type PermissionListener = (permissions: GoogleServicePermissions) => void;
type ConnectionStateListener = (connectionState: GoogleConnectionState) => void;

export const SERVICE_METADATA: Record<
  GoogleServiceId,
  { name: string; description: string; scopes: string[] }
> = {
  gmail: {
    name: 'Gmail',
    description: 'Read-only access to view inbox, messages, threads and labels',
    scopes: GOOGLE_SERVICE_SCOPES.gmail,
  },
  calendar: {
    name: 'Google Calendar',
    description: 'Read & schedule events on your primary Google Calendar',
    scopes: GOOGLE_SERVICE_SCOPES.calendar,
  },
  drive: {
    name: 'Google Drive',
    description: 'Read metadata and file listings from your Google Drive',
    scopes: GOOGLE_SERVICE_SCOPES.drive,
  },
  docs: {
    name: 'Google Docs',
    description: 'Read documents and inspect text content inside Slate',
    scopes: GOOGLE_SERVICE_SCOPES.docs,
  },
  sheets: {
    name: 'Google Sheets',
    description: 'Read spreadsheets, tabs, and cell ranges',
    scopes: GOOGLE_SERVICE_SCOPES.sheets,
  },
  tasks: {
    name: 'Google Tasks',
    description: 'Read and update your Google Tasks checklist',
    scopes: GOOGLE_SERVICE_SCOPES.tasks,
  },
  contacts: {
    name: 'Google Contacts (People API)',
    description: 'Read contact names, emails, and phone numbers',
    scopes: GOOGLE_SERVICE_SCOPES.contacts,
  },
};

class PermissionManagerService {
  private static instance: PermissionManagerService;
  private permissions: GoogleServicePermissions = {
    gmail: 'NOT_REQUESTED',
    calendar: 'NOT_REQUESTED',
    drive: 'NOT_REQUESTED',
    docs: 'NOT_REQUESTED',
    sheets: 'NOT_REQUESTED',
    tasks: 'NOT_REQUESTED',
    contacts: 'NOT_REQUESTED',
  };

  private connectionState: GoogleConnectionState = {
    account: {
      authenticated: false,
      authStatus: 'NOT_CONNECTED',
      email: null,
      name: null,
      picture: null,
    },
    clientIdConfigured: true,
    clientId: GoogleOAuthManager.getClientId(),
    isDemoMode: false,
    services: {
      gmail: {
        authorized: false,
        status: 'PERMISSION_REQUIRED',
        scopes: SERVICE_METADATA.gmail.scopes,
        name: SERVICE_METADATA.gmail.name,
        description: SERVICE_METADATA.gmail.description,
      },
      calendar: {
        authorized: false,
        status: 'PERMISSION_REQUIRED',
        scopes: SERVICE_METADATA.calendar.scopes,
        name: SERVICE_METADATA.calendar.name,
        description: SERVICE_METADATA.calendar.description,
      },
      drive: {
        authorized: false,
        status: 'PERMISSION_REQUIRED',
        scopes: SERVICE_METADATA.drive.scopes,
        name: SERVICE_METADATA.drive.name,
        description: SERVICE_METADATA.drive.description,
      },
      docs: {
        authorized: false,
        status: 'PERMISSION_REQUIRED',
        scopes: SERVICE_METADATA.docs.scopes,
        name: SERVICE_METADATA.docs.name,
        description: SERVICE_METADATA.docs.description,
      },
      sheets: {
        authorized: false,
        status: 'PERMISSION_REQUIRED',
        scopes: SERVICE_METADATA.sheets.scopes,
        name: SERVICE_METADATA.sheets.name,
        description: SERVICE_METADATA.sheets.description,
      },
      tasks: {
        authorized: false,
        status: 'PERMISSION_REQUIRED',
        scopes: SERVICE_METADATA.tasks.scopes,
        name: SERVICE_METADATA.tasks.name,
        description: SERVICE_METADATA.tasks.description,
      },
      contacts: {
        authorized: false,
        status: 'PERMISSION_REQUIRED',
        scopes: SERVICE_METADATA.contacts.scopes,
        name: SERVICE_METADATA.contacts.name,
        description: SERVICE_METADATA.contacts.description,
      },
    },
  };

  private listeners: Set<PermissionListener> = new Set();
  private connectionListeners: Set<ConnectionStateListener> = new Set();

  private constructor() {
    GoogleOAuthManager.subscribe((state) => {
      this.evaluateScopes(state);
    });
  }

  public static getInstance(): PermissionManagerService {
    if (!PermissionManagerService.instance) {
      PermissionManagerService.instance = new PermissionManagerService();
    }
    return PermissionManagerService.instance;
  }

  public subscribe(listener: PermissionListener): () => void {
    this.listeners.add(listener);
    listener({ ...this.permissions });
    return () => {
      this.listeners.delete(listener);
    };
  }

  public subscribeConnection(listener: ConnectionStateListener): () => void {
    this.connectionListeners.add(listener);
    listener({ ...this.connectionState });
    return () => {
      this.connectionListeners.delete(listener);
    };
  }

  private notify() {
    const perms = { ...this.permissions };
    this.listeners.forEach((listener) => {
      try {
        listener(perms);
      } catch (err) {
        console.error('Error in Permission listener', err);
      }
    });

    const conn = { ...this.connectionState };
    this.connectionListeners.forEach((listener) => {
      try {
        listener(conn);
      } catch (err) {
        console.error('Error in Connection listener', err);
      }
    });
  }

  public getPermissions(): GoogleServicePermissions {
    return { ...this.permissions };
  }

  public getConnectionState(): GoogleConnectionState {
    return { ...this.connectionState };
  }

  public updateAccountInfo(info: {
    authenticated: boolean;
    email: string | null;
    name: string | null;
    picture: string | null;
    isDemoMode: boolean;
  }) {
    this.connectionState.account.authenticated = info.authenticated;
    this.connectionState.account.email = info.email;
    this.connectionState.account.name = info.name;
    this.connectionState.account.picture = info.picture;
    this.connectionState.isDemoMode = info.isDemoMode;
    this.connectionState.clientIdConfigured = GoogleOAuthManager.isClientIdValid();
    this.connectionState.clientId = GoogleOAuthManager.getClientId();
    this.notify();
  }

  private evaluateScopes(state: OAuthState) {
    this.connectionState.clientIdConfigured = GoogleOAuthManager.isClientIdValid();
    this.connectionState.clientId = state.clientId;

    if (!state.hasValidToken) {
      this.permissions = {
        gmail: 'NOT_REQUESTED',
        calendar: 'NOT_REQUESTED',
        drive: 'NOT_REQUESTED',
        docs: 'NOT_REQUESTED',
        sheets: 'NOT_REQUESTED',
        tasks: 'NOT_REQUESTED',
        contacts: 'NOT_REQUESTED',
      };

      const keys: GoogleServiceId[] = [
        'gmail',
        'calendar',
        'drive',
        'docs',
        'sheets',
        'tasks',
        'contacts',
      ];
      keys.forEach((key) => {
        this.connectionState.services[key] = {
          authorized: false,
          status: 'PERMISSION_REQUIRED',
          scopes: SERVICE_METADATA[key].scopes,
          name: SERVICE_METADATA[key].name,
          description: SERVICE_METADATA[key].description,
        };
      });

      this.notify();
      return;
    }

    const checkService = (service: GoogleServiceId): PermissionState => {
      const scopes = GOOGLE_SERVICE_SCOPES[service] || [];
      const hasAll = scopes.every((s) => state.grantedScopes.includes(s));
      return hasAll ? 'AUTHORIZED' : 'NOT_REQUESTED';
    };

    const keys: GoogleServiceId[] = [
      'gmail',
      'calendar',
      'drive',
      'docs',
      'sheets',
      'tasks',
      'contacts',
    ];

    keys.forEach((key) => {
      const permState = checkService(key);
      this.permissions[key] = permState;
      const isAuth = permState === 'AUTHORIZED';
      this.connectionState.services[key] = {
        authorized: isAuth,
        status: isAuth ? 'READY' : 'PERMISSION_REQUIRED',
        scopes: SERVICE_METADATA[key].scopes,
        name: SERVICE_METADATA[key].name,
        description: SERVICE_METADATA[key].description,
      };
    });

    this.notify();
  }

  public async requestServicePermission(service: GoogleServiceId): Promise<boolean> {
    const scopes = GOOGLE_SERVICE_SCOPES[service];
    if (!scopes) return false;

    try {
      this.connectionState.services[service].status = 'CONNECTING';
      this.notify();
      await GoogleOAuthManager.requestAdditionalScopes(scopes);
      return true;
    } catch (err: any) {
      console.error(`Failed to grant permission for ${service}:`, err);
      this.permissions[service] = 'DENIED';
      this.connectionState.services[service].status = 'ERROR';
      this.connectionState.services[service].error = err?.message || 'Permission request denied';
      this.notify();
      return false;
    }
  }

  public isServiceAuthorized(service: GoogleServiceId): boolean {
    return this.permissions[service] === 'AUTHORIZED';
  }

  public getCoreServiceScopes(service: CoreGoogleServiceId): string[] {
    return GOOGLE_SERVICE_SCOPES[service] || [];
  }

  public isCoreServiceAuthorized(service: CoreGoogleServiceId): boolean {
    const scopes = this.getCoreServiceScopes(service);
    if (scopes.length === 0) return false;
    const state = GoogleOAuthManager.getState();
    return state.hasValidToken && scopes.every((s) => state.grantedScopes.includes(s));
  }

  public async requestCoreServicePermission(
    service: CoreGoogleServiceId,
    accountId?: string
  ): Promise<boolean> {
    const scopes = this.getCoreServiceScopes(service);
    if (scopes.length === 0) return false;
    try {
      await GoogleOAuthManager.requestAdditionalScopes(scopes, accountId);
      return true;
    } catch (err) {
      console.error(`Failed to grant permission for ${service}:`, err);
      return false;
    }
  }
}

export const PermissionManager = PermissionManagerService.getInstance();

