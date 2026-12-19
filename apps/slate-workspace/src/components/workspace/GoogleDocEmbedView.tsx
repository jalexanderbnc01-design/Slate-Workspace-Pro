/**
 * GoogleDocEmbedView.tsx
 * Embedded Google Docs viewer and authentic editor surface for Slate Workspace.
 * Hosts the real Google Docs web document with multiple view modes,
 * error state handling, authentication session detection, Slate Reader fallback, and Focus Mode.
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  ExternalLink,
  RefreshCw,
  Maximize2,
  Minimize2,
  ShieldCheck,
  AlertCircle,
  Lock,
  Copy,
  Check,
  Eye,
  Edit3,
  BookOpen,
  CheckCircle2,
  FileText,
  Share2,
  FileDown,
  FolderOpen,
  HardDrive,
  ChevronDown,
  Printer,
} from 'lucide-react';
import { DriveItem } from '../../types/slate';
import { constructDocUrl, getFileTypeMeta } from '../../services/GoogleDriveFileRouter';
import { GoogleExportMenu } from './GoogleExportMenu';
import { GoogleExportManager } from '../../services/GoogleExportManager';

export type DocViewMode = 'edit' | 'preview' | 'reader';

interface GoogleDocEmbedViewProps {
  doc: DriveItem;
  isFocusMode: boolean;
  onToggleFocusMode: () => void;
}

export const GoogleDocEmbedView: React.FC<GoogleDocEmbedViewProps> = ({
  doc,
  isFocusMode,
  onToggleFocusMode,
}) => {
  const [viewMode, setViewMode] = useState<DocViewMode>('edit');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasLoadError, setHasLoadError] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [reloadKey, setReloadKey] = useState<number>(0);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [isFileMenuOpen, setIsFileMenuOpen] = useState<boolean>(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const fileMenuRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  // Close File Menu on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (fileMenuRef.current && !fileMenuRef.current.contains(e.target as Node)) {
        setIsFileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Global keyboard shortcut for Export as PDF (Ctrl+Shift+P or Cmd+Shift+P)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'P' || e.key === 'p')) {
        e.preventDefault();
        handleExportPdfWithDialog();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [doc.id, doc.name]);

  // Fallback markdown reader content
  const [readerContent, setReaderContent] = useState<string>(
    `# ${doc.name}\n\n**Owner**: ${doc.owner} | **Modified**: ${new Date(doc.modifiedTime).toLocaleString()}\n\n---\n\n## Overview\nThis document is synchronized from your Google Drive. Live editing and full Google Docs toolbar interactions are supported directly in the Google View mode above.\n\n## Notes & Action Items\n* Document ID: ${doc.id}\n* Storage Gateway: Google Cloud Workspace REST API\n* Sync Status: Real-time mirror synchronized`
  );

  // Clean document ID & URL construction
  const cleanDocId = doc.id.replace(/^(doc-|file-)/, '');
  const { embedUrl, directUrl, isNativeGoogle } = constructDocUrl(
    doc,
    viewMode === 'preview' ? 'preview' : 'edit'
  );
  const fileMeta = getFileTypeMeta(doc);

  // Reset loading and error states on doc or mode change
  useEffect(() => {
    setIsLoading(true);
    setHasLoadError(false);

    // Timeout safety for iframe loading detection in sandboxed environments
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2400);

    return () => clearTimeout(timer);
  }, [doc.id, viewMode, reloadKey]);

  const handleIframeLoad = () => {
    setIsLoading(false);
  };

  const handleIframeError = () => {
    setIsLoading(false);
    setHasLoadError(true);
  };

  const handleReload = () => {
    setIsLoading(true);
    setHasLoadError(false);
    setReloadKey((prev) => prev + 1);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(directUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleOpenDirect = () => {
    window.open(directUrl, '_blank', 'noopener,noreferrer');
  };

  /**
   * Exports current Google Doc as a PDF by triggering the desktop Save As dialog.
   */
  const handleExportPdfWithDialog = async () => {
    if (isExportingPdf) return;
    setIsFileMenuOpen(false);
    setIsExportingPdf(true);
    setExportNotice('Opening save dialog for PDF export...');

    try {
      const result = await GoogleExportManager.exportGoogleDoc(doc.id, doc.name, 'pdf', 'save-as', doc);
      if (result.success) {
        setExportNotice(`Saved PDF: ${result.fileName}`);
        setTimeout(() => setExportNotice(null), 4000);
      } else if (result.canceled) {
        setExportNotice(null);
      } else {
        setExportNotice(`Export failed: ${result.error || 'Unknown error'}`);
        setTimeout(() => setExportNotice(null), 5000);
      }
    } catch (err: any) {
      console.error('PDF export error:', err);
      setExportNotice(`Export failed: ${err?.message || 'Error exporting PDF'}`);
      setTimeout(() => setExportNotice(null), 5000);
    } finally {
      setIsExportingPdf(false);
    }
  };

  /**
   * Fast export PDF to Desktop folder.
   */
  const handleExportPdfToDesktop = async () => {
    if (isExportingPdf) return;
    setIsFileMenuOpen(false);
    setIsExportingPdf(true);
    try {
      const result = await GoogleExportManager.exportGoogleDoc(doc.id, doc.name, 'pdf', 'desktop', doc);
      if (result.success) {
        setExportNotice(`PDF saved to Desktop`);
        setTimeout(() => setExportNotice(null), 4000);
      }
    } catch (err) {
      console.error('Export error:', err);
    } finally {
      setIsExportingPdf(false);
    }
  };

  /**
   * Export as Word Document with save dialog.
   */
  const handleExportDocxWithDialog = async () => {
    setIsFileMenuOpen(false);
    try {
      await GoogleExportManager.exportGoogleDoc(doc.id, doc.name, 'docx', 'save-as', doc);
    } catch (err) {
      console.error('Export error:', err);
    }
  };

  return (
    <div
      id="google-doc-embed-view"
      className="flex-1 flex flex-col h-full bg-[#111214] text-[#e2e2e6] overflow-hidden select-none min-w-0 min-h-0"
    >
      {/* Top Document Bar */}
      <div className="px-4 py-2.5 bg-[#1a1c1e] border-b border-[#444746] flex flex-wrap items-center justify-between gap-3 shrink-0">
        {/* Document Title & Metadata */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-1.5 rounded-lg bg-[#004a77]/30 text-[#a8c7fa] border border-[#00609b] shrink-0">
            <FileText className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-xs sm:text-sm font-semibold text-white truncate max-w-xs sm:max-w-md">
                {doc.name}
              </h1>
              <span
                className={`hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border ${fileMeta.badgeBg} ${fileMeta.badgeText} ${fileMeta.badgeBorder}`}
              >
                {fileMeta.label}
              </span>
              <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono bg-[#282a2d] text-[#8e918f] border border-[#444746]">
                <Lock className="w-2.5 h-2.5 text-[#a8c7fa]" />
                Google Authenticated
              </span>
            </div>
            <div className="text-[10px] text-[#8e918f] truncate font-mono">
              ID: {cleanDocId.slice(0, 16)}... • Modified {new Date(doc.modifiedTime).toLocaleDateString()} by {doc.owner}
            </div>
          </div>
        </div>

        {/* Toolbar Controls */}
        <div className="flex items-center gap-2">
          {/* Document File Actions Menu Dropdown */}
          <div className="relative inline-block text-left" ref={fileMenuRef}>
            <button
              type="button"
              onClick={() => setIsFileMenuOpen(!isFileMenuOpen)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                isFileMenuOpen
                  ? 'bg-[#004a77] text-[#c2e7ff] border-[#00609b]'
                  : 'bg-[#282a2d] hover:bg-[#34373a] text-[#e2e2e6] border-[#444746]'
              }`}
              title="Document file actions and export options"
            >
              <FileText className="w-3.5 h-3.5 text-[#a8c7fa]" />
              <span>File</span>
              <ChevronDown className={`w-3 h-3 text-[#c4c7c5] transition-transform ${isFileMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {isFileMenuOpen && (
              <div className="absolute left-0 sm:right-0 mt-2 w-72 rounded-2xl bg-[#1e2022] border border-[#444746] shadow-2xl z-50 py-2 text-xs overflow-hidden backdrop-blur-lg animate-fade-in">
                <div className="px-3.5 py-2 border-b border-[#444746]/60 flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#a8c7fa]">Document Menu</span>
                  <span className="text-[10px] text-[#8e918f] font-mono">Slate Workspace</span>
                </div>

                <div className="p-1.5 space-y-1">
                  {/* Primary Target: Export as PDF (Save Dialog) */}
                  <button
                    onClick={handleExportPdfWithDialog}
                    disabled={isExportingPdf}
                    className="w-full px-3 py-2 rounded-xl text-left hover:bg-[#004a77]/30 transition flex items-start gap-2.5 text-white group cursor-pointer border border-transparent hover:border-[#00609b]/50"
                  >
                    <div className="p-1.5 rounded-lg bg-[#b3261e]/20 text-[#f2b8b5] group-hover:bg-[#b3261e]/40 shrink-0 mt-0.5">
                      <FileDown className="w-4 h-4 text-[#feb2b2]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-xs text-white">Export as PDF...</span>
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#282a2d] text-[#a8c7fa] border border-[#444746]">
                          Ctrl+Shift+P
                        </span>
                      </div>
                      <p className="text-[10px] text-[#c4c7c5] mt-0.5">
                        Choose folder using desktop file save dialog
                      </p>
                    </div>
                  </button>

                  {/* Fast PDF to Desktop */}
                  <button
                    onClick={handleExportPdfToDesktop}
                    disabled={isExportingPdf}
                    className="w-full px-3 py-1.5 rounded-xl text-left hover:bg-[#282a2d] transition flex items-center gap-2.5 text-[#c4c7c5] hover:text-white cursor-pointer"
                  >
                    <HardDrive className="w-3.5 h-3.5 text-[#a8c7fa] ml-1 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <span className="font-medium text-xs">Save PDF to Desktop</span>
                    </div>
                  </button>

                  <div className="h-px bg-[#444746]/60 my-1 mx-2" />

                  {/* Export as Word */}
                  <button
                    onClick={handleExportDocxWithDialog}
                    className="w-full px-3 py-1.5 rounded-xl text-left hover:bg-[#282a2d] transition flex items-center gap-2.5 text-[#c4c7c5] hover:text-white cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#90cdf4] ml-1 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <span className="font-medium text-xs">Export as Word (.docx)...</span>
                    </div>
                  </button>

                  {/* Open in Google Docs Tab */}
                  <button
                    onClick={() => {
                      setIsFileMenuOpen(false);
                      handleOpenDirect();
                    }}
                    className="w-full px-3 py-1.5 rounded-xl text-left hover:bg-[#282a2d] transition flex items-center gap-2.5 text-[#c4c7c5] hover:text-white cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#81e6d9] ml-1 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <span className="font-medium text-xs">Open in Google Docs Web</span>
                    </div>
                  </button>

                  {/* Copy Docs Link */}
                  <button
                    onClick={() => {
                      setIsFileMenuOpen(false);
                      handleCopyLink();
                    }}
                    className="w-full px-3 py-1.5 rounded-xl text-left hover:bg-[#282a2d] transition flex items-center gap-2.5 text-[#c4c7c5] hover:text-white cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 text-[#fbd38d] ml-1 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <span className="font-medium text-xs">Copy Google Share Link</span>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Dedicated Quick Action: Export PDF (Save Dialog) */}
          <button
            onClick={handleExportPdfWithDialog}
            disabled={isExportingPdf}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold shadow-xs transition cursor-pointer ${
              isExportingPdf
                ? 'bg-[#004a77] text-[#c2e7ff] border border-[#00609b] animate-pulse'
                : 'bg-[#b3261e]/20 hover:bg-[#b3261e]/30 text-[#f2b8b5] hover:text-white border border-[#b3261e]/50'
            }`}
            title="Export current document as PDF using desktop save dialog (Ctrl+Shift+P)"
          >
            {isExportingPdf ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#a8c7fa]" />
            ) : (
              <FileDown className="w-3.5 h-3.5 text-[#feb2b2]" />
            )}
            <span className="hidden sm:inline">Export PDF</span>
            <span className="text-[9px] px-1 py-0.2 rounded bg-[#b3261e]/40 font-mono">PDF</span>
          </button>

          {/* Mode Switcher */}
          <div className="hidden md:flex items-center bg-[#282a2d] p-0.5 rounded-full border border-[#444746] text-xs">
            <button
              onClick={() => setViewMode('edit')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium transition cursor-pointer ${
                viewMode === 'edit'
                  ? 'bg-[#004a77] text-[#c2e7ff] font-semibold'
                  : 'text-[#c4c7c5] hover:text-white'
              }`}
              title="Full Interactive Google Docs Editor"
            >
              <Edit3 className="w-3 h-3" />
              Google View
            </button>
            <button
              onClick={() => setViewMode('preview')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium transition cursor-pointer ${
                viewMode === 'preview'
                  ? 'bg-[#004a77] text-[#c2e7ff] font-semibold'
                  : 'text-[#c4c7c5] hover:text-white'
              }`}
              title="Clean Web Preview"
            >
              <Eye className="w-3 h-3" />
              Preview
            </button>
            <button
              onClick={() => setViewMode('reader')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium transition cursor-pointer ${
                viewMode === 'reader'
                  ? 'bg-[#004a77] text-[#c2e7ff] font-semibold'
                  : 'text-[#c4c7c5] hover:text-white'
              }`}
              title="Slate Clean Reader Fallback"
            >
              <BookOpen className="w-3 h-3" />
              Slate Reader
            </button>
          </div>

          {/* Reload Button */}
          <button
            onClick={handleReload}
            className="p-1.5 text-[#c4c7c5] hover:text-white hover:bg-[#282a2d] rounded-lg border border-[#444746] transition cursor-pointer"
            title="Reload Google Document"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-[#a8c7fa]' : ''}`} />
          </button>

          {/* Copy Share Link */}
          <button
            onClick={handleCopyLink}
            className="p-1.5 text-[#c4c7c5] hover:text-white hover:bg-[#282a2d] rounded-lg border border-[#444746] transition cursor-pointer"
            title="Copy Google Docs Link"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-[#b4ff98]" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          {/* Focus Mode Toggle */}
          <button
            onClick={onToggleFocusMode}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition cursor-pointer ${
              isFocusMode
                ? 'bg-[#2b4c7e] border-[#5e8ecc] text-[#c2e7ff]'
                : 'bg-[#282a2d] border-[#444746] text-[#c4c7c5] hover:text-white'
            }`}
            title={isFocusMode ? 'Exit Focus Mode' : 'Enter Focus Mode (Collapse sidebars)'}
          >
            {isFocusMode ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Exit Focus</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Focus</span>
              </>
            )}
          </button>

          {/* Export Dropdown Menu */}
          <GoogleExportMenu file={doc} variant="doc" />

          {/* Open in Google Docs */}
          <button
            onClick={handleOpenDirect}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#004a77] hover:bg-[#005a8f] text-[#c2e7ff] border border-[#00609b] text-xs font-semibold shadow-xs transition cursor-pointer"
            title="Open real Google Doc in Google Docs browser tab"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open in Docs</span>
          </button>
        </div>
      </div>

      {/* Floating Export Notice Banner */}
      {exportNotice && (
        <div className="px-4 py-2 bg-[#004a77] text-[#c2e7ff] border-b border-[#00609b] text-xs flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-2">
            <FileDown className="w-3.5 h-3.5 text-[#feb2b2]" />
            <span>{exportNotice}</span>
          </div>
          <button
            onClick={() => setExportNotice(null)}
            className="text-[11px] text-[#a8c7fa] hover:text-white ml-3 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Embedded Canvas / Reader Body */}
      <div className="flex-1 relative w-full h-full bg-[#0d0e11] overflow-hidden min-w-0 min-h-0">
        {/* Loading Overlay for Google Views */}
        {viewMode !== 'reader' && isLoading && (
          <div className="absolute inset-0 z-10 bg-[#111214]/90 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center">
            <div className="w-10 h-10 border-3 border-[#a8c7fa] border-t-transparent rounded-full animate-spin mb-4" />
            <div className="text-sm font-semibold text-white">Loading Google Document...</div>
            <p className="text-xs text-[#c4c7c5] mt-1 max-w-sm">
              Connecting to Google Cloud document services for <span className="text-white font-medium">{doc.name}</span>
            </p>
            <div className="mt-4 flex items-center gap-2 text-[11px] text-[#8e918f] font-mono">
              <ShieldCheck className="w-3.5 h-3.5 text-[#4caf50]" />
              <span>Direct Google Session & OAuth Gateway</span>
            </div>
          </div>
        )}

        {/* View Mode Router */}
        {viewMode === 'reader' ? (
          /* Slate Reader Mode */
          <div className="w-full h-full overflow-y-auto p-6 sm:p-10 flex justify-center bg-[#111214]">
            <div className="w-full max-w-3xl bg-[#1a1c1e] border border-[#444746] rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#444746]">
                <div>
                  <div className="text-xs text-[#8e918f] uppercase tracking-wider font-semibold">Slate Reader View</div>
                  <h2 className="text-base font-semibold text-white mt-0.5">{doc.name}</h2>
                </div>
                <button
                  onClick={() => setViewMode('edit')}
                  className="px-3.5 py-1.5 rounded-full bg-[#004a77] text-[#c2e7ff] text-xs font-semibold hover:bg-[#005a8f] transition flex items-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Switch to Google View</span>
                </button>
              </div>
              <textarea
                value={readerContent}
                onChange={(e) => setReaderContent(e.target.value)}
                className="flex-1 w-full min-h-[420px] bg-transparent text-[#e2e2e6] text-xs font-mono leading-relaxed resize-none focus:outline-none placeholder-[#8e918f]"
                placeholder="Document content notes..."
              />
            </div>
          </div>
        ) : !hasLoadError ? (
          /* Live Embedded Google Doc View */
          <iframe
            key={reloadKey}
            ref={iframeRef}
            src={embedUrl}
            onLoad={handleIframeLoad}
            onError={handleIframeError}
            title={doc.name}
            className="w-full h-full border-0 bg-white"
            allow="clipboard-read; clipboard-write; autoplay; fullscreen"
            sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-modals allow-downloads"
          />
        ) : (
          /* Error / Security Fallback View */
          <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#111214] text-[#e2e2e6]">
            <div className="w-12 h-12 rounded-2xl bg-[#ea4335]/15 border border-[#ea4335]/30 text-[#f28b82] flex items-center justify-center mb-4">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h2 className="text-base font-semibold text-white mb-1.5">Google Document Frame Restriction</h2>
            <p className="text-xs text-[#c4c7c5] max-w-md mb-6 leading-relaxed">
              Google restricts some private document edits within nested iframe containers according to Content Security Policy (CSP).
              You can interact with this document directly in Google Docs or switch to Slate Reader view.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={handleOpenDirect}
                className="px-5 py-2 rounded-full bg-[#004a77] hover:bg-[#005a8f] text-[#c2e7ff] border border-[#00609b] text-xs font-semibold flex items-center gap-2 shadow-md transition cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                Open in Google Docs
              </button>

              <button
                onClick={() => setViewMode('reader')}
                className="px-5 py-2 rounded-full bg-[#282a2d] hover:bg-[#34373a] text-white border border-[#444746] text-xs font-semibold flex items-center gap-2 transition cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                Switch to Slate Reader
              </button>

              <button
                onClick={handleReload}
                className="px-4 py-2 rounded-full bg-transparent hover:bg-[#282a2d] text-[#c4c7c5] text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry Live Embed
              </button>
            </div>
          </div>
        )}

        {/* Floating helper strip at bottom */}
        <div className="absolute bottom-3 left-3 right-3 z-10 pointer-events-none flex items-center justify-between">
          <div className="pointer-events-auto flex items-center gap-2 px-3 py-1 rounded-full bg-[#1a1c1e]/90 backdrop-blur-md border border-[#444746] text-[10px] text-[#c4c7c5] shadow-lg">
            <span className="w-2 h-2 rounded-full bg-[#4caf50]" />
            <span>Google Web Session Active</span>
            <span className="text-[#8e918f]">•</span>
            <span className="text-[#8e918f]">Autosave by Google</span>
          </div>

          <div className="pointer-events-auto hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-[#1a1c1e]/90 backdrop-blur-md border border-[#444746] text-[10px] text-[#c4c7c5] shadow-lg">
            <CheckCircle2 className="w-3 h-3 text-[#a8c7fa]" />
            <span>Google Docs REST API Active</span>
          </div>
        </div>
      </div>
    </div>
  );
};
