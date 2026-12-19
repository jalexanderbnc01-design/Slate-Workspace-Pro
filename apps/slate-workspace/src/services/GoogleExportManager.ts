/**
 * GoogleExportManager.ts
 * Unified Google Workspace File Export & Download Subsystem for Slate.
 * Connects Google Drive, Docs, Sheets, and Slides to the desktop filesystem
 * through the SlateDesktopBridge and GoogleApiManager.
 */

import { DriveItem } from '../types/slate';
import JSZip from 'jszip';
import {
  BatchQueueItem,
  BatchQueueState,
  BatchQueueStatus,
  DocExportFormat,
  ExportDestination,
  ExportErrorCode,
  ExportFormatId,
  ExportOperation,
  ExportResult,
  FormatOption,
  QueueItemStatus,
  SheetExportFormat,
  SlideExportFormat,
} from '../types/slate-export';
import { GoogleApiManager } from './GoogleApiManager';
import { SlateDesktopBridge, sanitizeFilename } from './SlateDesktopBridge';
import { getDriveFileCategory } from './GoogleDriveFileRouter';

export const DOC_EXPORT_FORMATS: FormatOption[] = [
  {
    id: 'docx',
    label: 'Word (.docx)',
    extension: '.docx',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    description: 'Microsoft Word OpenXML document format',
  },
  {
    id: 'pdf',
    label: 'PDF (.pdf)',
    extension: '.pdf',
    mimeType: 'application/pdf',
    description: 'Adobe Portable Document Format',
  },
  {
    id: 'txt',
    label: 'Plain Text (.txt)',
    extension: '.txt',
    mimeType: 'text/plain',
    description: 'Unformatted plain text',
  },
  {
    id: 'html',
    label: 'HTML (.html)',
    extension: '.html',
    mimeType: 'text/html',
    description: 'Web page HTML document',
  },
];

export const SHEET_EXPORT_FORMATS: FormatOption[] = [
  {
    id: 'xlsx',
    label: 'Excel (.xlsx)',
    extension: '.xlsx',
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    description: 'Microsoft Excel OpenXML spreadsheet format',
  },
  {
    id: 'pdf',
    label: 'PDF (.pdf)',
    extension: '.pdf',
    mimeType: 'application/pdf',
    description: 'Adobe Portable Document Format',
  },
  {
    id: 'csv',
    label: 'CSV (.csv)',
    extension: '.csv',
    mimeType: 'text/csv',
    description: 'Comma-Separated Values table data',
  },
];

export const SLIDE_EXPORT_FORMATS: FormatOption[] = [
  {
    id: 'pptx',
    label: 'PowerPoint (.pptx)',
    extension: '.pptx',
    mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    description: 'Microsoft PowerPoint OpenXML presentation format',
  },
  {
    id: 'pdf',
    label: 'PDF (.pdf)',
    extension: '.pdf',
    mimeType: 'application/pdf',
    description: 'Adobe Portable Document Format',
  },
];

type ExportSubscriber = (operations: ExportOperation[]) => void;
type BatchQueueSubscriber = (batches: BatchQueueState[]) => void;

export class GoogleExportManagerService {
  private static instance: GoogleExportManagerService | null = null;
  private operations: Map<string, ExportOperation> = new Map();
  private subscribers: Set<ExportSubscriber> = new Set();
  private activeOperationId: string | null = null;

  // Batch Queue Engine State
  private batches: Map<string, BatchQueueState> = new Map();
  private batchSubscribers: Set<BatchQueueSubscriber> = new Set();
  private isProcessingQueue: boolean = false;

  public static getInstance(): GoogleExportManagerService {
    if (!GoogleExportManagerService.instance) {
      GoogleExportManagerService.instance = new GoogleExportManagerService();
    }
    return GoogleExportManagerService.instance;
  }

  private constructor() {}

  public subscribe(callback: ExportSubscriber): () => void {
    this.subscribers.add(callback);
    callback(this.getAllOperations());
    return () => this.subscribers.delete(callback);
  }

