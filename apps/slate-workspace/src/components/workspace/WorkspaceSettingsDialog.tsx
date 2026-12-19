/**
 * WorkspaceSettingsDialog.tsx
 * Modal for configuring Google Account settings, OAuth Client ID, sync options,
 * and opening the Google Mirror Inspector & Capability Matrix.
 */

import React, { useState, useEffect } from 'react';
import {
  Settings,
  X,
  Key,
  RefreshCw,
  LogOut,
  Shield,
  HelpCircle,
  Database,
  CheckCircle2,
  HardDrive,
  Layers,
  UserPlus,
  Users,
  Check,
  Trash2,
  Wifi,
  WifiOff,
  AlertTriangle,
} from 'lucide-react';
import { ConnectedGoogleAccount, GoogleAuthStatus, GoogleUserProfile } from '../../types/slate';
import { GoogleOAuthManager } from '../../services/GoogleOAuthManager';
import { GoogleSyncManager } from '../../services/GoogleSyncManager';
import { GoogleAccountManager } from '../../services/GoogleAccountManager';

interface WorkspaceSettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  authStatus: GoogleAuthStatus;
  userProfile: GoogleUserProfile | null;
  isDemoMode: boolean;
  onToggleDemoMode: (active: boolean) => void;
  onDisconnect: () => void;
  onConnect: () => void;
  onOpenMirrorInspector?: () => void;
}

