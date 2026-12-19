/**
 * GoogleExportMenu.tsx
 * Reusable dropdown menu component for exporting Docs, Sheets, and Drive files.
 * Provides [ Export ▼ ] button and format selection with Save to Desktop and Save As...
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  Download,
  ChevronDown,
  FileText,
  Table,
  FileCode,
  FileSpreadsheet,
  FolderOpen,
  HardDrive,
  Check,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { DriveItem } from '../../types/slate';
import {
  DOC_EXPORT_FORMATS,
  GoogleExportManager,
  SHEET_EXPORT_FORMATS,
  SLIDE_EXPORT_FORMATS,
} from '../../services/GoogleExportManager';
import {
  DocExportFormat,
  ExportDestination,
  ExportFormatId,
  FormatOption,
  SheetExportFormat,
} from '../../types/slate-export';
import { getDriveFileCategory } from '../../services/GoogleDriveFileRouter';

interface GoogleExportMenuProps {
  file: DriveItem;
  variant?: 'doc' | 'sheet' | 'drive';
  className?: string;
  buttonSize?: 'sm' | 'md';
}

export const GoogleExportMenu: React.FC<GoogleExportMenuProps> = ({
  file,
  variant,
  className = '',
  buttonSize = 'md',
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [hoveredFormat, setHoveredFormat] = useState<ExportFormatId | null>(null);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const category = getDriveFileCategory(file);

  // Determine formats list
  let formats: FormatOption[] = [];
  if (category === 'google-doc' || variant === 'doc') {
    formats = DOC_EXPORT_FORMATS;
  } else if (category === 'google-sheet' || variant === 'sheet') {
    formats = SHEET_EXPORT_FORMATS;
  } else if (category === 'google-slide') {
    formats = SLIDE_EXPORT_FORMATS;
  }

  const isNative = category === 'google-doc' || category === 'google-sheet' || category === 'google-slide';

  const handleExport = async (format: ExportFormatId, destination: ExportDestination) => {
    setIsOpen(false);
    setIsExporting(true);
    try {
      await GoogleExportManager.exportFile(file, format, destination);
    } catch (err) {
      console.error('Export error:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const renderFormatIcon = (formatId: ExportFormatId) => {
    switch (formatId) {
      case 'docx':
        return <FileText className="w-3.5 h-3.5 text-[#90cdf4]" />;
      case 'pdf':
        return <FileText className="w-3.5 h-3.5 text-[#feb2b2]" />;
      case 'txt':
        return <FileCode className="w-3.5 h-3.5 text-[#e2e8f0]" />;
      case 'html':
        return <FileCode className="w-3.5 h-3.5 text-[#fbd38d]" />;
      case 'xlsx':
        return <Table className="w-3.5 h-3.5 text-[#9ae6b4]" />;
      case 'csv':
        return <FileSpreadsheet className="w-3.5 h-3.5 text-[#81e6d9]" />;
      case 'pptx':
        return <FileText className="w-3.5 h-3.5 text-[#fbd38d]" />;
      default:
        return <Download className="w-3.5 h-3.5 text-[#a8c7fa]" />;
    }
  };

  return (
    <div className={`relative inline-block text-left ${className}`} ref={menuRef}>
      {/* Trigger Button: [ Export ▼ ] */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        disabled={isExporting}
        className={`flex items-center gap-1.5 rounded-full font-semibold transition cursor-pointer shadow-xs ${
          buttonSize === 'sm' ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
        } ${
          isOpen
            ? 'bg-[#004a77] text-[#c2e7ff] border border-[#00609b]'
            : 'bg-[#282a2d] hover:bg-[#34373a] text-[#e2e2e6] border border-[#444746]'
        }`}
        title="Export or download file to your computer"
      >
        <Download className={`w-3.5 h-3.5 ${isExporting ? 'animate-bounce text-[#a8c7fa]' : 'text-[#a8c7fa]'}`} />
        <span>Export</span>
        <ChevronDown className={`w-3 h-3 text-[#c4c7c5] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-[#1e2022] border border-[#444746] shadow-2xl z-50 py-2 text-xs overflow-hidden backdrop-blur-lg animate-fade-in">
          <div className="px-3.5 py-2 border-b border-[#444746]/60 flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-[#a8c7fa]">
              {isNative ? 'Export Formats' : 'Download Options'}
            </span>
            <span className="text-[10px] text-[#8e918f] font-mono">Windows / Slate Bridge</span>
          </div>

          {/* Native Formats List */}
          {isNative ? (
            <div className="py-1">
              {formats.map((fmt) => (
                <div
                  key={fmt.id}
                  className="px-2 py-1"
                  onMouseEnter={() => setHoveredFormat(fmt.id)}
                >
                  <div className="px-2.5 py-1.5 rounded-xl hover:bg-[#282a2d] transition flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {renderFormatIcon(fmt.id)}
                        <span className="font-semibold text-white">{fmt.label}</span>
                      </div>
                    </div>
                    {/* Destination actions */}
                    <div className="flex items-center gap-1.5 pl-5.5 mt-0.5">
                      <button
                        onClick={() => handleExport(fmt.id, 'desktop')}
                        className="px-2 py-0.5 rounded-md bg-[#004a77]/30 hover:bg-[#004a77] text-[#a8c7fa] hover:text-white text-[10px] font-medium border border-[#00609b]/50 transition cursor-pointer flex items-center gap-1"
                        title={`Export as ${fmt.label} directly to Windows Desktop`}
                      >
                        <HardDrive className="w-2.5 h-2.5" />
                        <span>To Desktop</span>
                      </button>
                      <button
                        onClick={() => handleExport(fmt.id, 'save-as')}
                        className="px-2 py-0.5 rounded-md bg-[#282a2d] hover:bg-[#383b40] text-[#c4c7c5] hover:text-white text-[10px] font-medium border border-[#444746] transition cursor-pointer flex items-center gap-1"
                        title={`Export as ${fmt.label} and select destination folder`}
                      >
                        <FolderOpen className="w-2.5 h-2.5" />
                        <span>Save As...</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Uploaded original file download options */
            <div className="py-1 px-2 space-y-1">
              <div className="px-3 py-1.5 text-[11px] text-[#c4c7c5]">
                Download original <span className="font-mono text-white">{file.name}</span>
              </div>
              <button
                onClick={() => handleExport('original', 'desktop')}
                className="w-full px-3 py-2 rounded-xl text-left hover:bg-[#282a2d] transition flex items-center gap-2.5 text-white cursor-pointer"
              >
                <HardDrive className="w-3.5 h-3.5 text-[#a8c7fa]" />
                <div>
                  <div className="font-semibold text-xs">Save to Desktop</div>
                  <div className="text-[10px] text-[#8e918f]">Downloads directly to Windows Desktop</div>
                </div>
              </button>
              <button
                onClick={() => handleExport('original', 'save-as')}
                className="w-full px-3 py-2 rounded-xl text-left hover:bg-[#282a2d] transition flex items-center gap-2.5 text-white cursor-pointer"
              >
                <FolderOpen className="w-3.5 h-3.5 text-[#9ae6b4]" />
                <div>
                  <div className="font-semibold text-xs">Save As...</div>
                  <div className="text-[10px] text-[#8e918f]">Choose folder or drive location</div>
                </div>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
