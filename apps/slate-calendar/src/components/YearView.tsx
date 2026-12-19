import React from 'react';
import { CalendarEvent } from '../types';
import { MONTH_NAMES, DAY_NAMES_SHORT, getMonthGridDays } from '../utils/dateUtils';

interface YearViewProps {
  year: number;
  events: CalendarEvent[];
  onSelectMonth: (monthIndex: number) => void;
  onSelectDate: (date: Date) => void;
}

export const YearView: React.FC<YearViewProps> = ({
  year,
  events,
  onSelectMonth,
  onSelectDate,
}) => {
  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto bg-white dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] rounded-2xl p-4 shadow-2xs space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-[#1F1F1F]">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          Year {year} Overview
        </h2>
        <span className="text-xs text-slate-500 dark:text-[#555] font-medium">
          Click any month to jump to Month view
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {MONTH_NAMES.map((monthName, monthIdx) => {
          const days = getMonthGridDays(year, monthIdx);

          return (
            <div
              key={monthName}
              className="bg-slate-50/70 dark:bg-[#141414] border border-slate-200/80 dark:border-[#1F1F1F] rounded-2xl p-3 space-y-2 hover:shadow-xs transition-all cursor-pointer group"
              onClick={() => onSelectMonth(monthIdx)}
            >
              <div className="flex items-center justify-between font-bold text-xs text-slate-800 dark:text-[#F0F0F0] group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                <span>{monthName}</span>
              </div>

              {/* Day Headers */}
              <div className="grid grid-cols-7 text-center text-[9px] font-bold text-slate-400 dark:text-[#555]">
                {DAY_NAMES_SHORT.map((d) => (
                  <div key={d}>{d.charAt(0)}</div>
                ))}
              </div>

              {/* Days Grid */}
              <div className="grid grid-cols-7 text-center gap-1">
                {days.map((dayObj, i) => {
                  const dayEvents = events.filter((e) => e.startDate === dayObj.isoString);
                  const hasEvents = dayEvents.length > 0;

                  return (
                    <button
                      key={i}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectDate(dayObj.date);
                      }}
                      className={`h-5 text-[10px] font-medium rounded flex items-center justify-center relative transition-all ${
                        !dayObj.isCurrentMonth
                          ? 'opacity-20 text-slate-400 dark:text-[#333]'
                          : dayObj.isToday
                          ? 'bg-indigo-600 text-white font-bold shadow-[0_0_8px_rgba(79,70,229,0.5)]'
                          : hasEvents
                          ? 'bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 font-bold'
                          : 'hover:bg-slate-200 dark:hover:bg-[#222] text-slate-700 dark:text-[#AAA]'
                      }`}
                    >
                      {dayObj.date.getDate()}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