export const WorkspaceSettingsDialog: React.FC<WorkspaceSettingsDialogProps> = ({
  isOpen,
  onClose,
  authStatus,
  userProfile,
  isDemoMode,
  onToggleDemoMode,
  onDisconnect,
  onConnect,
  onOpenMirrorInspector,
}) => {
  const [customClientId, setCustomClientId] = useState(GoogleOAuthManager.getClientId());
  const [savedNotice, setSavedNotice] = useState(false);
  const [accounts, setAccounts] = useState<ConnectedGoogleAccount[]>(GoogleAccountManager.getAccounts());
  const [activeAccountId, setActiveAccountId] = useState<string | null>(GoogleAccountManager.getState().activeAccountId);
  const [offlineMode, setOfflineMode] = useState<boolean>(GoogleSyncManager.isOfflineMode());

  useEffect(() => {
    const unsubAccount = GoogleAccountManager.subscribe((accState) => {
      setAccounts(accState.accounts);
      setActiveAccountId(accState.activeAccountId);
    });

    const unsubSync = GoogleSyncManager.subscribe((syncState) => {
      setOfflineMode(syncState.offlineMode);
    });

    return () => {
      unsubAccount();
      unsubSync();
    };
  }, []);

  if (!isOpen) return null;

  const handleToggleOfflineMode = () => {
    const nextVal = !offlineMode;
    setOfflineMode(nextVal);
    GoogleSyncManager.setOfflineMode(nextVal);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (customClientId.trim()) {
      GoogleOAuthManager.setClientId(customClientId.trim());
    }
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleSwitchAccount = async (accId: string) => {
    await GoogleAccountManager.switchAccount(accId);
  };

  const handleRemoveAccount = async (accId: string) => {
    await GoogleAccountManager.removeAccount(accId);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-3xl bg-[#1a1c1e] border border-[#444746] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-[#444746] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-2xl bg-[#a8c7fa]/10 text-[#a8c7fa]">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">Slate Workspace Settings</h2>
              <p className="text-xs text-[#c4c7c5]">Google Account, Multi-profile & Mirror Engine</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-[#c4c7c5] hover:text-white hover:bg-[#444746] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSaveSettings} className="p-5 space-y-4 text-xs text-[#e2e2e6] overflow-y-auto">
          {savedNotice && (
            <div className="p-3 rounded-2xl bg-[#143823] border border-[#235835] text-[#b4ff98] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" /> Settings updated successfully.
            </div>
          )}

          {/* Account Status & Multi-Account Card */}
          <div className="p-4 rounded-2xl bg-[#282a2d] border border-[#444746] space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white flex items-center gap-2">
                <Users className="w-3.5 h-3.5 text-[#a8c7fa]" />
                Connected Google Accounts ({accounts.length})
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#1a1c1e] text-[#a8c7fa] border border-[#444746] font-mono">
                {authStatus}
              </span>
            </div>

            {/* List of Connected Accounts */}
            {accounts.length > 0 ? (
              <div className="space-y-2 pt-2 border-t border-[#444746]/60">
                {accounts.map((acc) => {
                  const isActive = acc.id === activeAccountId || acc.email === userProfile?.email;
                  return (
                    <div
                      key={acc.id}
                      className={`flex items-center justify-between p-2.5 rounded-xl border transition ${
                        isActive
                          ? 'bg-[#004a77]/30 border-[#a8c7fa]/60'
                          : 'bg-[#1e2022] border-[#444746]/40 hover:border-[#444746]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        {acc.picture ? (
                          <img
                            src={acc.picture}
                            alt={acc.name}
                            referrerPolicy="no-referrer"
                            className="w-7 h-7 rounded-full object-cover border border-[#444746]"
                          />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-[#004a77] text-[#c2e7ff] flex items-center justify-center font-bold text-[10px]">
                            {acc.name[0]}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="font-medium text-white truncate flex items-center gap-1.5">
                            <span>{acc.name}</span>
                            {isActive && (
                              <span className="px-1.5 py-0.2 rounded bg-[#004a77] text-[#c2e7ff] text-[9px] font-bold">
                                Active
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-[#c4c7c5] truncate font-mono">{acc.email}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 ml-2">
                        {!isActive ? (
                          <button
                            type="button"
                            onClick={() => handleSwitchAccount(acc.id)}
                            className="px-2.5 py-1 rounded-lg bg-[#282a2d] hover:bg-[#34373a] text-[#a8c7fa] border border-[#444746] text-[11px] font-medium transition cursor-pointer"
                          >
                            Switch
                          </button>
                        ) : null}

                        <button
                          type="button"
                          onClick={() => handleRemoveAccount(acc.id)}
                          className="p-1 rounded-lg text-[#ffb4ab] hover:bg-[#3f191b] transition cursor-pointer"
                          title="Remove account"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}

                <div className="pt-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={onConnect}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#004a77]/30 hover:bg-[#004a77]/60 text-[#c2e7ff] border border-[#004a77] text-xs font-medium transition cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    Add Another Account
                  </button>

                  <button
                    type="button"
                    onClick={onDisconnect}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#3f191b] hover:bg-[#522023] text-[#ffb4ab] border border-[#602528] text-xs font-semibold transition cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Disconnect
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between pt-2 border-t border-[#444746]/60">
                <span className="text-[#c4c7c5]">No account connected</span>
                <button
                  type="button"
                  onClick={onConnect}
                  className="px-4 py-1.5 rounded-full bg-[#d3e3fd] hover:bg-[#c2d7f7] text-[#041e49] text-xs font-semibold transition cursor-pointer"
                >
                  Connect Account
                </button>
              </div>
            )}
          </div>

          {/* Offline Mode Toggle Card */}
          <div
            className={`p-4 rounded-2xl border transition ${
              offlineMode
                ? 'bg-[#2b2216] border-[#ffdcb2]/40 shadow-inner'
                : 'bg-[#282a2d] border-[#444746]'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`p-2 rounded-xl transition ${
                    offlineMode
                      ? 'bg-[#ffdcb2]/20 text-[#ffdcb2]'
                      : 'bg-[#a8c7fa]/10 text-[#a8c7fa]'
                  }`}
                >
                  {offlineMode ? <WifiOff className="w-4 h-4" /> : <Wifi className="w-4 h-4" />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-xs">Offline Mode</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wider uppercase border ${
                        offlineMode
                          ? 'bg-[#3e2c00] text-[#ffdcb2] border-[#664600]'
                          : 'bg-[#143823] text-[#b4ff98] border-[#235835]'
                      }`}
                    >
                      {offlineMode ? 'Mirror-Only' : 'Live Sync'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#c4c7c5] mt-0.5">
                    {offlineMode
                      ? 'Network sync is disabled. Operating exclusively from local IndexedDB cache.'
                      : 'Syncs changes with Google APIs in real-time.'}
                  </p>
                </div>
              </div>

              {/* Accessible Toggle Switch */}
              <button
                type="button"
                role="switch"
                aria-checked={offlineMode}
                onClick={handleToggleOfflineMode}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  offlineMode ? 'bg-[#ffdcb2]' : 'bg-[#444746]'
                }`}
              >
                <span className="sr-only">Toggle Offline Mode</span>
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full shadow ring-0 transition duration-200 ease-in-out ${
                    offlineMode
                      ? 'translate-x-5 bg-[#3e2c00]'
                      : 'translate-x-0 bg-[#c4c7c5]'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Quick Access: Mirror Inspector & Capability Matrix */}
          {onOpenMirrorInspector && (
            <div
              onClick={() => {
                onClose();
                onOpenMirrorInspector();
              }}
              className="p-4 rounded-2xl bg-[#202225] border border-[#a8c7fa]/40 hover:border-[#a8c7fa] transition cursor-pointer flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-[#a8c7fa]/10 text-[#a8c7fa]">
                  <Database className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-white text-xs group-hover:text-[#a8c7fa] transition">
                    Google Data Mirror & Capability Inspector
                  </div>
                  <div className="text-[11px] text-[#c4c7c5]">
                    IndexedDB storage stats, delta tokens & 14-service capability matrix
                  </div>
                </div>
              </div>
              <span className="text-xs font-bold text-[#a8c7fa] px-2.5 py-1 rounded-full bg-[#282a2d] border border-[#444746]">
                Inspect →
              </span>
            </div>
          )}

          {/* Google OAuth Client ID Override */}
          <div className="space-y-1.5">
            <label className="block font-semibold text-white">Google OAuth 2.0 Client ID</label>
            <div className="relative">
              <Key className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8e918f]" />
              <input
                type="text"
                value={customClientId}
                onChange={(e) => setCustomClientId(e.target.value)}
                placeholder="Client ID (e.g. 1087377485225-xxx.apps.googleusercontent.com)"
                className="w-full pl-9 pr-3 py-2.5 rounded-2xl bg-[#282a2d] border border-transparent focus:border-[#a8c7fa] text-[#e2e2e6] font-mono text-[11px] placeholder-[#8e918f] focus:outline-none"
              />
            </div>
            <p className="text-[10px] text-[#8e918f]">
              Configured for origin: <span className="font-mono text-white">{typeof window !== 'undefined' ? window.location.origin : ''}</span>
            </p>
          </div>

          {/* Development Unverified App Tip */}
          <div className="p-3.5 rounded-2xl bg-[#2b1f14] border border-[#523315] text-[11px] text-[#ffdcb2] space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-[#ffb77c]">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>Development Testing Notice</span>
            </div>
            <p className="text-[#ffdcb2]/90 leading-relaxed">
              If Google displays <em>"Google hasn't verified this app"</em>, click <strong>Advanced</strong> (bottom-left) → <strong>Go to app (unsafe)</strong> → <strong>Continue</strong> to proceed.
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#444746]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-xs text-[#c4c7c5] hover:text-white hover:bg-[#444746] transition cursor-pointer"
            >
              Close
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-[#d3e3fd] hover:bg-[#c2d7f7] text-[#041e49] text-xs font-semibold shadow transition cursor-pointer"
            >
              Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
