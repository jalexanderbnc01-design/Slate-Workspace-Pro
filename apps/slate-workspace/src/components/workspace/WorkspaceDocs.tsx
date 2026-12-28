/**
 * WorkspaceDocs.tsx
 * Google Docs Hub and Authentic Embedded Document Workspace for Slate.
 * Integrates GoogleDocEmbedView directly in the center workspace panel,
 * connecting Google Drive document files with the live Google Docs interface.
 */

import React, { useState } from 'react';
import {
  FileText,
  Plus,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  Files,
  ExternalLink,
  RefreshCw,
  FileDown,
  Eye,
} from 'lucide-react';
import { DriveItem, GoogleServicePermissions } from '../../types/slate';
import { GoogleDocEmbedView } from './GoogleDocEmbedView';
import { isDocExplorerItem, getFileTypeMeta } from '../../services/GoogleDriveFileRouter';
import { ServiceErrorCard } from './ServiceErrorCard';
import { GoogleExportManager } from '../../services/GoogleExportManager';
import { emitRemoteFileOpenPreview, emitRemoteFileSelected } from '../../services/PreviewHandoff';

interface WorkspaceDocsProps {
  files: DriveItem[];
  isDemoMode?: boolean;
  permissions?: GoogleServicePermissions;
  onOpenSetupGuide?: () => void;
  onRefresh?: () => void;
  serviceError?: string | null;
  isSyncing?: boolean;
}

