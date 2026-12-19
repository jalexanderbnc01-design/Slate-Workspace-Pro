/**
 * WorkspaceDisconnectModal.tsx
 * Dialog prompting user for disconnect action choice:
 * 1. Remove authentication only (keep offline mirror cache)
 * 2. Remove authentication + delete all local mirrored data from IndexedDB
 */

import React, { useState } from 'react';
import {
  AlertTriangle,
  LogOut,
  Trash2,
  Lock,
  X,
  Database,
  CheckCircle2,
} from 'lucide-react';
import { GoogleMirrorManager } from '../../services/GoogleMirrorManager';
import { GoogleAccountManager } from '../../services/GoogleAccountManager';

export interface WorkspaceDisconnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmDisconnect: (purgeLocalData: boolean) => Promise<void> | void;
  userEmail?: string;
}

export const WorkspaceDisconnectModal: React.FC<WorkspaceDisconnectModalProps> = ({
  isOpen,
  onClose,
  onConfirmDisconnect,
  userEmail,
}) => {
  const [selectedOption, setSelectedOption] = useState<'auth-only' | 'purge-all'>('purge-all');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const handleExecute = async () => {
    setIsProcessing(true);
    try {
      const purge = selectedOption === 'purge-all';
      if (purge) {
        await GoogleMirrorManager.clearAll();
      }
      onConfirmDisconnect(purge);
      onClose();
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div
      id="workspace-disconnect-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-fade-in"
    >
      <div className="w-full max-w-md bg-[#1a1c1e] border border-[#444746] rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-[#444746] flex items-center justify-between bg-[#1e2022]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-2xl bg-[#ffb4ab]/10 text-[#ffb4ab]">
              <LogOut className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Disconnect Google Account</h3>
              <p className="text-[11px] text-[#c4c7c5]">Choose how local mirrored data should be handled</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-[#c4c7c5] hover:text-white hover:bg-[#444746] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 text-xs text-[#e2e2e6]">
          <p className="text-[#c4c7c5] leading-relaxed">
            Slate Workspace maintains a local structured mirror of your authorized Google Workspace data.
            Please choose what happens to your cached emails, calendar events, documents, and contacts:
          </p>

          <div className="space-y-3 pt-1">
            {/* Option 1: Purge everything (recommended) */}
            <label
              onClick={() => setSelectedOption('purge-all')}
              className={`p-4 rounded-2xl border flex items-start gap-3.5 cursor-pointer transition ${
                selectedOption === 'purge-all'
                  ? 'bg-[#282a2d] border-[#a8c7fa] ring-1 ring-[#a8c7fa]'
                  : 'bg-[#141517] border-[#444746] hover:border-[#8e918f]'
              }`}
            >
              <input
                type="radio"
                name="disconnect_action"
                checked={selectedOption === 'purge-all'}
                onChange={() => setSelectedOption('purge-all')}
                className="mt-0.5 accent-[#a8c7fa]"
              />
              <div>
                <div className="font-bold text-white flex items-center gap-1.5">
                  <Trash2 className="w-3.5 h-3.5 text-[#ffb4ab]" />
                  <span>Remove authentication + delete local mirror</span>
                </div>
                <p className="text-[11px] text-[#c4c7c5] mt-1 leading-normal">
                  Revokes active session tokens and completely purges all cached messages, calendar syncs, files, contacts, and relationship records from this device.
                </p>
              </div>
            </label>

            {/* Option 2: Keep offline mirror */}
            <label
              onClick={() => setSelectedOption('auth-only')}
              className={`p-4 rounded-2xl border flex items-start gap-3.5 cursor-pointer transition ${
                selectedOption === 'auth-only'
                  ? 'bg-[#282a2d] border-[#a8c7fa] ring-1 ring-[#a8c7fa]'
                  : 'bg-[#141517] border-[#444746] hover:border-[#8e918f]'
              }`}
            >
              <input
                type="radio"
                name="disconnect_action"
                checked={selectedOption === 'auth-only'}
                onChange={() => setSelectedOption('auth-only')}
                className="mt-0.5 accent-[#a8c7fa]"
              />
              <div>
                <div className="font-bold text-white flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#a8c7fa]" />
                  <span>Remove authentication only (Keep offline cache)</span>
                </div>
                <p className="text-[11px] text-[#c4c7c5] mt-1 leading-normal">
                  Signs out and stops automatic syncing, but retains previously mirrored data for offline review and search on this browser.
                </p>
              </div>
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#444746] bg-[#141517] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full text-xs font-semibold text-[#c4c7c5] hover:text-white hover:bg-[#282a2d] transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleExecute}
            disabled={isProcessing}
            className="px-5 py-2 rounded-full bg-[#ffb4ab] hover:bg-[#ffdad6] text-[#690005] text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow disabled:opacity-50"
          >
            {isProcessing ? 'Disconnecting...' : 'Confirm Disconnect'}
          </button>
        </div>
      </div>
    </div>
  );
};
