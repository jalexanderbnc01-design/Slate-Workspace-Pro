/**
 * SlateDock.tsx
 * Floating desktop dock for Slate OS.
 */

import React from 'react';
import {
  Grid,
  FileText,
  Terminal,
  Settings,
  Folder,
  Layers,
} from 'lucide-react';
import { SlateAppMetadata, SlateWindowState } from '../../types/slate-desktop';
import { isSlateImageIcon } from '../../services/SlateAppRegistry';

interface SlateDockProps {
  apps: SlateAppMetadata[];
  openWindows: SlateWindowState[];
  activeWindowId: string | null;
  launcherOpen: boolean;
  onToggleLauncher: () => void;
  onLaunchApp: (appId: string) => void;
}

export const SlateDock: React.FC<SlateDockProps> = ({
  apps,
  openWindows,
  activeWindowId,
  launcherOpen,
  onToggleLauncher,
  onLaunchApp,
}) => {
  const renderAppIcon = (app: SlateAppMetadata) => {
    if (isSlateImageIcon(app.icon)) {
      return (
        <div className="w-11 h-11 rounded-2xl bg-slate-800/90 border border-slate-700/80 p-2 flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:-translate-y-1.5 transition-all">
          <img src={app.icon} alt={app.name} className="w-full h-full object-contain" />
        </div>
      );
    }

    let IconComp = Grid;
    if (app.id === 'slate.notes') IconComp = FileText;
    if (app.id === 'slate.terminal') IconComp = Terminal;
    if (app.id === 'slate.settings') IconComp = Settings;

    return (
      <div
        className={`w-11 h-11 rounded-2xl ${app.iconBg} border border-white/10 p-2.5 flex items-center justify-center text-white shadow-lg group-hover:scale-110 group-hover:-translate-y-1.5 transition-all`}
      >
        <IconComp className="w-full h-full" />
      </div>
    );
  };

  return (
    <div
      id="slate-dock"
      className="fixed bottom-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-3 py-2 rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-slate-700/60 shadow-[0_12px_40px_rgba(0,0,0,0.6)]"
    >
      {/* Launcher Button */}
      <div className="relative group">
        <button
          onClick={onToggleLauncher}
          className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all cursor-pointer ${
            launcherOpen
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30 -translate-y-1'
              : 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 hover:-translate-y-1.5'
          }`}
          title="Slate Application Launcher"
        >
          <Grid className="w-5 h-5" />
        </button>
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md bg-slate-800 text-slate-200 text-[10px] whitespace-nowrap opacity-0 group-hover:opacity-100 transition pointer-events-none shadow">
          App Launcher
        </div>
      </div>

      <div className="w-px h-7 bg-slate-700/60 mx-1" />

      {/* Dock Registered Apps */}
      {apps.map((app) => {
        const isOpen = openWindows.some((w) => w.appId === app.id);
        const isActive = openWindows.find((w) => w.id === activeWindowId)?.appId === app.id;

        return (
          <div key={app.id} className="relative group">
            <button
              onClick={() => onLaunchApp(app.id)}
              className="flex flex-col items-center justify-center cursor-pointer relative"
              title={app.name}
            >
              {renderAppIcon(app)}

              {/* Running indicator dot */}
              {isOpen && (
                <div
                  className={`w-1.5 h-1.5 rounded-full mt-1 transition-all ${
                    isActive ? 'bg-blue-400 scale-125 shadow-sm' : 'bg-slate-500'
                  }`}
                />
              )}
            </button>

            {/* Tooltip */}
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-lg bg-slate-850 border border-slate-700 text-slate-200 text-[11px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition pointer-events-none shadow-xl">
              {app.name}
            </div>
          </div>
        );
      })}
    </div>
  );
};