export const WorkspaceDocs: React.FC<WorkspaceDocsProps> = ({
  files,
  onRefresh,
  serviceError,
  isSyncing = false,
}) => {
  // If there's an API error loading Drive/Docs, show authentic error card
  if (serviceError) {
    return (
      <ServiceErrorCard
        serviceId="drive"
        serviceTitle="Google Docs"
        errorMessage={serviceError}
        onRetry={onRefresh || (() => {})}
        isRetrying={isSyncing}
      />
    );
  }

  // Accurately filter document files (excluding spreadsheets, slides, etc.)
  const docFiles = files.filter(isDocExplorerItem);
  const [selectedDoc, setSelectedDoc] = useState<DriveItem | null>(docFiles[0] || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isExplorerCollapsed, setIsExplorerCollapsed] = useState<boolean>(false);
  const [isFocusMode, setIsFocusMode] = useState<boolean>(false);

  // If files change and no document is selected, select the first one
  React.useEffect(() => {
    if (!selectedDoc && docFiles.length > 0) {
      setSelectedDoc(docFiles[0]);
    }
  }, [docFiles, selectedDoc]);

  const filteredDocs = docFiles.filter((d) => {
    if (searchQuery) {
      return (
        d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (d.snippet && d.snippet.toLowerCase().includes(searchQuery.toLowerCase()))
      );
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

  const handleCreateNewDoc = () => {
    const timestamp = Date.now();
    const newDoc: DriveItem = {
      id: `new-doc-${timestamp}`,
      name: `Document ${new Date().toLocaleDateString()}`,
      mimeType: 'application/vnd.google-apps.document',
      type: 'doc',
      owner: 'Me',
      modifiedTime: new Date().toISOString(),
      snippet: 'New Google Doc created in Slate Workspace',
      webViewLink: 'https://docs.new',
    };
    setSelectedDoc(newDoc);
  };

  return (
    <div id="workspace-docs-container" className="h-full flex flex-col bg-[#111214] text-[#e2e2e6] overflow-hidden">
      {/* Docs App Bar */}
      <div className="px-4 py-3 border-b border-[#444746] bg-[#1a1c1e] flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          {/* Sidebar Toggle */}
          <button
            onClick={() => setIsExplorerCollapsed(!isExplorerCollapsed)}
            className="p-1.5 rounded-lg text-[#c4c7c5] hover:text-white hover:bg-[#282a2d] transition cursor-pointer"
            title={isExplorerCollapsed ? 'Expand Document Explorer' : 'Collapse Document Explorer'}
          >
            {isExplorerCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>

          <div className="p-1.5 rounded-lg bg-[#004a77]/30 text-[#a8c7fa] border border-[#00609b]">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">Google Docs</h2>
            <p className="text-[10px] text-[#8e918f] hidden sm:block">
              {docFiles.length} document{docFiles.length === 1 ? '' : 's'} synced from Drive
            </p>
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
              placeholder="Search Docs..."
              className="w-44 md:w-56 pl-9 pr-4 py-1.5 text-xs rounded-full bg-[#282a2d] border border-transparent focus:border-[#a8c7fa] text-[#e2e2e6] placeholder-[#c4c7c5] focus:outline-none"
            />
          </div>

          {onRefresh && (
            <button
              onClick={onRefresh}
              title="Refresh docs"
              className="p-1.5 rounded-full hover:bg-[#444746] text-[#c4c7c5] hover:text-white transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            </button>
          )}

          {selectedDoc && (
            <button
              type="button"
              data-testid="docs-open-preview-btn"
              onClick={() => emitRemoteFileOpenPreview(selectedDoc, 'google-docs')}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full bg-[#282a2d] hover:bg-[#383b40] text-[#c2e7ff] border border-[#444746] transition cursor-pointer"
              title="Open selected Google Doc in Universal Preview"
            >
              <Eye className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Preview</span>
            </button>
          )}

          <a
            href="https://docs.new"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              handleCreateNewDoc();
            }}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full bg-[#d3e3fd] hover:bg-[#c2d7f7] text-[#041e49] shadow-xs transition cursor-pointer"
            title="Create a new Google Doc at docs.new"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Doc</span>
          </a>
        </div>
      </div>

      {/* Docs Layout: Left Document Explorer + Center GoogleDocEmbedView */}
      <div className="flex-1 flex overflow-hidden min-w-0 min-h-0">
        {/* Left: Document Explorer */}
        {!isExplorerCollapsed && (
          <div className="w-64 sm:w-72 border-r border-[#444746] bg-[#1a1c1e] flex flex-col shrink-0 transition-all duration-200">
            <div className="p-3.5 border-b border-[#444746] flex items-center justify-between">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#c4c7c5] flex items-center gap-1.5">
                <Files className="w-3.5 h-3.5 text-[#a8c7fa]" />
                <span>Documents ({filteredDocs.length})</span>
              </div>
            </div>

            {/* List */}
            <div className="flex-1 p-3 overflow-y-auto space-y-2">
              {filteredDocs.length === 0 ? (
                <div className="py-12 px-4 text-center">
                  <div className="w-10 h-10 rounded-full bg-[#282a2d] text-[#8e918f] flex items-center justify-center mx-auto mb-3">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-semibold text-white mb-1">No Documents Found</div>
                  <p className="text-[11px] text-[#8e918f] leading-relaxed mb-4">
                    No documents found in your connected Google account.
                  </p>
                  <a
                    href="https://docs.new"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#004a77] text-[#c2e7ff] text-xs font-semibold hover:bg-[#005a8f] transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create on Google</span>
                  </a>
                </div>
              ) : (
                filteredDocs.map((doc) => {
                  const meta = getFileTypeMeta(doc);
                  const isSelected = selectedDoc?.id === doc.id;

                  return (
                    <div
                      key={doc.id}
                      onClick={() => {
                        setSelectedDoc(doc);
                        emitRemoteFileSelected(doc, 'google-docs');
                      }}
                      onDoubleClick={() => emitRemoteFileOpenPreview(doc, 'google-docs')}
                      className={`p-3 rounded-2xl border transition cursor-pointer ${
                        isSelected
                          ? 'bg-[#282a2d] border-[#a8c7fa] text-white shadow-md'
                          : 'bg-[#1a1c1e] border-[#444746] hover:border-[#8e918f] text-[#c4c7c5] hover:bg-[#282a2d]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <div className="p-1.5 rounded-lg bg-[#004a77]/20 text-[#a8c7fa] shrink-0 mt-0.5">
                          <FileText className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <h3 className="text-xs font-semibold text-white truncate">{doc.name}</h3>
                            <span
                              className={`text-[9px] px-1.5 py-0.2 rounded font-medium shrink-0 border ${meta.badgeBg} ${meta.badgeText} ${meta.badgeBorder}`}
                            >
                              {meta.label}
                            </span>
                          </div>
                          <p className="text-[10px] text-[#c4c7c5] line-clamp-1 mt-0.5">
                            {doc.snippet || 'Google Doc file'}
                          </p>
                          <div className="text-[10px] text-[#8e918f] font-mono mt-1.5 flex items-center justify-between">
                            <span>{new Date(doc.modifiedTime).toLocaleDateString()}</span>
                            <div className="flex items-center gap-1">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  GoogleExportManager.exportGoogleDoc(doc.id, doc.name, 'pdf', 'save-as', doc);
                                }}
                                className="p-1 rounded hover:bg-[#444746] text-[#c4c7c5] hover:text-[#feb2b2] transition cursor-pointer"
                                title={`Export "${doc.name}" as PDF using desktop save dialog`}
                              >
                                <FileDown className="w-3 h-3" />
                              </button>
                              <span className="truncate max-w-[70px]">{doc.owner}</span>
                            </div>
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

        {/* Center: GoogleDocEmbedView */}
        <div className="flex-1 flex flex-col overflow-hidden bg-[#111214] min-w-0 min-h-0">
          {selectedDoc ? (
            <GoogleDocEmbedView
              doc={selectedDoc}
              isFocusMode={isFocusMode}
              onToggleFocusMode={handleToggleFocusMode}
            />
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-[#111214]">
              <div className="w-14 h-14 rounded-3xl bg-[#282a2d] border border-[#444746] text-[#a8c7fa] flex items-center justify-center mb-4">
                <FileText className="w-7 h-7" />
              </div>
              <h2 className="text-sm font-semibold text-white mb-1">Select a Document</h2>
              <p className="text-xs text-[#c4c7c5] max-w-sm mb-6">
                Choose a Google Doc from the explorer to embed and view the live Google Docs editor in Slate.
              </p>
              <a
                href="https://docs.new"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-full bg-[#004a77] hover:bg-[#005a8f] text-[#c2e7ff] text-xs font-semibold flex items-center gap-2 transition"
              >
                <Plus className="w-4 h-4" />
                <span>Launch New Google Doc</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