  public subscribeBatches(callback: BatchQueueSubscriber): () => void {
    this.batchSubscribers.add(callback);
    callback(this.getAllBatches());
    return () => this.batchSubscribers.delete(callback);
  }

  private notify(): void {
    const list = this.getAllOperations();
    this.subscribers.forEach((cb) => {
      try {
        cb(list);
      } catch (e) {
        console.error('Export subscriber error:', e);
      }
    });
  }

  private notifyBatches(): void {
    const list = this.getAllBatches();
    this.batchSubscribers.forEach((cb) => {
      try {
        cb(list);
      } catch (e) {
        console.error('Batch queue subscriber error:', e);
      }
    });
  }

  public getAllOperations(): ExportOperation[] {
    return Array.from(this.operations.values()).sort((a, b) => b.startedAt - a.startedAt);
  }

  public getAllBatches(): BatchQueueState[] {
    return Array.from(this.batches.values()).sort((a, b) => b.startedAt - a.startedAt);
  }

  public getActiveBatch(): BatchQueueState | null {
    return (
      Array.from(this.batches.values()).find(
        (b) => b.status === 'RUNNING' || b.status === 'QUEUED' || b.status === 'PAUSED'
      ) || null
    );
  }

  public getBatch(batchId: string): BatchQueueState | null {
    return this.batches.get(batchId) || null;
  }

  public getActiveOperation(): ExportOperation | null {
    if (!this.activeOperationId) return null;
    return this.operations.get(this.activeOperationId) || null;
  }

  public dismissOperation(operationId: string): void {
    this.operations.delete(operationId);
    if (this.activeOperationId === operationId) {
      this.activeOperationId = null;
    }
    this.notify();
  }

  public clearCompleted(): void {
    for (const [id, op] of this.operations.entries()) {
      if (op.status === 'SAVED' || op.status === 'FAILED') {
        this.operations.delete(id);
      }
    }
    this.activeOperationId = null;
    this.notify();
  }

  public clearCompletedBatches(): void {
    for (const [id, b] of this.batches.entries()) {
      if (b.status === 'COMPLETED' || b.status === 'CANCELED' || b.status === 'FAILED') {
        this.batches.delete(id);
      }
    }
    this.notifyBatches();
  }

  /**
   * Helper to parse error code from thrown errors or network failures.
   */
  private categorizeError(err: any): { message: string; code: ExportErrorCode } {
    const msg = err?.message || 'An unexpected error occurred during export.';
    const lower = msg.toLowerCase();

    if (lower.includes('user cancel') || lower.includes('save cancel') || err?.name === 'AbortError') {
      return { message: 'Export canceled by user.', code: 'USER_CANCELED' };
    }
    if (lower.includes('permission') || lower.includes('401') || lower.includes('403') || lower.includes('unauthorized')) {
      return { message: 'Google account permissions required to access this file.', code: 'GOOGLE_PERMISSION_REQUIRED' };
    }
    if (lower.includes('not found') || lower.includes('404')) {
      return { message: 'The requested file was not found on Google Drive.', code: 'FILE_NOT_FOUND' };
    }
    if (lower.includes('unsupported') || lower.includes('not supported') || lower.includes('invalid export')) {
      return { message: 'The requested export format is not supported for this file type.', code: 'EXPORT_FORMAT_UNSUPPORTED' };
    }
    if (lower.includes('space') || lower.includes('disk full') || lower.includes('quota exceeded')) {
      return { message: 'Out of local disk space.', code: 'OUT_OF_DISK_SPACE' };
    }
    if (lower.includes('not writable') || lower.includes('read-only') || lower.includes('access denied')) {
      return { message: 'The chosen local destination folder is not writable.', code: 'DESTINATION_NOT_WRITABLE' };
    }
    if (lower.includes('disk write') || lower.includes('failed to write')) {
      return { message: 'Failed to write exported file to disk.', code: 'DISK_WRITE_FAILED' };
    }
    if (lower.includes('download failed') || lower.includes('network') || lower.includes('fetch')) {
      return { message: 'Network download from Google Drive failed.', code: 'DOWNLOAD_FAILED' };
    }

    return { message: msg, code: 'UNKNOWN' };
  }

