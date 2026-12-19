import React from 'react';
import { 
  Target, 
  Wallet, 
  Box, 
  Settings, 
  Workflow, 
  Cpu, 
  Disc,
  Compass,
  Heart,
  LayoutDashboard
} from 'lucide-react';
import { SheetType } from './types';

interface SidebarProps {
  activeId: SheetType;
  onSelect: (id: SheetType) => void;
  onOpenSettings: () => void;
  onOpenWizard: () => void;
  onToggleFocusMode: () => void;
  isFocusMode: boolean;
}

const ITEMS = [
  { id: SheetType.MISSION, name: "Mission Planner", icon: Target },
  { id: SheetType.FINANCIAL, name: "Financial Command", icon: Wallet },
  { id: SheetType.PROJECT, name: "Build Systems", icon: Box },
  { id: SheetType.ASSETS, name: "Asset Vault", icon: Disc },
  { id: SheetType.OPERATIONS, name: "Daily Operations", icon: Workflow },
];

export default function Sidebar({ 
  activeId, 
  onSelect, 
  onOpenSettings,
  onOpenWizard,
  onToggleFocusMode,
  isFocusMode
}: SidebarProps) {
  return (
    <aside className="w-16 border-r border-white/10 flex flex-col items-center py-6 gap-8 bg-white/[0.02] backdrop-blur-xl z-20 shrink-0">
      <div 
        onClick={() => onSelect(SheetType.MISSION)}
        className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center cursor-pointer hover:bg-white/10 transition-all mb-2 group"
      >
        <div className="w-5 h-5 border-2 border-slate-400 group-hover:border-white transition-colors rounded-sm" />
      </div>

      <nav className="flex flex-col gap-5 items-center flex-1">
        {ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => {
              if (isFocusMode) onToggleFocusMode(); // Exit focus mode on sheet change
              onSelect(item.id);
            }}
            title={item.name}
            className={`w-10 h-10 rounded flex items-center justify-center transition-all group ${
              !isFocusMode && activeId === item.id 
                ? 'bg-white/10 border border-white/20 text-white shadow-[0_0_10px_rgba(255,255,255,0.08)]' 
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <item.icon className={`w-5 h-5 ${!isFocusMode && activeId === item.id ? 'stroke-[2px]' : 'stroke-[1.5px]'}`} />
          </button>
        ))}
        
        <div className="h-[1px] w-6 bg-white/10 my-1"></div>
        
        {/* Project Wizard Launcher */}
        <button 
          onClick={onOpenWizard}
          title="Create New Project Wizard"
          className="w-10 h-10 rounded hover:bg-white/5 flex items-center justify-center text-indigo-400 hover:text-white transition-all cursor-pointer"
        >
          <Compass className="w-5 h-5 animate-pulse" />
        </button>

        {/* Focus Mode Workspace Toggle */}
        <button 
          onClick={onToggleFocusMode}
          title="Stress-Reduction Focus Mode"
          className={`w-10 h-10 rounded flex items-center justify-center transition-all cursor-pointer relative ${
            isFocusMode 
              ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300' 
              : 'text-slate-400 hover:bg-white/5 hover:text-white'
          }`}
        >
          <Heart className={`w-5 h-5 ${isFocusMode ? 'animate-pulse' : ''}`} />
          {isFocusMode && (
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          )}
        </button>
      </nav>

      <div className="mt-auto flex flex-col gap-4 items-center">
        <div className="w-2.5 h-2.5 rounded-full bg-orange-400 shadow-[0_0_10px_rgba(251,146,60,0.4)]"></div>
        <div className="w-2.5 h-2.5 rounded-full bg-emerald-400"></div>
        <button 
          onClick={onOpenSettings}
          className="w-10 h-10 rounded flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/5 transition-all mt-4 cursor-pointer"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>
    </aside>
  );
}

