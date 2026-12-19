export type Category = 
  | 'health' 
  | 'productivity' 
  | 'mindfulness' 
  | 'fitness' 
  | 'learning' 
  | 'personal';

export type TimeOfDay = 'anytime' | 'morning' | 'afternoon' | 'evening';

export type FrequencyType = 'daily' | 'weekly_days' | 'times_per_week';

export type TargetUnit = 'times' | 'minutes' | 'pages' | 'glasses' | 'hours' | 'steps' | 'custom';

export interface FrequencyConfig {
  type: FrequencyType;
  daysOfWeek?: number[]; // 0 = Sun, 1 = Mon, ..., 6 = Sat
  targetTimesPerWeek?: number;
}

export interface Habit {
  id: string;
  name: string;
  description?: string;
  category: Category;
  tags?: string[];
  color: string; // Tailwind hex or class name
  icon: string; // Lucide icon name string
  timeOfDay: TimeOfDay;
  frequency: FrequencyConfig;
  targetValue: number; // e.g. 1 or 8
  targetUnit: TargetUnit;
  createdAt: string; // YYYY-MM-DD
  archived?: boolean;
  reminderTime?: string; // HH:mm format
  reminder?: HabitReminderConfig;
}

export interface HabitReminderConfig {
  enabled: boolean;
  windowStart?: string;
  windowEnd?: string;
  advanceMinutes?: number;
  missedAfterMinutes?: number;
  streakRisk?: boolean;
  days?: number[];
}

export interface HabitLog {
  id: string;
  habitId: string;
  date: string; // YYYY-MM-DD
  completed: boolean;
  value: number; // current value (e.g. 5 of 8 glasses)
  notes?: string;
  completedAt?: string; // ISO timestamp
}

export interface HabitStreak {
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
  completionRate: number; // 0 - 100
  lastCompletedDate?: string;
}

export type HabitNotificationType = 'HABIT_DUE' | 'HABIT_MISSED' | 'STREAK_AT_RISK' | 'HABIT_COMPLETE' | 'DAILY_START' | 'DAILY_CHECK_IN' | 'EVENING_REVIEW' | 'CAPACITY_WARNING';
export interface HabitNotificationRecord {
  id: string;
  habitId?: string;
  type: HabitNotificationType;
  title: string;
  message: string;
  createdAt: string;
  scheduledFor?: string;
  read: boolean;
  dismissed: boolean;
  snoozedUntil?: string;
  completedFromNotification?: boolean;
  source?: string;
  sourceId?: string;
  category?: string;
}

export type ViewTab = 'home' | 'today' | 'planner' | 'business' | 'money' | 'dailyLog' | 'checkin' | 'tasks' | 'habits' | 'allHabits' | 'analytics' | 'calendar' | 'presets' | 'quotes' | 'settings' | 'focus' | 'timeline' | 'review' | 'classic';

export type CheckInType = 'morning' | 'startWork' | 'midday' | 'quick' | 'replan' | 'afterTask' | 'evening' | 'night';
export type MetricKey = 'mood' | 'energy' | 'stress' | 'focus' | 'comfort' | 'sleep' | 'motivation';
export type DayMode = 'RECOVERY' | 'LIGHT' | 'NORMAL' | 'PUSH';

export interface CheckInRecommendation {
  title: string;
  text: string;
  mode?: DayMode;
}

export interface FeelingCheckIn {
  id: string;
  ts: string;
  day: string;
  period: string;
  type: CheckInType;
  label: string;
  icon: string;
  metrics: Partial<Record<MetricKey, number>>;
  answers: Record<string, string | number>;
  skipped: string[];
  feelings: string[];
  contexts: string[];
  overall?: number;
  recommendation: CheckInRecommendation;
  dayMode?: DayMode;
  linkedTaskId?: string;
  linkedStartWorkCheckInId?: string;
}

export interface CategoryInfo {
  id: Category;
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
}
