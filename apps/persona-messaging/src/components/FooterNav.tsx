import React from 'react';
import {
  Radio,
  Users,
  Layers,
  PlusCircle,
  FolderGit2,
  Bookmark,
  MessageSquare,
  Sparkles,
  User,
  Newspaper
} from 'lucide-react';

export type TabType = 'PULSE' | 'COMMUNITIES' | 'NEWS' | 'NETWORK' | 'PROJECTS' | 'CREATE' | 'VAULT' | 'MESSAGES' | 'SLATE_AI' | 'PROFILE';

interface FooterNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  vaultCount: number;
  unreadMessagesCount: number;
}

export const FooterNav: React.FC<FooterNavProps> = ({
  activeTab,
  onTabChange,
  vaultCount,
  unreadMessagesCount,
}) => {
  const tabs: { id: TabType; label: string; icon: React.FC<{ className?: string }>; badge?: number }[] = [
    { id: 'PULSE', label: 'PULSE', icon: Radio },
    { id: 'COMMUNITIES', label: 'COMMUNITIES', icon: Users },
    { id: 'NEWS', label: 'NEWS 📰', icon: Newspaper },
    { id: 'NETWORK', label: 'NETWORK', icon: Layers },
    { id: 'PROJECTS', label: 'PROJECTS', icon: FolderGit2 },
    { id: 'CREATE', label: 'CREATE', icon: PlusCircle },
    { id: 'VAULT', label: 'VAULT', icon: Bookmark, badge: vaultCount },
    { id: 'MESSAGES', label: 'MESSAGES', icon: MessageSquare, badge: unreadMessagesCount },
    { id: 'SLATE_AI', label: 'SLATE AI', icon: Sparkles },
    { id: 'PROFILE', label: 'PROFILE', icon: User },
  ];

  return (
    <footer className="fixed bottom-2 sm:bottom-3 left-0 right-0 z-50 px-2 sm:px-4 pointer-events-none font-mono">
      <div className="max-w-7xl mx-auto glass-ribbon p-1.5 sm:px-3 flex items-center justify-between gap-1 pointer-events-auto">
        <div className="flex-1 flex items-center justify-around gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex-1 h-10 flex flex-col items-center justify-center relative group transition-all rounded-[10px] ${
                  isActive
                    ? 'bg-white/20 text-white border border-white/50 shadow-[0_0_12px_rgba(255,255,255,0.25)]'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <div className="flex items-center space-x-1">
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-zinc-500 group-hover:text-white'}`} />
                  <span className={`text-[9px] font-mono tracking-wider ${isActive ? 'text-white font-bold' : 'text-zinc-400 group-hover:text-white'}`}>
                    {tab.label}
                  </span>
                </div>

                {isActive ? (
                  <div className="w-8 h-[2px] bg-white absolute bottom-0.5 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.9)]"></div>
                ) : (
                  <div className="w-1 h-1 bg-white/10 group-hover:bg-white absolute bottom-1 transition-colors rounded-full"></div>
                )}

                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="absolute top-1 right-2 px-1 py-0.2 bg-white text-black font-bold text-[8px] rounded-[4px] shadow-[0_0_8px_rgba(255,255,255,0.6)]">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Command Kernel Terminal Status Badge on Footer Right */}
        <div className="hidden md:flex flex-none w-44 pl-3 border-l border-white/10 flex-col justify-center">
          <div className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">SIGNAL_OS_V2.1</div>
          <div className="flex items-center gap-1.5 text-[10px] font-mono text-white">
            <span>&gt;</span>
            <span className="text-zinc-300 animate-pulse">_ MONOCHROME GLASS</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
