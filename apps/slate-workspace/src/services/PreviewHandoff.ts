import { DriveItem } from '../types/slate';
import { GoogleAccountManager } from './GoogleAccountManager';
import { GoogleApiManager } from './GoogleApiManager';
import { GoogleSyncManager } from './GoogleSyncManager';

export type RemoteSourceType =
  | 'google-drive'
  | 'google-docs'
  | 'google-sheets'
  | 'google-slides';

export type RemotePreviewStatus = 'online' | 'offline' | 'unauthorized' | 'unsupported' | 'error';

export interface SlateRemoteDescriptor {
  id: string;
  providerFileId: string;
  name: string;
  mimeType: string;
  sizeBytes?: number;
  sizeLabel?: string;
  modifiedAt: number;
  sourceType: RemoteSourceType;
  isRemote: true;
  accountId: string | null;
  permissions: {
    canOpen: boolean;
    canPreview: boolean;
    canDownload: boolean;
    canEdit: boolean;
  };
  remoteStatus: RemotePreviewStatus;
  remoteStatusMessage?: string;
  webViewLink?: string;
  owner?: string;
  file?: File;
}

function parseSizeBytes(sizeLabel?: string): number | undefined {
  if (!sizeLabel) return undefined;
  const match = sizeLabel.trim().match(/^([\d.]+)\s*(B|KB|MB|GB)$/i);
  if (!match) return undefined;
  const num = Number(match[1]);
  if (!Number.isFinite(num)) return undefined;
  const unit = match[2].toUpperCase();
  if (unit === 'B') return Math.round(num);
  if (unit === 'KB') return Math.round(num * 1024);
  if (unit === 'MB') return Math.round(num * 1024 * 1024);
  if (unit === 'GB') return Math.round(num * 1024 * 1024 * 1024);
  return undefined;
}

export function getRemoteAvailability(): { status: RemotePreviewStatus; message?: string } {
  const accState = GoogleAccountManager.getState();
  if (GoogleSyncManager.isOfflineMode() || accState.status === 'OFFLINE' || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    return {
      status: 'offline',
      message: 'Workspace is offline or Offline Mirror mode is enabled. Live remote preview bytes are unavailable.',
    };
  }
  if (!GoogleApiManager.isRealAccountConnected()) {
    return {
      status: 'unauthorized',
      message:
        accState.status === 'TOKEN_EXPIRED'
          ? 'Google authorization expired. Reconnect or refresh in Workspace APIs & Services.'
          : 'Google account is not connected. Connect in Workspace APIs & Services to load live remote previews.',
    };
  }
  return { status: 'online' };
}

export function inferSourceType(item: DriveItem, override?: RemoteSourceType): RemoteSourceType {
  if (override) return override;
  const mime = (item.mimeType || '').toLowerCase();
  if (mime === 'application/vnd.google-apps.document' || item.type === 'doc') return 'google-docs';
  if (mime === 'application/vnd.google-apps.spreadsheet' || item.type === 'sheet') return 'google-sheets';
  if (mime === 'application/vnd.google-apps.presentation' || item.type === 'slide') return 'google-slides';
  return 'google-drive';
}

export function buildRemoteDescriptor(
  item: DriveItem,
  sourceOverride?: RemoteSourceType,
  extra?: { remoteStatus?: RemotePreviewStatus; remoteStatusMessage?: string; file?: File }
): SlateRemoteDescriptor {
  const accState = GoogleAccountManager.getState();
  const availability = getRemoteAvailability();
  const canPreview = item.capabilities?.canPreview ?? item.type !== 'folder';
  const canDownload = item.capabilities?.canDownload ?? item.type !== 'folder';
  const canOpen = item.capabilities?.canOpen ?? item.type !== 'generic';
  const canEdit = Boolean(item.capabilities?.canEdit);

  let remoteStatus: RemotePreviewStatus = extra?.remoteStatus || availability.status;
  let remoteStatusMessage = extra?.remoteStatusMessage || availability.message;
  if (!extra?.remoteStatus && !canPreview) {
    remoteStatus = 'unsupported';
    remoteStatusMessage =
      item.type === 'folder'
        ? 'Google Drive folders cannot be rendered inside preview.'
        : 'Preview is restricted by remote file permissions.';
  }

  const parsedModified = item.modifiedTime ? new Date(item.modifiedTime).getTime() : Date.now();
  return {
    id: item.providerFileId || item.id,
    providerFileId: item.providerFileId || item.id,
    name: item.name,
    mimeType: item.mimeType || 'application/octet-stream',
    sizeBytes: parseSizeBytes(item.size),
    sizeLabel: item.size,
    modifiedAt: Number.isFinite(parsedModified) ? parsedModified : Date.now(),
    sourceType: inferSourceType(item, sourceOverride),
    isRemote: true,
    accountId: item.accountId ?? accState.activeAccountId ?? null,
    permissions: {
      canOpen,
      canPreview,
      canDownload,
      canEdit,
    },
    remoteStatus,
    remoteStatusMessage,
    webViewLink: item.webViewLink,
    owner: item.owner,
    file: extra?.file,
  };
}

export function postToWorkspaceHost(payload: unknown): void {
  const targetOrigin = window.location.origin && window.location.origin !== 'null' ? window.location.origin : '*';
  const targets: Window[] = [];
  if (window.parent && window.parent !== window) {
    targets.push(window.parent);
  }
  if (window.top && window.top !== window && window.top !== window.parent) {
    targets.push(window.top);
  }
  for (const target of targets) {
    try {
      target.postMessage(payload, targetOrigin);
    } catch {
      // Fallback for sandboxed parent frame
      try {
        target.postMessage(payload, '*');
      } catch {
        // Ignore unreachable host frame
      }
    }
  }
}

export function emitRemoteFileSelected(item: DriveItem, sourceOverride?: RemoteSourceType): SlateRemoteDescriptor {
  const descriptor = buildRemoteDescriptor(item, sourceOverride);
  postToWorkspaceHost({
    type: 'SLATE_FILE_SELECTED',
    descriptor,
  });
  return descriptor;
}

export function emitRemoteFileOpenPreview(item: DriveItem, sourceOverride?: RemoteSourceType): SlateRemoteDescriptor {
  const descriptor = buildRemoteDescriptor(item, sourceOverride);
  postToWorkspaceHost({
    type: 'SLATE_FILE_OPEN_PREVIEW',
    descriptor,
  });
  return descriptor;
}
