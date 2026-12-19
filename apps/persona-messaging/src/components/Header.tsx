import React from 'react';
import { TabType } from './FooterNav';
import {
  Compass,
  Search,
  Terminal,
  Cpu,
  Layers,
  Sparkles,
  Wifi,
  Radio,
  Users,
  FolderGit2,
  ChevronDown,
  Newspaper
} from 'lucide-react';

interface HeaderProps {
  activeTab?: TabType;
  onSelectTab?: (tab: TabType) => void;
  onOpenProfile?: () => void;
  activeNetwork: string;
  onSelectNetwork: (net: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenCommandPalette: () => void;
  onOpenCreateLab: () => void;
  savedVaultCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab = 'PULSE',
  onSelectTab,
  onOpenProfile,
  activeNetwork,
  onSelectNetwork,
  searchQuery,
  onSearchChange,
  onOpenCommandPalette,
  onOpenCreateLab,
  savedVaultCount,
}) => {
  const networks = [
    'GLOBAL',
    'ARCHITECTURE',
    'AI & ROBOTICS',
    'CAD & BIM',
    '3D & WORLD',
    'LOCAL CLUSTER',
  ];

  const topNavItems: { id: TabType; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'PULSE', label: 'PULSE', icon: Radio },
    { id: 'COMMUNITIES', label: 'COMMUNITIES', icon: Users },
    { id: 'NEWS', label: 'NEWS 📰', icon: Newspaper },
    { id: 'NETWORK', label: 'NETWORK', icon: Layers },
    { id: 'PROJECTS', label: 'PROJECTS', icon: FolderGit2 },
  ];

  return (
    <header className="sticky top-2 sm:top-3 z-40 px-2 sm:px-4 pointer-events-none">
      <div className="max-w-7xl mx-auto glass-ribbon p-2 sm:px-4 sm:py-2 flex flex-wrap items-center justify-between gap-2.5 pointer-events-auto">
        {/* Brand Logo & Slate OS Version */}
        <div className="flex items-center space-x-3">
          <div
            onClick={() => onSelectTab && onSelectTab('PULSE')}
            className="text-white font-mono font-bold tracking-[0.2em] text-lg flex items-center gap-2 cursor-pointer group"
          >
            <span className="w-2.5 h-2.5 bg-white rounded-none inline-block shadow-[0_0_12px_rgba(255,255,255,0.8)] group-hover:scale-125 transition-transform"></span>
            <span className="drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]">SIGNAL</span>
          </div>
          <div className="hidden xl:flex items-center gap-2 text-[10px] font-mono text-zinc-400 border-l border-white/10 pl-3">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse shadow-[0_0_8px_rgba(255,255,255,0.8)]"></span>
            <span>NET: {activeNetwork}</span>
          </div>
        </div>

        {/* TOP NAVIGATION BAR: PULSE | COMMUNITIES | NEWS | NETWORK | PROJECTS */}
        <div className="flex items-center space-x-1 bg-black/40 p-1 border border-white/10 rounded-[12px] backdrop-blur-md">
          {topNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab && onSelectTab(item.id)}
                className={`px-3 py-1.5 text-xs font-bold font-mono tracking-wider transition-all flex items-center space-x-1.5 rounded-[10px] ${
                  isActive
                    ? 'bg-white/20 text-white border border-white/60 shadow-[0_0_16px_rgba(255,255,255,0.25)]'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-zinc-500'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Network Selector Dropdown */}
        <div className="hidden lg:flex items-center space-x-2 bg-white/5 border border-white/10 px-2.5 py-1 text-xs rounded-[10px] backdrop-blur-md hover:border-white/40 transition">
          <Wifi className="w-3.5 h-3.5 text-white animate-pulse" />
          <select
            value={activeNetwork}
            onChange={(e) => onSelectNetwork(e.target.value)}
            className="bg-transparent text-white font-mono font-bold focus:outline-none cursor-pointer text-xs"
          >
            {networks.map((net) => (
              <option key={net} value={net} className="bg-black text-white">
                {net}
              </option>
            ))}
          </select>
        </div>

        {/* Search Bar with SEARCH_ prefix */}
        <div className="flex-1 max-w-xs relative hidden sm:block">
          <span className="absolute left-2.5 top-1.5 text-zinc-500 font-mono text-[11px]">SEARCH_</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Nodes, Signals..."
            className="w-full bg-white/5 border border-white/10 py-1 pl-16 pr-3 text-xs font-mono text-white placeholder-zinc-500 focus:outline-none focus:border-white/60 focus:bg-white/10 rounded-[10px] transition-all"
          />
        </div>

        {/* Action Controls & Operator Node */}
        <div className="flex items-center space-x-2">
          {/* Command System Trigger */}
          <button
            onClick={onOpenCommandPalette}
            className="hidden md:flex items-center space-x-1.5 bg-white/5 border border-white/10 hover:border-white/50 px-2.5 py-1 text-xs text-[#D1D1D1] transition rounded-[10px] backdrop-blur-md"
            title="Open Command Kernel (⌘K)"
          >
            <Terminal className="w-3.5 h-3.5 text-white" />
            <span className="text-[10px] font-mono text-zinc-400">CMD_K</span>
          </button>

          {/* Operator Badge */}
          <div
            onClick={() => onOpenProfile ? onOpenProfile() : (onSelectTab && onSelectTab('PROFILE'))}
            className="flex items-center gap-2 bg-white/5 border border-white/10 hover:border-white/60 px-2.5 py-1 rounded-[10px] cursor-pointer transition backdrop-blur-md"
            title="Open Personnel Dossier"
          >
            <div className="text-right hidden sm:block">
              <div className="text-[9px] font-mono text-zinc-400 leading-none">OPERATOR</div>
              <div className="text-xs font-mono text-white font-bold leading-none mt-0.5">ALEX_0XF4</div>
            </div>
            <div className="w-6 h-6 bg-white/20 border border-white/60 rounded-full flex items-center justify-center text-white font-mono font-bold text-xs shadow-[0_0_10px_rgba(255,255,255,0.3)]">
              J
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
