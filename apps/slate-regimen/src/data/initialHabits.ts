import { Habit, HabitLog, CategoryInfo } from '../types';

export const CATEGORIES: CategoryInfo[] = [
  { id: 'health', label: 'Health', color: '#6A8A73', bgColor: 'bg-[#EBF2EC]', borderColor: 'border-[#C8DCD0]' },
  { id: 'fitness', label: 'Fitness', color: '#8C9A7E', bgColor: 'bg-[#F2F5EF]', borderColor: 'border-[#D4DEC9]' },
  { id: 'mindfulness', label: 'Mindfulness', color: '#7A8B99', bgColor: 'bg-[#EEF2F5]', borderColor: 'border-[#C9D6E0]' },
  { id: 'productivity', label: 'Productivity', color: '#B3714A', bgColor: 'bg-[#F9F0EA]', borderColor: 'border-[#EAD2C2]' },
  { id: 'learning', label: 'Learning', color: '#C8934A', bgColor: 'bg-[#FAF3E8]', borderColor: 'border-[#ECD8B8]' },
  { id: 'personal', label: 'Personal', color: '#A08272', bgColor: 'bg-[#F5F0EE]', borderColor: 'border-[#E2D6CF]' },
];

export const INITIAL_HABITS: Habit[] = [
  {
    id: 'habit-1',
    name: 'Drink Water',
    description: 'Stay hydrated throughout the day',
    category: 'health',
    tags: ['Health', 'Wellness'],
    color: '#6A8A73',
    icon: 'Droplets',
    timeOfDay: 'anytime',
    frequency: { type: 'daily' },
    targetValue: 8,
    targetUnit: 'glasses',
    createdAt: '2026-06-01',
    reminderTime: '09:00',
  },
  {
    id: 'habit-2',
    name: 'Morning Exercise',
    description: '30 mins of cardio or strength training',
    category: 'fitness',
    tags: ['Fitness', 'Wellness'],
    color: '#8C9A7E',
    icon: 'Dumbbell',
    timeOfDay: 'morning',
    frequency: { type: 'daily' },
    targetValue: 30,
    targetUnit: 'minutes',
    createdAt: '2026-06-01',
    reminderTime: '07:30',
  },
  {
    id: 'habit-3',
    name: 'Daily Meditation',
    description: 'Mindful breathing & posture focus',
    category: 'mindfulness',
    tags: ['Mindfulness', 'Wellness'],
    color: '#7A8B99',
    icon: 'Brain',
    timeOfDay: 'morning',
    frequency: { type: 'daily' },
    targetValue: 10,
    targetUnit: 'minutes',
    createdAt: '2026-06-01',
    reminderTime: '08:00',
  },
  {
    id: 'habit-4',
    name: 'Read a Book',
    description: 'Expand knowledge or relax with fiction',
    category: 'learning',
    tags: ['Learning', 'Personal Growth'],
    color: '#C8934A',
    icon: 'BookOpen',
    timeOfDay: 'evening',
    frequency: { type: 'daily' },
    targetValue: 20,
    targetUnit: 'pages',
    createdAt: '2026-06-01',
    reminderTime: '21:00',
  },
  {
    id: 'habit-5',
    name: 'Deep Work Session',
    description: 'Focused coding or study without distractions',
    category: 'productivity',
    tags: ['Productivity', 'Focus'],
    color: '#B3714A',
    icon: 'Laptop',
    timeOfDay: 'afternoon',
    frequency: { type: 'daily' },
    targetValue: 2,
    targetUnit: 'hours',
    createdAt: '2026-06-01',
    reminderTime: '14:00',
  },
  {
    id: 'habit-6',
    name: 'Nightly Reflection',
    description: 'Journal highlights and gratitude',
    category: 'personal',
    tags: ['Personal', 'Mindfulness'],
    color: '#A08272',
    icon: 'Sparkles',
    timeOfDay: 'evening',
    frequency: { type: 'daily' },
    targetValue: 1,
    targetUnit: 'times',
    createdAt: '2026-06-01',
    reminderTime: '22:00',
  },
];

// Generate realistic seed logs for the past 60 days
export function generateInitialLogs(habits: Habit[]): Record<string, HabitLog> {
  const logs: Record<string, HabitLog> = {};
  const today = new Date();

  // Helper date string formatter YYYY-MM-DD
  const formatDate = (d: Date) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Seed logs for the past 60 days
  for (let i = 0; i <= 60; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = formatDate(d);

    habits.forEach((habit) => {
      // Deterministic seed pattern based on habit and day offset
      // Higher completion rate for recent days to give active streaks!
      const pseudoRandom = Math.sin((i + 1) * habit.name.length * 13) * 10000;
      const frac = pseudoRandom - Math.floor(pseudoRandom);

      // Don't auto-complete today by default so the user can check off today!
      if (i === 0) {
        // Leave today partially completed or fresh
        if (habit.id === 'habit-1') {
          logs[`${habit.id}_${dateStr}`] = {
            id: `${habit.id}_${dateStr}`,
            habitId: habit.id,
            date: dateStr,
            completed: false,
            value: 5, // 5 of 8 glasses so far today
          };
        } else if (habit.id === 'habit-3') {
          logs[`${habit.id}_${dateStr}`] = {
            id: `${habit.id}_${dateStr}`,
            habitId: habit.id,
            date: dateStr,
            completed: true,
            value: habit.targetValue,
            completedAt: new Date().toISOString(),
          };
        }
        return;
      }

      // Past days: ~82% completion rate for strong streaks
      const isCompleted = frac > 0.18;
      const logValue = isCompleted ? habit.targetValue : Math.floor(habit.targetValue * (frac / 0.18));

      if (isCompleted || logValue > 0) {
        logs[`${habit.id}_${dateStr}`] = {
          id: `${habit.id}_${dateStr}`,
          habitId: habit.id,
          date: dateStr,
          completed: isCompleted,
          value: logValue,
          completedAt: isCompleted ? new Date(d.getTime() + 1000 * 60 * 60 * 10).toISOString() : undefined,
        };
      }
    });
  }

  return logs;
}
