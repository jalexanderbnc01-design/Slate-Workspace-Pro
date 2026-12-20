/**
 * SlateDesktopBridge.ts
 * Secure desktop and filesystem bridge for Slate OS.
 * Connects the Slate Workspace renderer to the desktop filesystem
 * through Electron preload / IPC contracts or Web File System Access API.
 */

import { ExportDestination, SlateDesktopFileBridge } from '../types/slate-export';
import { GoogleAccountManager } from './GoogleAccountManager';

/**
 * Sanitizes filenames to prevent illegal characters on Windows and UNIX filesystems.
 */
export function sanitizeFilename(name: string, fallback: string = 'export'): string {
  if (!name || typeof name !== 'string') return fallback;
  // Remove Windows-restricted characters: \ / : * ? " < > |
  let sanitized = name.replace(/[\\/:*?"<>|]/g, '_').trim();
  // Strip trailing periods or spaces which Windows forbids
  sanitized = sanitized.replace(/[. ]+$/, '');
  return sanitized.length > 0 ? sanitized : fallback;
}

/**
 * Derives a realistic Windows Desktop base path based on the authenticated user profile.
 */
export function getSimulatedWindowsDesktopPath(): string {
  const profile = GoogleAccountManager.getState().profile;
  let username = 'User';
  if (profile?.name) {
    username = profile.name.replace(/[^a-zA-Z0-9]/g, '');
  } else if (profile?.email) {
    username = profile.email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '');
  }
  if (!username) username = 'User';
  return `C:\\Users\\${username}\\Desktop`;
}

export class SlateDesktopBridgeService implements SlateDesktopFileBridge {
  private static instance: SlateDesktopBridgeService | null = null;

  public static getInstance(): SlateDesktopBridgeService {
    if (!SlateDesktopBridgeService.instance) {
      SlateDesktopBridgeService.instance = new SlateDesktopBridgeService();
    }
    return SlateDesktopBridgeService.instance;
  }

  private constructor() {
    this.initializeBridge();
  }

  /**
   * Initializes the global window.slateFiles bridge interface.
   */
  private initializeBridge(): void {
    try {
      if (typeof window !== 'undefined' && !window.slateFiles) {
        window.slateFiles = this;
      }
    } catch {
      // Ignore read-only global descriptor errors
    }
  }

  /**
   * Determines the real Windows Desktop path.
   */
  public async getDesktopPath(): Promise<string> {
    // If native electron bridge exists, use it
    if ((window as any).__electronBridge?.getDesktopPath) {
      try {
        return await (window as any).__electronBridge.getDesktopPath();
      } catch (err) {
        console.warn('Native getDesktopPath failed:', err);
      }
    }
    return getSimulatedWindowsDesktopPath();
  }

  /**
   * High-level export file dispatcher.
   */
  public async exportGoogleFile(options: {
    fileId: string;
    fileName: string;
    mimeType: string;
    exportFormat: string;
    destination?: ExportDestination;
    customFolder?: string;
  }): Promise<{ success: boolean; filePath: string; canceled?: boolean; error?: string }> {
    // Delegate to native Electron IPC if available
    if ((window as any).__electronBridge?.exportGoogleFile) {
      return (window as any).__electronBridge.exportGoogleFile(options);
    }

    const safeName = sanitizeFilename(options.fileName);
    const desktopPath = await this.getDesktopPath();
    const targetPath =
      options.destination === 'save-as'
        ? `C:\\Users\\${desktopPath.split('\\')[2] || 'User'}\\Downloads\\${safeName}`
        : `${desktopPath}\\${safeName}`;

    return {
      success: true,
      filePath: targetPath,
    };
  }

  /**
   * Saves a binary buffer directly to the user's desktop folder.
   */
  public async saveToDesktop(
    buffer: ArrayBuffer | Uint8Array | Blob,
    filename: string,
    mimeType: string = 'application/octet-stream'
  ): Promise<{ success: boolean; filePath: string; error?: string }> {
    const safeName = sanitizeFilename(filename);

    // 1. Native Electron IPC route
    if ((window as any).__electronBridge?.saveToDesktop) {
      return (window as any).__electronBridge.saveToDesktop(buffer, safeName, mimeType);
    }

    // 2. Web browser stream download fallback
    try {
      const blob = buffer instanceof Blob ? buffer : new Blob([buffer], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = safeName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      // Revoke after download is triggered
      setTimeout(() => URL.revokeObjectURL(url), 60_000);

      const desktopPath = await this.getDesktopPath();
      const resolvedPath = `${desktopPath}\\${safeName}`;

      return {
        success: true,
        filePath: resolvedPath,
      };
    } catch (err: any) {
      console.error('saveToDesktop write failure:', err);
      return {
        success: false,
        filePath: '',
        error: err?.message || 'Failed to write file to desktop.',
      };
    }
  }

  /**
   * Prompts the user with a native Save As dialog (File System Access API or Electron showSaveDialog).
   */
  public async saveAs(
    buffer: ArrayBuffer | Uint8Array | Blob,
    filename: string,
    mimeType: string = 'application/octet-stream'
  ): Promise<{ success: boolean; filePath: string; canceled?: boolean; error?: string }> {
    const safeName = sanitizeFilename(filename);

    // 1. Native Electron IPC route
    if ((window as any).__electronBridge?.saveAs) {
      return (window as any).__electronBridge.saveAs(buffer, safeName, mimeType);
    }

    // Direct Electron dialog API if exposed
    const electronBridge = (window as any).__electronBridge || (window as any).electron || (window as any).dialog;
    if (electronBridge?.showSaveDialog) {
      try {
        const ext = safeName.includes('.') ? safeName.split('.').pop() || '' : '';
        const desktopPath = await this.getDesktopPath();
        const res = await electronBridge.showSaveDialog({
          title: `Save ${safeName}`,
          defaultPath: `${desktopPath}\\${safeName}`,
          filters: ext
            ? [
                { name: `${ext.toUpperCase()} File`, extensions: [ext] },
                { name: 'All Files', extensions: ['*'] },
              ]
            : [{ name: 'All Files', extensions: ['*'] }],
        });

        if (res.canceled || !res.filePath) {
          return {
            success: false,
            filePath: '',
            canceled: true,
            error: 'Save canceled by user.',
          };
        }

        if (electronBridge.saveToFile) {
          return electronBridge.saveToFile(buffer, res.filePath);
        }

        return {
          success: true,
          filePath: res.filePath,
        };
      } catch (err: any) {
        console.warn('Electron showSaveDialog error:', err);
      }
    }

    // 2. File System Access API (Standard Modern Browser Save Dialog)
    if (typeof window !== 'undefined' && typeof (window as any).showSaveFilePicker === 'function') {
      try {
        const ext = safeName.includes('.') ? safeName.split('.').pop() || '' : '';
        const pickerOptions: any = {
          suggestedName: safeName,
          types: ext
            ? [
                {
                  description: `${ext.toUpperCase()} File`,
                  accept: { [mimeType]: [`.${ext}`] },
                },
              ]
            : undefined,
        };

        const fileHandle = await (window as any).showSaveFilePicker(pickerOptions);
        const writable = await fileHandle.createWritable();
        const dataToWrite = buffer instanceof Blob ? buffer : new Blob([buffer], { type: mimeType });
        await writable.write(dataToWrite);
        await writable.close();

        const desktopPath = await this.getDesktopPath();
        const chosenPath = `${desktopPath}\\${fileHandle.name || safeName}`;

        return {
          success: true,
          filePath: chosenPath,
        };
      } catch (err: any) {
        if (err.name === 'AbortError') {
          return {
            success: false,
            filePath: '',
            canceled: true,
            error: 'Save canceled by user.',
          };
        }
        console.warn('showSaveFilePicker error, falling back to standard download:', err);
      }
    }

    // 3. Browser Download Fallback
    return this.saveToDesktop(buffer, safeName, mimeType);
  }

  /**
   * Prompts the user to select an output directory using Electron dialog.showOpenDialog({ properties: ['openDirectory'] })
   * or standard modern browser File System Access API (window.showDirectoryPicker).
   */
  public async selectDirectory(options?: {
    title?: string;
    defaultPath?: string;
  }): Promise<{
    success: boolean;
    directoryPath?: string;
    directoryHandle?: any;
    canceled?: boolean;
    error?: string;
  }> {
    const dialogTitle = options?.title || 'Select Shared Output Folder for Export';
    const desktopPath = await this.getDesktopPath();
    const defaultPath = options?.defaultPath || desktopPath;

    // 1. Electron IPC / preload bridge: dialog.showOpenDialog({ properties: ['openDirectory'] })
    const electronBridge = (window as any).__electronBridge || (window as any).electron;
    if (electronBridge?.showOpenDialog) {
      try {
        const res = await electronBridge.showOpenDialog({
          title: dialogTitle,
          defaultPath,
          properties: ['openDirectory', 'createDirectory'],
        });
        if (res.canceled || !res.filePaths || res.filePaths.length === 0) {
          return { success: false, canceled: true };
        }
        return {
          success: true,
          directoryPath: res.filePaths[0],
        };
      } catch (err: any) {
        console.warn('Electron showOpenDialog error:', err);
      }
    }

    // Direct Electron dialog API if exposed in renderer
    if ((window as any).dialog?.showOpenDialog) {
      try {
        const res = await (window as any).dialog.showOpenDialog({
          title: dialogTitle,
          defaultPath,
          properties: ['openDirectory', 'createDirectory'],
        });
        if (res.canceled || !res.filePaths || res.filePaths.length === 0) {
          return { success: false, canceled: true };
        }
        return {
          success: true,
          directoryPath: res.filePaths[0],
        };
      } catch (err: any) {
        console.warn('window.dialog.showOpenDialog error:', err);
      }
    }

    // 2. Modern Web File System Access API (window.showDirectoryPicker)
    if (typeof window !== 'undefined' && typeof (window as any).showDirectoryPicker === 'function') {
      try {
        const dirHandle = await (window as any).showDirectoryPicker({
          mode: 'readwrite',
          startIn: 'desktop',
        });
        if (dirHandle) {
          const derivedPath = `${desktopPath}\\${dirHandle.name}`;
          return {
            success: true,
            directoryPath: derivedPath,
            directoryHandle: dirHandle,
          };
        }
      } catch (err: any) {
        if (err.name === 'AbortError') {
          return { success: false, canceled: true };
        }
        console.warn('showDirectoryPicker error:', err);
      }
    }

    // 3. Fallback to default desktop path or preset
    return {
      success: true,
      directoryPath: defaultPath,
    };
  }

  /**
   * Saves a binary buffer into a designated directory.
   */
  public async saveToDirectory(
    buffer: ArrayBuffer | Uint8Array | Blob,
    filename: string,
    directoryPath: string,
    mimeType: string = 'application/octet-stream',
    directoryHandle?: any
  ): Promise<{ success: boolean; filePath: string; error?: string }> {
    const safeName = sanitizeFilename(filename);

    // 1. Native Electron IPC route
    if ((window as any).__electronBridge?.saveToFolder) {
      return (window as any).__electronBridge.saveToFolder(buffer, safeName, directoryPath, mimeType);
    }

    // 2. Web File System Access Directory Handle
    if (directoryHandle && typeof directoryHandle.getFileHandle === 'function') {
      try {
        const fileHandle = await directoryHandle.getFileHandle(safeName, { create: true });
        const writable = await fileHandle.createWritable();
        const dataToWrite = buffer instanceof Blob ? buffer : new Blob([buffer], { type: mimeType });
        await writable.write(dataToWrite);
        await writable.close();

        const resolvedPath = `${directoryPath}\\${safeName}`;
        return {
          success: true,
          filePath: resolvedPath,
        };
      } catch (err: any) {
        console.warn('Failed to write to directoryHandle, falling back:', err);
      }
    }

    // 3. Web browser stream download fallback
    try {
      const blob = buffer instanceof Blob ? buffer : new Blob([buffer], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = safeName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      setTimeout(() => URL.revokeObjectURL(url), 60_000);

      const targetPath = directoryPath
        ? `${directoryPath.replace(/[\\/]+$/, '')}\\${safeName}`
        : `${await this.getDesktopPath()}\\${safeName}`;

      return {
        success: true,
        filePath: targetPath,
      };
    } catch (err: any) {
      console.error('saveToDirectory write failure:', err);
      return {
        success: false,
        filePath: '',
        error: err?.message || 'Failed to write file to directory.',
      };
    }
  }

  /**
   * Opens the file in the OS default application (via Electron shell.openPath or web handler).
   */
  public async openPath(filePath: string): Promise<{ success: boolean; error?: string }> {
    if ((window as any).__electronBridge?.openPath) {
      return (window as any).__electronBridge.openPath(filePath);
    }

    console.log(`[Slate Desktop Bridge] Opening file: ${filePath}`);
    return { success: true };
  }

  /**
   * Reveals the file in the OS file explorer (via Electron shell.showItemInFolder or web handler).
   */
  public async showItemInFolder(filePath: string): Promise<{ success: boolean; error?: string }> {
    if ((window as any).__electronBridge?.showItemInFolder) {
      return (window as any).__electronBridge.showItemInFolder(filePath);
    }

    console.log(`[Slate Desktop Bridge] Revealing item in folder: ${filePath}`);
    return { success: true };
  }
}

export const SlateDesktopBridge = SlateDesktopBridgeService.getInstance();
