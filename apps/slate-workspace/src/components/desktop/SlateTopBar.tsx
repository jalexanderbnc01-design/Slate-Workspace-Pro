/**
 * SlateTopBar.tsx
 * Top status menu bar for Slate OS.
 */

import React, { useState, useEffect } from 'react';
import {
  Wifi,
  Volume2,
  Battery,
  Calendar,
  Sparkles,
  Layers,
  Search,
} from 'lucide-react';
import { SlateWindowState } from '../../types/slate-desktop';

interface SlateTopBarProps {
  activeWindow: SlateWindowState | null;
  onOpenLauncher: () => void;
}

export const SlateTopBar: React.FC<SlateTopBarProps> = ({
  activeWindow,
  onOpenLauncher,
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div
      id="slate-topbar"
      className="h-8 px-3.5 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 flex items-center justify-between text-xs text-slate-300 select-none z-50 shrink-0"
    >
      {/* Left: Slate Logo & Active App Name + Menus */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenLauncher}
          className="flex items-center gap-1.5 font-bold text-white hover:text-blue-400 transition cursor-pointer tracking-wider text-[11px]"
        >
          <div className="w-4 h-4 rounded-md bg-blue-600 flex items-center justify-center text-white text-[9px] font-black">
            S
          </div>
          SLATE
        </button>

        <span className="text-slate-600">/</span>

        <span className="font-semibold text-slate-200 text-[11px] tracking-tight">
          {activeWindow ? activeWindow.title : 'Desktop'}
        </span>

        <div className="hidden sm:flex items-center gap-3 text-slate-400 text-[11px]">
          <span className="hover:text-slate-200 transition cursor-pointer">File</span>
          <span className="hover:text-slate-200 transition cursor-pointer">Edit</span>
          <span className="hover:text-slate-200 transition cursor-pointer">View</span>
          <span className="hover:text-slate-200 transition cursor-pointer">Window</span>
          <span className="hover:text-slate-200 transition cursor-pointer">Help</span>
        </div>
      </div>

      {/* Right: System Status Badges, Battery, Clock */}
      <div className="flex items-center gap-3 text-[11px] text-slate-400">
        <div className="flex items-center gap-2">
          <Wifi className="w-3.5 h-3.5 text-slate-300" />
          <Volume2 className="w-3.5 h-3.5 text-slate-300" />
          <Battery className="w-3.5 h-3.5 text-slate-300" />
        </div>

        <div className="w-px h-3 bg-slate-700" />

        <div className="font-medium text-slate-200">
          {currentTime.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
          {'  '}
          {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </div>
  );
};
