import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Sparkles,
  Search,
  Calendar as CalendarIcon,
  HelpCircle,
  Download,
  Sun,
  Moon,
  Maximize2,
  Minimize2,
  Grid,
  Bell,
  BellOff,
  Settings
} from 'lucide-react';
import { ViewMode, DensityMode } from '../types';
import { MONTH_NAMES } from '../utils/dateUtils';
import { NotificationPermissionState } from '../utils/notificationService';

interface HeaderProps {
  currentDate: Date;
  viewMode: ViewMode;
  densityMode: DensityMode;
  searchQuery: string;
  isDarkMode: boolean;
  notificationPermissionState?: NotificationPermissionState;
  activeNotificationCount?: number;
  onViewModeChange: (mode: ViewMode) => void;
  onDensityModeChange: (density: DensityMode) => void;
  onSearchChange: (query: string) => void;
  onNavigate: (direction: 'prev' | 'next' | 'today') => void;
  onOpenCreateModal: () => void;
  onOpenAIQuickAdd: () => void;
  onOpenExportImport: () => void;
  onToggleTheme: () => void;
  onOpenShortcuts: () => void;
  onOpenNotificationPanel?: () => void;
  onOpenSettings?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentDate,
  viewMode,
  densityMode,
  searchQuery,
  isDarkMode,
  notificationPermissionState,
  activeNotificationCount = 0,
  onViewModeChange,
  onDensityModeChange,
  onSearchChange,
  onNavigate,
  onOpenCreateModal,
  onOpenAIQuickAdd,
  onOpenExportImport,
  onToggleTheme,
  onOpenShortcuts,
  onOpenNotificationPanel,
  onOpenSettings,
}) => {
  const monthName = MONTH_NAMES[currentDate.getMonth()];
  const year = currentDate.getFullYear();

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 dark:border-[#1F1F1F] bg-white/90 dark:bg-[#0A0A0A]/95 backdrop-blur-md px-4 py-3 transition-colors">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Left Section: Brand & Date Controls */}
        <div className="flex items-center flex-wrap gap-3">
          {/* Brand Badge */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white shadow-[0_0_15px_rgba(79,70,229,0.4)]">
              C
            </div>
            <span className="font-semibold text-lg tracking-tight text-slate-900 dark:text-white">
              Chronos
            </span>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#141414] p-1 rounded-xl border border-slate-200 dark:border-[#222]">
            <button
              onClick={() => onNavigate('today')}
              className="px-3 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-[#222] rounded-lg shadow-2xs transition-all"
              title="Jump to today (T)"
            >
              Today
            </button>

            <div className="h-4 w-px bg-slate-300 dark:bg-[#222] mx-0.5" />

            <button
              onClick={() => onNavigate('prev')}
              className="p-1.2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-[#222] rounded-lg transition-all"
              title="Previous period"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              onClick={() => onNavigate('next')}
              className="p-1.2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-[#222] rounded-lg transition-all"
              title="Next period"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Current Date Display */}
          <div className="flex items-baseline gap-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {monthName} <span className="text-slate-500 dark:text-[#666] font-normal">{year}</span>
            </h1>
          </div>
        </div>

        {/* Center/Right Controls: View Modes, Search, Actions */}
        <div className="flex items-center flex-wrap gap-2.5">
          {/* Search Bar */}
          <div className="relative flex-1 sm:w-48 md:w-56">
            <Search className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#555]" />
            <input
              type="text"
              placeholder="Search anything..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-100 dark:bg-[#141414] text-slate-900 dark:text-[#F0F0F0] placeholder-slate-400 dark:placeholder-[#555] rounded-xl border border-slate-200 dark:border-[#222] focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs font-bold"
              >
                ×
              </button>
            )}
          </div>

          {/* View Mode Selector */}
          <div className="flex items-center p-1 bg-slate-100 dark:bg-[#141414] rounded-xl border border-slate-200 dark:border-[#222]">
            {(['month', 'week', 'day', 'agenda', 'year'] as ViewMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => onViewModeChange(mode)}
                className={`px-3 py-1 text-xs font-medium capitalize rounded-lg transition-all ${
                  viewMode === mode
                    ? 'bg-white dark:bg-[#222] text-indigo-600 dark:text-white font-semibold shadow-2xs'
                    : 'text-slate-600 dark:text-[#666] hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          {/* Density Selector */}
          <div className="hidden sm:flex items-center p-1 bg-slate-100 dark:bg-[#141414] rounded-xl border border-slate-200 dark:border-[#222]">
            <button
              onClick={() => onDensityModeChange('compact')}
              className={`p-1.5 text-xs rounded-lg transition-all ${
                densityMode === 'compact'
                  ? 'bg-white dark:bg-[#222] text-indigo-600 dark:text-white shadow-2xs'
                  : 'text-slate-500 dark:text-[#666] hover:text-slate-800 dark:hover:text-slate-200'
              }`}
              title="Compact layout"
            >
              <Minimize2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onDensityModeChange('standard')}
              className={`p-1.5 text-xs rounded-lg transition-all ${
                densityMode === 'standard'
                  ? 'bg-white dark:bg-[#222] text-indigo-600 dark:text-white shadow-2xs'
                  : 'text-slate-500 dark:text-[#666] hover:text-slate-800 dark:hover:text-slate-200'
              }`}
              title="Standard layout"
            >
              <Grid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onDensityModeChange('expanded')}
              className={`p-1.5 text-xs rounded-lg transition-all ${
                densityMode === 'expanded'
                  ? 'bg-white dark:bg-[#222] text-indigo-600 dark:text-white shadow-2xs'
                  : 'text-slate-500 dark:text-[#666] hover:text-slate-800 dark:hover:text-slate-200'
              }`}
              title="Expanded layout"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Secondary Actions: Export/Import, Theme, Notifications, Shortcuts */}
          <div className="flex items-center gap-1">
            <button
              onClick={onOpenNotificationPanel}
              className="relative p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1A1A1A] rounded-xl border border-slate-200 dark:border-[#222] transition-all"
              title="Event Notifications & Settings"
            >
              {notificationPermissionState === 'denied' ? (
                <BellOff className="w-4 h-4 text-rose-500" />
              ) : (
                <Bell className="w-4 h-4" />
              )}
              {notificationPermissionState === 'granted' && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#0A0A0A]" />
              )}
              {activeNotificationCount > 0 && (
                <span className="absolute -top-1 -right-1 px-1.5 py-0.2 bg-indigo-600 text-white font-extrabold text-[9px] rounded-full shadow-xs">
                  {activeNotificationCount}
                </span>
              )}
            </button>

            <button
              onClick={onOpenExportImport}
              className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1A1A1A] rounded-xl border border-slate-200 dark:border-[#222] transition-all"
              title="Export or import calendar data (.ics / JSON)"
            >
              <Download className="w-4 h-4" />
            </button>

            <button
              onClick={onToggleTheme}
              className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1A1A1A] rounded-xl border border-slate-200 dark:border-[#222] transition-all"
              title="Toggle theme"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={onOpenShortcuts}
              className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1A1A1A] rounded-xl border border-slate-200 dark:border-[#222] transition-all"
              title="Keyboard shortcuts (?)"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenSettings}
              className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1A1A1A] rounded-xl border border-slate-200 dark:border-[#222] transition-all"
              title="Scheduling Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>

          {/* AI Quick Add Button */}
          <button
            onClick={onOpenAIQuickAdd}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl shadow-[0_0_12px_rgba(99,102,241,0.3)] transition-all active:scale-98"
            title="Create event using AI natural language prompt"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden sm:inline">AI Quick Add</span>
          </button>

          {/* Create Event Button */}
          <button
            onClick={onOpenCreateModal}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-[0_0_15px_rgba(79,70,229,0.4)] transition-all active:scale-98"
          >
            <Plus className="w-4 h-4" />
            <span>Event</span>
          </button>
        </div>
      </div>
    </header>
  );
};
