/**
 * DriveContextMenu.tsx
 * Right-click context menu and action modal for Google Drive files.
 * Provides Open, Download Original, Export As (Word, PDF, Excel, etc.), Save to Desktop, and Save As...
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  ExternalLink,
  Download,
  HardDrive,
  FolderOpen,
  FileText,
  Table,
  FileCode,
  FileSpreadsheet,
  Trash2,
  Star,
  Copy,
  ChevronRight,
  Info,
  Archive,
} from 'lucide-react';
import { DriveItem } from '../../types/slate';
import {
  DOC_EXPORT_FORMATS,
  GoogleExportManager,
  SHEET_EXPORT_FORMATS,
  SLIDE_EXPORT_FORMATS,
} from '../../services/GoogleExportManager';
import { getDriveFileCategory } from '../../services/GoogleDriveFileRouter';
import { ExportDestination, ExportFormatId, FormatOption } from '../../types/slate-export';

interface DriveContextMenuProps {
  file: DriveItem;
  x: number;
  y: number;
  onClose: () => void;
  onOpen?: (file: DriveItem) => void;
  selectedFiles?: DriveItem[];
  onBatchExport?: (destination: ExportDestination) => void;
  onDeselectAll?: () => void;
}

export const DriveContextMenu: React.FC<DriveContextMenuProps> = ({
  file,
  x,
  y,
  onClose,
  onOpen,
  selectedFiles = [],
  onBatchExport,
  onDeselectAll,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const [showExportSubmenu, setShowExportSubmenu] = useState<boolean>(false);

  const isMultiSelect = selectedFiles.length > 1 && selectedFiles.some((f) => f.id === file.id);
  const isFolder = file.type === 'folder';

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const category = getDriveFileCategory(file);
  const isNative = category === 'google-doc' || category === 'google-sheet' || category === 'google-slide';

  let formats: FormatOption[] = [];
  if (category === 'google-doc') formats = DOC_EXPORT_FORMATS;
  else if (category === 'google-sheet') formats = SHEET_EXPORT_FORMATS;
  else if (category === 'google-slide') formats = SLIDE_EXPORT_FORMATS;

  const handleExport = async (format: ExportFormatId, destination: ExportDestination) => {
    onClose();
    await GoogleExportManager.exportFile(file, format, destination);
  };

  const handleExportFolderZip = async (destination: ExportDestination) => {
    onClose();
    await GoogleExportManager.exportFolderAsZip(file, destination);
  };

  const handleExportMultiZip = async (destination: ExportDestination) => {
    onClose();
    await GoogleExportManager.exportMultipleFilesAsZip(selectedFiles, 'Selected_Drive_Files', destination);
  };

  const handleQuickSaveToDesktop = async () => {
    onClose();
    if (isMultiSelect && onBatchExport) {
      onBatchExport('desktop');
    } else if (isFolder) {
      await GoogleExportManager.exportFolderAsZip(file, 'desktop');
    } else {
      await GoogleExportManager.exportFile(file, undefined, 'desktop');
    }
  };

  const handleQuickSaveAs = async () => {
    onClose();
    if (isMultiSelect && onBatchExport) {
      onBatchExport('save-as');
    } else if (isFolder) {
      await GoogleExportManager.exportFolderAsZip(file, 'save-as');
    } else {
      await GoogleExportManager.exportFile(file, undefined, 'save-as');
    }
  };

  const adjustedX = Math.min(x, window.innerWidth - 260);
  const adjustedY = Math.min(y, window.innerHeight - 340);

  return (
    <div
      ref={menuRef}
      style={{ left: `${adjustedX}px`, top: `${adjustedY}px` }}
      className="fixed z-50 w-60 rounded-2xl bg-[#1e2022] border border-[#444746] shadow-2xl py-1.5 text-xs text-[#e2e2e6] backdrop-blur-xl animate-fade-in"
    >
      {/* File Header */}
      <div className="px-3 py-1.5 border-b border-[#444746]/60 flex items-center gap-2">
        <div className="p-1 rounded bg-[#282a2d] text-[#a8c7fa] shrink-0">
          {isFolder ? (
            <FolderOpen className="w-3.5 h-3.5 text-[#ffb74d]" />
          ) : category === 'google-doc' ? (
            <FileText className="w-3.5 h-3.5" />
          ) : category === 'google-sheet' ? (
            <Table className="w-3.5 h-3.5" />
          ) : (
            <Download className="w-3.5 h-3.5" />
          )}
        </div>
        <div className="min-w-0">
          <div className="font-semibold text-white truncate max-w-[170px]">{file.name}</div>
          <div className="text-[10px] text-[#8e918f] uppercase font-mono">{file.type}</div>
        </div>
      </div>

      {/* Primary Actions */}
      <div className="py-1">
        {onOpen && !isMultiSelect && (
          <button
            onClick={() => {
              onClose();
              onOpen(file);
            }}
            className="w-full px-3 py-1.5 text-left hover:bg-[#282a2d] transition flex items-center gap-2 text-white cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#a8c7fa]" />
            <span>Open in Slate</span>
          </button>
        )}

        {/* Folder Export as ZIP Option */}
        {isFolder && (
          <button
            onClick={() => handleExportFolderZip('desktop')}
            className="w-full px-3 py-1.5 text-left hover:bg-[#282a2d] transition flex items-center gap-2 text-[#a8c7fa] font-medium cursor-pointer"
          >
            <Archive className="w-3.5 h-3.5" />
            <span>Export Folder as .ZIP Archive</span>
          </button>
        )}

        {/* Multi-Select ZIP Archive */}
        {isMultiSelect && (
          <button
            onClick={() => handleExportMultiZip('desktop')}
            className="w-full px-3 py-1.5 text-left hover:bg-[#282a2d] transition flex items-center gap-2 text-[#a8c7fa] font-medium cursor-pointer"
          >
            <Archive className="w-3.5 h-3.5" />
            <span>Export ({selectedFiles.length}) as .ZIP</span>
          </button>
        )}

        {/* Quick Save to Desktop */}
        <button
          onClick={handleQuickSaveToDesktop}
          className="w-full px-3 py-1.5 text-left hover:bg-[#282a2d] transition flex items-center gap-2 text-white cursor-pointer"
        >
          <HardDrive className="w-3.5 h-3.5 text-[#4caf50]" />
          <span>
            {isMultiSelect
              ? `Queue Export (${selectedFiles.length}) to Desktop`
              : isFolder
              ? 'Save Folder to Desktop'
              : 'Save to Desktop'}
          </span>
        </button>

        {/* Quick Save As */}
        <button
          onClick={handleQuickSaveAs}
          className="w-full px-3 py-1.5 text-left hover:bg-[#282a2d] transition flex items-center gap-2 text-white cursor-pointer"
        >
          <FolderOpen className="w-3.5 h-3.5 text-[#ffb74d]" />
          <span>
            {isMultiSelect
              ? `Queue Save As... (${selectedFiles.length})`
              : isFolder
              ? 'Save Folder As...'
              : 'Save As...'}
          </span>
        </button>

        {isMultiSelect && onDeselectAll && (
          <button
            onClick={() => {
              onClose();
              onDeselectAll();
            }}
            className="w-full px-3 py-1.5 text-left hover:bg-[#282a2d] transition flex items-center gap-2 text-[#feb2b2] cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5 opacity-60" />
            <span>Deselect All ({selectedFiles.length})</span>
          </button>
        )}
      </div>

      {/* Export / Download Section */}
      {!isFolder && (
        <div className="py-1 border-t border-[#444746]/60 relative">
          {isNative ? (
            <div
              className="relative"
              onMouseEnter={() => setShowExportSubmenu(true)}
              onMouseLeave={() => setShowExportSubmenu(false)}
            >
              <button className="w-full px-3 py-1.5 text-left hover:bg-[#282a2d] transition flex items-center justify-between text-white cursor-pointer">
                <div className="flex items-center gap-2">
                  <Download className="w-3.5 h-3.5 text-[#a8c7fa]" />
                  <span>Export As...</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-[#8e918f]" />
              </button>

              {/* Submenu for Native formats */}
              {showExportSubmenu && (
                <div className="absolute left-full top-0 -ml-1 w-52 rounded-2xl bg-[#1e2022] border border-[#444746] shadow-2xl py-1.5 text-xs text-[#e2e2e6] z-50">
                  <div className="px-3 py-1 text-[10px] text-[#8e918f] font-mono border-b border-[#444746]/50">
                    Select Format
                  </div>
                  {formats.map((fmt) => (
                    <div key={fmt.id} className="p-1">
                      <div className="text-[11px] font-semibold text-white px-2 py-0.5">{fmt.label}</div>
                      <div className="flex gap-1 px-2">
                        <button
                          onClick={() => handleExport(fmt.id, 'desktop')}
                          className="flex-1 py-1 px-1.5 rounded bg-[#004a77]/30 hover:bg-[#004a77] text-[#a8c7fa] hover:text-white text-[10px] text-center transition cursor-pointer"
                        >
                          Desktop
                        </button>
                        <button
                          onClick={() => handleExport(fmt.id, 'save-as')}
                          className="flex-1 py-1 px-1.5 rounded bg-[#282a2d] hover:bg-[#383b40] text-[#c4c7c5] hover:text-white text-[10px] text-center transition cursor-pointer"
                        >
                          Save As...
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => handleExport('original', 'desktop')}
              className="w-full px-3 py-1.5 text-left hover:bg-[#282a2d] transition flex items-center gap-2 text-white cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#a8c7fa]" />
              <span>Download Original</span>
            </button>
          )}
        </div>
      )}

      {/* External Link */}
      {file.webViewLink && (
        <div className="py-1 border-t border-[#444746]/60">
          <a
            href={file.webViewLink}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="w-full px-3 py-1.5 text-left hover:bg-[#282a2d] transition flex items-center gap-2 text-[#c4c7c5] hover:text-white cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open on Google Drive</span>
          </a>
        </div>
      )}
    </div>
  );
};