  // =========================================================================
  // QUEUED BATCH DOWNLOAD ENGINE
  // =========================================================================

  /**
   * Enqueues a batch of selected Drive files for sequential/managed background download.
   */
  public enqueueBatch(
    files: DriveItem[],
    destination: ExportDestination = 'desktop',
    formatMap?: Record<string, ExportFormatId>,
    customFolder?: string,
    directoryHandle?: any
  ): string {
    if (!files || files.length === 0) return '';

    const batchId = `batch-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const items: BatchQueueItem[] = files.map((file, idx) => ({
      id: `${batchId}-item-${idx}-${file.id}`,
      file,
      format: formatMap ? formatMap[file.id] : undefined,
      destination,
      customFolder,
      directoryHandle,
      status: 'QUEUED',
      progress: 0,
    }));

    const batchState: BatchQueueState = {
      batchId,
      status: 'QUEUED',
      total: items.length,
      completed: 0,
      failed: 0,
      canceled: 0,
      items,
      overallProgress: 0,
      destination,
      customFolder,
      directoryHandle,
      startedAt: Date.now(),
    };

    this.batches.set(batchId, batchState);
    this.notifyBatches();

    // Trigger queue processing worker loop
    this.processQueueLoop();

    return batchId;
  }

  /**
   * Pauses an active batch queue.
   */
  public pauseBatch(batchId: string): void {
    const batch = this.batches.get(batchId);
    if (batch && (batch.status === 'RUNNING' || batch.status === 'QUEUED')) {
      batch.status = 'PAUSED';
      this.notifyBatches();
    }
  }

  /**
   * Resumes a paused batch queue.
   */
  public resumeBatch(batchId: string): void {
    const batch = this.batches.get(batchId);
    if (batch && batch.status === 'PAUSED') {
      batch.status = 'RUNNING';
      this.notifyBatches();
      this.processQueueLoop();
    }
  }

  /**
   * Cancels all remaining queued items in a batch.
   */
  public cancelBatch(batchId: string): void {
    const batch = this.batches.get(batchId);
    if (!batch) return;

    batch.items.forEach((item) => {
      if (item.status === 'QUEUED' || item.status === 'ACTIVE') {
        item.status = 'CANCELED';
        item.error = 'Canceled by user';
        item.errorCode = 'USER_CANCELED';
        item.completedAt = Date.now();
        batch.canceled++;
      }
    });

    batch.status = 'CANCELED';
    batch.completedAt = Date.now();
    this.recalculateBatchProgress(batch);
    this.notifyBatches();
  }

  /**
   * Cancels a specific item within a batch queue.
   */
  public cancelBatchItem(batchId: string, itemId: string): void {
    const batch = this.batches.get(batchId);
    if (!batch) return;

    const item = batch.items.find((i) => i.id === itemId);
    if (item && item.status === 'QUEUED') {
      item.status = 'CANCELED';
      item.error = 'Canceled by user';
      item.errorCode = 'USER_CANCELED';
      item.completedAt = Date.now();
      batch.canceled++;
      this.recalculateBatchProgress(batch);
      this.notifyBatches();
    }
  }

  /**
   * Re-queues any failed or canceled items in a batch.
   */
  public retryFailedBatch(batchId: string): void {
    const batch = this.batches.get(batchId);
    if (!batch) return;

    batch.items.forEach((item) => {
      if (item.status === 'FAILED' || item.status === 'CANCELED') {
        item.status = 'QUEUED';
        item.progress = 0;
        item.error = undefined;
        item.errorCode = undefined;
        item.completedAt = undefined;
      }
    });

    batch.status = 'QUEUED';
    batch.failed = 0;
    batch.canceled = 0;
    batch.completedAt = undefined;
    this.recalculateBatchProgress(batch);
    this.notifyBatches();
    this.processQueueLoop();
  }

  private recalculateBatchProgress(batch: BatchQueueState): void {
    const processed = batch.completed + batch.failed + batch.canceled;
    batch.overallProgress = batch.total > 0 ? Math.round((processed / batch.total) * 100) : 100;
  }

  /**
   * Async queue processing worker loop.
   * Executes queued items sequentially to prevent browser download locks or rate limits.
   */
  private async processQueueLoop(): Promise<void> {
    if (this.isProcessingQueue) return;
    this.isProcessingQueue = true;

    try {
      while (true) {
        // Find next running or queued batch
        const nextBatch = Array.from(this.batches.values()).find(
          (b) => b.status === 'QUEUED' || b.status === 'RUNNING'
        );

        if (!nextBatch) break;

        if (nextBatch.status === 'QUEUED') {
          nextBatch.status = 'RUNNING';
          this.notifyBatches();
        }

        // Find next queued item in this batch
        const nextItem = nextBatch.items.find((i) => i.status === 'QUEUED');
        if (!nextItem) {
          // All items processed in this batch!
          nextBatch.status = nextBatch.failed > 0 ? (nextBatch.completed > 0 ? 'COMPLETED' : 'FAILED') : 'COMPLETED';
          nextBatch.completedAt = Date.now();
          nextBatch.currentFileName = undefined;
          this.recalculateBatchProgress(nextBatch);
          this.notifyBatches();
          continue;
        }

        // Mark item as active
        nextItem.status = 'ACTIVE';
        nextItem.progress = 10;
        nextItem.startedAt = Date.now();
        nextBatch.currentFileName = nextItem.file.name;
        this.notifyBatches();

        try {
          const exportResult = await this.exportFile(
            nextItem.file,
            nextItem.format,
            nextItem.destination || nextBatch.destination,
            nextItem.customFolder || nextBatch.customFolder,
            nextItem.directoryHandle || nextBatch.directoryHandle
          );

          if (exportResult.success) {
            nextItem.status = 'SAVED';
            nextItem.progress = 100;
            nextItem.savedPath = exportResult.savedPath;
            nextItem.operationId = exportResult.operationId;
            nextItem.completedAt = Date.now();
            nextBatch.completed++;
          } else if (exportResult.canceled) {
            nextItem.status = 'CANCELED';
            nextItem.error = exportResult.error || 'Canceled';
            nextItem.errorCode = 'USER_CANCELED';
            nextItem.completedAt = Date.now();
            nextBatch.canceled++;
          } else {
            nextItem.status = 'FAILED';
            nextItem.error = exportResult.error || 'Export failed';
            nextItem.errorCode = exportResult.errorCode || 'UNKNOWN';
            nextItem.completedAt = Date.now();
            nextBatch.failed++;
          }
        } catch (err: any) {
          console.error(`Batch queue item failure for ${nextItem.file.name}:`, err);
          const parsed = this.categorizeError(err);
          nextItem.status = 'FAILED';
          nextItem.error = parsed.message;
          nextItem.errorCode = parsed.code;
          nextItem.completedAt = Date.now();
          nextBatch.failed++;
        }

        this.recalculateBatchProgress(nextBatch);
        this.notifyBatches();

        // Brief delay between downloads to ensure smooth file system writes
        await new Promise((r) => setTimeout(r, 250));
      }
    } finally {
      this.isProcessingQueue = false;
    }
  }

  /**
   * Unified file export entry point. Automatically routes native Google vs uploaded files.
   */
  public async exportFile(
    file: DriveItem,
    format?: ExportFormatId,
    destination: ExportDestination = 'desktop',
    customFolder?: string,
    directoryHandle?: any
  ): Promise<ExportResult> {
    const category = getDriveFileCategory(file);

    if (category === 'google-doc') {
      const docFormat: DocExportFormat = (format as DocExportFormat) || 'docx';
      return this.exportGoogleDoc(file.id, file.name, docFormat, destination, file, customFolder, directoryHandle);
    }

    if (category === 'google-sheet') {
      const sheetFormat: SheetExportFormat = (format as SheetExportFormat) || 'xlsx';
      return this.exportGoogleSheet(file.id, file.name, sheetFormat, destination, file, customFolder, directoryHandle);
    }

    if (category === 'google-slide') {
      const slideFormat: SlideExportFormat = (format as SlideExportFormat) || 'pptx';
      return this.exportGoogleSlides(file.id, file.name, slideFormat, destination, file, customFolder, directoryHandle);
    }

    // Normal non-native file
    return this.downloadDriveFile(file, destination, customFolder, directoryHandle);
  }

  /**
   * Exports a Google Doc to Word (.docx), PDF (.pdf), Text (.txt), or HTML (.html).
   */
  public async exportGoogleDoc(
    fileId: string,
    fileName: string,
    format: DocExportFormat = 'docx',
    destination: ExportDestination = 'desktop',
    sourceFile?: DriveItem,
    customFolder?: string,
    directoryHandle?: any
  ): Promise<ExportResult> {
    const formatConfig = DOC_EXPORT_FORMATS.find((f) => f.id === format) || DOC_EXPORT_FORMATS[0];
    const baseName = fileName.replace(/\.[^/.]+$/, '');
    const finalName = `${sanitizeFilename(baseName)}${formatConfig.extension}`;

    return this.executeExportOperation({
      fileId,
      fileName: finalName,
      originalMimeType: 'application/vnd.google-apps.document',
      targetMimeType: formatConfig.mimeType,
      format,
      extension: formatConfig.extension,
      destination,
      isNativeGoogle: true,
      sourceFile,
      customFolder,
      directoryHandle,
    });
  }

  /**
   * Exports a Google Sheet to Excel (.xlsx), PDF (.pdf), or CSV (.csv).
   */
  public async exportGoogleSheet(
    fileId: string,
    fileName: string,
    format: SheetExportFormat = 'xlsx',
    destination: ExportDestination = 'desktop',
    sourceFile?: DriveItem,
    customFolder?: string,
    directoryHandle?: any
  ): Promise<ExportResult> {
    const formatConfig = SHEET_EXPORT_FORMATS.find((f) => f.id === format) || SHEET_EXPORT_FORMATS[0];
    const baseName = fileName.replace(/\.[^/.]+$/, '');
    const finalName = `${sanitizeFilename(baseName)}${formatConfig.extension}`;

    return this.executeExportOperation({
      fileId,
      fileName: finalName,
      originalMimeType: 'application/vnd.google-apps.spreadsheet',
      targetMimeType: formatConfig.mimeType,
      format,
      extension: formatConfig.extension,
      destination,
      isNativeGoogle: true,
      sourceFile,
      customFolder,
      directoryHandle,
    });
  }

  /**
   * Exports a Google Presentation to PowerPoint (.pptx) or PDF (.pdf).
   */
  public async exportGoogleSlides(
    fileId: string,
    fileName: string,
    format: SlideExportFormat = 'pptx',
    destination: ExportDestination = 'desktop',
    sourceFile?: DriveItem,
    customFolder?: string,
    directoryHandle?: any
  ): Promise<ExportResult> {
    const formatConfig = SLIDE_EXPORT_FORMATS.find((f) => f.id === format) || SLIDE_EXPORT_FORMATS[0];
    const baseName = fileName.replace(/\.[^/.]+$/, '');
    const finalName = `${sanitizeFilename(baseName)}${formatConfig.extension}`;

    return this.executeExportOperation({
      fileId,
      fileName: finalName,
      originalMimeType: 'application/vnd.google-apps.presentation',
      targetMimeType: formatConfig.mimeType,
      format,
      extension: formatConfig.extension,
      destination,
      isNativeGoogle: true,
      sourceFile,
      customFolder,
      directoryHandle,
    });
  }

  /**
   * Downloads an original uploaded file without conversion.
   */
  public async downloadDriveFile(
    file: DriveItem,
    destination: ExportDestination = 'desktop',
    customFolder?: string,
    directoryHandle?: any
  ): Promise<ExportResult> {
    const finalName = sanitizeFilename(file.name);
    const ext = finalName.includes('.') ? `.${finalName.split('.').pop()}` : '';

    return this.executeExportOperation({
      fileId: file.id,
      fileName: finalName,
      originalMimeType: file.mimeType || 'application/octet-stream',
      targetMimeType: file.mimeType || 'application/octet-stream',
      format: 'original',
      extension: ext,
      destination,
      isNativeGoogle: false,
      sourceFile: file,
      customFolder,
      directoryHandle,
    });
  }

  /**
   * Internal operation runner that manages status lifecycle, binary fetch, and desktop write.
   */
  private async executeExportOperation(params: {
    fileId: string;
    fileName: string;
    originalMimeType: string;
    targetMimeType: string;
    format: ExportFormatId;
    extension: string;
    destination: ExportDestination;
    isNativeGoogle: boolean;
    sourceFile?: DriveItem;
    customFolder?: string;
    directoryHandle?: any;
  }): Promise<ExportResult> {
    const operationId = `export-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

    const op: ExportOperation = {
      id: operationId,
      fileId: params.fileId,
      fileName: params.fileName,
      originalMimeType: params.originalMimeType,
      format: params.format,
      targetMimeType: params.targetMimeType,
      extension: params.extension,
      destination: params.destination,
      customFolder: params.customFolder,
      directoryHandle: params.directoryHandle,
      status: 'PREPARING',
      progress: 10,
      startedAt: Date.now(),
    };

    this.operations.set(operationId, op);
    this.activeOperationId = operationId;
    this.notify();

    try {
      // 1. Fetching binary data from Google API
      op.status = params.isNativeGoogle ? 'EXPORTING' : 'DOWNLOADING';
      op.progress = 30;
      this.notify();

      let blobData: Blob;
      if (params.isNativeGoogle) {
        blobData = await GoogleApiManager.exportFileContent(params.fileId, params.targetMimeType);
      } else {
        blobData = await GoogleApiManager.downloadFileContent(params.fileId);
      }

      op.progress = 75;
      op.status = 'SAVING';
      this.notify();

      // 2. Writing to desktop / local filesystem via SlateDesktopBridge
      let saveResult: { success: boolean; filePath: string; canceled?: boolean; error?: string };

      if (params.customFolder) {
        saveResult = await SlateDesktopBridge.saveToDirectory(
          blobData,
          params.fileName,
          params.customFolder,
          params.targetMimeType,
          params.directoryHandle
        );
      } else if (params.destination === 'save-as') {
        saveResult = await SlateDesktopBridge.saveAs(blobData, params.fileName, params.targetMimeType);
      } else {
        saveResult = await SlateDesktopBridge.saveToDesktop(blobData, params.fileName, params.targetMimeType);
      }

      if (saveResult.canceled) {
        op.status = 'FAILED';
        op.error = 'Export canceled by user';
        op.errorCode = 'USER_CANCELED';
        op.completedAt = Date.now();
        this.notify();

        return {
          success: false,
          operationId,
          fileId: params.fileId,
          fileName: params.fileName,
          format: params.format,
          canceled: true,
          errorCode: 'USER_CANCELED',
        };
      }

      if (!saveResult.success) {
        throw new Error(saveResult.error || 'Failed to write file to local disk.');
      }

      // 3. Mark successful export
      op.status = 'SAVED';
      op.progress = 100;
      op.savedPath = saveResult.filePath;
      op.completedAt = Date.now();
      this.notify();

      return {
        success: true,
        operationId,
        fileId: params.fileId,
        fileName: params.fileName,
        savedPath: saveResult.filePath,
        format: params.format,
      };
    } catch (err: any) {
      console.error(`Export failed for ${params.fileName}:`, err);
      const parsed = this.categorizeError(err);

      op.status = 'FAILED';
      op.error = parsed.message;
      op.errorCode = parsed.code;
      op.completedAt = Date.now();
      this.notify();

      return {
        success: false,
        operationId,
        fileId: params.fileId,
        fileName: params.fileName,
        format: params.format,
        error: parsed.message,
        errorCode: parsed.code,
        canceled: parsed.code === 'USER_CANCELED',
      };
    }
  }

