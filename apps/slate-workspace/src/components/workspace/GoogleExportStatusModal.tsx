/**
 * GoogleExportStatusModal.tsx
 * Real-time floating status panel & toast notification for file exports.
 * Displays progress phases (PREPARING, DOWNLOADING, EXPORTING, SAVING, SAVED, FAILED),
 * exact Windows saved path, and [ Open File ] / [ Show in Folder ] action triggers.
 */

import React, { useState, useEffect } from 'react';
import {
  Download,
  CheckCircle2,
  AlertTriangle,
  FolderOpen,
  ExternalLink,
  X,
  FileText,
  HardDrive,
  RefreshCw,
  Clock,
  Sparkles,
  Pause,
  Play,
  RotateCcw,
  ListOrdered,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { BatchQueueState, ExportOperation } from '../../types/slate-export';
import { GoogleExportManager } from '../../services/GoogleExportManager';
import { SlateDesktopBridge } from '../../services/SlateDesktopBridge';

export const GoogleExportStatusModal: React.FC = () => {
  const [operations, setOperations] = useState<ExportOperation[]>([]);
  const [batches, setBatches] = useState<BatchQueueState[]>([]);
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [openedNotice, setOpenedNotice] = useState<string | null>(null);
  const [showBatchList, setShowBatchList] = useState<boolean>(true);

  useEffect(() => {
    const unsubOps = GoogleExportManager.subscribe((ops) => {
      setOperations(ops);
    });
    const unsubBatches = GoogleExportManager.subscribeBatches((bList) => {
      setBatches(bList);
    });
    return () => {
      unsubOps();
      unsubBatches();
    };
  }, []);

  if (operations.length === 0 && batches.length === 0) {
    return null;
  }

  // Active operations or recently completed
  const activeOps = operations.filter((op) => op.status !== 'SAVED' && op.status !== 'FAILED');
  const recentFinished = operations.filter((op) => op.status === 'SAVED' || op.status === 'FAILED').slice(0, 3);
  const displayOps = [...activeOps, ...recentFinished];

  // Active or recent batches
  const activeBatch = batches.find(
    (b) => b.status === 'RUNNING' || b.status === 'QUEUED' || b.status === 'PAUSED'
  );
  const recentFinishedBatches = batches.filter(
    (b) => b.status === 'COMPLETED' || b.status === 'FAILED' || b.status === 'CANCELED'
  );

  const handleOpenFile = async (path?: string, name?: string) => {
    if (!path) return;
    try {
      await SlateDesktopBridge.openPath(path);
      setOpenedNotice(`Opening ${name || 'file'}...`);
      setTimeout(() => setOpenedNotice(null), 3000);
    } catch (err) {
      console.error('Failed to open file:', err);
    }
  };

  const handleShowInFolder = async (path?: string, name?: string) => {
    if (!path) return;
    try {
      await SlateDesktopBridge.showItemInFolder(path);
      setOpenedNotice(`Revealed ${name || 'item'} in Windows Explorer.`);
      setTimeout(() => setOpenedNotice(null), 3000);
    } catch (err) {
      console.error('Failed to show item in folder:', err);
    }
  };

  const getStatusBadge = (status: ExportOperation['status']) => {
    switch (status) {
      case 'PREPARING':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#004a77]/40 text-[#a8c7fa] border border-[#00609b] flex items-center gap-1">
            <Clock className="w-2.5 h-2.5 animate-spin" />
            PREPARING
          </span>
        );
      case 'DOWNLOADING':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#004a77]/60 text-[#c2e7ff] border border-[#00609b] flex items-center gap-1">
            <Download className="w-2.5 h-2.5 animate-bounce" />
            DOWNLOADING
          </span>
        );
      case 'EXPORTING':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#0f5223]/40 text-[#4caf50] border border-[#235835] flex items-center gap-1">
            <RefreshCw className="w-2.5 h-2.5 animate-spin" />
            EXPORTING
          </span>
        );
      case 'SAVING':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#5c3800]/40 text-[#ffb74d] border border-[#8c5300] flex items-center gap-1">
            <HardDrive className="w-2.5 h-2.5 animate-pulse" />
            SAVING
          </span>
        );
      case 'SAVED':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#0f5223]/80 text-[#b4ff98] border border-[#4caf50] flex items-center gap-1">
            <CheckCircle2 className="w-2.5 h-2.5 text-[#b4ff98]" />
            SAVED
          </span>
        );
      case 'FAILED':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#742a2a]/60 text-[#feb2b2] border border-[#9b2c2c] flex items-center gap-1">
            <AlertTriangle className="w-2.5 h-2.5 text-[#feb2b2]" />
            FAILED
          </span>
        );
    }
  };

  const getQueueItemBadge = (status: string) => {
    switch (status) {
      case 'QUEUED':
        return <span className="text-[10px] font-mono text-[#8e918f]">QUEUED</span>;
      case 'ACTIVE':
        return (
          <span className="text-[10px] font-mono font-bold text-[#a8c7fa] flex items-center gap-1">
            <RefreshCw className="w-2.5 h-2.5 animate-spin" /> ACTIVE
          </span>
        );
      case 'SAVED':
        return (
          <span className="text-[10px] font-mono font-bold text-[#b4ff98] flex items-center gap-1">
            <CheckCircle2 className="w-2.5 h-2.5 text-[#b4ff98]" /> SAVED
          </span>
        );
      case 'CANCELED':
        return <span className="text-[10px] font-mono text-[#8e918f]">CANCELED</span>;
      case 'FAILED':
        return <span className="text-[10px] font-mono text-[#feb2b2]">FAILED</span>;
      default:
        return null;
    }
  };

  return (
    <div
      id="slate-export-dock"
      className="fixed bottom-4 right-4 z-50 w-80 sm:w-96 max-w-[calc(100vw-2rem)] flex flex-col pointer-events-auto"
    >
      {/* Toast Notice */}
      {openedNotice && (
        <div className="mb-2 px-3.5 py-2 rounded-xl bg-[#282a2d] border border-[#a8c7fa] text-[#c2e7ff] text-xs shadow-xl flex items-center gap-2 animate-fade-in">
          <Sparkles className="w-3.5 h-3.5 text-[#a8c7fa] shrink-0" />
          <span className="truncate">{openedNotice}</span>
        </div>
      )}

      {/* Main Dock Container */}
      <div className="bg-[#1a1c1e]/95 backdrop-blur-md border border-[#444746] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-4 py-2.5 bg-[#282a2d]/80 border-b border-[#444746]/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Download className="w-4 h-4 text-[#a8c7fa]" />
            <span className="text-xs font-bold text-white">Google File Exports</span>
            {activeBatch && (
              <span className="px-1.5 py-0.2 rounded-full bg-[#004a77] text-[#c2e7ff] text-[10px] font-mono font-semibold animate-pulse">
                BATCH QUEUE
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                GoogleExportManager.clearCompleted();
                GoogleExportManager.clearCompletedBatches();
              }}
              className="text-[10px] text-[#c4c7c5] hover:text-white px-2 py-0.5 rounded hover:bg-[#34373a] transition cursor-pointer"
              title="Clear completed exports"
            >
              Clear
            </button>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1 rounded text-[#c4c7c5] hover:text-white hover:bg-[#34373a] transition cursor-pointer"
              title={isExpanded ? 'Minimize' : 'Expand'}
            >
              {isExpanded ? <X className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Content Body */}
        {isExpanded && (
          <div className="p-3 space-y-3 max-h-96 overflow-y-auto">
            {/* Active Batch Queue Card */}
            {activeBatch && (
              <div className="p-3 rounded-2xl bg-[#004a77]/20 border border-[#00609b] space-y-2.5 shadow-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <ListOrdered className="w-4 h-4 text-[#a8c7fa]" />
                    <span className="text-xs font-bold text-white">Batch Download Queue</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {activeBatch.status === 'RUNNING' ? (
                      <button
                        onClick={() => GoogleExportManager.pauseBatch(activeBatch.batchId)}
                        className="p-1 rounded bg-[#282a2d] hover:bg-[#383b40] text-[#c4c7c5] hover:text-white transition cursor-pointer"
                        title="Pause batch"
                      >
                        <Pause className="w-3 h-3" />
                      </button>
                    ) : activeBatch.status === 'PAUSED' ? (
                      <button
                        onClick={() => GoogleExportManager.resumeBatch(activeBatch.batchId)}
                        className="p-1 rounded bg-[#004a77] hover:bg-[#005a8f] text-[#c2e7ff] transition cursor-pointer"
                        title="Resume batch"
                      >
                        <Play className="w-3 h-3" />
                      </button>
                    ) : null}

                    <button
                      onClick={() => GoogleExportManager.cancelBatch(activeBatch.batchId)}
                      className="px-2 py-0.5 rounded bg-[#742a2a]/40 hover:bg-[#742a2a] text-[#feb2b2] text-[10px] font-semibold border border-[#9b2c2c] transition cursor-pointer"
                      title="Cancel remaining batch downloads"
                    >
                      Cancel
                    </button>
                  </div>
                </div>

                {/* Batch Progress Bar */}
                <div>
                  <div className="flex justify-between text-[11px] font-mono text-[#c4c7c5] mb-1">
                    <span>
                      {activeBatch.completed} of {activeBatch.total} completed ({activeBatch.overallProgress}%)
                    </span>
                    <span className="text-[#a8c7fa] uppercase font-bold">{activeBatch.status}</span>
                  </div>
                  <div className="w-full bg-[#282a2d] rounded-full h-2 overflow-hidden border border-[#444746]/50">
                    <div
                      className="bg-linear-to-r from-[#004a77] via-[#388e3c] to-[#a8c7fa] h-full transition-all duration-300 rounded-full"
                      style={{ width: `${activeBatch.overallProgress}%` }}
                    />
                  </div>
                </div>

                {activeBatch.currentFileName && (
                  <div className="text-[11px] text-[#e2e2e6] truncate flex items-center gap-1.5 pt-0.5">
                    <RefreshCw className="w-3 h-3 text-[#a8c7fa] animate-spin shrink-0" />
                    <span className="text-[#8e918f]">Current:</span>
                    <span className="font-semibold text-white truncate">{activeBatch.currentFileName}</span>
                  </div>
                )}

                {/* Expandable item list */}
                <div className="pt-1 border-t border-[#00609b]/50">
                  <button
                    onClick={() => setShowBatchList(!showBatchList)}
                    className="w-full flex items-center justify-between text-[10px] text-[#a8c7fa] hover:text-white py-0.5 cursor-pointer font-mono"
                  >
                    <span>{showBatchList ? 'Hide file list' : `Show ${activeBatch.items.length} files in queue`}</span>
                    {showBatchList ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                  </button>

                  {showBatchList && (
                    <div className="mt-1.5 space-y-1 max-h-36 overflow-y-auto divide-y divide-[#444746]/30 pr-1">
                      {activeBatch.items.map((item) => (
                        <div key={item.id} className="pt-1 first:pt-0 flex items-center justify-between text-[11px] gap-2">
                          <span className="text-white truncate flex-1" title={item.file.name}>
                            {item.file.name}
                          </span>
                          <div className="shrink-0">{getQueueItemBadge(item.status)}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Individual Export Operations */}
            <div className="space-y-2.5 divide-y divide-[#444746]/40">
              {displayOps.map((op) => (
                <div key={op.id} className="pt-2 first:pt-0 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-[#a8c7fa] shrink-0" />
                        <span className="text-xs font-semibold text-white truncate" title={op.fileName}>
                          {op.fileName}
                        </span>
                      </div>
                      <div className="text-[10px] text-[#8e918f] font-mono mt-0.5">
                        Format: {op.format.toUpperCase()} • {op.destination === 'desktop' ? 'Desktop' : 'Custom folder'}
                      </div>
                    </div>
                    <div className="shrink-0">{getStatusBadge(op.status)}</div>
                  </div>

                  {/* Progress bar for active states */}
                  {op.status !== 'SAVED' && op.status !== 'FAILED' && (
                    <div className="w-full bg-[#282a2d] rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-linear-to-r from-[#004a77] to-[#a8c7fa] h-full transition-all duration-300 rounded-full"
                        style={{ width: `${op.progress}%` }}
                      />
                    </div>
                  )}

                  {/* Successful Saved Card with Windows Path & Action Buttons */}
                  {op.status === 'SAVED' && op.savedPath && (
                    <div className="p-2.5 rounded-xl bg-[#0f5223]/20 border border-[#235835] space-y-2">
                      <div>
                        <div className="text-[10px] uppercase font-bold tracking-wider text-[#b4ff98]">
                          SAVED TO:
                        </div>
                        <div
                          className="text-[11px] font-mono text-white break-all select-all mt-0.5 bg-[#111214]/60 p-1.5 rounded-lg border border-[#444746]/50"
                          title={op.savedPath}
                        >
                          {op.savedPath}
                        </div>
                      </div>

                      {/* Action buttons: [ Open File ] [ Show in Folder ] */}
                      <div className="flex items-center gap-2 pt-0.5">
                        <button
                          onClick={() => handleOpenFile(op.savedPath, op.fileName)}
                          className="flex-1 py-1 px-2.5 rounded-lg bg-[#004a77] hover:bg-[#005a8f] text-[#c2e7ff] text-[11px] font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer shadow-xs"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>Open File</span>
                        </button>
                        <button
                          onClick={() => handleShowInFolder(op.savedPath, op.fileName)}
                          className="flex-1 py-1 px-2.5 rounded-lg bg-[#282a2d] hover:bg-[#383b40] text-[#e2e2e6] border border-[#444746] text-[11px] font-medium flex items-center justify-center gap-1.5 transition cursor-pointer shadow-xs"
                        >
                          <FolderOpen className="w-3 h-3" />
                          <span>Show in Folder</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Error Banner */}
                  {op.status === 'FAILED' && (
                    <div className="p-2.5 rounded-xl bg-[#742a2a]/20 border border-[#9b2c2c] space-y-1 text-xs">
                      <div className="font-bold text-[#feb2b2] flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>{op.errorCode?.replace(/_/g, ' ') || 'EXPORT ERROR'}</span>
                      </div>
                      <p className="text-[11px] text-[#e2e2e6]">{op.error || 'Export failed.'}</p>
                      {op.errorCode === 'GOOGLE_PERMISSION_REQUIRED' && (
                        <div className="text-[10px] text-[#ffb74d] mt-1">
                          Tip: Open Workspace Settings to verify Google Drive and Docs permissions.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

