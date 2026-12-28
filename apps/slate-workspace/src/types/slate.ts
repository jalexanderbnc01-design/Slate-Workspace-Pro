/**
 * Slate Desktop & Workspace Types
 */

export type WindowId = string;

export interface SlateWindowConfig {
  id: WindowId;
  title: string;
  launcherLabel: string;
  iconName: string;
  defaultWidth: number;
  defaultHeight: number;
  minWidth?: number;
  minHeight?: number;
  defaultX?: number;
  defaultY?: number;
  isPinnedToDock?: boolean;
  category?: 'productivity' | 'system' | 'utilities';
}

export interface SlateWindowState {
  id: WindowId;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
  prevBounds?: { x: number; y: number; width: number; height: number };
}

export type GoogleAuthStatus =
  | 'NOT_CONNECTED'
  | 'CONNECTING'
  | 'CONNECTED'
  | 'TOKEN_EXPIRED'
  | 'AUTH_ERROR'
  | 'API_ERROR'
  | 'OFFLINE'
  | 'SYNCING';

export type PermissionState = 'NOT_REQUESTED' | 'AUTHORIZED' | 'DENIED' | 'ERROR';

export type ServiceConnectionStatus = 'READY' | 'PERMISSION_REQUIRED' | 'CONNECTING' | 'ERROR' | 'OFFLINE';

export type GoogleServiceId = 'gmail' | 'calendar' | 'drive' | 'docs' | 'sheets' | 'tasks' | 'contacts';

export type CoreGoogleServiceId = GoogleServiceId | 'meet';

export type PersistenceStatus = 'loading' | 'saved' | 'unavailable' | 'error';

export interface ServiceStateInfo {
  authorized: boolean;
  status: ServiceConnectionStatus;
  scopes: string[];
  name: string;
  description: string;
  error?: string;
}

export interface GoogleConnectionState {
  account: {
    authenticated: boolean;
    authStatus: GoogleAuthStatus;
    email: string | null;
    name: string | null;
    picture: string | null;
  };
  clientIdConfigured: boolean;
  clientId: string;
  isDemoMode: boolean;
  services: Record<GoogleServiceId, ServiceStateInfo>;
}

export interface GoogleUserProfile {
  id: string;
  name: string;
  email: string;
  picture: string;
  locale?: string;
  verifiedEmail?: boolean;
}

export interface GoogleServicePermissions {
  gmail: PermissionState;
  calendar: PermissionState;
  drive: PermissionState;
  docs: PermissionState;
  sheets: PermissionState;
  tasks: PermissionState;
  contacts: PermissionState;
}

export type WorkspaceSection =
  | 'home'
  | 'mail'
  | 'calendar'
  | 'drive'
  | 'docs'
  | 'sheets'
  | 'business-docs'
  | 'tasks'
  | 'contacts'
  | 'apis'
  | 'business-hub'
  | 'biz-pilot'
  | 'business-files';

export type RightRailTab = 'calendar' | 'tasks' | 'contacts' | null;

export interface EmailMessage {
  id: string;
  threadId: string;
  sender: string;
  senderEmail: string;
  recipient: string;
  subject: string;
  snippet: string;
  bodyHtml?: string;
  bodyText?: string;
  date: string;
  timestamp: number;
  isRead: boolean;
  isStarred: boolean;
  labels: string[];
  hasAttachment?: boolean;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  start: string; // ISO or formatted
  end: string;
  location?: string;
  calendar: string;
  color?: string;
  attendees?: Array<{ name?: string; email: string; responseStatus?: string }>;
  hangoutLink?: string;
  htmlLink?: string;
  isAllDay?: boolean;
}

export interface DriveItem {
  id: string;
  /** Canonical remote identity. `id` remains for existing Workspace UI compatibility. */
  provider?: 'google-drive';
  providerFileId?: string;
  accountId?: string | null;
  name: string;
  mimeType: string;
  type: 'folder' | 'doc' | 'sheet' | 'slide' | 'pdf' | 'image' | 'generic';
  owner: string;
  ownerEmail?: string;
  ownerAvatar?: string;
  modifiedTime: string;
  createdTime?: string;
  parentIds?: string[];
  capabilities?: {
    canOpen?: boolean;
    canPreview?: boolean;
    canDownload?: boolean;
    canEdit?: boolean;
  };
  metadata?: Record<string, unknown>;
  size?: string;
  iconLink?: string;
  webViewLink?: string;
  starred?: boolean;
  shared?: boolean;
  trashed?: boolean;
  snippet?: string;
}

export interface GoogleTask {
  id: string;
  title: string;
  notes?: string;
  due?: string;
  completed: boolean;
  completedAt?: string;
  listId: string;
  listTitle: string;
}

export interface GoogleContact {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  organization?: string;
  jobTitle?: string;
  notes?: string;
}

export interface WorkspaceSearchResult {
  category: 'mail' | 'drive' | 'docs' | 'sheets' | 'calendar' | 'contacts' | 'tasks';
  id: string;
  title: string;
  subtitle: string;
  snippet?: string;
  date?: string;
  metadata?: string;
  targetSection: WorkspaceSection;
  itemData: any;
}

// Multi-Account Management
export interface ConnectedGoogleAccount {
  id: string; // email as key or unique sub
  email: string;
  name: string;
  picture?: string;
  accessToken?: string;
  expiresAt: number;
  grantedScopes: string[];
  lastUsed: number;
  isPrimary?: boolean;
}

// Native In-App Google Sheet Grid Model
export interface SheetGridData {
  spreadsheetId: string;
  title: string;
  sheetNames: string[];
  activeSheet: string;
  headers: string[];
  rows: string[][];
  rowCount: number;
  columnCount: number;
  lastUpdated: number;
}

// Drive Delta Change Tracking
export interface DriveDeltaChange {
  fileId: string;
  changeType: 'file' | 'drive' | 'teamDrive';
  time: string;
  removed: boolean;
  file?: DriveItem;
}

// Offline Pending Mutation
export interface OfflinePendingMutation {
  id: string;
  type: 'doc_update' | 'sheet_cell_update' | 'task_toggle' | 'calendar_create' | 'mail_send';
  targetId: string;
  payload: any;
  timestamp: number;
  retryCount: number;
}