  /**
   * Batch exports multiple files sequentially to prevent RAM exhaustion.
   */
  public async batchExport(
    files: DriveItem[],
    destination: ExportDestination = 'desktop',
    onProgress?: (completed: number, total: number, currentItem?: string) => void
  ): Promise<ExportResult[]> {
    const results: ExportResult[] = [];
    const total = files.length;

    for (let i = 0; i < total; i++) {
      const file = files[i];
      if (onProgress) {
        onProgress(i, total, file.name);
      }

      try {
        const result = await this.exportFile(file, undefined, destination);
        results.push(result);
      } catch (err) {
        console.error(`Batch export error for file ${file.name}:`, err);
        results.push({
          success: false,
          operationId: `batch-err-${Date.now()}`,
          fileId: file.id,
          fileName: file.name,
          format: 'original',
          error: (err as any)?.message || 'Batch export failed',
          errorCode: 'DOWNLOAD_FAILED',
        });
      }

      if (onProgress) {
        onProgress(i + 1, total, file.name);
      }
    }

    return results;
  }

  /**
   * Recursively traverses a Google Drive folder and packages all files and subfolders into a single .ZIP archive
   */
  public async exportFolderAsZip(
    folderItem: DriveItem,
    destination: ExportDestination = 'desktop',
    onProgress?: (statusText: string, percent: number) => void
  ): Promise<ExportResult> {
    const zip = new JSZip();
    const folderName = sanitizeFilename(folderItem.name || 'Drive_Folder');
    const rootZipFolder = zip.folder(folderName) || zip;

    let processedCount = 0;
    let totalEstimated = 1;

    const processFolderRecursive = async (
      currentFolderId: string,
      currentZip: JSZip
    ) => {
      onProgress?.(`Listing files in folder...`, Math.min(90, Math.floor((processedCount / (totalEstimated || 1)) * 100)));
      const items = await GoogleApiManager.listFolderContents(currentFolderId);
      totalEstimated += items.length;

      for (const item of items) {
        processedCount++;
        onProgress?.(`Exporting ${item.name}...`, Math.min(95, Math.floor((processedCount / totalEstimated) * 100)));

        if (item.type === 'folder') {
          const subZip = currentZip.folder(sanitizeFilename(item.name)) || currentZip;
          await processFolderRecursive(item.id, subZip);
        } else {
          try {
            let blob: Blob;
            let filename = sanitizeFilename(item.name);

            if (item.type === 'doc') {
              blob = await GoogleApiManager.exportFileContent(
                item.id,
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
              );
              if (!filename.toLowerCase().endsWith('.docx')) filename += '.docx';
            } else if (item.type === 'sheet') {
              blob = await GoogleApiManager.exportFileContent(
                item.id,
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
              );
              if (!filename.toLowerCase().endsWith('.xlsx')) filename += '.xlsx';
            } else if (item.type === 'slide') {
              blob = await GoogleApiManager.exportFileContent(
                item.id,
                'application/vnd.openxmlformats-officedocument.presentationml.presentation'
              );
              if (!filename.toLowerCase().endsWith('.pptx')) filename += '.pptx';
            } else {
              blob = await GoogleApiManager.downloadFileContent(item.id);
            }

            currentZip.file(filename, blob);
          } catch (itemErr) {
            console.warn(`Could not export item ${item.name} into ZIP:`, itemErr);
          }
        }
      }
    };

    onProgress?.(`Starting folder export for ${folderName}...`, 5);
    await processFolderRecursive(folderItem.id, rootZipFolder);

    onProgress?.('Compressing files into ZIP archive...', 95);
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const zipFileName = `${folderName}.zip`;

    let saveResult;
    if (destination === 'save-as') {
      saveResult = await SlateDesktopBridge.saveAs(zipBlob, zipFileName, 'application/zip');
    } else {
      saveResult = await SlateDesktopBridge.saveToDesktop(zipBlob, zipFileName, 'application/zip');
    }

    onProgress?.('ZIP export complete!', 100);

    return {
      success: saveResult.success,
      operationId: `zip-${Date.now()}`,
      fileId: folderItem.id,
      fileName: zipFileName,
      savedPath: saveResult.filePath,
      format: 'original',
      canceled: saveResult.canceled,
      error: saveResult.error,
    };
  }

