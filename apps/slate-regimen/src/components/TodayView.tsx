import React, { useState } from 'react';
import { Habit, HabitLog, HabitStreak, Category, TimeOfDay, FeelingCheckIn } from '../types';
import { DailyContext } from '../hooks/useSlateDailyContext';
import { HabitCard } from './HabitCard';
import { 
  Sparkles, 
  Search, 
  Filter, 
  Sun, 
  Sunset, 
  Moon, 
  Clock, 
  CheckCircle, 
  Plus, 
  TrendingUp,
  Eye,
  EyeOff
} from 'lucide-react';
import { CATEGORIES } from '../data/initialHabits';
import { getDailyProgress, formatReadableDate, formatDate } from '../lib/storage';
import { TodayAtAGlance } from './TodayAtAGlance';
import { DailyCapacity } from './DailyCapacity';

interface TodayViewProps {
  habits: Habit[];
  logs: Record<string, HabitLog>;
  streaks: Record<string, HabitStreak>;
  selectedDate: string;
  onToggleComplete: (habit: Habit, completed: boolean, value?: number) => void;
  onUpdateValue: (habit: Habit, delta: number) => void;
  onSaveNote: (habit: Habit, note: string) => void;
  onOpenDetail: (habit: Habit) => void;
  onOpenAddModal: () => void;
  checkIns?: FeelingCheckIn[];
  dailyContext?: DailyContext | null;
  onTaskDone?: (taskId: string, done: boolean) => void;
}

