import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Search, 
  Users, 
  Sparkles, 
  Network, 
  UserPlus, 
  Inbox, 
  HeartPulse, 
  Calendar as CalendarIcon, 
  Bot, 
  Bell,
  Clock, 
  ChevronDown
} from 'lucide-react';
import { Employee, EmployeeStatus } from '../types';

interface NavbarProps {
  activeTab: string;
  onSelectTab?: (tab: string) => void;
  setActiveTab?: (tab: string) => void;
  pendingTicketsCount?: number;
  requestCount?: number;
  unreadNotificationsCount?: number;
  onOpenNotifications?: () => void;
  onOpenAi?: (prompt?: string) => void;
  onOpenAI?: (prompt?: string) => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  currentUser?: Employee;
  onUpdateUserStatus?: (status: EmployeeStatus) => void;
  onOpenSearch?: () => void;
  onSelectEmployee?: (emp: Employee) => void;
  employees?: Employee[];
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  setActiveTab,
  pendingTicketsCount,
  requestCount,
  unreadNotificationsCount = 0,
  onOpenNotifications,
  onOpenAi,
  onOpenAI,
  searchQuery = '',
  onSearchChange,
  currentUser,
  onUpdateUserStatus,
  onSelectEmployee,
  employees = [],
}) => {
  const [utcTime, setUtcTime] = useState<string>('09:14:02 UTC');
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery);

  const handleSelect = onSelectTab || setActiveTab || (() => {});
  const triggerAi = onOpenAi || onOpenAI || (() => {});
  const badgeCount = pendingTicketsCount ?? requestCount ?? 0;

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = String(now.getUTCHours()).padStart(2, '0');
      const mins = String(now.getUTCMinutes()).padStart(2, '0');
      const secs = String(now.getUTCSeconds()).padStart(2, '0');
      setUtcTime(`${hours}:${mins}:${secs} UTC`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { id: 'dashboard', label: 'COMMAND', icon: Activity },
    { id: 'directory', label: 'PEOPLE', icon: Users },
    { id: 'talent', label: 'TALENT AI', icon: Sparkles, badge: 'AI' },
    { id: 'orgmap', label: 'ORG MAP', icon: Network },
    { id: 'hiring', label: 'HIRING', icon: UserPlus },
    { id: 'requests', label: 'REQUESTS', icon: Inbox, count: badgeCount },
    { id: 'health', label: 'HEALTH', icon: HeartPulse },
    { id: 'calendar', label: 'SCHEDULE', icon: CalendarIcon },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#0F1115] border-b border-zinc-800 px-4 sm:px-8 py-2.5 transition-colors">
      <div className="max-w-[1720px] mx-auto flex items-center justify-between gap-4">
        
        {/* Brand & System Status */}
        <div className="flex items-center gap-4 shrink-0">
          <button 
            onClick={() => handleSelect('dashboard')}
            className="flex items-center gap-3 text-left group"
          >
            <div className="text-lg sm:text-xl font-black tracking-tighter text-white uppercase flex items-center gap-0.5">
              HUMAN<span className="text-zinc-600">//</span>CORE
            </div>
            <div className="px-2 py-0.5 border border-emerald-500/50 text-emerald-400 text-[10px] font-mono rounded flex items-center gap-1.5 bg-emerald-950/20">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
              <span>SYSTEM LIVE</span>
            </div>
          </button>
        </div>

        {/* Global Navigation Tabs */}
        <nav className="hidden min-[1400px]:flex items-center gap-1 bg-[#0A0B0E] p-1 rounded border border-zinc-800/80">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`relative px-3 py-1.5 rounded text-xs font-mono tracking-wider transition-all flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-[#181A20] text-white border border-zinc-700 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 border border-transparent'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-400' : 'text-zinc-500'}`} />
                <span>{item.label}</span>
                {item.badge && (
                  <span className="px-1 py-0.2 rounded text-[9px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                    {item.badge}
                  </span>
                )}
                {item.count !== undefined && item.count > 0 && (
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 font-mono">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Tools & Telemetry */}
        <div className="flex items-center gap-2.5 sm:gap-4">
          
          {/* Quick Search */}
          <div className="relative hidden md:block w-40 xl:w-56">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
            <input
              type="text"
              placeholder="Search directory..."
              value={localSearch}
              onChange={(e) => {
                setLocalSearch(e.target.value);
                if (onSearchChange) onSearchChange(e.target.value);
              }}
              className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-3 pl-8 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 font-mono focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-700 transition-all"
            />
          </div>

          {/* Real-time Alert Center Bell Button */}
          <button
            onClick={onOpenNotifications}
            className={`relative p-2 rounded border transition-all flex items-center justify-center group ${
              unreadNotificationsCount > 0
                ? 'bg-zinc-900 border-zinc-700 hover:border-emerald-500 text-zinc-200'
                : 'bg-[#0A0B0E] border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-zinc-200'
            }`}
            title={`Real-Time Alert Center (${unreadNotificationsCount} unread)`}
          >
            <Bell className={`w-4 h-4 transition-transform group-hover:scale-110 ${unreadNotificationsCount > 0 ? 'text-emerald-400' : 'text-zinc-400'}`} />
            {unreadNotificationsCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-500 text-black text-[9px] font-bold flex items-center justify-center font-mono ring-2 ring-[#0F1115] animate-pulse">
                {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
              </span>
            )}
          </button>

          {/* AI Copilot Button */}
          <button
            onClick={() => triggerAi()}
            className="px-3 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 hover:border-emerald-500/50 transition-all flex items-center gap-1.5 text-xs font-mono group"
          >
            <Bot className="w-3.5 h-3.5 text-emerald-400 group-hover:scale-110 transition-transform" />
            <span className="hidden sm:inline">CORE AI</span>
          </button>

          {/* UTC Clock & OS Version */}
          <div className="hidden xl:flex items-center gap-4 text-[11px] font-mono tracking-widest text-zinc-500 uppercase">
            <div>{utcTime}</div>
          </div>

        </div>

      </div>

      {/* Mobile nav tabs */}
      <div className="min-[1400px]:hidden flex items-center gap-1 mt-2 pt-2 border-t border-zinc-800 overflow-x-auto pb-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleSelect(item.id)}
              className={`px-2.5 py-1 rounded text-xs font-mono whitespace-nowrap flex items-center gap-1.5 ${
                isActive
                  ? 'bg-zinc-800 text-white border border-zinc-700'
                  : 'text-zinc-400 bg-zinc-900/50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
              {item.count !== undefined && item.count > 0 && (
                <span className="px-1 rounded text-[9px] bg-amber-500/30 text-amber-300 font-bold">
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </header>
  );
};