  /**
   * Bundles an array of files into a single ZIP archive download
   */
  public async exportMultipleFilesAsZip(
    files: DriveItem[],
    zipName: string = 'Workspace_Files',
    destination: ExportDestination = 'desktop',
    onProgress?: (statusText: string, percent: number) => void
  ): Promise<ExportResult> {
    const zip = new JSZip();
    const safeZipName = sanitizeFilename(zipName);
    const rootZip = zip.folder(safeZipName) || zip;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const percent = Math.floor(((i + 1) / files.length) * 90);
      onProgress?.(`Adding ${file.name} (${i + 1}/${files.length})...`, percent);

      try {
        let blob: Blob;
        let filename = sanitizeFilename(file.name);

        if (file.type === 'doc') {
          blob = await GoogleApiManager.exportFileContent(
            file.id,
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
          );
          if (!filename.toLowerCase().endsWith('.docx')) filename += '.docx';
        } else if (file.type === 'sheet') {
          blob = await GoogleApiManager.exportFileContent(
            file.id,
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
          );
          if (!filename.toLowerCase().endsWith('.xlsx')) filename += '.xlsx';
        } else if (file.type === 'slide') {
          blob = await GoogleApiManager.exportFileContent(
            file.id,
            'application/vnd.openxmlformats-officedocument.presentationml.presentation'
          );
          if (!filename.toLowerCase().endsWith('.pptx')) filename += '.pptx';
        } else {
          blob = await GoogleApiManager.downloadFileContent(file.id);
        }

        rootZip.file(filename, blob);
      } catch (err) {
        console.warn(`Failed to export ${file.name} to zip`, err);
      }
    }

