/**
 * WorkspaceSheets.tsx
 * Google Sheets Hub and Authentic Embedded Document Workspace for Slate.
 * Integrates GoogleSheetEmbedView directly in the center workspace panel,
 * connecting Google Drive spreadsheet files with the live Google Sheets interface.
 */

import React, { useState } from 'react';
import {
  Table,
  Plus,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  FileSpreadsheet,
  Layers,
  Sparkles,
  ExternalLink,
  RefreshCw,
  Eye,
} from 'lucide-react';
import { DriveItem, GoogleServicePermissions } from '../../types/slate';
import { GoogleSheetEmbedView } from './GoogleSheetEmbedView';
import { isSheetExplorerItem, getFileTypeMeta } from '../../services/GoogleDriveFileRouter';
import { ServiceErrorCard } from './ServiceErrorCard';
import { emitRemoteFileOpenPreview, emitRemoteFileSelected } from '../../services/PreviewHandoff';

interface WorkspaceSheetsProps {
  files: DriveItem[];
  isDemoMode?: boolean;
  permissions?: GoogleServicePermissions;
  onOpenSetupGuide?: () => void;
  onRefresh?: () => void;
  serviceError?: string | null;
  isSyncing?: boolean;
}

export const WorkspaceSheets: React.FC<WorkspaceSheetsProps> = ({
  files,
  onRefresh,
  serviceError,
  isSyncing = false,
}) => {
  // If there's an API error loading Drive/Sheets, show authentic error card
  if (serviceError) {
    return (
      <ServiceErrorCard
        serviceId="drive"
        serviceTitle="Google Sheets"
        errorMessage={serviceError}
        onRetry={onRefresh || (() => {})}
        isRetrying={isSyncing}
      />
    );
  }

  const sheetFiles = files.filter(isSheetExplorerItem);
  const [selectedSheet, setSelectedSheet] = useState<DriveItem | null>(sheetFiles[0] || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isExplorerCollapsed, setIsExplorerCollapsed] = useState<boolean>(false);
  const [isFocusMode, setIsFocusMode] = useState<boolean>(false);

  // If files change and no sheet is selected, auto-select first
  React.useEffect(() => {
    if (!selectedSheet && sheetFiles.length > 0) {
      setSelectedSheet(sheetFiles[0]);
    }
  }, [sheetFiles, selectedSheet]);

  const filteredSheets = sheetFiles.filter((s) => {
    if (searchQuery) {
      return s.name.toLowerCase().includes(searchQuery.toLowerCase());
    }
    return true;
  });

  const handleToggleFocusMode = () => {
    setIsFocusMode((prev) => {
      const next = !prev;
      setIsExplorerCollapsed(next);
      return next;
    });
  };

  const handleCreateNewSheet = () => {
    const timestamp = Date.now();
    const newSheet: DriveItem = {
      id: `new-${timestamp}`,
      name: `Spreadsheet ${new Date().toLocaleDateString()}`,
      mimeType: 'application/vnd.google-apps.spreadsheet',
      type: 'sheet',
      owner: 'Me',
      modifiedTime: new Date().toISOString(),
      snippet: 'New spreadsheet ready in Slate Workspace',
      webViewLink: 'https://sheets.new',
    };
    setSelectedSheet(newSheet);
  };

  return (
    <div id="workspace-sheets-container" className="h-full flex flex-col bg-[#111214] text-[#e2e2e6] overflow-hidden">
      {/* Sheets App Bar */}
      <div className="px-4 py-3 border-b border-[#444746] bg-[#1a1c1e] flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          {/* Sidebar Toggle */}
          <button
            onClick={() => setIsExplorerCollapsed(!isExplorerCollapsed)}
            className="p-1.5 rounded-lg text-[#c4c7c5] hover:text-white hover:bg-[#282a2d] transition cursor-pointer"
            title={isExplorerCollapsed ? 'Expand Spreadsheet Explorer' : 'Collapse Spreadsheet Explorer'}
          >
            {isExplorerCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>

          <div className="p-1.5 rounded-lg bg-[#0f5223]/30 text-[#4caf50] border border-[#235835]">
            <Table className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">Google Sheets</h2>
            <p className="text-[10px] text-[#8e918f] hidden sm:block">Live Embedded Spreadsheet Interface</p>
          </div>
        </div>

        {/* Global Action Bar */}
        <div className="flex items-center gap-3">
          <div className="relative hidden sm:block">
            <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#c4c7c5]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Spreadsheets..."
              className="w-44 md:w-56 pl-9 pr-4 py-1.5 text-xs rounded-full bg-[#282a2d] border border-transparent focus:border-[#a8c7fa] text-[#e2e2e6] placeholder-[#c4c7c5] focus:outline-none"
            />
          </div>

          {onRefresh && (
            <button
              onClick={onRefresh}
              title="Refresh spreadsheets"
              className="p-1.5 rounded-full hover:bg-[#444746] text-[#c4c7c5] hover:text-white transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            </button>
          )}

          {selectedSheet && (
            <button
              type="button"
              data-testid="sheets-open-preview-btn"
              onClick={() => emitRemoteFileOpenPreview(selectedSheet, 'google-sheets')}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full bg-[#282a2d] hover:bg-[#383b40] text-[#c2e7ff] border border-[#444746] transition cursor-pointer"
              title="Open selected Google Sheet in Universal Preview"
            >
              <Eye className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Preview</span>
            </button>
          )}

          <a
            href="https://sheets.new"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              handleCreateNewSheet();
            }}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full bg-[#d3e3fd] hover:bg-[#c2d7f7] text-[#041e49] shadow-xs transition cursor-pointer"
            title="Create a new Google Spreadsheet at sheets.new"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Sheet</span>
          </a>
        </div>
      </div>

      {/* Sheets Layout: Left Explorer + Center GoogleSheetEmbedView */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Spreadsheet Explorer */}
        {!isExplorerCollapsed && (
          <div className="w-64 sm:w-72 border-r border-[#444746] bg-[#1a1c1e] flex flex-col shrink-0 transition-all duration-200">
            <div className="p-3.5 border-b border-[#444746] flex items-center justify-between">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#c4c7c5] flex items-center gap-1.5">
                <FileSpreadsheet className="w-3.5 h-3.5 text-[#a8c7fa]" />
                <span>Spreadsheets ({filteredSheets.length})</span>
              </div>
            </div>

            {/* List */}
            <div className="flex-1 p-3 overflow-y-auto space-y-2">
              {filteredSheets.length === 0 ? (
                <div className="py-12 px-4 text-center">
                  <div className="w-10 h-10 rounded-full bg-[#282a2d] text-[#8e918f] flex items-center justify-center mx-auto mb-3">
                    <Table className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-semibold text-white mb-1">No Spreadsheets Found</div>
                  <p className="text-[11px] text-[#8e918f] leading-relaxed mb-4">
                    No spreadsheets found in your connected Google Drive account.
                  </p>
                  <a
                    href="https://sheets.new"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#004a77] text-[#c2e7ff] text-xs font-semibold hover:bg-[#005a8f] transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create on Google</span>
                  </a>
                </div>
              ) : (
                filteredSheets.map((sheet) => {
                  const meta = getFileTypeMeta(sheet);
                  const isSelected = selectedSheet?.id === sheet.id;

                  return (
                    <div
                      key={sheet.id}
                      onClick={() => {
                        setSelectedSheet(sheet);
                        emitRemoteFileSelected(sheet, 'google-sheets');
                      }}
                      onDoubleClick={() => emitRemoteFileOpenPreview(sheet, 'google-sheets')}
                      className={`p-3 rounded-2xl border transition cursor-pointer ${
                        isSelected
                          ? 'bg-[#282a2d] border-[#4caf50] text-white shadow-md'
                          : 'bg-[#1a1c1e] border-[#444746] hover:border-[#8e918f] text-[#c4c7c5] hover:bg-[#282a2d]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <div className="p-1.5 rounded-lg bg-[#0f5223]/20 text-[#4caf50] shrink-0 mt-0.5">
                          <Table className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <h3 className="text-xs font-semibold text-white truncate">{sheet.name}</h3>
                            <span
                              className={`text-[9px] px-1.5 py-0.2 rounded font-medium shrink-0 border ${meta.badgeBg} ${meta.badgeText} ${meta.badgeBorder}`}
                            >
                              {meta.label}
                            </span>
                          </div>
                          <p className="text-[10px] text-[#c4c7c5] line-clamp-1 mt-0.5">
                            {sheet.snippet || 'Google Sheet spreadsheet'}
                          </p>
                          <div className="text-[10px] text-[#8e918f] font-mono mt-1.5 flex items-center justify-between">
                            <span>{new Date(sheet.modifiedTime).toLocaleDateString()}</span>
                            <span className="truncate max-w-[80px]">{sheet.owner}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Center: GoogleSheetEmbedView */}
        <div className="flex-1 flex flex-col overflow-hidden bg-[#111214] min-w-0 min-h-0">
          {selectedSheet ? (
            <GoogleSheetEmbedView
              sheet={selectedSheet}
              isFocusMode={isFocusMode}
              onToggleFocusMode={handleToggleFocusMode}
            />
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-[#111214]">
              <div className="w-14 h-14 rounded-3xl bg-[#282a2d] border border-[#444746] text-[#4caf50] flex items-center justify-center mb-4">
                <Table className="w-7 h-7" />
              </div>
              <h2 className="text-sm font-semibold text-white mb-1">Select a Spreadsheet</h2>
              <p className="text-xs text-[#c4c7c5] max-w-sm mb-6">
                Choose a Google Sheet from the explorer to embed and view the live Google Sheets editor in Slate.
              </p>
              <a
                href="https://sheets.new"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-full bg-[#004a77] hover:bg-[#005a8f] text-[#c2e7ff] text-xs font-semibold flex items-center gap-2 transition"
              >
                <Plus className="w-4 h-4" />
                <span>Launch New Google Sheet</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
