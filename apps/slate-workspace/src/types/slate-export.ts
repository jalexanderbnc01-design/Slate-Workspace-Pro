/**
 * slate-export.ts
 * Type definitions for Google Workspace File Export & Desktop File Bridge.
 */

import { DriveItem } from './slate';

export type DocExportFormat = 'docx' | 'pdf' | 'txt' | 'html';
export type SheetExportFormat = 'xlsx' | 'pdf' | 'csv';
export type SlideExportFormat = 'pptx' | 'pdf';

export type ExportFormatId = DocExportFormat | SheetExportFormat | SlideExportFormat | 'original';

export type ExportStatus =
  | 'PREPARING'
  | 'DOWNLOADING'
  | 'EXPORTING'
  | 'SAVING'
  | 'SAVED'
  | 'FAILED';

export type ExportErrorCode =
  | 'GOOGLE_PERMISSION_REQUIRED'
  | 'FILE_NOT_FOUND'
  | 'EXPORT_FORMAT_UNSUPPORTED'
  | 'DOWNLOAD_FAILED'
  | 'DISK_WRITE_FAILED'
  | 'DESTINATION_NOT_WRITABLE'
  | 'OUT_OF_DISK_SPACE'
  | 'USER_CANCELED'
  | 'UNKNOWN';

export type ExportDestination = 'desktop' | 'save-as' | 'custom';

export type BatchQueueStatus =
  | 'IDLE'
  | 'QUEUED'
  | 'RUNNING'
  | 'PAUSED'
  | 'COMPLETED'
  | 'CANCELED'
  | 'FAILED';

export type QueueItemStatus = 'QUEUED' | 'ACTIVE' | 'SAVED' | 'FAILED' | 'CANCELED';

export interface BatchQueueItem {
  id: string;
  file: DriveItem;
  format?: ExportFormatId;
  destination: ExportDestination;
  customFolder?: string;
  directoryHandle?: any;
  status: QueueItemStatus;
  progress: number;
  operationId?: string;
  savedPath?: string;
  error?: string;
  errorCode?: ExportErrorCode;
  startedAt?: number;
  completedAt?: number;
}

export interface BatchQueueState {
  batchId: string;
  status: BatchQueueStatus;
  total: number;
  completed: number;
  failed: number;
  canceled: number;
  items: BatchQueueItem[];
  currentFileName?: string;
  overallProgress: number; // 0 to 100
  destination: ExportDestination;
  customFolder?: string;
  directoryHandle?: any;
  startedAt: number;
  completedAt?: number;
}

export interface ExportOperation {
  id: string;
  fileId: string;
  fileName: string;
  originalMimeType: string;
  format: ExportFormatId;
  targetMimeType: string;
  extension: string;
  destination: ExportDestination;
  customFolder?: string;
  directoryHandle?: any;
  status: ExportStatus;
  progress: number; // 0 to 100
  savedPath?: string;
  error?: string;
  errorCode?: ExportErrorCode;
  startedAt: number;
  completedAt?: number;
}

export interface ExportResult {
  success: boolean;
  operationId: string;
  fileId: string;
  fileName: string;
  savedPath?: string;
  format: ExportFormatId;
  customFolder?: string;
  canceled?: boolean;
  error?: string;
  errorCode?: ExportErrorCode;
}

export interface FormatOption {
  id: ExportFormatId;
  label: string;
  extension: string;
  mimeType: string;
  description: string;
}

export interface SlateDesktopFileBridge {
  exportGoogleFile(options: {
    fileId: string;
    fileName: string;
    mimeType: string;
    exportFormat: string;
    destination?: ExportDestination;
    customFolder?: string;
    directoryHandle?: any;
  }): Promise<{ success: boolean; filePath: string; canceled?: boolean; error?: string }>;

  saveToDesktop(
    buffer: ArrayBuffer | Uint8Array | Blob,
    filename: string,
    mimeType?: string
  ): Promise<{ success: boolean; filePath: string; error?: string }>;

  saveAs(
    buffer: ArrayBuffer | Uint8Array | Blob,
    filename: string,
    mimeType?: string
  ): Promise<{ success: boolean; filePath: string; canceled?: boolean; error?: string }>;

  selectDirectory(options?: {
    title?: string;
    defaultPath?: string;
  }): Promise<{
    success: boolean;
    directoryPath?: string;
    directoryHandle?: any;
    canceled?: boolean;
    error?: string;
  }>;

  saveToDirectory(
    buffer: ArrayBuffer | Uint8Array | Blob,
    filename: string,
    directoryPath: string,
    mimeType?: string,
    directoryHandle?: any
  ): Promise<{ success: boolean; filePath: string; error?: string }>;

  getDesktopPath(): Promise<string>;
  openPath(filePath: string): Promise<{ success: boolean; error?: string }>;
  showItemInFolder(filePath: string): Promise<{ success: boolean; error?: string }>;
}

declare global {
  interface Window {
    slateFiles?: SlateDesktopFileBridge;
    showSaveFilePicker?: (options?: any) => Promise<any>;
  }
}
