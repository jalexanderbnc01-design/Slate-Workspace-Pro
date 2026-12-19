/**
 * SlateLauncher.tsx
 * Full-screen / Modal Application Launcher for Slate OS.
 */

import React, { useState } from 'react';
import {
  Search,
  Grid,
  Sparkles,
  FileText,
  Terminal,
  Settings,
  Mail,
  Calendar,
  FolderOpen,
  Table,
  CheckCircle2,
  X,
  ExternalLink,
} from 'lucide-react';
import { SlateAppMetadata } from '../../types/slate-desktop';
import { isSlateImageIcon } from '../../services/SlateAppRegistry';

interface SlateLauncherProps {
  isOpen: boolean;
  onClose: () => void;
  apps: SlateAppMetadata[];
  onLaunchApp: (appId: string) => void;
}

export const SlateLauncher: React.FC<SlateLauncherProps> = ({
  isOpen,
  onClose,
  apps,
  onLaunchApp,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  if (!isOpen) return null;

  const categories = ['All', 'Productivity', 'Development', 'System'];

  const filteredApps = apps.filter((app) => {
    const matchesSearch =
      app.name.toLowerCase().includes(search.toLowerCase()) ||
      app.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || app.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div
      id="slate-launcher-overlay"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xl flex items-center justify-center p-4 animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl rounded-3xl bg-slate-900/90 border border-slate-700/80 shadow-2xl p-6 flex flex-col max-h-[85vh] space-y-6"
      >
        {/* Header & Search */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-2xl bg-blue-600/20 border border-blue-500/30 text-blue-400">
              <Grid className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">Slate Applications</h2>
              <p className="text-xs text-slate-400">Launch system tools and connected cloud workspaces</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar & Category Filters */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search apps by name or feature..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-800/80 border border-slate-700 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex items-center p-1 bg-slate-800/90 rounded-2xl border border-slate-700/80 text-xs">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl font-medium transition cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Hero Spotlight: Slate Workspace */}
        {selectedCategory === 'All' && !search && (
          <div
            onClick={() => {
              onLaunchApp('slate.workspace');
              onClose();
            }}
            className="p-5 rounded-2xl bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-purple-900/30 border border-blue-500/40 hover:border-blue-400/70 transition cursor-pointer group shadow-lg"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-700 p-2.5 flex items-center justify-center shrink-0 group-hover:scale-105 transition shadow-md">
                  <img
                    src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png"
                    alt="Google"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-white group-hover:text-blue-300 transition">
                      Slate Workspace
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/20 text-blue-300 border border-blue-400/30">
                      FEATURED
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      GOOGLE OAUTH 2.0
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1 max-w-xl">
                    Full Google-integrated productivity shell connecting personal Gmail, Calendar, Drive, Docs, Sheets, Tasks & Contacts.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 mt-3 font-medium">
                    <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5 text-red-400" /> Gmail</span>
                    <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-blue-400" /> Calendar</span>
                    <span className="flex items-center gap-1"><FolderOpen className="w-3.5 h-3.5 text-amber-400" /> Drive</span>
                    <span className="flex items-center gap-1"><Table className="w-3.5 h-3.5 text-emerald-400" /> Sheets</span>
                    <span className="flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" /> Tasks</span>
                  </div>
                </div>
              </div>

              <button className="px-4 py-2 rounded-xl bg-blue-600 group-hover:bg-blue-500 text-white text-xs font-semibold shadow transition shrink-0">
                Launch Workspace
              </button>
            </div>
          </div>
        )}

        {/* Applications Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 overflow-y-auto pr-1">
          {filteredApps.map((app) => (
            <div
              key={app.id}
              onClick={() => {
                onLaunchApp(app.id);
                onClose();
              }}
              className="p-4 rounded-2xl bg-slate-850/60 hover:bg-slate-800 border border-slate-700/60 hover:border-slate-600 transition cursor-pointer flex items-start gap-3.5 group"
            >
              {isSlateImageIcon(app.icon) ? (
                <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 p-2 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                  <img src={app.icon} alt="" className="w-full h-full object-contain" />
                </div>
              ) : (
                <div
                  className={`w-10 h-10 rounded-xl ${app.iconBg} border border-white/10 p-2 flex items-center justify-center text-white shrink-0 group-hover:scale-105 transition`}
                >
                  {app.id === 'slate.notes' && <FileText className="w-5 h-5" />}
                  {app.id === 'slate.terminal' && <Terminal className="w-5 h-5" />}
                  {app.id === 'slate.settings' && <Settings className="w-5 h-5" />}
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-white group-hover:text-blue-300 transition">
                    {app.name}
                  </h4>
                  <span className="text-[10px] text-slate-500 font-medium">{app.category}</span>
                </div>
                <p className="text-[11px] text-slate-400 line-clamp-2 mt-1">{app.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
