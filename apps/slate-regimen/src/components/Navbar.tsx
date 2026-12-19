import React from 'react';
import { ViewTab } from '../types';
import { 
  CheckCircle2, 
  CalendarDays, 
  BarChart3, 
  ListTodo, 
  Settings, 
  Plus, 
  Volume2, 
  VolumeX, 
  Flame,
  ChevronLeft,
  ChevronRight
  ,HeartPulse
  ,ClipboardList
} from 'lucide-react';
import { formatDate, formatReadableDate } from '../lib/storage';

interface NavbarProps {
  activeTab: ViewTab;
  setActiveTab: (tab: ViewTab) => void;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  onOpenAddModal: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  overallTodayStreak: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  selectedDate,
  setSelectedDate,
  onOpenAddModal,
  soundEnabled,
  onToggleSound,
  overallTodayStreak,
}) => {
  const todayStr = formatDate(new Date());
  const isToday = selectedDate === todayStr;

  const handlePrevDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() - 1);
    setSelectedDate(formatDate(d));
  };

  const handleNextDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + 1);
    setSelectedDate(formatDate(d));
  };

  const handleResetToday = () => {
    setSelectedDate(todayStr);
  };

  return (
    <header className="sticky top-0 z-30 bg-[#EFEDE6]/95 backdrop-blur-md border-b border-[#E2DFD5] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2">
          
          {/* Logo & Title */}
          <div className="flex items-center gap-3 min-w-max">
            <div className="w-10 h-10 rounded-xl bg-[#8C9A7E] flex items-center justify-center text-white shadow-xs">
              <CheckCircle2 className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif-title text-xl font-bold text-[#2D332A] tracking-tight">
                  Slate Regimen
                </h1>
                {overallTodayStreak > 0 && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-[#FAF3E8] text-[#C8934A] border border-[#ECD8B8]">
                    <Flame className="w-3.5 h-3.5 text-[#C8934A] fill-[#C8934A]" />
                    {overallTodayStreak}d
                  </span>
                )}
              </div>
              <p className="text-xs text-[#626B5D] hidden sm:block">
                Routines • Check-ins • Goals • Progress
              </p>
            </div>
          </div>

          {/* Date Selector (visible on Today tab) */}
          {activeTab === 'today' && (
            <div className="flex items-center gap-1 bg-[#E6E3D8] p-1 rounded-xl border border-[#D8D4C8] text-xs sm:text-sm font-medium">
              <button
                onClick={handlePrevDay}
                className="p-1.5 rounded-lg text-[#525B4E] hover:bg-[#F9F7F2] hover:text-[#2D332A] transition-all"
                title="Previous Day"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              <button
                onClick={handleResetToday}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  isToday
                    ? 'bg-[#F9F7F2] text-[#2D332A] font-semibold shadow-xs'
                    : 'text-[#525B4E] hover:text-[#2D332A]'
                }`}
              >
                {isToday ? 'Today' : formatReadableDate(selectedDate)}
              </button>

              <button
                onClick={handleNextDay}
                className="p-1.5 rounded-lg text-[#525B4E] hover:bg-[#F9F7F2] hover:text-[#2D332A] transition-all"
                title="Next Day"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={onToggleSound}
              className={`p-2 rounded-xl border transition-all ${
                soundEnabled
                  ? 'bg-[#F9F7F2] text-[#2D332A] border-[#D8D4C8] hover:bg-[#E6E3D8]'
                  : 'bg-[#E6E3D8] text-[#7D8678] border-transparent'
              }`}
              title={soundEnabled ? 'Mute Sounds' : 'Enable Sounds'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              onClick={onOpenAddModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6B7A5D] hover:bg-[#57684C] text-white font-medium text-xs sm:text-sm shadow-xs transition-all active:scale-95"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span className="hidden sm:inline">New Habit</span>
              <span className="sm:hidden">Add</span>
            </button>
          </div>
        </div>

        {/* View Tabs */}
        <nav className="flex space-x-1 border-t border-[#E2DFD5] overflow-x-auto py-2 scrollbar-none">
          <button
            onClick={() => setActiveTab('today')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs xl:text-sm font-medium transition-all whitespace-nowrap ${
              activeTab === 'today'
                ? 'bg-[#2D332A] text-white shadow-xs'
                : 'text-[#525B4E] hover:text-[#2D332A] hover:bg-[#E6E3D8]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            Daily Log
          </button>

          <button
            onClick={() => setActiveTab('checkin')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs xl:text-sm font-medium transition-all whitespace-nowrap ${
              activeTab === 'checkin' ? 'bg-[#2D332A] text-white shadow-xs' : 'text-[#525B4E] hover:text-[#2D332A] hover:bg-[#E6E3D8]'
            }`}
          >
            <HeartPulse className="w-4 h-4" />
            Check-In
          </button>

          <button
            onClick={() => setActiveTab('tasks')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs xl:text-sm font-medium transition-all whitespace-nowrap ${
              activeTab === 'tasks'
                ? 'bg-[#2D332A] text-white shadow-xs'
                : 'text-[#525B4E] hover:text-[#2D332A] hover:bg-[#E6E3D8]'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            Tasks
          </button>

          <button
            onClick={() => setActiveTab('habits')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs xl:text-sm font-medium transition-all whitespace-nowrap ${
              activeTab === 'habits'
                ? 'bg-[#2D332A] text-white shadow-xs'
                : 'text-[#525B4E] hover:text-[#2D332A] hover:bg-[#E6E3D8]'
            }`}
          >
            <ListTodo className="w-4 h-4" />
            All Habits
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs xl:text-sm font-medium transition-all whitespace-nowrap ${
              activeTab === 'analytics'
                ? 'bg-[#2D332A] text-white shadow-xs'
                : 'text-[#525B4E] hover:text-[#2D332A] hover:bg-[#E6E3D8]'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Analytics
          </button>

          <button
            onClick={() => setActiveTab('calendar')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs xl:text-sm font-medium transition-all whitespace-nowrap ${
              activeTab === 'calendar'
                ? 'bg-[#2D332A] text-white shadow-xs'
                : 'text-[#525B4E] hover:text-[#2D332A] hover:bg-[#E6E3D8]'
            }`}
          >
            <CalendarDays className="w-4 h-4" />
            Calendar
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs xl:text-sm font-medium transition-all whitespace-nowrap ${
              activeTab === 'settings'
                ? 'bg-[#2D332A] text-white shadow-xs'
                : 'text-[#525B4E] hover:text-[#2D332A] hover:bg-[#E6E3D8]'
            }`}
          >
            <Settings className="w-4 h-4" />
            Settings
          </button>
        </nav>
      </div>
    </header>
  );
};
