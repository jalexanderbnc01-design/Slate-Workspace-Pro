/**
 * SlateSettingsApp.tsx
 * System Settings app for Slate OS.
 */

import React, { useState } from 'react';
import {
  Settings,
  Shield,
  Monitor,
  Key,
  Globe,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { GoogleOAuthManager } from '../../../services/GoogleOAuthManager';

export const SlateSettingsApp: React.FC = () => {
  const [clientId, setClientId] = useState(GoogleOAuthManager.getClientId());
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (clientId.trim()) {
      GoogleOAuthManager.setClientId(clientId.trim());
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="h-full bg-slate-900 text-slate-200 text-xs p-6 overflow-y-auto space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
        <div className="p-2.5 rounded-2xl bg-slate-800 text-slate-300">
          <Settings className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-white">System Settings</h2>
          <p className="text-slate-400 text-xs">Manage system display and Google OAuth configuration</p>
        </div>
      </div>

      {saved && (
        <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> System preferences saved.
        </div>
      )}

      {/* Google OAuth Section */}
      <form onSubmit={handleSave} className="p-4 rounded-2xl bg-slate-850 border border-slate-800 space-y-3">
        <div className="flex items-center gap-2 text-white font-semibold">
          <Key className="w-4 h-4 text-blue-400" />
          <span>Google Identity Services (GIS) Client Configuration</span>
        </div>

        <p className="text-slate-400 text-[11px]">
          Google OAuth 2.0 Web Client ID used by Slate Workspace to request personal Gmail, Calendar, and Drive scopes.
        </p>

        <input
          type="text"
          value={clientId}
          onChange={(e) => setClientId(e.target.value)}
          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 font-mono text-xs focus:outline-none focus:border-blue-500"
        />

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            className="px-4 py-1.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-medium shadow transition cursor-pointer"
          >
            Save Client ID
          </button>
        </div>
      </form>

      {/* About Slate */}
      <div className="p-4 rounded-2xl bg-slate-850 border border-slate-800 space-y-2">
        <div className="font-semibold text-white">About Slate OS</div>
        <div className="space-y-1 text-slate-400 text-[11px]">
          <div>Version: Slate OS 2.4.0 with Material 3 Suite</div>
          <div>Kernel: Cloud Web Virtualization Layer</div>
          <div>Privacy: Zero third-party telemetry, client-side OAuth tokens</div>
        </div>
      </div>
    </div>
  );
};