export const TodayView: React.FC<TodayViewProps> = ({
  habits,
  logs,
  streaks,
  selectedDate,
  onToggleComplete,
  onUpdateValue,
  onSaveNote,
  onOpenDetail,
  onOpenAddModal,
  checkIns = [],
  dailyContext = null,
  onTaskDone,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<Category | 'all'>('all');
  const [selectedTimeOfDay, setSelectedTimeOfDay] = useState<TimeOfDay | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [hideCompleted, setHideCompleted] = useState(false);

  const activeHabits = habits.filter((h) => !h.archived);
  const dailyProgress = getDailyProgress(selectedDate, activeHabits, logs);
  const isToday = selectedDate === formatDate(new Date());
  const mode = dailyContext?.checkIn;
  const taskGroups = ['Must', 'Should', 'Nice'] as const;

  // Filter habits
  const filteredHabits = activeHabits.filter((habit) => {
    // Category filter
    if (selectedCategory !== 'all' && habit.category !== selectedCategory) return false;
    
    // Time of day filter
    if (selectedTimeOfDay !== 'all' && habit.timeOfDay !== selectedTimeOfDay && habit.timeOfDay !== 'anytime') {
      return false;
    }

    // Search query filter
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchName = habit.name.toLowerCase().includes(q);
      const matchDesc = habit.description?.toLowerCase().includes(q);
      if (!matchName && !matchDesc) return false;
    }

    // Hide completed
    if (hideCompleted) {
      const isCompleted = logs[`${habit.id}_${selectedDate}`]?.completed ?? false;
      if (isCompleted) return false;
    }

    return true;
  });

  // Motivational messages based on percentage
  const getMotivationMessage = (percentage: number) => {
    if (percentage === 100) return "🎉 Incredible job! You completed all your habits today!";
    if (percentage >= 75) return "🔥 Almost there! You're crushing your daily goals!";
    if (percentage >= 50) return "💪 Halfway done! Keep momentum strong!";
    if (percentage > 0) return "🚀 Off to a great start! Small steps create big results.";
    return "🌅 Ready for a productive day? Let's check off your first habit!";
  };

  return (
    <div className="space-y-6">
      <TodayAtAGlance checkIns={checkIns} day={selectedDate} />

      {dailyContext && (
        <section className="bg-[#EFEDE6] rounded-2xl p-4 border border-[#E2DFD5] space-y-3">
          <div className="flex items-center justify-between"><h3 className="font-serif-title font-bold text-[#2D332A]">Today&apos;s Focus</h3><span className="text-xs text-[#626B5D]">{dailyContext.tasks.length} open tasks</span></div>
          {taskGroups.map((priority) => {
            const tasks = dailyContext.tasks.filter((task) => task.priority === priority);
            if (!tasks.length) return null;
            return <div key={priority} className="space-y-1.5"><div className="text-[10px] uppercase tracking-wider font-bold text-[#7D8678]">{priority}</div>{tasks.map((task) => <label key={task.id} className="flex items-center gap-3 rounded-xl bg-[#F9F7F2] border border-[#E2DFD5] px-3 py-2 text-xs text-[#2D332A]"><input type="checkbox" checked={task.done} onChange={(event) => onTaskDone?.(task.id, event.target.checked)} /><span className="flex-1">{task.title}</span><span className="text-[#7D8678]">{task.estimateMinutes} min</span><span className="rounded-full px-2 py-0.5 bg-[#E6E3D8] text-[10px]">Task</span></label>)}</div>;
          })}
          {!dailyContext.tasks.length && <p className="text-xs text-[#7D8678]">No open tasks are due on this day.</p>}
          {mode && <div className="text-[11px] text-[#626B5D]">Check-in: energy {mode.energy ?? '—'} · focus {mode.focus ?? '—'} · stress {mode.stress ?? '—'}</div>}
        </section>
      )}

      <DailyCapacity context={dailyContext} />
      
      {/* Daily Progress Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#232A20] via-[#323D2E] to-[#1E251B] text-[#F9F7F2] p-6 sm:p-8 shadow-md">
        <div className="absolute -right-10 -bottom-10 w-48 h-48 rounded-full bg-[#8C9A7E]/20 blur-3xl pointer-events-none" />
        <div className="absolute right-1/3 -top-10 w-48 h-48 rounded-full bg-[#D9CBB6]/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-medium text-[#C4D3BA] border border-white/10">
              <Sparkles className="w-3.5 h-3.5 text-[#C4D3BA]" />
              <span>{isToday ? "Today's Focus" : formatReadableDate(selectedDate)}</span>
            </div>

            <h2 className="font-serif-title text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F9F7F2]">
              {dailyProgress.completed} of {dailyProgress.total} habits finished
            </h2>

            <p className="text-sm text-[#D8DFD4] font-medium">
              {getMotivationMessage(dailyProgress.percentage)}
            </p>
          </div>

          {/* Progress Ring / Percentage Stat */}
          <div className="flex items-center gap-5 bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10 shrink-0">
            <div className="relative w-16 h-16 flex items-center justify-center">
              <svg className="w-16 h-16 transform -rotate-90">
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  stroke="currentColor"
                  strokeWidth="6"
                  className="text-white/10"
                  fill="transparent"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  stroke="currentColor"
                  strokeWidth="6"
                  strokeDasharray={163.36}
                  strokeDashoffset={163.36 - (163.36 * dailyProgress.percentage) / 100}
                  strokeLinecap="round"
                  className="text-[#8C9A7E] transition-all duration-700 ease-out"
                  fill="transparent"
                />
              </svg>
              <span className="absolute text-sm font-bold text-white">
                {dailyProgress.percentage}%
              </span>
            </div>

            <div>
              <div className="text-xs text-[#C4D3BA] font-medium uppercase tracking-wider">
                Completion Rate
              </div>
              <div className="text-lg font-bold text-white flex items-center gap-1.5 mt-0.5">
                <TrendingUp className="w-4 h-4 text-[#C4D3BA]" />
                <span>{dailyProgress.percentage === 100 ? 'Perfect Day!' : 'Keep Going'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-[#EFEDE6] rounded-2xl p-4 border border-[#E2DFD5] space-y-3 shadow-xs">
        
        {/* Top Row: Search & Time of Day */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          
          {/* Time of Day Tabs */}
          <div className="flex items-center bg-[#E6E3D8] p-1 rounded-xl border border-[#D8D4C8] text-xs overflow-x-auto scrollbar-none">
            <button
              onClick={() => setSelectedTimeOfDay('all')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all whitespace-nowrap ${
                selectedTimeOfDay === 'all'
                  ? 'bg-[#F9F7F2] text-[#2D332A] shadow-xs'
                  : 'text-[#525B4E] hover:text-[#2D332A]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              All Day
            </button>

            <button
              onClick={() => setSelectedTimeOfDay('morning')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all whitespace-nowrap ${
                selectedTimeOfDay === 'morning'
                  ? 'bg-[#F9F7F2] text-[#2D332A] shadow-xs'
                  : 'text-[#525B4E] hover:text-[#2D332A]'
              }`}
            >
              <Sun className="w-3.5 h-3.5 text-[#C8934A]" />
              Morning
            </button>

            <button
              onClick={() => setSelectedTimeOfDay('afternoon')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all whitespace-nowrap ${
                selectedTimeOfDay === 'afternoon'
                  ? 'bg-[#F9F7F2] text-[#2D332A] shadow-xs'
                  : 'text-[#525B4E] hover:text-[#2D332A]'
              }`}
            >
              <Sunset className="w-3.5 h-3.5 text-[#B3714A]" />
              Afternoon
            </button>

            <button
              onClick={() => setSelectedTimeOfDay('evening')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all whitespace-nowrap ${
                selectedTimeOfDay === 'evening'
                  ? 'bg-[#F9F7F2] text-[#2D332A] shadow-xs'
                  : 'text-[#525B4E] hover:text-[#2D332A]'
              }`}
            >
              <Moon className="w-3.5 h-3.5 text-[#7A8B99]" />
              Evening
            </button>
          </div>

          {/* Search & Hide Completed Toggle */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-48">
              <Search className="w-4 h-4 text-[#7D8678] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search habits..."
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-[#F9F7F2] border border-[#D8D4C8] text-[#2D332A] focus:outline-none focus:ring-1 focus:ring-[#8C9A7E]"
              />
            </div>

            <button
              onClick={() => setHideCompleted(!hideCompleted)}
              className={`p-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors ${
                hideCompleted
                  ? 'bg-[#EBF2EC] text-[#57684C] border-[#C8DCD0]'
                  : 'bg-[#F9F7F2] text-[#525B4E] border-[#D8D4C8] hover:bg-[#E6E3D8]'
              }`}
              title={hideCompleted ? 'Show completed habits' : 'Hide completed habits'}
            >
              {hideCompleted ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span className="hidden md:inline">{hideCompleted ? 'Hidden' : 'Hide Done'}</span>
            </button>
          </div>
        </div>

        {/* Bottom Row: Category Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-1 scrollbar-none">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all whitespace-nowrap border ${
              selectedCategory === 'all'
                ? 'bg-[#2D332A] text-white border-transparent shadow-xs'
                : 'bg-[#F9F7F2] text-[#525B4E] border-[#D8D4C8] hover:bg-[#E6E3D8]'
            }`}
          >
            All Categories
          </button>

          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all whitespace-nowrap border ${
                selectedCategory === cat.id
                  ? `${cat.bgColor} ${cat.borderColor} shadow-xs font-semibold`
                  : 'bg-[#F9F7F2] text-[#525B4E] border-[#D8D4C8] hover:bg-[#E6E3D8]'
              }`}
              style={{
                color: selectedCategory === cat.id ? cat.color : undefined,
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Habit List Section */}
      {filteredHabits.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredHabits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              log={logs[`${habit.id}_${selectedDate}`]}
              streak={streaks[habit.id] || { currentStreak: 0, longestStreak: 0, totalCompletions: 0, completionRate: 0 }}
              onToggleComplete={onToggleComplete}
              onUpdateValue={onUpdateValue}
              onSaveNote={onSaveNote}
              onOpenDetail={onOpenDetail}
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="text-center py-16 px-4 bg-[#EFEDE6] rounded-3xl border border-dashed border-[#D8D4C8] space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-[#E6E3D8] text-[#7D8678] flex items-center justify-center mx-auto">
            <CheckCircle className="w-8 h-8" />
          </div>

          <div className="max-w-md mx-auto space-y-1">
            <h3 className="font-serif-title text-lg font-bold text-[#2D332A]">
              {activeHabits.length === 0
                ? 'No habits added yet'
                : 'No habits match your filters'}
            </h3>
            <p className="text-xs text-[#626B5D]">
              {activeHabits.length === 0
                ? 'Start building positive daily routines by adding your first habit!'
                : 'Try clearing your search query or switching categories.'}
            </p>
          </div>

          {activeHabits.length === 0 && (
            <button
              onClick={onOpenAddModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#6B7A5D] hover:bg-[#57684C] text-white font-medium text-sm shadow-xs transition-all"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              Create Habit
            </button>
          )}
        </div>
      )}

      {(dailyContext?.events.length || dailyContext?.tasks.length || checkIns.some((entry) => entry.day === selectedDate) || (Object.values(logs) as HabitLog[]).some((log) => log.date === selectedDate && log.completed)) ? <div className="bg-[#EFEDE6] rounded-2xl p-4 border border-[#E2DFD5]"><h3 className="font-serif-title font-bold text-[#2D332A] mb-3">Daily Timeline</h3><div className="space-y-2 text-xs text-[#525B4E]">{[...(dailyContext?.events || []).map((event) => ({ time: event.start, label: 'Calendar event', detail: event.title, source: 'Calendar' })), ...(dailyContext?.tasks || []).map((task) => ({ time: task.time ? `${selectedDate}T${task.time}` : `${selectedDate}T00:00:00`, label: 'Task', detail: task.title, source: 'Task' })), ...checkIns.filter((entry) => entry.day === selectedDate).map((entry) => ({ time: entry.ts, label: `${entry.label} check-in`, detail: entry.recommendation.title, source: 'Check-In' })), ...(Object.values(logs) as HabitLog[]).filter((log) => log.date === selectedDate && log.completed).map((log) => ({ time: log.completedAt || `${selectedDate}T00:00:00`, label: 'Habit completed', detail: log.habitId, source: 'Habit' }))].sort((a, b) => a.time.localeCompare(b.time)).map((item, index) => <div key={`${item.time}-${index}`} className="flex items-center justify-between rounded-xl bg-[#F9F7F2] border border-[#E2DFD5] px-3 py-2"><span>{item.label}: {item.detail}</span><span className="text-[#7D8678]">{item.source}</span></div>)}</div></div> : null}
    </div>
  );
};
