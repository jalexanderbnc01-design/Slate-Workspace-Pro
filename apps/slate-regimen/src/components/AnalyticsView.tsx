import React, { useState } from 'react';
import { Habit, HabitLog, HabitStreak, FeelingCheckIn } from '../types';
import { getHeatmapData, getWeeklyTrend, getCategoryBreakdown, HeatmapDay, formatReadableDate } from '../lib/storage';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, PieChart, Pie } from 'recharts';
import './regimenWorkspaces.css';

interface AnalyticsViewProps {
  habits: Habit[];
  logs: Record<string, HabitLog>;
  streaks: Record<string, HabitStreak>;
  checkIns?: FeelingCheckIn[];
}

const HEAT = ['#1d231f', '#243a2b', '#2f5238', '#4a6b52', '#8c9a7e'];
const TOOLTIP = { backgroundColor: '#171a18', borderColor: '#2d3430', borderRadius: '8px', color: '#e8ebe8', fontSize: '12px' };
const AXIS = { fontSize: 11, fill: '#7d877d' };

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ habits, logs, streaks, checkIns = [] }) => {
  const [hovered, setHovered] = useState<HeatmapDay | null>(null);
  const activeHabits = habits.filter((h) => !h.archived);
  const heatmapData = getHeatmapData(habits, logs, 112);
  const weeklyTrend = getWeeklyTrend(habits, logs);
  const categoryData = getCategoryBreakdown(habits, logs);

  const streakValues = activeHabits.map((h) => streaks[h.id]).filter(Boolean) as HabitStreak[];
  const totalActive = activeHabits.length;
  const longestStreak = Math.max(0, ...streakValues.map((s) => s.longestStreak));
  const currentStreak = Math.max(0, ...streakValues.map((s) => s.currentStreak));
  const completions = streakValues.reduce((acc, s) => acc + s.totalCompletions, 0);
  const avgRate = totalActive > 0 ? Math.round(streakValues.reduce((acc, s) => acc + s.completionRate, 0) / totalActive) : 0;

  const checkInAverages = (['mood', 'energy', 'stress', 'focus'] as const).map((metric) => {
    const values = checkIns.map((entry) => entry.metrics[metric]).filter((value): value is number => typeof value === 'number');
    return { metric, avg: values.length ? (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1) : '—', count: values.length };
  });

  const ranking = activeHabits
    .map((habit) => ({ habit, streak: streaks[habit.id] || { currentStreak: 0, longestStreak: 0, completionRate: 0, totalCompletions: 0 } }))
    .sort((a, b) => b.streak.completionRate - a.streak.completionRate);

  return (
    <section className="wsPage" aria-label="Insights workspace">
      <header className="wsToolbar">
        <div className="wsTitle"><div className="wsEyebrow">Regimen · Insights</div><h1>Insights</h1></div>
        <span className="wsChip">16-week window</span>
        <span className="wsChip">{activeHabits.length} active habits</span>
        <div className="wsSpacer" />
        {hovered ? <span className="wsMuted">{formatReadableDate(hovered.date)}: {hovered.count} of {hovered.total} habits completed</span> : <span className="wsMuted">Hover a heatmap day for its count</span>}
      </header>

      <div className="wsStats" role="list" aria-label="Insight metrics">
        <div className="wsStat" role="listitem"><span>Average completion</span><b>{avgRate}%</b></div>
        <div className="wsStat" role="listitem"><span>Current streak</span><b>{currentStreak}d</b></div>
        <div className="wsStat" role="listitem"><span>Longest streak</span><b>{longestStreak}d</b></div>
        <div className="wsStat" role="listitem"><span>Completions</span><b>{completions}</b></div>
        <div className="wsStat" role="listitem"><span>Check-ins recorded</span><b>{checkIns.length}</b></div>
      </div>

      <div className="wsBody inspectorRight">
        <div style={{ minWidth: 0, display: 'grid', gap: 1, background: '#2a302c', alignContent: 'start', overflow: 'auto' }}>
          <section className="wsPanel" aria-label="Consistency heatmap" style={{ overflow: 'visible' }}>
            <div className="wsPanelHead"><b>Consistency heatmap</b><span>Weekly columns, 16 weeks</span></div>
            <div className="wsPanelBody" style={{ display: 'flex', alignItems: 'flex-start', gap: 12, overflowX: 'auto' }}>
              <div style={{ display: 'grid', gridTemplateRows: 'repeat(7, 14px)', gridAutoFlow: 'column', gap: 4 }}>
                {heatmapData.map((day) => (
                  <div
                    key={day.date}
                    onMouseEnter={() => setHovered(day)}
                    onMouseLeave={() => setHovered(null)}
                    title={`${formatReadableDate(day.date)}: ${day.count} of ${day.total}`}
                    style={{ width: 14, height: 14, borderRadius: 3, background: HEAT[Math.max(0, Math.min(4, day.intensity))], outline: day.isToday ? '1px solid #e8ebe8' : 'none' }}
                  />
                ))}
              </div>
              <div className="wsMuted" style={{ display: 'grid', gap: 6, alignContent: 'start' }}>
                <span>Less</span>{HEAT.map((c) => <span key={c} style={{ width: 12, height: 12, borderRadius: 3, background: c, display: 'block' }} />)}<span>More</span>
              </div>
            </div>
          </section>

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 1, background: '#2a302c' }}>
            <section className="wsPanel" aria-label="Weekly completion chart">
              <div className="wsPanelHead"><b>Weekly completion rate</b><span>%</span></div>
              <div className="wsPanelBody" style={{ height: 220, flex: '0 0 220px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyTrend} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                    <XAxis dataKey="label" tick={AXIS} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={AXIS} axisLine={false} tickLine={false} />
                    <Tooltip formatter={(val: number) => [`${val}%`, 'Completion rate']} contentStyle={TOOLTIP} cursor={{ fill: '#1d231f' }} />
                    <Bar dataKey="rate" radius={[4, 4, 0, 0]}>
                      {weeklyTrend.map((entry, index) => <Cell key={`w-${index}`} fill={index === weeklyTrend.length - 1 ? '#8c9a7e' : '#4a5a4d'} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
            <section className="wsPanel" aria-label="Category consistency chart">
              <div className="wsPanelHead"><b>Category consistency</b><span>{categoryData.length} categories</span></div>
              <div className="wsPanelBody" style={{ height: 220, flex: '0 0 220px' }}>
                {categoryData.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={categoryData} dataKey="rate" nameKey="name" cx="50%" cy="50%" outerRadius={72} innerRadius={42} paddingAngle={3} label={({ name, rate }) => `${name} ${rate}%`} labelLine={false} style={{ fontSize: 10, fill: '#cfd6cc' }}>
                        {categoryData.map((entry, index) => <Cell key={`c-${index}`} fill={entry.color} />)}
                      </Pie>
                      <Tooltip formatter={(val: number) => [`${val}%`, 'Consistency']} contentStyle={TOOLTIP} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : <div className="wsState"><strong>No category data</strong>Complete habits to see category consistency.</div>}
              </div>
            </section>
          </div>

          <section className="wsPanel" aria-label="Habit ranking table">
            <div className="wsPanelHead"><b>Habit ranking</b><span>{ranking.length} habits</span></div>
            <div className="wsPanelBody flush" style={{ overflow: 'auto' }}>
              {ranking.length ? <table className="wsTable">
                <thead><tr><th>#</th><th>Habit</th><th>Category</th><th className="num">Current</th><th className="num">Longest</th><th className="num">Total</th><th className="num">Rate</th></tr></thead>
                <tbody>{ranking.map(({ habit, streak }, index) => <tr key={habit.id}>
                  <td className="num wsMuted">{index + 1}</td><td>{habit.name}</td><td className="wsMuted">{habit.category}</td>
                  <td className="num">{streak.currentStreak}d</td><td className="num">{streak.longestStreak}d</td><td className="num">{streak.totalCompletions}</td><td className="num">{streak.completionRate}%</td>
                </tr>)}</tbody>
              </table> : <div className="wsState" style={{ padding: 24 }}><strong>No active habits</strong>Ranking appears once habits are tracked.</div>}
            </div>
          </section>
        </div>

        <aside className="wsPanel" aria-label="Check-in trends">
          <div className="wsPanelHead"><b>Check-in trends</b><span>{checkIns.length} responses</span></div>
          <div className="wsPanelBody flush">
            {checkIns.length < 2
              ? <div className="wsState"><strong>Not enough check-ins</strong>Complete at least two check-ins to see mood, energy, stress and focus trends.</div>
              : <dl className="wsKV" style={{ padding: 12 }}>{checkInAverages.map((item) => <React.Fragment key={item.metric}><dt style={{ textTransform: 'capitalize' }}>{item.metric} average</dt><dd>{item.avg} <span className="wsMuted">({item.count})</span></dd></React.Fragment>)}</dl>}
          </div>
        </aside>
      </div>
    </section>
  );
};
