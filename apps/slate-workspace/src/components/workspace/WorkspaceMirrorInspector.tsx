/**
 * WorkspaceMirrorInspector.tsx
 * Comprehensive Google Data Mirror Inspector, Capability Matrix, Sync Modes,
 * and AI Data Broker permission controller.
 */

import React, { useState, useEffect } from 'react';
import {
  Database,
  Layers,
  RefreshCw,
  HardDrive,
  ShieldCheck,
  Zap,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  Search,
  ExternalLink,
  Trash2,
  Filter,
  Sliders,
  ChevronRight,
  Info,
  Lock,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { GoogleMirrorManager } from '../../services/GoogleMirrorManager';
import { GoogleSyncManager, SyncMode } from '../../services/GoogleSyncManager';
import { GoogleChangeTracker, ServiceTrackInfo } from '../../services/GoogleChangeTracker';
import { PermissionManager, SERVICE_METADATA } from '../../services/PermissionManager';
import { GoogleServiceId } from '../../types/slate';
import { MirrorStorageUsage } from '../../services/GoogleLocalStore';

interface ServiceCapabilityItem {
  service: string;
  classification:
    | 'FULL MIRROR POSSIBLE'
    | 'PARTIAL MIRROR POSSIBLE'
    | 'METADATA ONLY'
    | 'NO SUPPORTED API'
    | 'WORKSPACE-ONLY / ENTERPRISE RESTRICTION'
    | 'SPECIAL APPROVAL REQUIRED';
  supportedData: string;
  changeTracking: string;
  notes: string;
}

const CAPABILITY_MATRIX: ServiceCapabilityItem[] = [
  {
    service: 'Gmail',
    classification: 'FULL MIRROR POSSIBLE',
    supportedData: 'Messages, threads, labels, subjects, senders, recipients, timestamps, snippets, read/star state, draft metadata. Full body on demand.',
    changeTracking: 'Gmail Users.history.list via historyId for delta sync.',
    notes: 'Restricted OAuth scope; in production requires CASA Tier 2 verification. Attachments mirrored lazily.',
  },
  {
    service: 'Google Calendar',
    classification: 'FULL MIRROR POSSIBLE',
    supportedData: 'All primary & secondary calendars, events, start/end dates, recurrence, attendees, Meet links, descriptions, reminders.',
    changeTracking: 'Calendar events.list with syncToken incremental delta sync.',
    notes: 'Highly responsive incremental syncing with official Google sync tokens.',
  },
  {
    service: 'Google Drive',
    classification: 'PARTIAL MIRROR POSSIBLE',
    supportedData: 'File metadata, MIME types, folders, parents, owners, modified times, stars, web links, thumbnails.',
    changeTracking: 'Drive changes.list with startPageToken delta tracking.',
    notes: 'Default metadata mirror to avoid disk exhaustion. Binary file contents downloaded lazily on demand.',
  },
  {
    service: 'Google Docs',
    classification: 'PARTIAL MIRROR POSSIBLE',
    supportedData: 'Document structural elements, headings, paragraphs, bullet lists, inline text, revisions.',
    changeTracking: 'Docs API documents.get or Drive change notifications.',
    notes: 'Export format or structured AST parsing available.',
  },
  {
    service: 'Google Sheets',
    classification: 'PARTIAL MIRROR POSSIBLE',
    supportedData: 'Spreadsheet metadata, sheet tab names, grid dimensions, bounded cell values (A1 notation).',
    changeTracking: 'Drive modifiedTime change detection.',
    notes: 'Syncs bounded cell ranges; avoids full copy of giant multi-gigabyte sheets.',
  },
  {
    service: 'Google Slides',
    classification: 'PARTIAL MIRROR POSSIBLE',
    supportedData: 'Presentation metadata, slide hierarchy, page elements, text frames, shape layout.',
    changeTracking: 'Drive modifiedTime change detection.',
    notes: 'Read structural presentation hierarchy.',
  },
  {
    service: 'Google Tasks',
    classification: 'FULL MIRROR POSSIBLE',
    supportedData: 'Task lists, tasks, titles, notes, due dates, completion state, parent-child hierarchies.',
    changeTracking: 'Tasks tasks.list with updatedMin query parameters.',
    notes: 'Complete bidirectional mirror possible.',
  },
  {
    service: 'Google Contacts / People',
    classification: 'FULL MIRROR POSSIBLE',
    supportedData: 'Names, email addresses, phone numbers, avatars, job titles, organizations, notes.',
    changeTracking: 'People API people.connections.list with syncToken.',
    notes: 'Personal contacts sync cleanly. Does not assume domain Workspace directory for consumer accounts.',
  },
  {
    service: 'Google Keep',
    classification: 'WORKSPACE-ONLY / ENTERPRISE RESTRICTION',
    supportedData: 'Enterprise Workspace domain notes via Google Cloud service accounts.',
    changeTracking: 'Keep API batch requests.',
    notes: 'Google Keep API is restricted to Workspace domain enterprise accounts; personal consumer @gmail accounts have no official REST API.',
  },
  {
    service: 'Google Photos',
    classification: 'SPECIAL APPROVAL REQUIRED',
    supportedData: 'App-created albums and user-selected photo picker sessions.',
    changeTracking: 'Photos Library picker sessions.',
    notes: 'Google deprecated general library read access in March 2025; general full library mirroring is no longer permitted for 3rd-party apps.',
  },
  {
    service: 'YouTube Account Data',
    classification: 'PARTIAL MIRROR POSSIBLE',
    supportedData: 'User channel metadata, playlists, subscriptions, liked video list.',
    changeTracking: 'YouTube Data API v3 polling.',
    notes: 'High quota cost per request (100 units/search). Recommended for on-demand fetch only.',
  },
  {
    service: 'Google Maps / Saved Places',
    classification: 'NO SUPPORTED API',
    supportedData: 'No public user data API for personal starred/saved places.',
    changeTracking: 'None.',
    notes: 'Google Maps Platform APIs offer geocoding and search, but private personal starred maps lists are not exposed via REST API.',
  },
  {
    service: 'Google Chrome Bookmarks/History',
    classification: 'NO SUPPORTED API',
    supportedData: 'No external REST API for cloud Chrome sync data.',
    changeTracking: 'None.',
    notes: 'Chrome Sync is guarded within browser internals and does not expose a consumer web API.',
  },
  {
    service: 'Google Chat',
    classification: 'WORKSPACE-ONLY / ENTERPRISE RESTRICTION',
    supportedData: 'Workspace domain chat spaces and direct messages.',
    changeTracking: 'Chat API webhooks / pubsub.',
    notes: 'Google Chat API requires a Google Workspace organization account and is not accessible to personal @gmail.com accounts.',
  },
];

export interface WorkspaceMirrorInspectorProps {
  isOpen?: boolean;
  onClose: () => void;
  isDemoMode?: boolean;
}

export const WorkspaceMirrorInspector: React.FC<WorkspaceMirrorInspectorProps> = ({
  isOpen = true,
  onClose,
  isDemoMode,
}) => {
  const [activeTab, setActiveTab] = useState<'inspector' | 'matrix' | 'sync'>('inspector');
  const [trackInfo, setTrackInfo] = useState<Record<GoogleServiceId, ServiceTrackInfo>>(
    GoogleChangeTracker.getAllServiceInfo()
  );
  const [storageUsage, setStorageUsage] = useState<MirrorStorageUsage | null>(null);
  const [syncConfig, setSyncConfig] = useState(GoogleSyncManager.getConfig());
  const [offlineMode, setOfflineMode] = useState<boolean>(GoogleSyncManager.isOfflineMode());
  const [isManualSyncing, setIsManualSyncing] = useState(false);
  const [matrixFilter, setMatrixFilter] = useState<string>('all');

  useEffect(() => {
    if (!isOpen) return;

    const unsubTracker = GoogleChangeTracker.subscribe((info) => {
      setTrackInfo({ ...info });
    });

    const unsubSync = GoogleSyncManager.subscribe((syncState) => {
      setOfflineMode(syncState.offlineMode);
      setSyncConfig(GoogleSyncManager.getConfig());
    });

    const loadStorage = async () => {
      const usage = await GoogleMirrorManager.getStorageUsage();
      setStorageUsage(usage);
    };

    loadStorage();
    const interval = setInterval(loadStorage, 5000);

    return () => {
      unsubTracker();
      unsubSync();
      clearInterval(interval);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleToggleOfflineMode = () => {
    const nextVal = !offlineMode;
    setOfflineMode(nextVal);
    GoogleSyncManager.setOfflineMode(nextVal);
  };

  const handleTriggerSync = async () => {
    if (offlineMode) return;
    setIsManualSyncing(true);
    try {
      await GoogleSyncManager.triggerIncrementalSync();
      const usage = await GoogleMirrorManager.getStorageUsage();
      setStorageUsage(usage);
    } finally {
      setIsManualSyncing(false);
    }
  };

  const handleUpdateSyncMode = (mode: SyncMode) => {
    const updated = { ...syncConfig, mode };
    setSyncConfig(updated);
    GoogleSyncManager.saveConfig(updated);
  };

  const getClassificationBadge = (cls: ServiceCapabilityItem['classification']) => {
    switch (cls) {
      case 'FULL MIRROR POSSIBLE':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#143823] text-[#b4ff98] border border-[#235835]">
            FULL MIRROR POSSIBLE
          </span>
        );
      case 'PARTIAL MIRROR POSSIBLE':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#293042] text-[#a8c7fa] border border-[#3c4760]">
            PARTIAL MIRROR POSSIBLE
          </span>
        );
      case 'METADATA ONLY':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#332c1e] text-[#ffe088] border border-[#4d4029]">
            METADATA ONLY
          </span>
        );
      case 'WORKSPACE-ONLY / ENTERPRISE RESTRICTION':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#34243b] text-[#f2b8b5] border border-[#4d3257]">
            WORKSPACE ONLY
          </span>
        );
      case 'SPECIAL APPROVAL REQUIRED':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#3d2325] text-[#ffb4ab] border border-[#593033]">
            SPECIAL APPROVAL
          </span>
        );
      case 'NO SUPPORTED API':
      default:
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#282a2d] text-[#8e918f] border border-[#444746]">
            NO SUPPORTED API
          </span>
        );
    }
  };

  return (
    <div
      id="workspace-mirror-inspector-dialog"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-fade-in"
    >
      <div className="w-full max-w-4xl max-h-[90vh] bg-[#1a1c1e] border border-[#444746] rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-[#444746] bg-[#1e2022] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#a8c7fa]/15 text-[#a8c7fa]">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Google Data Mirror & Capability Engine
                <span className="px-2 py-0.5 rounded-full bg-[#282a2d] text-[#a8c7fa] text-[10px] font-mono border border-[#444746]">
                  v2.4 Live
                </span>
              </h2>
              <p className="text-xs text-[#c4c7c5]">
                Local IndexedDB Structured Mirror • Real-time Change Tracking • REST API Engine
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleTriggerSync}
              disabled={isManualSyncing}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#282a2d] hover:bg-[#333538] text-white text-xs font-semibold border border-[#444746] transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#a8c7fa] ${isManualSyncing ? 'animate-spin' : ''}`} />
              {isManualSyncing ? 'Syncing...' : 'Sync Now'}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-[#c4c7c5] hover:text-white hover:bg-[#444746] transition cursor-pointer"
            >
              <span className="text-lg font-bold px-1">✕</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="px-5 border-b border-[#444746] bg-[#141517] flex gap-2">
          <button
            onClick={() => setActiveTab('inspector')}
            className={`py-3 px-4 text-xs font-bold border-b-2 transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'inspector'
                ? 'border-[#a8c7fa] text-[#a8c7fa]'
                : 'border-transparent text-[#c4c7c5] hover:text-white'
            }`}
          >
            <HardDrive className="w-4 h-4" />
            Mirror Inspector & Stats
          </button>

          <button
            onClick={() => setActiveTab('matrix')}
            className={`py-3 px-4 text-xs font-bold border-b-2 transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'matrix'
                ? 'border-[#a8c7fa] text-[#a8c7fa]'
                : 'border-transparent text-[#c4c7c5] hover:text-white'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            API Capability Matrix (14 Services)
          </button>

          <button
            onClick={() => setActiveTab('sync')}
            className={`py-3 px-4 text-xs font-bold border-b-2 transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'sync'
                ? 'border-[#a8c7fa] text-[#a8c7fa]'
                : 'border-transparent text-[#c4c7c5] hover:text-white'
            }`}
          >
            <Sliders className="w-4 h-4" />
            Sync Modes & Rules
          </button>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs text-[#e2e2e6]">
          {/* TAB 1: MIRROR INSPECTOR */}
          {activeTab === 'inspector' && (
            <div className="space-y-6 animate-fade-in">
              {/* Storage Overview Bar */}
              <div className="p-5 rounded-2xl bg-[#282a2d] border border-[#444746] flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-[#a8c7fa]/10 text-[#a8c7fa]">
                    <Database className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">Local IndexedDB Mirror Cache</div>
                    <div className="text-[11px] text-[#c4c7c5]">
                      Database: <span className="font-mono text-[#a8c7fa]">slate_google_mirror_db</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div>
                    <div className="text-[10px] text-[#8e918f] uppercase font-bold tracking-wider">Local Storage Used</div>
                    <div className="text-base font-bold text-[#b4ff98] font-mono">
                      {storageUsage?.totalFormatted || 'Calculating...'}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#8e918f] uppercase font-bold tracking-wider">Quota State</div>
                    <div className="text-xs font-bold text-[#c4c7c5]">
                      {GoogleSyncManager.getQuotaStats().usedUnitsToday} / {GoogleSyncManager.getQuotaStats().maxDailyUnits.toLocaleString()} units
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#8e918f] uppercase font-bold tracking-wider">Network Mode</div>
                    <div className="text-xs font-bold text-white flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-[#b4ff98]" /> Online (Live Sync)
                    </div>
                  </div>
                </div>
              </div>

              {/* Service By Service Mirror Status */}
              <div>
                <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#a8c7fa]" />
                  Service Synchronization & Checkpoint Matrix
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {(Object.keys(trackInfo) as GoogleServiceId[]).map((serviceId) => {
                    const info = trackInfo[serviceId];
                    const meta = SERVICE_METADATA[serviceId];
                    const isAuth = PermissionManager.isServiceAuthorized(serviceId);

                    return (
                      <div
                        key={serviceId}
                        className="p-4 rounded-2xl bg-[#202225] border border-[#444746] space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white text-xs">{meta?.name || serviceId}</span>
                            <span className="text-[10px] text-[#8e918f]">({serviceId})</span>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                              info.status === 'SYNCED'
                                ? 'bg-[#143823] text-[#b4ff98] border border-[#235835]'
                                : info.status === 'SYNCING'
                                ? 'bg-[#293042] text-[#a8c7fa] border border-[#3c4760]'
                                : info.status === 'ERROR'
                                ? 'bg-[#3f191b] text-[#ffb4ab] border border-[#602528]'
                                : 'bg-[#282a2d] text-[#c4c7c5] border border-[#444746]'
                            }`}
                          >
                            {info.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-[#444746]/50">
                          <div>
                            <span className="text-[#8e918f]">Mirrored Records:</span>{' '}
                            <span className="font-bold text-white font-mono">{info.itemCount} items</span>
                          </div>
                          <div>
                            <span className="text-[#8e918f]">Authorized:</span>{' '}
                            <span className={isAuth ? 'text-[#b4ff98] font-semibold' : 'text-[#8e918f]'}>
                              {isAuth ? 'YES' : 'DEMO/PROMPT'}
                            </span>
                          </div>
                          <div>
                            <span className="text-[#8e918f]">Sync Token:</span>{' '}
                            <span className="font-mono text-[10px] text-[#a8c7fa]">
                              {info.syncToken || info.historyId || info.startPageToken || 'valid (epoch)'}
                            </span>
                          </div>
                          <div>
                            <span className="text-[#8e918f]">Last Synced:</span>{' '}
                            <span className="text-[#c4c7c5]">
                              {info.lastSyncedAt ? new Date(info.lastSyncedAt).toLocaleTimeString() : 'Just now'}
                            </span>
                          </div>
                        </div>

                        {info.error && (
                          <div className="p-2 rounded-xl bg-[#3f191b]/50 border border-[#602528] text-[#ffb4ab] text-[10px]">
                            {info.error}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CAPABILITY MATRIX */}
          {activeTab === 'matrix' && (
            <div className="space-y-4 animate-fade-in">
              <div className="p-4 rounded-2xl bg-[#282a2d] border border-[#444746] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-white">Official Google API Personal Account Capability Matrix</h3>
                  <p className="text-[11px] text-[#c4c7c5]">
                    Comprehensive evaluation of REST APIs, delta sync tokens, and enterprise vs. consumer boundaries.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Filter className="w-3.5 h-3.5 text-[#a8c7fa]" />
                  <select
                    value={matrixFilter}
                    onChange={(e) => setMatrixFilter(e.target.value)}
                    className="px-3 py-1 rounded-xl bg-[#1a1c1e] border border-[#444746] text-white text-xs focus:outline-none"
                  >
                    <option value="all">All Services (14)</option>
                    <option value="FULL MIRROR POSSIBLE">Full Mirror Possible</option>
                    <option value="PARTIAL MIRROR POSSIBLE">Partial Mirror Possible</option>
                    <option value="WORKSPACE-ONLY / ENTERPRISE RESTRICTION">Workspace Enterprise Only</option>
                    <option value="NO SUPPORTED API">No Supported API</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                {CAPABILITY_MATRIX.filter((item) =>
                  matrixFilter === 'all' ? true : item.classification === matrixFilter
                ).map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-[#202225] border border-[#444746] space-y-2 hover:border-[#5e6266] transition"
                  >
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span className="font-bold text-white text-sm">{item.service}</span>
                      {getClassificationBadge(item.classification)}
                    </div>

                    <div className="text-xs text-[#c4c7c5]">
                      <span className="text-[#8e918f] font-semibold">Supported Data Mirroring:</span>{' '}
                      {item.supportedData}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] pt-2 border-t border-[#444746]/50">
                      <div>
                        <span className="text-[#8e918f] font-semibold">Change Tracking / Delta Token:</span>{' '}
                        <span className="font-mono text-white">{item.changeTracking}</span>
                      </div>
                      <div>
                        <span className="text-[#8e918f] font-semibold">Architectural Constraint:</span>{' '}
                        <span className="text-[#e2e2e6]">{item.notes}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: SYNC MODES & RULES */}
          {activeTab === 'sync' && (
            <div className="space-y-5 animate-fade-in">
              {/* Offline Mode Master Toggle */}
              <div
                className={`p-4 rounded-2xl border transition flex items-center justify-between gap-4 ${
                  offlineMode
                    ? 'bg-[#2b2216] border-[#ffdcb2]/40 shadow-inner'
                    : 'bg-[#282a2d] border-[#444746]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2.5 rounded-xl transition ${
                      offlineMode
                        ? 'bg-[#ffdcb2]/20 text-[#ffdcb2]'
                        : 'bg-[#a8c7fa]/10 text-[#a8c7fa]'
                    }`}
                  >
                    {offlineMode ? <WifiOff className="w-5 h-5" /> : <Wifi className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-sm">Offline Mode (Mirror-Only)</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase border ${
                          offlineMode
                            ? 'bg-[#3e2c00] text-[#ffdcb2] border-[#664600]'
                            : 'bg-[#143823] text-[#b4ff98] border-[#235835]'
                        }`}
                      >
                        {offlineMode ? 'Active — Mirror Only' : 'Disabled — Online Sync'}
                      </span>
                    </div>
                    <p className="text-xs text-[#c4c7c5] mt-1">
                      {offlineMode
                        ? 'Sync schedulers and network requests are disabled. The application operates strictly from your local IndexedDB mirror.'
                        : 'Automatic background polling and live Google API requests are enabled.'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={offlineMode}
                  onClick={handleToggleOfflineMode}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    offlineMode ? 'bg-[#ffdcb2]' : 'bg-[#444746]'
                  }`}
                >
                  <span className="sr-only">Toggle Offline Mode</span>
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full shadow ring-0 transition duration-200 ease-in-out ${
                      offlineMode
                        ? 'translate-x-5 bg-[#3e2c00]'
                        : 'translate-x-0 bg-[#c4c7c5]'
                    }`}
                  />
                </button>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white mb-1">Mirror Synchronization Modes</h3>
                <p className="text-xs text-[#c4c7c5]">
                  Select how deeply Slate mirrors your authorized Google account data into local storage.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                {[
                  {
                    id: 'LIGHT' as SyncMode,
                    title: 'LIGHT',
                    desc: 'Metadata + recent items only. Minimal bandwidth and storage.',
                  },
                  {
                    id: 'STANDARD' as SyncMode,
                    title: 'STANDARD',
                    desc: 'Metadata + message bodies, upcoming calendar, tasks, contacts.',
                  },
                  {
                    id: 'DEEP' as SyncMode,
                    title: 'DEEP',
                    desc: 'Expanded history, document text ASTs, full relationships.',
                  },
                  {
                    id: 'CUSTOM' as SyncMode,
                    title: 'CUSTOM',
                    desc: 'Fine-grained toggles per service and data type.',
                  },
                ].map((mode) => (
                  <div
                    key={mode.id}
                    onClick={() => handleUpdateSyncMode(mode.id)}
                    className={`p-4 rounded-2xl border cursor-pointer transition flex flex-col justify-between ${
                      syncConfig.mode === mode.id
                        ? 'bg-[#282a2d] border-[#a8c7fa] ring-1 ring-[#a8c7fa]'
                        : 'bg-[#202225] border-[#444746] hover:border-[#8e918f]'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-white flex items-center justify-between">
                        <span>{mode.title}</span>
                        {syncConfig.mode === mode.id && <CheckCircle2 className="w-4 h-4 text-[#a8c7fa]" />}
                      </div>
                      <p className="text-[11px] text-[#c4c7c5] mt-2 leading-relaxed">{mode.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Granular Checkboxes for Custom Mode */}
              <div className="p-5 rounded-2xl bg-[#282a2d] border border-[#444746] space-y-4">
                <h4 className="font-bold text-white text-xs uppercase tracking-wider text-[#a8c7fa]">
                  Granular Service Sync Selectors
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl bg-[#1e2022] border border-[#444746] space-y-2">
                    <div className="font-semibold text-white">Gmail Mirror</div>
                    <label className="flex items-center gap-2 text-[11px] text-[#c4c7c5] cursor-pointer">
                      <input type="checkbox" defaultChecked className="accent-[#a8c7fa]" /> Metadata & Headers
                    </label>
                    <label className="flex items-center gap-2 text-[11px] text-[#c4c7c5] cursor-pointer">
                      <input type="checkbox" defaultChecked className="accent-[#a8c7fa]" /> Message Bodies & Snippets
                    </label>
                    <label className="flex items-center gap-2 text-[11px] text-[#c4c7c5] cursor-pointer opacity-60">
                      <input type="checkbox" disabled className="accent-[#a8c7fa]" /> Binary Attachments (Lazy)
                    </label>
                  </div>

                  <div className="p-3 rounded-xl bg-[#1e2022] border border-[#444746] space-y-2">
                    <div className="font-semibold text-white">Google Drive & Docs</div>
                    <label className="flex items-center gap-2 text-[11px] text-[#c4c7c5] cursor-pointer">
                      <input type="checkbox" defaultChecked className="accent-[#a8c7fa]" /> File Metadata & Folders
                    </label>
                    <label className="flex items-center gap-2 text-[11px] text-[#c4c7c5] cursor-pointer">
                      <input type="checkbox" defaultChecked className="accent-[#a8c7fa]" /> Google Docs Text AST
                    </label>
                    <label className="flex items-center gap-2 text-[11px] text-[#c4c7c5] cursor-pointer opacity-60">
                      <input type="checkbox" disabled className="accent-[#a8c7fa]" /> Full Binary Download (Off)
                    </label>
                  </div>

                  <div className="p-3 rounded-xl bg-[#1e2022] border border-[#444746] space-y-2">
                    <div className="font-semibold text-white">Calendar & People</div>
                    <label className="flex items-center gap-2 text-[11px] text-[#c4c7c5] cursor-pointer">
                      <input type="checkbox" defaultChecked className="accent-[#a8c7fa]" /> All Calendar Events
                    </label>
                    <label className="flex items-center gap-2 text-[11px] text-[#c4c7c5] cursor-pointer">
                      <input type="checkbox" defaultChecked className="accent-[#a8c7fa]" /> Google Contacts
                    </label>
                    <label className="flex items-center gap-2 text-[11px] text-[#c4c7c5] cursor-pointer">
                      <input type="checkbox" defaultChecked className="accent-[#a8c7fa]" /> Google Tasks
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#444746] bg-[#141517] flex items-center justify-between text-xs text-[#8e918f]">
          <div>
            Mirrored Storage Engine: <span className="text-white font-mono">IndexedDB 2.4</span>
          </div>
          <button
            onClick={onClose}
            className="px-5 py-1.5 rounded-full bg-[#333538] hover:bg-[#444746] text-white text-xs font-semibold transition cursor-pointer"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
