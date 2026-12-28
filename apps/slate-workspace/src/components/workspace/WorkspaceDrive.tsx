/**
 * WorkspaceDrive.tsx
 * Google Material 3 Drive File Browser interface for Slate Workspace.
 * Connected 100% to authentic Google Drive REST API.
 * Features comprehensive multi-selection (Shift+click range, Ctrl+click toggle, Ctrl+A),
 * and queued background batch downloads via GoogleExportManager.
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  FolderOpen,
  FileText,
  Table,
  File,
  Star,
  Clock,
  Users,
  Trash2,
  Search,
  LayoutGrid,
  List,
  ExternalLink,
  RefreshCw,
  HardDrive,
  Download,
  Info,
  X,
  CheckSquare,
  Square,
  MinusSquare,
  MoreVertical,
  ListOrdered,
  Layers,
  Eye,
} from 'lucide-react';
import { DriveItem, GoogleServicePermissions } from '../../types/slate';
import { ServiceConnectPrompt } from './ServiceConnectPrompt';
import { ServiceErrorCard } from './ServiceErrorCard';
import { DriveContextMenu } from './DriveContextMenu';
import { GoogleExportMenu } from './GoogleExportMenu';
import { GoogleExportManager } from '../../services/GoogleExportManager';
import { ExportDestination } from '../../types/slate-export';
import { WorkspaceGooglePicker } from './WorkspaceGooglePicker';
import { emitRemoteFileOpenPreview, emitRemoteFileSelected } from '../../services/PreviewHandoff';

interface WorkspaceDriveProps {
  files: DriveItem[];
  isDemoMode: boolean;
  onRefresh: () => void;
  permissions?: GoogleServicePermissions;
  onOpenSetupGuide?: () => void;
  serviceError?: string | null;
  isSyncing?: boolean;
  onNavigateToDoc?: (doc: DriveItem) => void;
  onNavigateToSheet?: (sheet: DriveItem) => void;
}

export const WorkspaceDrive: React.FC<WorkspaceDriveProps> = ({
  files,
  isDemoMode,
  onRefresh,
  permissions,
  onOpenSetupGuide,
  serviceError,
  isSyncing = false,
  onNavigateToDoc,
  onNavigateToSheet,
}) => {
  const isDriveAuthorized = permissions?.drive === 'AUTHORIZED' || permissions?.drive === 'NOT_REQUESTED' || isDemoMode;

  const [activeFolder, setActiveFolder] = useState<'my-drive' | 'recent' | 'starred' | 'shared' | 'trash'>('my-drive');
  const [viewStyle, setViewStyle] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFile, setSelectedFile] = useState<DriveItem | null>(null);
  // Phase 3 §5: official Google Picker (backend picker-session authority)
  const [pickerOpen, setPickerOpen] = useState(false);

  // Context Menu State
  const [contextMenu, setContextMenu] = useState<{ file: DriveItem; x: number; y: number } | null>(null);

  // Multi-Selection State & Range Tracking
  const [selectedFileIds, setSelectedFileIds] = useState<Set<string>>(new Set());
  const [lastSelectedFileId, setLastSelectedFileId] = useState<string | null>(null);

  // Filter files
  const filteredFiles = files.filter((f) => {
    if (activeFolder === 'starred' && !f.starred) return false;
    if (activeFolder === 'shared' && !f.shared) return false;
    if (activeFolder === 'trash' && !f.trashed) return false;
    if (activeFolder !== 'trash' && f.trashed) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return f.name.toLowerCase().includes(q) || f.snippet?.toLowerCase().includes(q);
    }
    return true;
  });

  // Keyboard Shortcuts: Ctrl+A / Cmd+A to select all, Escape to deselect
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in search input
      if ((e.target as HTMLElement)?.tagName === 'INPUT' || (e.target as HTMLElement)?.tagName === 'TEXTAREA') {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setSelectedFileIds(new Set(filteredFiles.map((f) => f.id)));
      } else if (e.key === 'Escape') {
        if (selectedFileIds.size > 0) {
          e.preventDefault();
          setSelectedFileIds(new Set());
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filteredFiles, selectedFileIds.size]);

  // If there's an API error loading Google Drive, show authentic error card
  if (serviceError) {
    return (
      <ServiceErrorCard
        serviceId="drive"
        serviceTitle="Google Drive"
        errorMessage={serviceError}
        onRetry={onRefresh}
        isRetrying={isSyncing}
      />
    );
  }

  const renderFileIcon = (type: DriveItem['type']) => {
    switch (type) {
      case 'doc':
        return <FileText className="w-5 h-5 text-blue-400" />;
      case 'sheet':
        return <Table className="w-5 h-5 text-emerald-400" />;
      case 'folder':
        return <FolderOpen className="w-5 h-5 text-amber-400" />;
      default:
        return <File className="w-5 h-5 text-indigo-400" />;
    }
  };

  /**
   * Shift-click range selection handler
   */
  const handleItemSelect = (e: React.MouseEvent, file: DriveItem) => {
    e.stopPropagation();

    if (e.shiftKey && lastSelectedFileId) {
      // Range selection
      const lastIndex = filteredFiles.findIndex((f) => f.id === lastSelectedFileId);
      const currentIndex = filteredFiles.findIndex((f) => f.id === file.id);

      if (lastIndex !== -1 && currentIndex !== -1) {
        const start = Math.min(lastIndex, currentIndex);
        const end = Math.max(lastIndex, currentIndex);
        const rangeIds = filteredFiles.slice(start, end + 1).map((f) => f.id);

        setSelectedFileIds((prev) => {
          const next = new Set(prev);
          rangeIds.forEach((id) => next.add(id));
          return next;
        });
        setSelectedFile(file);
        return;
      }
    }

    if (e.ctrlKey || e.metaKey) {
      // Toggle individual selection
      setSelectedFileIds((prev) => {
        const next = new Set(prev);
        if (next.has(file.id)) {
          next.delete(file.id);
        } else {
          next.add(file.id);
        }
        return next;
      });
      setLastSelectedFileId(file.id);
      setSelectedFile(file);
      return;
    }

    // Single item click: inspect file and record as last focused
    setSelectedFile(file);
    setLastSelectedFileId(file.id);
    emitRemoteFileSelected(file, 'google-drive');
  };

  /**
   * Checkbox toggle handler
   */
  const toggleCheckbox = (e: React.MouseEvent, fileId: string) => {
    e.stopPropagation();
    setSelectedFileIds((prev) => {
      const next = new Set(prev);
      if (next.has(fileId)) {
        next.delete(fileId);
      } else {
        next.add(fileId);
      }
      return next;
    });
    setLastSelectedFileId(fileId);
  };

  /**
   * Double click or preview action
   */
  const handleDoubleClick = (file: DriveItem) => {
    setSelectedFile(file);
    setLastSelectedFileId(file.id);
    if (file.type === 'folder') {
      emitRemoteFileSelected(file, 'google-drive');
      return;
    }
    emitRemoteFileOpenPreview(file, 'google-drive');
  };

  const handleContextMenu = (e: React.MouseEvent, file: DriveItem) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedFile(file);

    // If right-clicked file isn't selected, select it as sole item
    if (!selectedFileIds.has(file.id)) {
      setSelectedFileIds(new Set([file.id]));
      setLastSelectedFileId(file.id);
    }

    setContextMenu({
      file,
      x: e.clientX,
      y: e.clientY,
    });
  };

  const handleSelectAllToggle = () => {
    if (selectedFileIds.size === filteredFiles.length) {
      setSelectedFileIds(new Set());
    } else {
      setSelectedFileIds(new Set(filteredFiles.map((f) => f.id)));
    }
  };

  /**
   * Enqueues batch download of all currently selected files via GoogleExportManager
   */
  const handleBatchExport = (destination: ExportDestination = 'desktop') => {
    const itemsToExport = filteredFiles.filter((f) => selectedFileIds.has(f.id));
    if (itemsToExport.length === 0) return;

    // Enqueue batch in GoogleExportManager
    GoogleExportManager.enqueueBatch(itemsToExport, destination);
  };

  const selectedFilesList = filteredFiles.filter((f) => selectedFileIds.has(f.id));
  const isAllSelected = filteredFiles.length > 0 && selectedFileIds.size === filteredFiles.length;
  const isPartiallySelected = selectedFileIds.size > 0 && selectedFileIds.size < filteredFiles.length;

  return (
    <div id="workspace-drive-container" className="h-full flex flex-col bg-[#111214] text-[#e2e2e6] overflow-hidden select-none">
      {/* Context Menu Component */}
      {contextMenu && (
        <DriveContextMenu
          file={contextMenu.file}
          x={contextMenu.x}
          y={contextMenu.y}
          selectedFiles={selectedFilesList}
          onBatchExport={handleBatchExport}
          onDeselectAll={() => setSelectedFileIds(new Set())}
          onClose={() => setContextMenu(null)}
          onOpen={handleDoubleClick}
        />
      )}

      {/* Drive Header */}
      <div className="px-5 py-3 border-b border-[#444746] bg-[#1a1c1e] flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-1.5 rounded-lg bg-[#a8c7fa]/10 text-[#a8c7fa]">
            <HardDrive className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">Google Drive</h2>
            <p className="text-[10px] text-[#8e918f] hidden sm:block">
              {files.length} file{files.length === 1 ? '' : 's'} synced from Drive API
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#c4c7c5]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Drive files..."
              className="w-44 sm:w-56 pl-9 pr-4 py-1.5 text-xs rounded-full bg-[#282a2d] border border-transparent focus:border-[#a8c7fa] text-[#e2e2e6] placeholder-[#c4c7c5] focus:outline-none"
            />
          </div>

          <div className="flex items-center p-1 rounded-full bg-[#282a2d] border border-[#444746]">
            <button
              onClick={() => setViewStyle('grid')}
              className={`p-1.5 rounded-full transition cursor-pointer ${
                viewStyle === 'grid' ? 'bg-[#004a77] text-[#c2e7ff]' : 'text-[#c4c7c5] hover:text-white'
              }`}
              title="Grid view"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewStyle('list')}
              className={`p-1.5 rounded-full transition cursor-pointer ${
                viewStyle === 'list' ? 'bg-[#004a77] text-[#c2e7ff]' : 'text-[#c4c7c5] hover:text-white'
              }`}
              title="List view"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={() => setPickerOpen(true)}
            title="Open Google Picker — select files into Slate"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#004a77] text-[#c2e7ff] hover:bg-[#005a8f] transition cursor-pointer text-xs font-semibold"
            data-testid="drive-picker-button"
          >
            <FolderOpen className="w-3.5 h-3.5" />
            Picker
          </button>

          <button
            onClick={onRefresh}
            title="Refresh drive"
            className="p-1.5 rounded-full hover:bg-[#444746] text-[#c4c7c5] hover:text-white transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Phase 3 §5: Google Picker modal (backend-issued session only) */}
      {pickerOpen && (
        <WorkspaceGooglePicker
          onClose={() => setPickerOpen(false)}
          onPicked={() => { /* picked files are registered in the backend registry; refresh list */ onRefresh(); }}
        />
      )}

      {/* Multi-Selection Batch Actions Banner (When 1+ files are selected) */}
      {selectedFileIds.size > 0 && (
        <div className="px-5 py-2 bg-[#004a77]/25 border-b border-[#00609b] flex flex-wrap items-center justify-between gap-3 text-xs animate-fade-in shrink-0 shadow-md">
          <div className="flex items-center gap-3 text-white font-semibold">
            <div className="flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-[#a8c7fa]" />
              <span>
                {selectedFileIds.size} file{selectedFileIds.size === 1 ? '' : 's'} selected
              </span>
              <span className="text-[10px] text-[#8e918f] font-mono font-normal">
                (of {filteredFiles.length})
              </span>
            </div>
            <span className="text-[10px] text-[#a8c7fa] bg-[#004a77]/60 px-2 py-0.5 rounded-full border border-[#00609b] font-mono hidden md:inline">
              Shift+Click range • Ctrl+Click toggle • Ctrl+A select all
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleBatchExport('desktop')}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#004a77] hover:bg-[#005a8f] text-[#c2e7ff] font-semibold border border-[#00609b] transition cursor-pointer shadow-xs"
              title="Queue sequential download of all selected files to Windows Desktop"
            >
              <HardDrive className="w-3.5 h-3.5 text-[#4caf50]" />
              <span>Queue Export ({selectedFileIds.size}) to Desktop</span>
            </button>

            <button
              onClick={() => handleBatchExport('save-as')}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#282a2d] hover:bg-[#34373a] text-white font-medium border border-[#444746] transition cursor-pointer shadow-xs"
              title="Queue Save As dialog for selected files"
            >
              <FolderOpen className="w-3.5 h-3.5 text-[#ffb74d]" />
              <span>Queue Save As...</span>
            </button>

            <button
              onClick={handleSelectAllToggle}
              className="text-[#c2e7ff] hover:text-white px-2.5 py-1 text-[11px] rounded hover:bg-[#282a2d] transition cursor-pointer"
            >
              {isAllSelected ? 'Deselect All' : 'Select All'}
            </button>

            <button
              onClick={() => setSelectedFileIds(new Set())}
              className="p-1 rounded-full text-[#8e918f] hover:text-white hover:bg-[#282a2d] transition cursor-pointer"
              title="Clear selection (Esc)"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Drive Layout */}
      <div className="flex-1 flex overflow-hidden min-w-0 min-h-0">
        {/* Left Navigation */}
        <div className="w-48 border-r border-[#444746] bg-[#1a1c1e] p-3 space-y-1.5 shrink-0 hidden sm:block">
          <button
            onClick={() => setActiveFolder('my-drive')}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-full text-xs font-medium transition cursor-pointer ${
              activeFolder === 'my-drive'
                ? 'bg-[#004a77] text-[#c2e7ff]'
                : 'text-[#c4c7c5] hover:bg-[#2d2f31] hover:text-[#e2e2e6]'
            }`}
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span>My Drive</span>
          </button>

          <button
            onClick={() => setActiveFolder('recent')}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-full text-xs font-medium transition cursor-pointer ${
              activeFolder === 'recent'
                ? 'bg-[#004a77] text-[#c2e7ff]'
                : 'text-[#c4c7c5] hover:bg-[#2d2f31] hover:text-[#e2e2e6]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Recent</span>
          </button>

          <button
            onClick={() => setActiveFolder('starred')}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-full text-xs font-medium transition cursor-pointer ${
              activeFolder === 'starred'
                ? 'bg-[#004a77] text-[#c2e7ff]'
                : 'text-[#c4c7c5] hover:bg-[#2d2f31] hover:text-[#e2e2e6]'
            }`}
          >
            <Star className="w-3.5 h-3.5 text-[#fdd663]" />
            <span>Starred</span>
          </button>

          <button
            onClick={() => setActiveFolder('shared')}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-full text-xs font-medium transition cursor-pointer ${
              activeFolder === 'shared'
                ? 'bg-[#004a77] text-[#c2e7ff]'
                : 'text-[#c4c7c5] hover:bg-[#2d2f31] hover:text-[#e2e2e6]'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Shared with me</span>
          </button>

          <button
            onClick={() => setActiveFolder('trash')}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-full text-xs font-medium transition cursor-pointer ${
              activeFolder === 'trash'
                ? 'bg-[#004a77] text-[#c2e7ff]'
                : 'text-[#c4c7c5] hover:bg-[#2d2f31] hover:text-[#e2e2e6]'
            }`}
          >
            <Trash2 className="w-3.5 h-3.5 text-[#f28b82]" />
            <span>Trash</span>
          </button>
        </div>

        {/* Center: File Browser */}
        <div className="flex-1 overflow-y-auto p-5 bg-[#111214]">
          {filteredFiles.length === 0 ? (
            <div className="py-20 flex flex-col items-center justify-center text-center p-6 space-y-3">
              <div className="p-3 rounded-2xl bg-[#282a2d] text-[#8e918f]">
                <HardDrive className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-semibold text-white">No files found</h4>
              <p className="text-xs text-[#8e918f] max-w-xs">
                Your connected Google Drive has no files matching this view.
              </p>
            </div>
          ) : viewStyle === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredFiles.map((file) => {
                const isSelected = selectedFile?.id === file.id;
                const isChecked = selectedFileIds.has(file.id);

                return (
                  <div
                    key={file.id}
                    onClick={(e) => handleItemSelect(e, file)}
                    onDoubleClick={() => handleDoubleClick(file)}
                    onContextMenu={(e) => handleContextMenu(e, file)}
                    className={`p-4 rounded-3xl border transition cursor-pointer flex flex-col justify-between h-44 group relative select-none ${
                      isChecked
                        ? 'bg-[#004a77]/30 border-[#a8c7fa] shadow-xl ring-1 ring-[#a8c7fa]'
                        : isSelected
                        ? 'bg-[#282a2d] border-[#a8c7fa] shadow-xl'
                        : 'bg-[#1a1c1e] border-[#444746] hover:border-[#8e918f] hover:bg-[#282a2d]'
                    }`}
                  >
                    {/* Top Row: Icon + Checkbox + Context Dots */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => toggleCheckbox(e, file.id)}
                          className="p-1 text-[#8e918f] hover:text-white transition cursor-pointer"
                          title={isChecked ? 'Deselect file' : 'Select file (Shift for range, Ctrl for multi)'}
                        >
                          {isChecked ? (
                            <CheckSquare className="w-4 h-4 text-[#a8c7fa]" />
                          ) : (
                            <Square className="w-4 h-4 opacity-40 group-hover:opacity-100" />
                          )}
                        </button>
                        <div className="p-2 rounded-2xl bg-[#282a2d] border border-[#444746]/80 group-hover:bg-[#1a1c1e] transition">
                          {renderFileIcon(file.type)}
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        {file.starred && <Star className="w-3.5 h-3.5 text-[#fdd663] fill-current" />}
                        <button
                          type="button"
                          onClick={(e) => handleContextMenu(e, file)}
                          className="p-1 rounded-full text-[#8e918f] hover:text-white hover:bg-[#34373a] transition cursor-pointer opacity-70 group-hover:opacity-100"
                          title="File options & export"
                        >
                          <MoreVertical className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Middle / Bottom Info */}
                    <div>
                      <h3 className="text-xs font-semibold text-white truncate group-hover:text-[#a8c7fa] transition">
                        {file.name}
                      </h3>
                      <div className="flex items-center justify-between text-[10px] text-[#8e918f] mt-1 font-mono">
                        <span>{new Date(file.modifiedTime).toLocaleDateString()}</span>
                        <span>{file.size || file.type.toUpperCase()}</span>
                      </div>

                      {/* Quick export buttons on hover */}
                      <div className="mt-2 pt-2 border-t border-[#444746]/40 flex items-center justify-between opacity-80 group-hover:opacity-100 transition">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            GoogleExportManager.exportFile(file, undefined, 'desktop');
                          }}
                          className="text-[10px] text-[#a8c7fa] hover:text-white flex items-center gap-1 font-semibold transition"
                          title="Save directly to Windows Desktop"
                        >
                          <HardDrive className="w-3 h-3" />
                          <span>To Desktop</span>
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            GoogleExportManager.exportFile(file, undefined, 'save-as');
                          }}
                          className="text-[10px] text-[#c4c7c5] hover:text-white flex items-center gap-1 transition"
                          title="Save As... (Choose folder)"
                        >
                          <FolderOpen className="w-3 h-3 text-[#ffb74d]" />
                          <span>Save As</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-[#1a1c1e] rounded-3xl border border-[#444746] overflow-hidden select-none">
              {/* List View Table Header */}
              <div className="px-4 py-2.5 bg-[#282a2d] border-b border-[#444746] flex items-center justify-between text-[11px] font-semibold text-[#8e918f] uppercase tracking-wider">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={handleSelectAllToggle}
                    className="p-1 text-[#8e918f] hover:text-white transition cursor-pointer"
                    title={isAllSelected ? 'Deselect all' : 'Select all'}
                  >
                    {isAllSelected ? (
                      <CheckSquare className="w-4 h-4 text-[#a8c7fa]" />
                    ) : isPartiallySelected ? (
                      <MinusSquare className="w-4 h-4 text-[#a8c7fa]" />
                    ) : (
                      <Square className="w-4 h-4 opacity-40 hover:opacity-100" />
                    )}
                  </button>
                  <span>Name</span>
                </div>

                <div className="flex items-center gap-6 shrink-0">
                  <span className="w-24 hidden md:inline">Owner</span>
                  <span className="w-20">Modified</span>
                  <span className="w-16 text-right">Size</span>
                  <span className="w-16 text-center">Actions</span>
                </div>
              </div>

              {/* Table Rows */}
              <div className="divide-y divide-[#444746]/50">
                {filteredFiles.map((file) => {
                  const isSelected = selectedFile?.id === file.id;
                  const isChecked = selectedFileIds.has(file.id);

                  return (
                    <div
                      key={file.id}
                      onClick={(e) => handleItemSelect(e, file)}
                      onDoubleClick={() => handleDoubleClick(file)}
                      onContextMenu={(e) => handleContextMenu(e, file)}
                      className={`px-4 py-2.5 flex items-center justify-between hover:bg-[#282a2d] transition cursor-pointer group ${
                        isChecked ? 'bg-[#004a77]/25 ring-inset ring-1 ring-[#a8c7fa]/40' : isSelected ? 'bg-[#282a2d]' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={(e) => toggleCheckbox(e, file.id)}
                          className="p-1 text-[#8e918f] hover:text-white transition cursor-pointer"
                        >
                          {isChecked ? (
                            <CheckSquare className="w-4 h-4 text-[#a8c7fa]" />
                          ) : (
                            <Square className="w-4 h-4 opacity-40 group-hover:opacity-100" />
                          )}
                        </button>
                        {renderFileIcon(file.type)}
                        <span className="text-xs text-white truncate font-medium">{file.name}</span>
                      </div>

                      <div className="flex items-center gap-6 text-xs text-[#8e918f] shrink-0 font-mono">
                        <span className="w-24 hidden md:inline truncate">{file.owner}</span>
                        <span className="w-20">{new Date(file.modifiedTime).toLocaleDateString()}</span>
                        <span className="w-16 text-right">{file.size || '-'}</span>

                        <div className="w-16 flex items-center justify-center gap-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              GoogleExportManager.exportFile(file, undefined, 'desktop');
                            }}
                            className="p-1 rounded text-[#a8c7fa] hover:text-white hover:bg-[#004a77] transition cursor-pointer"
                            title="Save to Desktop"
                          >
                            <HardDrive className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => handleContextMenu(e, file)}
                            className="p-1 rounded text-[#c4c7c5] hover:text-white hover:bg-[#34373a] transition cursor-pointer"
                            title="Options & Export"
                          >
                            <MoreVertical className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Detail Inspector Panel */}
        {selectedFile && (
          <div className="w-72 border-l border-[#444746] bg-[#1a1c1e] p-5 flex flex-col justify-between overflow-y-auto shrink-0 animate-fade-in">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#444746]">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#a8c7fa]">
                  File Info & Export
                </span>
                <button
                  onClick={() => setSelectedFile(null)}
                  className="p-1 rounded-full text-[#c4c7c5] hover:text-white hover:bg-[#282a2d] transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-[#282a2d] border border-[#444746]">
                  {renderFileIcon(selectedFile.type)}
                </div>
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-white truncate">{selectedFile.name}</h3>
                  <p className="text-[11px] text-[#8e918f] uppercase font-mono">{selectedFile.type}</p>
                </div>
              </div>

              <div className="space-y-2 text-xs text-[#c4c7c5] pt-2 border-t border-[#444746]/60">
                <div className="flex justify-between">
                  <span className="text-[#8e918f]">Owner:</span>
                  <span className="text-white font-medium truncate">{selectedFile.owner}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8e918f]">Modified:</span>
                  <span className="font-mono">{new Date(selectedFile.modifiedTime).toLocaleDateString()}</span>
                </div>
                {selectedFile.size && (
                  <div className="flex justify-between">
                    <span className="text-[#8e918f]">Size:</span>
                    <span className="font-mono">{selectedFile.size}</span>
                  </div>
                )}
              </div>

              {/* Preview & Export Actions in Inspector */}
              <div className="pt-3 border-t border-[#444746]/60 space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#a8c7fa]">
                  Preview & Export
                </div>
                <button
                  type="button"
                  data-testid="drive-open-preview-btn"
                  onClick={() => emitRemoteFileOpenPreview(selectedFile, 'google-drive')}
                  className="w-full py-2 px-3 rounded-xl bg-[#d3e3fd] hover:bg-[#c2d7f7] text-[#041e49] text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Open in Preview</span>
                </button>
                {selectedFile.type === 'doc' && onNavigateToDoc && (
                  <button
                    type="button"
                    onClick={() => onNavigateToDoc(selectedFile)}
                    className="w-full py-1.5 px-3 rounded-xl bg-[#282a2d] hover:bg-[#383b40] text-[#a8c7fa] text-xs font-medium flex items-center justify-center gap-2 border border-[#444746] transition cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Open in Google Docs</span>
                  </button>
                )}
                {selectedFile.type === 'sheet' && onNavigateToSheet && (
                  <button
                    type="button"
                    onClick={() => onNavigateToSheet(selectedFile)}
                    className="w-full py-1.5 px-3 rounded-xl bg-[#282a2d] hover:bg-[#383b40] text-[#4caf50] text-xs font-medium flex items-center justify-center gap-2 border border-[#444746] transition cursor-pointer"
                  >
                    <Table className="w-3.5 h-3.5" />
                    <span>Open in Google Sheets</span>
                  </button>
                )}
                <GoogleExportMenu file={selectedFile} className="w-full" />

                <button
                  onClick={() => GoogleExportManager.exportFile(selectedFile, undefined, 'desktop')}
                  className="w-full py-2 px-3 rounded-xl bg-[#004a77]/30 hover:bg-[#004a77] text-[#c2e7ff] text-xs font-semibold flex items-center justify-center gap-2 border border-[#00609b] transition cursor-pointer"
                >
                  <HardDrive className="w-3.5 h-3.5" />
                  <span>Save to Desktop</span>
                </button>

                <button
                  onClick={() => GoogleExportManager.exportFile(selectedFile, undefined, 'save-as')}
                  className="w-full py-2 px-3 rounded-xl bg-[#282a2d] hover:bg-[#383b40] text-[#e2e2e6] text-xs font-medium flex items-center justify-center gap-2 border border-[#444746] transition cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-[#ffb74d]" />
                  <span>Save As...</span>
                </button>
              </div>
            </div>

            {selectedFile.webViewLink && (
              <a
                href={selectedFile.webViewLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 w-full py-2.5 px-4 rounded-full bg-[#d3e3fd] hover:bg-[#c2d7f7] text-[#041e49] text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer shadow"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Open in Google Drive
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
};


