import React from 'react';
import { Habit, HabitLog, HabitStreak } from '../types';
import { HabitIcon } from './HabitIcon';
import { 
  X, 
  Flame, 
  Award, 
  CheckCircle2, 
  Calendar, 
  StickyNote, 
  Edit3, 
  Clock, 
  Target 
} from 'lucide-react';
import { CATEGORIES } from '../data/initialHabits';
import { formatDate, parseDate, formatReadableDate } from '../lib/storage';

interface HabitDetailModalProps {
  habit: Habit | null;
  logs: Record<string, HabitLog>;
  streak: HabitStreak;
  onClose: () => void;
  onEdit: (habit: Habit) => void;
}

export const HabitDetailModal: React.FC<HabitDetailModalProps> = ({
  habit,
  logs,
  streak,
  onClose,
  onEdit,
}) => {
  if (!habit) return null;

  const categoryInfo = CATEGORIES.find((c) => c.id === habit.category) || CATEGORIES[0];

  // Collect notes history for this habit
  const habitNotes = (Object.values(logs) as HabitLog[])
    .filter((log) => log.habitId === habit.id && log.notes && log.notes.trim() !== '')
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  // Recent 30 days status
  const recent30Days = [];
  const today = new Date();
  for (let i = 0; i < 30; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = formatDate(d);
    const log = logs[`${habit.id}_${dateStr}`];
    recent30Days.push({
      date: dateStr,
      completed: log?.completed ?? false,
      value: log?.value ?? 0,
      isToday: i === 0,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D332A]/50 backdrop-blur-xs overflow-y-auto">
      <div className="bg-[#F9F7F2] rounded-3xl border border-[#E2DFD5] shadow-2xl w-full max-w-xl my-8 overflow-hidden transition-all">
        
        {/* Header */}
        <div className="p-6 border-b border-[#E2DFD5] flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: `${habit.color}20`,
                color: habit.color,
              }}
            >
              <HabitIcon name={habit.icon} className="w-7 h-7" />
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-serif-title text-xl font-bold text-[#2D332A]">
                  {habit.name}
                </h2>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${categoryInfo.bgColor} ${categoryInfo.borderColor}`}
                  style={{ color: categoryInfo.color }}
                >
                  {categoryInfo.label}
                </span>

                {habit.tags && habit.tags.length > 0 && (
                  <div className="flex items-center gap-1">
                    {habit.tags.map((t) => (
                      <span
                        key={t}
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#6B7A5D] text-white"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {habit.description && (
                <p className="text-xs text-[#626B5D] mt-0.5">
                  {habit.description}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => onEdit(habit)}
              className="p-2 rounded-xl text-[#7D8678] hover:text-[#2D332A] hover:bg-[#EFEDE6] transition-colors"
              title="Edit Habit"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-[#7D8678] hover:text-[#2D332A] hover:bg-[#EFEDE6] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          
          {/* Stats Bar */}
          <div className="grid grid-cols-4 gap-2 bg-[#EFEDE6] p-4 rounded-2xl border border-[#E2DFD5] text-center">
            <div>
              <div className="text-[10px] font-bold text-[#7D8678] uppercase tracking-wider">Current</div>
              <div className="text-lg font-black text-[#C8934A] flex items-center justify-center gap-1 mt-0.5">
                <Flame className="w-4 h-4 fill-[#C8934A] text-[#C8934A]" />
                {streak.currentStreak}d
              </div>
            </div>

            <div>
              <div className="text-[10px] font-bold text-[#7D8678] uppercase tracking-wider">Longest</div>
              <div className="text-lg font-black text-[#2D332A] mt-0.5">
                {streak.longestStreak}d
              </div>
            </div>

            <div>
              <div className="text-[10px] font-bold text-[#7D8678] uppercase tracking-wider">Total</div>
              <div className="text-lg font-black text-[#8C9A7E] mt-0.5">
                {streak.totalCompletions}
              </div>
            </div>

            <div>
              <div className="text-[10px] font-bold text-[#7D8678] uppercase tracking-wider">30d Rate</div>
              <div className="text-lg font-black text-[#6A8A73] mt-0.5">
                {streak.completionRate}%
              </div>
            </div>
          </div>

          {/* Configuration Summary */}
          <div className="grid grid-cols-2 gap-3 text-xs bg-[#EFEDE6] p-4 rounded-2xl border border-[#E2DFD5]">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-[#7D8678]" />
              <span className="text-[#626B5D]">Target:</span>
              <span className="font-semibold text-[#2D332A]">
                {habit.targetValue} {habit.targetUnit}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#7D8678]" />
              <span className="text-[#626B5D]">Reminder:</span>
              <span className="font-semibold text-[#2D332A]">
                {habit.reminderTime || 'None'}
              </span>
            </div>
          </div>

          {/* 30-Day Calendar Strip */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-[#7D8678] uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#8C9A7E]" />
              30-Day Activity History
            </h3>

            <div className="grid grid-cols-10 gap-1.5 p-3 bg-[#EFEDE6] rounded-2xl border border-[#E2DFD5]">
              {recent30Days.map((day) => (
                <div
                  key={day.date}
                  className={`h-8 rounded-lg flex items-center justify-center text-[10px] font-bold transition-transform hover:scale-110 ${
                    day.completed
                      ? 'bg-[#8C9A7E] text-white shadow-xs'
                      : 'bg-[#E6E3D8] text-[#7D8678]'
                  } ${day.isToday ? 'ring-2 ring-[#2D332A] ring-offset-1 ring-offset-[#EFEDE6]' : ''}`}
                  title={`${formatReadableDate(day.date)}: ${day.completed ? 'Completed' : 'Missed'}`}
                >
                  {parseDate(day.date).getDate()}
                </div>
              ))}
            </div>
          </div>

          {/* Notes Log History */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-[#7D8678] uppercase tracking-wider flex items-center gap-1.5">
              <StickyNote className="w-4 h-4 text-[#C8934A]" />
              Habit Journal & Notes ({habitNotes.length})
            </h3>

            {habitNotes.length > 0 ? (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {habitNotes.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 bg-[#FAF3E8] rounded-xl border border-[#ECD8B8] text-xs"
                  >
                    <div className="font-semibold text-[#C8934A] mb-1">
                      {formatReadableDate(log.date)}
                    </div>
                    <div className="text-[#2D332A] italic">
                      "{log.notes}"
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 text-center text-xs text-[#7D8678] italic bg-[#EFEDE6] rounded-xl border border-[#E2DFD5]">
                No notes logged for this habit yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
