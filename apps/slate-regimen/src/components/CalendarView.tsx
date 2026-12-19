import React, { useState } from 'react';
import { Habit, HabitLog, FeelingCheckIn } from '../types';
import { DailyContext } from '../hooks/useSlateDailyContext';
import { ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';
import { formatDate, parseDate, getDailyProgress } from '../lib/storage';

interface CalendarViewProps {
  habits: Habit[];
  logs: Record<string, HabitLog>;
  onSelectDate: (dateStr: string) => void;
  dailyContext?: DailyContext | null;
  checkIns?: FeelingCheckIn[];
}

export const CalendarView: React.FC<CalendarViewProps> = ({ habits, logs, onSelectDate, dailyContext = null, checkIns = [] }) => {
  const [currentMonthDate, setCurrentMonthDate] = useState<Date>(new Date());

  const activeHabits = habits.filter((h) => !h.archived);
  const todayStr = formatDate(new Date());

  const year = currentMonthDate.getFullYear();
  const month = currentMonthDate.getMonth();

  // First day of month
  const firstDay = new Date(year, month, 1);
  const startingDayOfWeek = firstDay.getDay(); // 0 = Sun

  // Days in month
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const handlePrevMonth = () => {
    setCurrentMonthDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonthDate(new Date(year, month + 1, 1));
  };

  const monthName = currentMonthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  // Generate matrix array of days
  const calendarCells = [];
  for (let i = 0; i < startingDayOfWeek; i++) {
    calendarCells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    calendarCells.push(new Date(year, month, day));
  }

  return (
    <div className="bg-[#EFEDE6] rounded-2xl p-6 border border-[#E2DFD5] space-y-6 shadow-xs">
      
      {/* Month Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif-title text-xl font-bold text-[#2D332A]">
            {monthName}
          </h2>
          <p className="text-xs text-[#626B5D] mt-0.5">
            Click any day to review or log habits for that date
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevMonth}
            className="p-2 rounded-xl border border-[#D8D4C8] hover:bg-[#E6E3D8] transition-colors"
          >
            <ChevronLeft className="w-4 h-4 text-[#2D332A]" />
          </button>
          <button
            onClick={handleNextMonth}
            className="p-2 rounded-xl border border-[#D8D4C8] hover:bg-[#E6E3D8] transition-colors"
          >
            <ChevronRight className="w-4 h-4 text-[#2D332A]" />
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="space-y-2">
        {/* Days of week header */}
        <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-[#7D8678] uppercase tracking-wider">
          <div>Sun</div>
          <div>Mon</div>
          <div>Tue</div>
          <div>Wed</div>
          <div>Thu</div>
          <div>Fri</div>
          <div>Sat</div>
        </div>

        {/* Days cells */}
        <div className="grid grid-cols-7 gap-2">
          {calendarCells.map((date, idx) => {
            if (!date) {
              return <div key={`empty-${idx}`} className="h-20 sm:h-24 rounded-xl bg-transparent" />;
            }

            const dateStr = formatDate(date);
            const isToday = dateStr === todayStr;
            const progress = getDailyProgress(dateStr, activeHabits, logs);
            const hasCheckIn = checkIns.some((entry) => entry.day === dateStr);
            const hasEvents = dailyContext?.date === dateStr && dailyContext.events.length > 0;
            const hasTasks = dailyContext?.date === dateStr && dailyContext.tasks.length > 0;

            let bgClass = 'bg-[#F9F7F2] border-[#E2DFD5]';
            if (progress.percentage === 100 && progress.total > 0) {
              bgClass = 'bg-[#EBF2EC] border-[#C8DCD0]';
            } else if (progress.percentage > 0) {
              bgClass = 'bg-[#F2F5EF] border-[#D4DEC9]';
            }

            return (
              <div
                key={dateStr}
                onClick={() => onSelectDate(dateStr)}
                className={`h-20 sm:h-24 p-2 rounded-xl border flex flex-col justify-between cursor-pointer transition-all hover:scale-102 hover:shadow-xs ${bgClass} ${
                  isToday ? 'ring-2 ring-[#8C9A7E] font-bold' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs sm:text-sm font-semibold ${isToday ? 'text-[#8C9A7E]' : 'text-[#2D332A]'}`}>
                    {date.getDate()}
                  </span>
                  {isToday && (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-[#8C9A7E] text-white">
                      Today
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1 text-[9px] text-[#7D8678]" aria-label="Daily context markers">
                  {hasCheckIn && <span className="w-2 h-2 rounded-full bg-[#8C9A7E]" title="Check-in" />}
                  {hasEvents && <span className="w-2 h-2 rounded-full bg-[#6B8FD6]" title="Calendar events" />}
                  {hasTasks && <span className="w-2 h-2 rounded-full bg-[#C8934A]" title="Open tasks" />}
                  {dailyContext?.date === dateStr && dailyContext.checkIn && <span className="ml-auto text-[8px]">{dailyContext.checkIn.energy != null ? `E${dailyContext.checkIn.energy}` : ''}</span>}
                </div>

                {/* Progress bar and count */}
                {progress.total > 0 && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] text-[#626B5D] font-medium">
                      <span>{progress.completed}/{progress.total}</span>
                      <span>{progress.percentage}%</span>
                    </div>
                    <div className="w-full bg-[#D8D4C8] h-1 rounded-full overflow-hidden">
                      <div
                        className="bg-[#8C9A7E] h-full rounded-full transition-all"
                        style={{ width: `${progress.percentage}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
