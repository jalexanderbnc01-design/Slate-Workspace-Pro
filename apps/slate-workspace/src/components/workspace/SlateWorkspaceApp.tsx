/**
 * SlateWorkspaceApp.tsx
 * Pure Google Workspace Application Surface for Slate OS.
 * Mounts directly into Slate's window content area without any fake window chrome.
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Home,
  Mail,
  Calendar as CalendarIcon,
  FolderOpen,
  FileText,
  Table,
  CheckCircle2,
  Users,
  Sparkles,
  Search,
  RefreshCw,
  Settings as SettingsIcon,
  Shield,
  Plus,
  ChevronDown,
  LogOut,
  ShieldCheck,
  PanelRightClose,
  PanelRightOpen,
  Menu,
  AlertTriangle,
  X,
  ExternalLink,
  Zap,
} from 'lucide-react';
import {
  CalendarEvent,
  DriveItem,
  EmailMessage,
  GoogleAuthStatus,
  GoogleContact,
  GoogleServicePermissions,
  GoogleTask,
  GoogleUserProfile,
  RightRailTab,
  WorkspaceSearchResult,
  WorkspaceSection,
} from '../../types/slate';
import { GoogleAccountManager } from '../../services/GoogleAccountManager';
import { GoogleApiManager } from '../../services/GoogleApiManager';
import { PermissionManager } from '../../services/PermissionManager';
import { SyncManager } from '../../services/SyncManager';

// Views
import { WorkspaceHome } from './WorkspaceHome';
import { WorkspaceMail } from './WorkspaceMail';
import { WorkspaceCalendar } from './WorkspaceCalendar';
import { WorkspaceDrive } from './WorkspaceDrive';
import { WorkspaceDocs } from './WorkspaceDocs';
import { WorkspaceSheets } from './WorkspaceSheets';
import { WorkspaceTasks } from './WorkspaceTasks';
import { WorkspaceContacts } from './WorkspaceContacts';
import { WorkspaceApis } from './WorkspaceApis';
import { WorkspacePermissionsDialog } from './WorkspacePermissionsDialog';
import { WorkspaceSettingsDialog } from './WorkspaceSettingsDialog';
import { WorkspaceGlobalSearch } from './WorkspaceGlobalSearch';
import { GoogleSetupWizard } from './GoogleSetupWizard';
import { WorkspaceMirrorInspector } from './WorkspaceMirrorInspector';
import { WorkspaceDisconnectModal } from './WorkspaceDisconnectModal';
import { GoogleExportStatusModal } from './GoogleExportStatusModal';
import { GoogleMirrorManager } from '../../services/GoogleMirrorManager';
import { GoogleSyncManager } from '../../services/GoogleSyncManager';
import { GoogleWorkspaceStore, WorkspaceStoreState } from '../../services/GoogleWorkspaceStore';
import { GoogleExportManager } from '../../services/GoogleExportManager';
import { buildRemoteDescriptor, SlateRemoteDescriptor } from '../../services/PreviewHandoff';
import { Database, WifiOff } from 'lucide-react';

export interface SlateWorkspaceAppProps {
  containerWidth?: number;
  containerHeight?: number;
  isFocused?: boolean;
  onSleep?: () => void;
  onWake?: () => void;
}

export const SlateWorkspaceApp: React.FC<SlateWorkspaceAppProps> = ({
  containerWidth: propWidth,
  containerHeight: propHeight,
  isFocused = true,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [measuredWidth, setMeasuredWidth] = useState<number>(propWidth || 1000);
  const [measuredHeight, setMeasuredHeight] = useState<number>(propHeight || 650);

  // Measure container dimensions dynamically with ResizeObserver
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          setMeasuredWidth(width);
          setMeasuredHeight(height);
        }
      }
    });

    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Update if props change
  useEffect(() => {
    if (propWidth && propWidth > 0) setMeasuredWidth(propWidth);
    if (propHeight && propHeight > 0) setMeasuredHeight(propHeight);
  }, [propWidth, propHeight]);

  // Responsive Layout Mode based purely on container dimensions:
  // Large: [Left Nav] [Main Workspace] [Detail Panel] [AI Rail]
  // Medium: [Left Nav] [Main Workspace] [AI Rail collapsed]
  // Small: [Icon Nav] [Main Workspace]
  const isLarge = measuredWidth >= 1150;
  const isMedium = measuredWidth >= 820 && measuredWidth < 1150;
  const isSmall = measuredWidth < 820;
  const isCompact = measuredWidth < 620;

  // Navigation & UI state
  const [currentSection, setCurrentSection] = useState<WorkspaceSection>('home');
  const [rightRailTab, setRightRailTab] = useState<RightRailTab>('calendar');
  const [isRightRailCollapsed, setIsRightRailCollapsed] = useState(isMedium || isSmall);
  const [isNavCollapsed, setIsNavCollapsed] = useState(isSmall);
  const [newMenuOpen, setNewMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  // Auto-collapse rails on window resize reflow
  useEffect(() => {
    if (isSmall) {
      setIsNavCollapsed(true);
      setIsRightRailCollapsed(true);
    } else if (isMedium) {
      setIsNavCollapsed(false);
      setIsRightRailCollapsed(true);
    } else if (isLarge) {
      setIsNavCollapsed(false);
      setIsRightRailCollapsed(false);
    }
  }, [isLarge, isMedium, isSmall]);

  // Search state
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<WorkspaceSearchResult[]>([]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Dialogs
  const [permissionsDialogOpen, setPermissionsDialogOpen] = useState(false);
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);
  const [connectDialogOpen, setConnectDialogOpen] = useState(false);
  const [setupWizardOpen, setSetupWizardOpen] = useState(false);
  const [mirrorInspectorOpen, setMirrorInspectorOpen] = useState(false);
  const [disconnectModalOpen, setDisconnectModalOpen] = useState(false);

  // Google Account & Integration Data
  const [authStatus, setAuthStatus] = useState<GoogleAuthStatus>('NOT_CONNECTED');
  const [userProfile, setUserProfile] = useState<GoogleUserProfile | null>(null);
  const [accountErrorMessage, setAccountErrorMessage] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);
  const [permissions, setPermissions] = useState<GoogleServicePermissions>(PermissionManager.getPermissions());

  // Data collections & Workspace Store state
  const [workspaceStore, setWorkspaceStore] = useState<WorkspaceStoreState>(GoogleWorkspaceStore.getState());
  const [emails, setEmails] = useState<EmailMessage[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [files, setFiles] = useState<DriveItem[]>([]);
  const [tasks, setTasks] = useState<GoogleTask[]>([]);
  const [contacts, setContacts] = useState<GoogleContact[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [offlineMode, setOfflineMode] = useState<boolean>(GoogleSyncManager.isOfflineMode());

  // Subscribe to GoogleWorkspaceStore, Account, Permissions, and Sync
  useEffect(() => {
    // Hydrate local mirror from IndexedDB
    GoogleMirrorManager.hydrateFromStore();

    const unsubStore = GoogleWorkspaceStore.subscribe((wsState) => {
      setWorkspaceStore(wsState);
      setEmails(wsState.services.gmail.items);
      setEvents(wsState.services.calendar.items);
      setFiles(wsState.services.drive.items);
      setTasks(wsState.services.tasks.items);
      setContacts(wsState.services.contacts.items);
      setIsSyncing(wsState.isGlobalSyncing);
      setIsOnline(wsState.isOnline);
      if (wsState.lastGlobalSyncTime) {
        setLastSyncTime(new Date(wsState.lastGlobalSyncTime).toLocaleTimeString());
      }
    });

    const unsubAccount = GoogleAccountManager.subscribe((accState) => {
      setAuthStatus(accState.status);
      setUserProfile(accState.profile);
      setIsDemoMode(accState.isDemoMode);
      setAccountErrorMessage(accState.errorMessage);
    });

    const unsubPerms = PermissionManager.subscribe((perms) => {
      setPermissions(perms);
    });

    const unsubSync = GoogleSyncManager.subscribe((syncState) => {
      setOfflineMode(syncState.offlineMode);
    });

    // Start background sync manager
    GoogleSyncManager.start();

    return () => {
      unsubStore();
      unsubAccount();
      unsubPerms();
      unsubSync();
      GoogleSyncManager.stop();
    };
  }, []);

  const filesRef = useRef<DriveItem[]>(files);
  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  // Listen for authorized Google Drive/Docs/Sheets preview & download proxy requests from Slate Workspace Pro
  useEffect(() => {
    const resolveDriveItem = (desc: SlateRemoteDescriptor): DriveItem => {
      const targetId = desc.providerFileId || desc.id;
      const existing = filesRef.current.find(
        (f) => f.id === targetId || f.providerFileId === targetId || f.id === desc.id
      );
      if (existing) {
        return {
          ...existing,
          accountId: existing.accountId ?? desc.accountId ?? null,
        };
      }
      const mime = (desc.mimeType || '').toLowerCase();
      let type: DriveItem['type'] = 'generic';
      if (mime === 'application/vnd.google-apps.document' || desc.sourceType === 'google-docs') type = 'doc';
      else if (mime === 'application/vnd.google-apps.spreadsheet' || desc.sourceType === 'google-sheets') type = 'sheet';
      else if (mime === 'application/vnd.google-apps.presentation' || desc.sourceType === 'google-slides') type = 'slide';
      else if (mime === 'application/pdf') type = 'pdf';
      else if (mime === 'application/vnd.google-apps.folder') type = 'folder';
      else if (mime.startsWith('image/')) type = 'image';
      return {
        id: targetId,
        provider: 'google-drive',
        providerFileId: targetId,
        accountId: desc.accountId ?? null,
        name: desc.name || 'Remote File',
        mimeType: desc.mimeType || 'application/octet-stream',
        type,
        owner: desc.owner || 'Me',
        modifiedTime: desc.modifiedAt ? new Date(desc.modifiedAt).toISOString() : new Date().toISOString(),
        size: desc.sizeLabel,
        webViewLink: desc.webViewLink,
        capabilities: desc.permissions,
      };
    };

    const replyToSource = (source: MessageEventSource | null, origin: string, payload: unknown) => {
      if (!source || typeof (source as Window).postMessage !== 'function') return;
      const targetOrigin = origin && origin !== 'null' ? origin : '*';
      try {
        (source as Window).postMessage(payload, { targetOrigin });
      } catch {
        try {
          (source as Window).postMessage(payload, '*');
        } catch {
          // Ignore postMessage failure
        }
      }
    };

    const onMessage = async (event: MessageEvent) => {
      if (!event.data || typeof event.data !== 'object') return;
      const sameOrigin = event.origin === window.location.origin || event.origin === 'null';
      const localOrigin = /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(event.origin);
      const runOrigin = /^https:\/\/[a-z0-9-]+\.run\.app$/i.test(event.origin);
      if (!sameOrigin && !localOrigin && !runOrigin) return;

      const msg = event.data as {
        type?: string;
        requestId?: string;
        descriptor?: SlateRemoteDescriptor;
      };
      if (!msg.descriptor || typeof msg.descriptor !== 'object') return;

      if (msg.type === 'SLATE_WORKSPACE_FETCH_PREVIEW') {
        const driveItem = resolveDriveItem(msg.descriptor);
        const result = await GoogleApiManager.fetchPreviewFileForDriveItem(driveItem);
        const updatedDescriptor = buildRemoteDescriptor(driveItem, msg.descriptor.sourceType, {
          remoteStatus: result.remoteStatus,
          remoteStatusMessage: result.message,
          file: result.file,
        });
        replyToSource(event.source, event.origin, {
          type: 'SLATE_WORKSPACE_PREVIEW_RESULT',
          requestId: msg.requestId,
          descriptor: updatedDescriptor,
          file: result.file,
        });
      } else if (msg.type === 'SLATE_WORKSPACE_DOWNLOAD_REMOTE') {
        const driveItem = resolveDriveItem(msg.descriptor);
        if (msg.descriptor.permissions?.canDownload === false || driveItem.capabilities?.canDownload === false) {
          replyToSource(event.source, event.origin, {
            type: 'SLATE_WORKSPACE_DOWNLOAD_RESULT',
            requestId: msg.requestId,
            ok: false,
            message: 'Download is restricted by file permissions.',
          });
          return;
        }
        try {
          const exportRes = await GoogleExportManager.exportFile(driveItem, undefined, 'desktop');
          replyToSource(event.source, event.origin, {
            type: 'SLATE_WORKSPACE_DOWNLOAD_RESULT',
            requestId: msg.requestId,
            ok: exportRes.success,
            message: exportRes.error || (exportRes.success ? `Downloaded ${exportRes.fileName}` : 'Remote download failed.'),
          });
        } catch (err: any) {
          replyToSource(event.source, event.origin, {
            type: 'SLATE_WORKSPACE_DOWNLOAD_RESULT',
            requestId: msg.requestId,
            ok: false,
            message: err instanceof Error ? err.message : String(err),
          });
        }
      }
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const loadWorkspaceData = async () => {
    await GoogleWorkspaceStore.syncAll(true);
  };

  useEffect(() => {
    loadWorkspaceData();
  }, [authStatus, isDemoMode]);

  // Unified Fast Cross-Service Search using GoogleMirrorManager
  useEffect(() => {
    if (!globalSearchQuery.trim()) {
      setSearchResults([]);
      setIsSearchOpen(false);
      return;
    }

    const { results } = GoogleMirrorManager.searchMirroredData(globalSearchQuery);
    setSearchResults(results);
    setIsSearchOpen(true);
  }, [globalSearchQuery]);

  const handleSelectSearchResult = (res: WorkspaceSearchResult) => {
    setCurrentSection(res.targetSection);
    setIsSearchOpen(false);
    setGlobalSearchQuery('');
  };

  const handleConnectGoogle = async () => {
    setConnectDialogOpen(false);
    await GoogleAccountManager.connectGoogleAccount();
    await loadWorkspaceData();
  };

  const handleDisconnectConfirm = async (purgeLocalMirror: boolean) => {
    setDisconnectModalOpen(false);
    setAccountMenuOpen(false);
    await GoogleSyncManager.handleAccountDisconnect(purgeLocalMirror);
    GoogleAccountManager.setDemoMode(true);
    await loadWorkspaceData();
  };

  return (
    <div
      ref={containerRef}
      id="slate-workspace-app"
      className="w-full h-full min-w-0 min-h-0 flex flex-col bg-[#111214] text-[#e2e2e6] font-sans select-none overflow-hidden relative"
      style={{
        width: '100%',
        height: '100%',
        minWidth: 0,
        minHeight: 0,
        overflow: 'hidden',
      }}
    >
      {/* ─────────────────────────────────────────────────────────────
          1. APPLICATION TOOLBAR (Directly at top edge of Slate content area)
          [☰] [S icon] Slate Workspace   [Search Google + Slate]   Status / Sync / Account
         ───────────────────────────────────────────────────────────── */}
      <header className="h-14 px-4 bg-[#1a1c1e] border-b border-[#444746] flex items-center justify-between gap-3 shrink-0 z-30">
        {/* Left: Navigation toggle & Application Branding */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => setIsNavCollapsed(!isNavCollapsed)}
            className="p-2 rounded-full text-[#c4c7c5] hover:text-white hover:bg-[#444746] transition cursor-pointer"
            title="Toggle navigation sidebar"
          >
            <Menu className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-[#a8c7fa] rounded-lg flex items-center justify-center text-[#062e6f] font-bold shadow-xs">
              S
            </div>
            {!isCompact && (
              <span className="text-sm font-semibold tracking-tight text-[#e2e2e6] whitespace-nowrap">
                Slate Workspace
              </span>
            )}
          </div>
        </div>

        {/* Center: Global Search Bar */}
        <div className="flex-1 max-w-xl mx-2 relative">
          <div className="relative flex items-center bg-[#282a2d] rounded-full px-3.5 py-1.5 border border-transparent focus-within:border-[#a8c7fa] focus-within:bg-[#1e1f21] transition shadow-xs">
            <Search className="w-3.5 h-3.5 text-[#c4c7c5] shrink-0" />
            <input
              type="text"
              value={globalSearchQuery}
              onChange={(e) => setGlobalSearchQuery(e.target.value)}
              placeholder="Search across Google + Slate"
              className="bg-transparent border-none outline-none ml-2.5 w-full text-xs text-[#e2e2e6] placeholder-[#c4c7c5]"
            />
          </div>

          <WorkspaceGlobalSearch
            isOpen={isSearchOpen}
            onClose={() => setIsSearchOpen(false)}
            results={searchResults}
            searchQuery={globalSearchQuery}
            onSelectResult={handleSelectSearchResult}
          />
        </div>

        {/* Right: Connection Status Badge, Sync, Permissions, Settings, Avatar */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Connection / Offline Status Badge */}
          {offlineMode ? (
            <button
              onClick={() => setSettingsDialogOpen(true)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-[#3e2c00] border border-[#664600] rounded-full text-[10px] uppercase font-bold text-[#ffdcb2] tracking-wider transition hover:bg-[#523b00] cursor-pointer"
              title="Offline Mode is active. Click to configure settings."
            >
              <WifiOff className="w-3 h-3 text-[#ffdcb2]" />
              Offline Mirror
            </button>
          ) : authStatus === 'CONNECTED' ? (
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-[#143823] border border-[#235835] rounded-full text-[10px] uppercase font-bold text-[#b4ff98] tracking-wider">
              <div className="w-1.5 h-1.5 bg-[#b4ff98] rounded-full" />
              Connected
            </div>
          ) : (
            <button
              onClick={() => setConnectDialogOpen(true)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-[#004a77] border border-[#00609b] text-[#c2e7ff] rounded-full text-xs font-semibold hover:bg-[#005a8f] transition cursor-pointer"
            >
              Connect Google
            </button>
          )}

          {/* Mirror & Capabilities Inspector Button */}
          <button
            id="btn-workspace-mirror-inspector"
            onClick={() => setMirrorInspectorOpen(true)}
            className="p-2 hover:bg-[#444746] rounded-full text-[#c4c7c5] hover:text-[#a8c7fa] transition cursor-pointer"
            title="Google Local Data Mirror & Capability Matrix"
          >
            <Database className="w-3.5 h-3.5 text-[#a8c7fa]" />
          </button>

          {/* Sync Button */}
          <button
            id="btn-workspace-sync"
            onClick={() => {
              if (offlineMode) {
                setSettingsDialogOpen(true);
              } else {
                GoogleWorkspaceStore.syncAll(true);
              }
            }}
            className={`p-2 hover:bg-[#444746] rounded-full transition cursor-pointer ${
              offlineMode
                ? 'text-[#ffdcb2]/60 hover:text-[#ffdcb2]'
                : isSyncing
                ? 'text-[#a8c7fa]'
                : 'text-[#c4c7c5] hover:text-white'
            }`}
            title={offlineMode ? 'Offline Mode Active (Sync Disabled) — Click to open Settings' : 'Synchronize Google data'}
          >
            {offlineMode ? (
              <WifiOff className="w-3.5 h-3.5" />
            ) : (
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            )}
          </button>

          {/* Permissions Button */}
          <button
            onClick={() => setPermissionsDialogOpen(true)}
            className="p-2 hover:bg-[#444746] rounded-full text-[#c4c7c5] hover:text-white transition cursor-pointer"
            title="Google API Permissions"
          >
            <Shield className="w-3.5 h-3.5" />
          </button>

          {/* Settings Button */}
          <button
            onClick={() => setSettingsDialogOpen(true)}
            className="p-2 hover:bg-[#444746] rounded-full text-[#c4c7c5] hover:text-white transition cursor-pointer"
            title="Workspace Settings"
          >
            <SettingsIcon className="w-3.5 h-3.5" />
          </button>

          {/* User Account Avatar Menu */}
          <div className="relative">
            <button
              onClick={() => setAccountMenuOpen(!accountMenuOpen)}
              className="w-7 h-7 rounded-full bg-[#3d3f43] border border-[#5f6368] overflow-hidden flex items-center justify-center cursor-pointer transition hover:border-[#a8c7fa]"
              title={userProfile?.name || 'Google Account'}
            >
              {userProfile?.picture ? (
                <img
                  src={userProfile.picture}
                  alt={userProfile.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-[#004a77] text-xs font-bold text-[#c2e7ff]">
                  {userProfile?.name ? userProfile.name.split(' ').map((n) => n[0]).join('').slice(0, 2) : 'G'}
                </div>
              )}
            </button>

            {/* Account Popover Menu */}
            {accountMenuOpen && (
              <div className="absolute right-0 top-9 w-64 rounded-3xl bg-[#1a1c1e] border border-[#444746] shadow-2xl p-4 z-50 animate-fade-in space-y-3">
                <div className="flex items-center gap-3 pb-3 border-b border-[#444746]">
                  {userProfile?.picture ? (
                    <img
                      src={userProfile.picture}
                      alt={userProfile.name}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover border border-[#5f6368]"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-[#004a77] flex items-center justify-center text-[#c2e7ff] font-bold text-sm">
                      {userProfile?.name ? userProfile.name[0] : 'G'}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">
                      {userProfile?.name || (authStatus === 'CONNECTED' ? 'Google User' : 'Not Signed In')}
                    </div>
                    <div className="text-[11px] text-[#c4c7c5] truncate">
                      {userProfile?.email || (authStatus === 'CONNECTED' ? 'Authenticated' : 'Sign in to access your Workspace')}
                    </div>
                  </div>
                </div>

                <div className="space-y-1 text-xs">
                  <button
                    onClick={() => {
                      setAccountMenuOpen(false);
                      setMirrorInspectorOpen(true);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[#c4c7c5] hover:bg-[#282a2d] hover:text-white transition cursor-pointer"
                  >
                    <Database className="w-3.5 h-3.5 text-[#a8c7fa]" />
                    Data Mirror & Capability Matrix
                  </button>

                  <button
                    onClick={() => {
                      setAccountMenuOpen(false);
                      setSetupWizardOpen(true);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[#c4c7c5] hover:bg-[#282a2d] hover:text-white transition cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#b4ff98]" />
                    Google Setup Hub & Guide
                  </button>

                  <button
                    onClick={() => {
                      setAccountMenuOpen(false);
                      setPermissionsDialogOpen(true);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[#c4c7c5] hover:bg-[#282a2d] hover:text-white transition cursor-pointer"
                  >
                    <Shield className="w-3.5 h-3.5 text-[#a8c7fa]" />
                    Manage Permissions
                  </button>

                  <button
                    onClick={() => {
                      setAccountMenuOpen(false);
                      setSettingsDialogOpen(true);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[#c4c7c5] hover:bg-[#282a2d] hover:text-white transition cursor-pointer"
                  >
                    <SettingsIcon className="w-3.5 h-3.5 text-[#c4c7c5]" />
                    Connection Settings
                  </button>

                  {!isDemoMode && authStatus === 'CONNECTED' ? (
                    <button
                      onClick={() => {
                        setAccountMenuOpen(false);
                        setDisconnectModalOpen(true);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[#ffb4ab] hover:bg-[#3f191b] transition cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Disconnect Account...
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setAccountMenuOpen(false);
                        setConnectDialogOpen(true);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[#a8c7fa] hover:bg-[#004a77]/30 font-semibold transition cursor-pointer"
                    >
                      <img
                        src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png"
                        alt="Google"
                        className="w-3.5 h-3.5 bg-white rounded-full p-0.5"
                      />
                      Connect Google Account
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Google Authentication Error / Notice Banner */}
      {accountErrorMessage && (
        <div className="bg-[#2c1a0e] border-b border-[#6e3900] px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#ffdcb2] animate-fade-in">
          <div className="flex items-start sm:items-center gap-2.5 min-w-0">
            <div className="p-1.5 rounded-lg bg-[#532b00] text-[#ffb77c] shrink-0 mt-0.5 sm:mt-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-white flex items-center gap-2 flex-wrap">
                <span>Google Sign-In Notice</span>
                <span className="text-[10px] font-normal text-[#ffb77c] bg-[#432300] px-2 py-0.2 rounded-full border border-[#6e3900]">
                  Development OAuth
                </span>
              </div>
              <p className="text-[11px] text-[#ffdcb2]/90 mt-0.5 leading-relaxed">
                {accountErrorMessage.includes('Google hasn\'t verified') || accountErrorMessage.includes('popup was closed') ? (
                  <span>
                    When the Google prompt opens, click <strong className="text-white underline">Advanced</strong> (bottom-left) → <strong className="text-white underline">Go to app (unsafe)</strong> → <strong className="text-white">Continue</strong> to approve scopes.
                  </span>
                ) : (
                  accountErrorMessage
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            <button
              onClick={handleConnectGoogle}
              className="px-3 py-1.5 rounded-full bg-[#ffb77c] hover:bg-[#ffdcb2] text-[#2c1a0e] text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <RefreshCw className="w-3 h-3" />
              Try Again
            </button>
            <button
              onClick={() => setSetupWizardOpen(true)}
              className="px-3 py-1.5 rounded-full bg-[#432300] hover:bg-[#5a3000] text-[#ffdcb2] border border-[#6e3900] text-xs font-medium transition cursor-pointer"
            >
              Setup Guide
            </button>
            <button
              onClick={() => GoogleAccountManager.clearError()}
              className="p-1.5 rounded-full hover:bg-[#532b00] text-[#ffb77c] transition cursor-pointer"
              title="Dismiss notice"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Offline / Mirror Status Banner */}
      {!isOnline && (
        <div className="bg-[#3f191b] border-b border-[#602528] px-4 py-1.5 flex items-center justify-between text-xs text-[#ffb4ab]">
          <div className="flex items-center gap-2">
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span className="font-semibold">OFFLINE — OPERATING ON LOCAL DATA MIRROR</span>
            {lastSyncTime && (
              <span className="text-[#e2e2e6] text-[11px]">
                (Last synced with Google at {lastSyncTime})
              </span>
            )}
          </div>
          <button
            onClick={() => setMirrorInspectorOpen(true)}
            className="text-[10px] font-bold underline cursor-pointer hover:text-white"
          >
            Inspect Mirrored Cache
          </button>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          2. MAIN BODY (Left Nav + Center Workspace + Right Utility Rail)
         ───────────────────────────────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Navigation Rail */}
        <aside
          className={`border-r border-[#444746] bg-[#1a1c1e] flex flex-col justify-between shrink-0 transition-all duration-200 z-20 ${
            isNavCollapsed ? 'w-16 p-2' : 'w-60 p-3.5'
          }`}
        >
          <div className="space-y-3">
            {/* NEW Button */}
            <div className="relative">
              <button
                id="btn-workspace-new"
                onClick={() => setNewMenuOpen(!newMenuOpen)}
                className={`w-full bg-[#d3e3fd] text-[#041e49] rounded-2xl flex items-center justify-center gap-2.5 font-bold shadow-md hover:bg-[#c2d7f7] transition-all cursor-pointer ${
                  isNavCollapsed ? 'py-3 px-2' : 'py-3.5 px-4'
                }`}
              >
                <Plus className="w-4 h-4 shrink-0 text-[#041e49]" />
                {!isNavCollapsed && <span className="tracking-wide text-xs">NEW</span>}
                {!isNavCollapsed && <ChevronDown className="w-3 h-3 opacity-70 ml-auto" />}
              </button>

              {newMenuOpen && (
                <div className="absolute top-14 left-0 w-48 rounded-2xl bg-[#1a1c1e] border border-[#444746] shadow-2xl p-2 z-50 space-y-1 text-xs animate-fade-in">
                  <button
                    onClick={() => {
                      setNewMenuOpen(false);
                      setCurrentSection('mail');
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[#c4c7c5] hover:bg-[#282a2d] hover:text-white transition cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#f28b82]" />
                    New Email
                  </button>
                  <button
                    onClick={() => {
                      setNewMenuOpen(false);
                      setCurrentSection('docs');
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[#c4c7c5] hover:bg-[#282a2d] hover:text-white transition cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#8ab4f8]" />
                    New Document
                  </button>
                  <button
                    onClick={() => {
                      setNewMenuOpen(false);
                      setCurrentSection('sheets');
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[#c4c7c5] hover:bg-[#282a2d] hover:text-white transition cursor-pointer"
                  >
                    <Table className="w-3.5 h-3.5 text-[#81c995]" />
                    New Spreadsheet
                  </button>
                  <button
                    onClick={() => {
                      setNewMenuOpen(false);
                      setCurrentSection('calendar');
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[#c4c7c5] hover:bg-[#282a2d] hover:text-white transition cursor-pointer"
                  >
                    <CalendarIcon className="w-3.5 h-3.5 text-[#8ab4f8]" />
                    New Event
                  </button>
                  <button
                    onClick={() => {
                      setNewMenuOpen(false);
                      setCurrentSection('tasks');
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[#c4c7c5] hover:bg-[#282a2d] hover:text-white transition cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#fdd663]" />
                    New Task
                  </button>
                </div>
              )}
            </div>

            {/* Navigation Rail Items */}
            <nav className="flex flex-col gap-1">
              {[
                { id: 'home', label: 'Home', icon: Home },
                {
                  id: 'mail',
                  label: 'Mail',
                  icon: Mail,
                  badge: emails.filter((m) => !m.isRead).length,
                },
                { id: 'calendar', label: 'Calendar', icon: CalendarIcon },
                { id: 'drive', label: 'Drive', icon: FolderOpen },
                { id: 'docs', label: 'Docs', icon: FileText },
                { id: 'sheets', label: 'Sheets', icon: Table },
                {
                  id: 'tasks',
                  label: 'Tasks',
                  icon: CheckCircle2,
                  badge: tasks.filter((t) => !t.completed).length,
                },
                { id: 'contacts', label: 'Contacts', icon: Users },
                { id: 'apis', label: 'APIs & Services', icon: Zap },
              ].map((item) => {
                const Icon = item.icon;
                const isActive = currentSection === item.id;

                return (
                  <div
                    key={item.id}
                    id={`nav-${item.id}`}
                    onClick={() => setCurrentSection(item.id as WorkspaceSection)}
                    className={`flex items-center gap-3 px-3.5 py-2 rounded-full cursor-pointer transition text-xs font-semibold ${
                      isActive
                        ? 'bg-[#004a77] text-[#c2e7ff]'
                        : 'text-[#c4c7c5] hover:bg-[#282a2d] hover:text-[#e2e2e6]'
                    } ${isNavCollapsed ? 'justify-center px-2' : ''}`}
                    title={item.label}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {!isNavCollapsed && <span>{item.label}</span>}
                    {!isNavCollapsed && item.badge && item.badge > 0 ? (
                      <span className="ml-auto px-2 py-0.5 rounded-full text-[10px] bg-[#a8c7fa] text-[#041e49] font-bold">
                        {item.badge}
                      </span>
                    ) : null}
                  </div>
                );
              })}
            </nav>
          </div>

          {/* Bottom Account & Storage Card */}
          {!isNavCollapsed && (
            <div className="mt-auto p-3.5 bg-[#282a2d] rounded-2xl border border-[#444746] space-y-2">
              <div className="flex items-center gap-2.5 mb-1.5">
                <div className="w-7 h-7 rounded-full bg-[#004a77] flex items-center justify-center text-[#c2e7ff] text-xs font-bold shrink-0">
                  {userProfile?.name ? userProfile.name[0] : 'JD'}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-white truncate">
                    {userProfile?.name || 'Jordan Doe'}
                  </p>
                  <p className="text-[10px] text-[#c4c7c5] truncate">
                    {userProfile?.email || 'jordan@gmail.com'}
                  </p>
                </div>
              </div>
              <div className="h-1.5 w-full bg-[#111214] rounded-full overflow-hidden mb-1">
                <div className="bg-[#a8c7fa] h-full w-2/3 rounded-full" />
              </div>
              <p className="text-[10px] text-[#c4c7c5]">10.2 GB of 15 GB used</p>
            </div>
          )}
        </aside>

        {/* Center: Main Workspace Shell */}
        <main className="flex-1 overflow-hidden bg-[#111214] relative">
          {currentSection === 'home' && (
            <WorkspaceHome
              authStatus={authStatus}
              userProfile={userProfile}
              isDemoMode={isDemoMode}
              emails={emails}
              events={events}
              files={files}
              tasks={tasks}
              onNavigate={setCurrentSection}
              onOpenConnectDialog={() => setConnectDialogOpen(true)}
              onSync={loadWorkspaceData}
              onOpenNewCompose={() => setCurrentSection('mail')}
            />
          )}
          {currentSection === 'mail' && (
            <WorkspaceMail
              emails={emails}
              isDemoMode={isDemoMode}
              onRefresh={loadWorkspaceData}
              permissions={permissions}
              onOpenSetupGuide={() => setSetupWizardOpen(true)}
              serviceError={workspaceStore.services.gmail.error}
              isSyncing={workspaceStore.services.gmail.isSyncing || isSyncing}
            />
          )}
          {currentSection === 'calendar' && (
            <WorkspaceCalendar
              events={events}
              isDemoMode={isDemoMode}
              onRefresh={loadWorkspaceData}
              permissions={permissions}
              onOpenSetupGuide={() => setSetupWizardOpen(true)}
              serviceError={workspaceStore.services.calendar.error}
              isSyncing={workspaceStore.services.calendar.isSyncing || isSyncing}
            />
          )}
          {currentSection === 'drive' && (
            <WorkspaceDrive
              files={files}
              isDemoMode={isDemoMode}
              onRefresh={loadWorkspaceData}
              permissions={permissions}
              onOpenSetupGuide={() => setSetupWizardOpen(true)}
              serviceError={workspaceStore.services.drive.error}
              isSyncing={workspaceStore.services.drive.isSyncing || isSyncing}
              onNavigateToDoc={() => setCurrentSection('docs')}
              onNavigateToSheet={() => setCurrentSection('sheets')}
            />
          )}
          {currentSection === 'docs' && (
            <WorkspaceDocs
              files={files}
              isDemoMode={isDemoMode}
              permissions={permissions}
              onOpenSetupGuide={() => setSetupWizardOpen(true)}
              onRefresh={loadWorkspaceData}
              serviceError={workspaceStore.services.docs.error}
              isSyncing={workspaceStore.services.docs.isSyncing || isSyncing}
            />
          )}
          {currentSection === 'sheets' && (
            <WorkspaceSheets
              files={files}
              isDemoMode={isDemoMode}
              onRefresh={loadWorkspaceData}
              serviceError={workspaceStore.services.sheets.error}
              isSyncing={workspaceStore.services.sheets.isSyncing || isSyncing}
            />
          )}
          {currentSection === 'tasks' && (
            <WorkspaceTasks
              tasks={tasks}
              isDemoMode={isDemoMode}
              onRefresh={loadWorkspaceData}
              permissions={permissions}
              onOpenSetupGuide={() => setSetupWizardOpen(true)}
              serviceError={workspaceStore.services.tasks.error}
              isSyncing={workspaceStore.services.tasks.isSyncing || isSyncing}
            />
          )}
          {currentSection === 'contacts' && (
            <WorkspaceContacts
              contacts={contacts}
              isDemoMode={isDemoMode}
              onRefresh={loadWorkspaceData}
              permissions={permissions}
              onOpenSetupGuide={() => setSetupWizardOpen(true)}
              serviceError={workspaceStore.services.contacts.error}
              isSyncing={workspaceStore.services.contacts.isSyncing || isSyncing}
              onEmailContact={() => {
                setCurrentSection('mail');
              }}
            />
          )}
          {currentSection === 'apis' && (
            <WorkspaceApis
              authStatus={authStatus}
              isDemoMode={isDemoMode}
              onOpenSetupGuide={() => setSetupWizardOpen(true)}
              onRefresh={loadWorkspaceData}
            />
          )}
        </main>

        {/* Right: Bento Collapsible Utility Rail (Only displayed if not compact) */}
        {!isCompact && (
          <aside
            className={`border-l border-[#444746] bg-[#1a1c1e] flex flex-col shrink-0 transition-all duration-200 z-20 ${
              isRightRailCollapsed ? 'w-14' : 'w-76'
            }`}
          >
            {/* Rail Header / Icon Strip */}
            <div className="p-2 border-b border-[#444746] flex items-center justify-between gap-1 bg-[#1a1c1e]">
              <div className="flex items-center gap-1">
                {[
                  { id: 'calendar', title: 'Calendar', icon: CalendarIcon },
                  { id: 'tasks', title: 'Tasks', icon: CheckCircle2 },
                  { id: 'contacts', title: 'Contacts', icon: Users },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const isSelected = rightRailTab === tab.id && !isRightRailCollapsed;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setRightRailTab(tab.id as RightRailTab);
                        setIsRightRailCollapsed(false);
                      }}
                      className={`p-2 rounded-xl transition cursor-pointer ${
                        isSelected
                          ? 'bg-[#004a77] text-[#c2e7ff] shadow-xs'
                          : 'text-[#c4c7c5] hover:text-[#e2e2e6] hover:bg-[#282a2d]'
                      }`}
                      title={tab.title}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => setIsRightRailCollapsed(!isRightRailCollapsed)}
                className="p-1.5 rounded-lg text-[#c4c7c5] hover:text-white hover:bg-[#282a2d] transition cursor-pointer"
                title={isRightRailCollapsed ? 'Expand rail' : 'Collapse rail'}
              >
                {isRightRailCollapsed ? <PanelRightOpen className="w-3.5 h-3.5" /> : <PanelRightClose className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Rail Content Pane */}
            {!isRightRailCollapsed && (
              <div className="flex-1 overflow-hidden bg-[#1a1c1e]">
                {rightRailTab === 'calendar' && (
                  <div className="h-full flex flex-col p-4 overflow-y-auto space-y-3">
                    <div className="text-xs font-semibold text-[#c4c7c5] uppercase tracking-wider flex items-center gap-1.5">
                      <CalendarIcon className="w-3.5 h-3.5 text-[#a8c7fa]" />
                      <span>Quick Agenda ({events.length})</span>
                    </div>
                    <div className="space-y-2">
                      {events.map((ev) => (
                        <div key={ev.id} className="p-3 rounded-2xl bg-[#282a2d] border border-[#444746] text-xs">
                          <div className="font-semibold text-white truncate">{ev.title}</div>
                          <div className="text-[11px] text-[#c4c7c5] mt-0.5">
                            {new Date(ev.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {rightRailTab === 'tasks' && (
                  <div className="h-full flex flex-col p-4 overflow-y-auto space-y-3">
                    <div className="text-xs font-semibold text-[#c4c7c5] uppercase tracking-wider flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#a8c7fa]" />
                      <span>Quick Tasks ({tasks.filter((t) => !t.completed).length})</span>
                    </div>
                    <div className="space-y-2">
                      {tasks.slice(0, 6).map((t) => (
                        <div key={t.id} className="p-3 rounded-2xl bg-[#282a2d] border border-[#444746] text-xs flex items-center gap-2.5">
                          <span className={`w-2 h-2 rounded-full ${t.completed ? 'bg-[#b4ff98]' : 'bg-[#ffd27a]'}`} />
                          <span className={`truncate ${t.completed ? 'line-through text-[#8e918f]' : 'text-[#e2e2e6]'}`}>
                            {t.title}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {rightRailTab === 'contacts' && (
                  <div className="h-full flex flex-col p-4 overflow-y-auto space-y-3">
                    <div className="text-xs font-semibold text-[#c4c7c5] uppercase tracking-wider flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#a8c7fa]" />
                      <span>People Directory ({contacts.length})</span>
                    </div>
                    <div className="space-y-2">
                      {contacts.slice(0, 5).map((c) => (
                        <div key={c.id} className="p-3 rounded-2xl bg-[#282a2d] border border-[#444746] text-xs flex items-center gap-3">
                          <div className="w-7 h-7 rounded-full bg-[#004a77] text-[#c2e7ff] flex items-center justify-center text-[10px] font-bold">
                            {c.name[0]}
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-white truncate">{c.name}</div>
                            <div className="text-[10px] text-[#c4c7c5] truncate">{c.email}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </aside>
        )}
      </div>

      {/* ─────────────────────────────────────────────────────────────
          3. MODALS & DIALOGS
         ───────────────────────────────────────────────────────────── */}
      {/* Connect Google Account Modal */}
      {connectDialogOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-md rounded-3xl bg-[#1a1c1e] border border-[#444746] shadow-2xl p-6 space-y-5 text-[#e2e2e6]">
            <div className="flex items-center gap-3">
              <img
                src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png"
                alt="Google"
                className="w-10 h-10 bg-white rounded-2xl p-1.5 shadow-md"
              />
              <div>
                <h3 className="text-base font-semibold text-white">Connect Personal Google Account</h3>
                <p className="text-xs text-[#c4c7c5]">Google OAuth 2.0 Identity Services</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#282a2d] border border-[#444746] space-y-2 text-xs text-[#e2e2e6]">
              <div className="font-semibold text-white flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#b4ff98]" />
                Security & Privacy Architecture
              </div>
              <ul className="space-y-1.5 text-[11px] text-[#c4c7c5] list-disc list-inside">
                <li>Opens Google&apos;s real authorization window.</li>
                <li>Uses your normal personal Gmail/Google account.</li>
                <li>Google securely handles your password entry.</li>
                <li>Tokens are stored securely in session state.</li>
                <li>Never stores or transmits your Google password.</li>
              </ul>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConnectDialogOpen(false)}
                className="px-4 py-2 rounded-full text-xs text-[#c4c7c5] hover:text-white hover:bg-[#444746] transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                id="btn-confirm-connect-google"
                onClick={handleConnectGoogle}
                className="flex items-center gap-2 px-5 py-2 rounded-full bg-[#d3e3fd] hover:bg-[#c2d7f7] text-[#041e49] text-xs font-semibold shadow-lg transition cursor-pointer"
              >
                <img
                  src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png"
                  alt="Google"
                  className="w-4 h-4 bg-white rounded-full p-0.5"
                />
                Continue with Google
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Permissions Dialog */}
      {permissionsDialogOpen && (
        <WorkspacePermissionsDialog
          isOpen={permissionsDialogOpen}
          onClose={() => setPermissionsDialogOpen(false)}
          permissions={permissions}
          onRequestPermission={async (service) => {
            await PermissionManager.requestServicePermission(service);
          }}
        />
      )}

      {/* Settings Dialog */}
      {settingsDialogOpen && (
        <WorkspaceSettingsDialog
          isOpen={settingsDialogOpen}
          onClose={() => setSettingsDialogOpen(false)}
          authStatus={authStatus}
          userProfile={userProfile}
          isDemoMode={isDemoMode}
          onToggleDemoMode={(active) => {
            GoogleAccountManager.setDemoMode(active);
          }}
          onDisconnect={() => {
            setSettingsDialogOpen(false);
            setDisconnectModalOpen(true);
          }}
          onConnect={() => {
            setSettingsDialogOpen(false);
            setConnectDialogOpen(true);
          }}
          onOpenMirrorInspector={() => {
            setSettingsDialogOpen(false);
            setMirrorInspectorOpen(true);
          }}
        />
      )}

      {/* Google Mirror Inspector & Capability Matrix Modal */}
      {mirrorInspectorOpen && (
        <WorkspaceMirrorInspector
          isOpen={mirrorInspectorOpen}
          onClose={() => setMirrorInspectorOpen(false)}
          isDemoMode={isDemoMode}
        />
      )}

      {/* Account Disconnect Modal (Keep Mirror vs Purge) */}
      {disconnectModalOpen && (
        <WorkspaceDisconnectModal
          isOpen={disconnectModalOpen}
          onClose={() => setDisconnectModalOpen(false)}
          onConfirmDisconnect={handleDisconnectConfirm}
          userEmail={userProfile?.email}
        />
      )}

      {/* Google Setup Wizard & Integration Hub */}
      {setupWizardOpen && (
        <GoogleSetupWizard onClose={() => setSetupWizardOpen(false)} />
      )}

      {/* Google File Export & Desktop Bridge Status Dock */}
      <GoogleExportStatusModal />
    </div>
  );
};

// Programmatic mounting helpers adhering to Slate's App architecture
export function createSlateWorkspaceApp(props?: SlateWorkspaceAppProps): React.ReactElement {
  return <SlateWorkspaceApp {...props} />;
}

export function mountSlateWorkspace(
  container: HTMLElement,
  props?: SlateWorkspaceAppProps
): { unmount: () => void } {
  import('react-dom/client').then(({ createRoot }) => {
    const root = createRoot(container);
    root.render(<SlateWorkspaceApp {...props} />);
    return {
      unmount: () => root.unmount(),
    };
  });
  return {
    unmount: () => {},
  };
}
