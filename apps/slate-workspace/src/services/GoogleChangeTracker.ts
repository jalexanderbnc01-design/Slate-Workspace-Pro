/**
 * GoogleChangeTracker.ts
 * Manages incremental sync tokens (syncToken, historyId, pageToken),
 * checkpoints, error logs, and service synchronization status.
 */

import { GoogleServiceId } from '../types/slate';
import { GoogleLocalStore, ServiceCheckpoint } from './GoogleLocalStore';

export type ServiceSyncStatus =
  | 'AUTHORIZED'
  | 'SYNCING'
  | 'SYNCED'
  | 'PARTIAL'
  | 'ERROR'
  | 'PERMISSION_REQUIRED';

export interface ServiceTrackInfo {
  serviceId: GoogleServiceId;
  status: ServiceSyncStatus;
  lastSyncedAt: number;
  itemCount: number;
  syncToken?: string;
  historyId?: string;
  startPageToken?: string;
  error?: string;
  syncProgress?: number; // 0 to 100
}

type TrackerListener = (statusMap: Record<GoogleServiceId, ServiceTrackInfo>) => void;

class GoogleChangeTrackerService {
  private static instance: GoogleChangeTrackerService;
  private serviceStatus: Record<GoogleServiceId, ServiceTrackInfo> = {
    gmail: {
      serviceId: 'gmail',
      status: 'PERMISSION_REQUIRED',
      lastSyncedAt: 0,
      itemCount: 0,
    },
    calendar: {
      serviceId: 'calendar',
      status: 'PERMISSION_REQUIRED',
      lastSyncedAt: 0,
      itemCount: 0,
    },
    drive: {
      serviceId: 'drive',
      status: 'PERMISSION_REQUIRED',
      lastSyncedAt: 0,
      itemCount: 0,
    },
    docs: {
      serviceId: 'docs',
      status: 'PERMISSION_REQUIRED',
      lastSyncedAt: 0,
      itemCount: 0,
    },
    sheets: {
      serviceId: 'sheets',
      status: 'PERMISSION_REQUIRED',
      lastSyncedAt: 0,
      itemCount: 0,
    },
    tasks: {
      serviceId: 'tasks',
      status: 'PERMISSION_REQUIRED',
      lastSyncedAt: 0,
      itemCount: 0,
    },
    contacts: {
      serviceId: 'contacts',
      status: 'PERMISSION_REQUIRED',
      lastSyncedAt: 0,
      itemCount: 0,
    },
  };

  private listeners: Set<TrackerListener> = new Set();

  private constructor() {
    this.loadInitialCheckpoints();
  }

  public static getInstance(): GoogleChangeTrackerService {
    if (!GoogleChangeTrackerService.instance) {
      GoogleChangeTrackerService.instance = new GoogleChangeTrackerService();
    }
    return GoogleChangeTrackerService.instance;
  }

  private async loadInitialCheckpoints() {
    try {
      const checkpoints = await GoogleLocalStore.getAllCheckpoints();
      Object.keys(checkpoints).forEach((key) => {
        const id = key as GoogleServiceId;
        const cp = checkpoints[key];
        if (this.serviceStatus[id]) {
          this.serviceStatus[id] = {
            serviceId: id,
            status: cp.status,
            lastSyncedAt: cp.lastSyncedAt,
            itemCount: cp.itemCount,
            syncToken: cp.syncToken,
            historyId: cp.historyId,
            startPageToken: cp.startPageToken,
            error: cp.lastError,
          };
        }
      });
      this.notify();
    } catch (err) {
      console.warn('Could not restore sync checkpoints:', err);
    }
  }

  public subscribe(listener: TrackerListener): () => void {
    this.listeners.add(listener);
    listener({ ...this.serviceStatus });
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    const copy = { ...this.serviceStatus };
    this.listeners.forEach((listener) => {
      try {
        listener(copy);
      } catch (err) {
        console.error('Error in ChangeTracker listener:', err);
      }
    });
  }

  public getServiceInfo(serviceId: GoogleServiceId): ServiceTrackInfo {
    return { ...this.serviceStatus[serviceId] };
  }

  public getCheckpoint(serviceId: GoogleServiceId): { lastSyncToken?: string; lastPageToken?: string } | null {
    const info = this.serviceStatus[serviceId];
    if (!info) return null;
    return {
      lastSyncToken: info.syncToken,
      lastPageToken: info.startPageToken || info.syncToken,
    };
  }

  public getAllServiceInfo(): Record<GoogleServiceId, ServiceTrackInfo> {
    return { ...this.serviceStatus };
  }

  public async updateServiceStatus(
    serviceId: GoogleServiceId,
    status: ServiceSyncStatus,
    patch?: Partial<Omit<ServiceTrackInfo, 'serviceId' | 'status'>>
  ): Promise<void> {
    const current = this.serviceStatus[serviceId] || {
      serviceId,
      status: 'PERMISSION_REQUIRED',
      lastSyncedAt: 0,
      itemCount: 0,
    };

    const updated: ServiceTrackInfo = {
      ...current,
      ...patch,
      serviceId,
      status,
    };

    if (status === 'SYNCED') {
      updated.lastSyncedAt = Date.now();
      updated.error = undefined;
    }

    this.serviceStatus[serviceId] = updated;
    this.notify();

    // Persist checkpoint in IndexedDB
    try {
      await GoogleLocalStore.saveCheckpoint({
        serviceId,
        status: updated.status,
        lastSyncedAt: updated.lastSyncedAt,
        itemCount: updated.itemCount,
        syncToken: updated.syncToken,
        historyId: updated.historyId,
        startPageToken: updated.startPageToken,
        lastError: updated.error,
      });
    } catch (err) {
      console.warn(`Failed to persist checkpoint for ${serviceId}:`, err);
    }
  }

  public async resetAllCheckpoints(): Promise<void> {
    const keys = Object.keys(this.serviceStatus) as GoogleServiceId[];
    for (const key of keys) {
      this.serviceStatus[key] = {
        serviceId: key,
        status: 'PERMISSION_REQUIRED',
        lastSyncedAt: 0,
        itemCount: 0,
      };
    }
    this.notify();
  }

  public async updateCheckpoint(serviceId: GoogleServiceId, token: string): Promise<void> {
    await this.updateServiceStatus(serviceId, 'SYNCED', {
      syncToken: token,
      lastSyncedAt: Date.now(),
    });
  }

  public async recordError(serviceId: GoogleServiceId, error: string): Promise<void> {
    await this.updateServiceStatus(serviceId, 'ERROR', {
      error,
    });
  }

  public async clearAll(): Promise<void> {
    await this.resetAllCheckpoints();
  }
}

export const GoogleChangeTracker = GoogleChangeTrackerService.getInstance();
