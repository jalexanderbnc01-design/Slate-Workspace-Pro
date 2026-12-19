import { Habit, HabitLog, HabitStreak, Category, FeelingCheckIn, MetricKey, DayMode } from '../types';
import { INITIAL_HABITS, generateInitialLogs } from '../data/initialHabits';

const STORAGE_KEY_HABITS = 'habit_tracker_habits_v1';
const STORAGE_KEY_LOGS = 'habit_tracker_logs_v1';
const STORAGE_KEY_SETTINGS = 'habit_tracker_settings_v1';
export const STORAGE_KEY_CHECKINS = 'habit_tracker_checkins_v1';

export interface AppSettings {
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  defaultSnoozeMinutes: number;
  theme: 'light' | 'dark' | 'system';
  notificationCategories: {
    dailyCheckIn: boolean;
    money: boolean;
    career: boolean;
    budget: boolean;
    weeklyReview: boolean;
    overdue: boolean;
  };
  defaultDailyCheckInTime: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: true,
  notificationsEnabled: true,
  quietHoursEnabled: true,
  quietHoursStart: '22:30',
  quietHoursEnd: '07:00',
  defaultSnoozeMinutes: 30,
  theme: 'system',
  notificationCategories: { dailyCheckIn: true, money: true, career: true, budget: true, weeklyReview: true, overdue: true },
  defaultDailyCheckInTime: '09:00',
};

// Date helper: YYYY-MM-DD
export function formatDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

// Format readable date (e.g., "Monday, Aug 9")
export function formatReadableDate(dateStr: string): string {
  const d = parseDate(dateStr);
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
}

// Storage operations
export function loadHabits(): Habit[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_HABITS);
    if (!raw) {
      saveHabits(INITIAL_HABITS);
      return INITIAL_HABITS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_HABITS;
  }
}

export function saveHabits(habits: Habit[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_HABITS, JSON.stringify(habits));
  } catch (e) {
    console.error('Failed to save habits to localStorage', e);
  }
}

export function loadLogs(habits: Habit[]): Record<string, HabitLog> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LOGS);
    if (!raw) {
      const initial = generateInitialLogs(habits);
      saveLogs(initial);
      return initial;
    }
    return JSON.parse(raw);
  } catch {
    const initial = generateInitialLogs(habits);
    saveLogs(initial);
    return initial;
  }
}

export function saveLogs(logs: Record<string, HabitLog>): void {
  try {
    localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(logs));
  } catch (e) {
    console.error('Failed to save logs to localStorage', e);
  }
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings', e);
  }
}

export function loadCheckIns(): FeelingCheckIn[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CHECKINS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
}

export function saveCheckIns(checkIns: FeelingCheckIn[]): void {
  try { localStorage.setItem(STORAGE_KEY_CHECKINS, JSON.stringify(checkIns)); }
  catch (e) { console.error('Failed to save check-ins to localStorage', e); }
}

export function getCheckInsForDay(checkIns: FeelingCheckIn[], day: string): FeelingCheckIn[] {
  return checkIns.filter((entry) => entry.day === day).sort((a, b) => a.ts.localeCompare(b.ts));
}

export function latestCheckIn(checkIns: FeelingCheckIn[], metric?: MetricKey): FeelingCheckIn | undefined {
  const sorted = [...checkIns].sort((a, b) => b.ts.localeCompare(a.ts));
  return metric ? sorted.find((entry) => entry.metrics[metric] != null) : sorted[0];
}

export function averageMetric(checkIns: FeelingCheckIn[], metric: MetricKey): number | null {
  const values = checkIns.map((entry) => entry.metrics[metric]).filter((v): v is number => typeof v === 'number');
  return values.length ? Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10 : null;
}

export function compareCheckIns(before: FeelingCheckIn | undefined, after: FeelingCheckIn | undefined, metric: MetricKey): number | null {
  const left = before?.metrics[metric];
  const right = after?.metrics[metric];
  return typeof left === 'number' && typeof right === 'number' ? right - left : null;
}

export function findStartWorkBefore(checkIns: FeelingCheckIn[], day: string, ts: string): FeelingCheckIn | undefined {
  return [...checkIns].filter((entry) => entry.day === day && entry.type === 'startWork' && entry.ts < ts).sort((a, b) => b.ts.localeCompare(a.ts))[0];
}

export function calculateDayMode(metrics: Partial<Record<MetricKey, number>>): DayMode {
  const energy = metrics.energy ?? 5;
  const stress = metrics.stress ?? 5;
  const mood = metrics.mood ?? 5;
  if (energy <= 3 || stress >= 8 || mood <= 3) return 'RECOVERY';
  if (energy <= 5 || stress >= 6 || mood <= 5) return 'LIGHT';
  if (energy >= 8 && stress <= 4 && mood >= 7) return 'PUSH';
  return 'NORMAL';
}

