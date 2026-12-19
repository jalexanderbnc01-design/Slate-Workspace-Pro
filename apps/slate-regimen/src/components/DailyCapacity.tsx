import React from 'react';
import { DailyContext } from '../hooks/useSlateDailyContext';

const duration = (minutes: number) => `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, '0')}m`;

export const DailyCapacity: React.FC<{ context: DailyContext | null }> = ({ context }) => {
  if (!context) return null;
  const { capacity } = context;
  return (
    <section className="bg-[#EFEDE6] rounded-2xl p-4 border border-[#E2DFD5] space-y-3">
      <div className="flex items-center justify-between"><h3 className="font-serif-title font-bold text-[#2D332A]">Daily Capacity</h3><span className="text-xs text-[#626B5D]">workload against target</span></div>
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs text-[#525B4E]">
        <div><span className="block text-[10px] uppercase tracking-wide text-[#7D8678]">Calendar</span><strong>{duration(capacity.occupiedMinutes ?? capacity.calendarMinutes)}</strong></div>
        <div><span className="block text-[10px] uppercase tracking-wide text-[#7D8678]">Tasks</span><strong>{duration(capacity.taskMinutes)}</strong></div>
        <div><span className="block text-[10px] uppercase tracking-wide text-[#7D8678]">Habit blocks</span><strong>{duration(capacity.habitMinutes)}</strong></div>
        <div><span className="block text-[10px] uppercase tracking-wide text-[#7D8678]">Scheduled effort</span><strong>{duration(capacity.scheduledEffortMinutes ?? capacity.taskMinutes + capacity.habitMinutes)}</strong></div>
        <div><span className="block text-[10px] uppercase tracking-wide text-[#7D8678]">Target</span><strong>{duration(capacity.workloadTargetMinutes ?? capacity.availableMinutes)}</strong></div>
        <div><span className="block text-[10px] uppercase tracking-wide text-[#7D8678]">Remaining</span><strong>{duration(capacity.remainingWorkloadMinutes ?? 0)}</strong></div>
      </div>
      <div className="h-2 rounded-full bg-[#D8D4C8] overflow-hidden"><div className="h-full rounded-full bg-[#8C9A7E] transition-all" style={{ width: `${Math.min(100, capacity.workloadUtilizationPercent ?? capacity.utilizationPercent)}%` }} /></div>
      <div className="flex justify-between text-[11px] text-[#626B5D]"><span>{capacity.workloadUtilizationPercent ?? capacity.utilizationPercent}% of daily target scheduled</span><span>{capacity.workStart || '08:00'}–{capacity.workEnd || '22:00'}</span></div>
    </section>
  );
};