    onProgress?.('Generating ZIP file...', 95);
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const fullZipName = `${safeZipName}.zip`;

    let saveResult;
    if (destination === 'save-as') {
      saveResult = await SlateDesktopBridge.saveAs(zipBlob, fullZipName, 'application/zip');
    } else {
      saveResult = await SlateDesktopBridge.saveToDesktop(zipBlob, fullZipName, 'application/zip');
    }

    onProgress?.('Complete!', 100);

    return {
      success: saveResult.success,
      operationId: `zip-${Date.now()}`,
      fileId: 'bulk-zip',
      fileName: fullZipName,
      savedPath: saveResult.filePath,
      format: 'original',
      canceled: saveResult.canceled,
      error: saveResult.error,
    };
  }

  /**
   * Direct bridge shortcuts
   */
  public async saveToDesktop(
    buffer: ArrayBuffer | Blob,
    filename: string,
    mimeType?: string
  ): Promise<{ success: boolean; filePath: string }> {
    return SlateDesktopBridge.saveToDesktop(buffer, filename, mimeType);
  }

  public async saveAs(
    buffer: ArrayBuffer | Blob,
    filename: string,
    mimeType?: string
  ): Promise<{ success: boolean; filePath: string; canceled?: boolean }> {
    return SlateDesktopBridge.saveAs(buffer, filename, mimeType);
  }
}

export const GoogleExportManager = GoogleExportManagerService.getInstance();