// Streak & Statistics Calculations
export function getHabitStreak(habit: Habit, logs: Record<string, HabitLog>): HabitStreak {
  const today = new Date();
  const todayStr = formatDate(today);
  
  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;
  let totalCompletions = 0;
  let completionsInLast30 = 0;
  let lastCompletedDate: string | undefined;

  // Check past 180 days for streak analytics
  const checkDays = 180;
  
  // First check if today is completed
  const todayLogKey = `${habit.id}_${todayStr}`;
  const todayCompleted = logs[todayLogKey]?.completed ?? false;

  // Start streak check day offset: 0 if today completed, 1 if today not yet completed
  let dayOffset = todayCompleted ? 0 : 1;

  // Loop back for current streak
  let checkingCurrent = true;
  for (let i = dayOffset; i < checkDays; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = formatDate(d);
    const log = logs[`${habit.id}_${dateStr}`];

    if (log && log.completed) {
      if (checkingCurrent) {
        currentStreak++;
        if (!lastCompletedDate) lastCompletedDate = dateStr;
      }
    } else {
      if (checkingCurrent) {
        checkingCurrent = false;
      }
    }
  }

  // Calculate longest streak & total completions
  for (let i = 0; i < checkDays; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = formatDate(d);
    const log = logs[`${habit.id}_${dateStr}`];

    if (log && log.completed) {
      totalCompletions++;
      if (i < 30) completionsInLast30++;
      tempStreak++;
      if (tempStreak > longestStreak) {
        longestStreak = tempStreak;
      }
    } else {
      tempStreak = 0;
    }
  }

  const completionRate = Math.round((completionsInLast30 / 30) * 100);

  return {
    currentStreak,
    longestStreak,
    totalCompletions,
    completionRate,
    lastCompletedDate,
  };
}

// Get daily progress for a given date string
export function getDailyProgress(dateStr: string, habits: Habit[], logs: Record<string, HabitLog>) {
  const activeHabits = habits.filter((h) => !h.archived);
  if (activeHabits.length === 0) return { total: 0, completed: 0, percentage: 0 };

  let completedCount = 0;

  activeHabits.forEach((habit) => {
    const log = logs[`${habit.id}_${dateStr}`];
    if (log && log.completed) {
      completedCount++;
    }
  });

  const percentage = Math.round((completedCount / activeHabits.length) * 100);
  return {
    total: activeHabits.length,
    completed: completedCount,
    percentage,
  };
}

// Generate Calendar Heatmap matrix for past N days (e.g. 90 or 120 days)
export interface HeatmapDay {
  date: string;
  count: number; // completed habits on this date
  total: number;
  intensity: 0 | 1 | 2 | 3 | 4; // 0 = 0%, 1 = 1-25%, 2 = 26-50%, 3 = 51-75%, 4 = 76-100%
  isToday: boolean;
  dayOfWeek: number;
}

export function getHeatmapData(habits: Habit[], logs: Record<string, HabitLog>, daysCount = 119): HeatmapDay[] {
  const activeHabits = habits.filter((h) => !h.archived);
  const totalActive = Math.max(1, activeHabits.length);
  const result: HeatmapDay[] = [];
  const today = new Date();
  const todayStr = formatDate(today);

  for (let i = daysCount - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = formatDate(d);

    let completed = 0;
    activeHabits.forEach((habit) => {
      if (logs[`${habit.id}_${dateStr}`]?.completed) {
        completed++;
      }
    });

    const ratio = completed / totalActive;
    let intensity: 0 | 1 | 2 | 3 | 4 = 0;
    if (ratio > 0.75) intensity = 4;
    else if (ratio > 0.5) intensity = 3;
    else if (ratio > 0.25) intensity = 2;
    else if (ratio > 0) intensity = 1;

    result.push({
      date: dateStr,
      count: completed,
      total: totalActive,
      intensity,
      isToday: dateStr === todayStr,
      dayOfWeek: d.getDay(),
    });
  }

  return result;
}

// Recharts Weekly Completion Rate Trend (last 8 weeks)
export function getWeeklyTrend(habits: Habit[], logs: Record<string, HabitLog>) {
  const activeHabits = habits.filter((h) => !h.archived);
  const totalActive = Math.max(1, activeHabits.length);
  const today = new Date();
  const trend = [];

  for (let w = 7; w >= 0; w--) {
    let weekCompleted = 0;
    let weekTotalDays = 7;

    for (let day = 0; day < 7; day++) {
      const d = new Date(today);
      d.setDate(d.getDate() - (w * 7 + day));
      const dateStr = formatDate(d);

      activeHabits.forEach((habit) => {
        if (logs[`${habit.id}_${dateStr}`]?.completed) {
          weekCompleted++;
        }
      });
    }

    const possibleCompletions = weekTotalDays * totalActive;
    const rate = Math.round((weekCompleted / possibleCompletions) * 100);

    // Label e.g. "7 wks ago" or "This Wk"
    const label = w === 0 ? 'This Week' : w === 1 ? 'Last Week' : `${w}w ago`;

    trend.push({
      label,
      rate,
      completed: weekCompleted,
      total: possibleCompletions,
    });
  }

  return trend;
}

// Category Breakdown Stats
export function getCategoryBreakdown(habits: Habit[], logs: Record<string, HabitLog>) {
  const today = new Date();
  const categoryStats: Record<Category, { name: string; completed: number; total: number; color: string }> = {
    health: { name: 'Health', completed: 0, total: 0, color: '#06B6D4' },
    fitness: { name: 'Fitness', completed: 0, total: 0, color: '#10B981' },
    mindfulness: { name: 'Mindfulness', completed: 0, total: 0, color: '#8B5CF6' },
    productivity: { name: 'Productivity', completed: 0, total: 0, color: '#6366F1' },
    learning: { name: 'Learning', completed: 0, total: 0, color: '#F59E0B' },
    personal: { name: 'Personal', completed: 0, total: 0, color: '#EC4899' },
  };

  // Past 30 days calculation
  for (let i = 0; i < 30; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = formatDate(d);

    habits.forEach((habit) => {
      if (habit.archived) return;
      const cat = habit.category;
      if (categoryStats[cat]) {
        categoryStats[cat].total++;
        if (logs[`${habit.id}_${dateStr}`]?.completed) {
          categoryStats[cat].completed++;
        }
      }
    });
  }

  return Object.values(categoryStats)
    .filter((c) => c.total > 0)
    .map((c) => ({
      ...c,
      rate: Math.round((c.completed / c.total) * 100),
    }));
}
