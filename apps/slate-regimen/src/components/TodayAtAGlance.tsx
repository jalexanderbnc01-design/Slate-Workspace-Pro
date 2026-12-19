import React from 'react';
import { Activity, BatteryMedium, Brain, HeartPulse } from 'lucide-react';
import { FeelingCheckIn, MetricKey } from '../types';
import { averageMetric, latestCheckIn } from '../lib/storage';

export const TodayAtAGlance: React.FC<{ checkIns: FeelingCheckIn[]; day?: string }> = ({ checkIns, day }) => {
  const records = day ? checkIns.filter((entry) => entry.day === day) : checkIns;
  const items: { key: MetricKey; label: string; icon: React.ReactNode }[] = [
    { key: 'mood', label: 'Mood', icon: <HeartPulse className="w-3.5 h-3.5" /> },
    { key: 'energy', label: 'Energy', icon: <BatteryMedium className="w-3.5 h-3.5" /> },
    { key: 'stress', label: 'Stress', icon: <Activity className="w-3.5 h-3.5" /> },
    { key: 'focus', label: 'Focus', icon: <Brain className="w-3.5 h-3.5" /> },
  ];
  return <div className="bg-[#EFEDE6] rounded-2xl p-4 border border-[#E2DFD5] shadow-xs">
    <div className="flex items-center justify-between mb-3"><h3 className="font-serif-title font-bold text-[#2D332A]">Today at a Glance</h3><span className="text-[11px] text-[#7D8678]">{records.length} check-in{records.length === 1 ? '' : 's'}</span></div>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">{items.map((item) => { const value = averageMetric(records, item.key) ?? latestCheckIn(records, item.key)?.metrics[item.key]; return <div key={item.key} className="rounded-xl bg-[#F9F7F2] border border-[#E2DFD5] p-3"><div className="flex items-center gap-1.5 text-[11px] text-[#626B5D]">{item.icon}{item.label}</div><div className="text-lg font-bold text-[#2D332A] mt-1">{typeof value === 'number' ? `${value}/10` : '—'}</div></div>; })}</div>
  </div>;
};
