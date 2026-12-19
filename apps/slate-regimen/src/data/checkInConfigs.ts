import { CheckInType, MetricKey } from '../types';

export type CheckInField = { key: string; label: string; kind: 'metric' | 'range' | 'text' | 'select' | 'context'; metric?: MetricKey; options?: string[]; required?: boolean };
export type CheckInConfig = { type: CheckInType; label: string; icon: string; description: string; fields: CheckInField[] };

const metric = (key: MetricKey, label: string): CheckInField => ({ key, label, kind: 'metric', metric: key, required: true });
const range = (key: string, label: string, metricKey?: MetricKey): CheckInField => ({ key, label, kind: 'range', metric: metricKey });

export const CHECK_IN_CONFIGS: CheckInConfig[] = [
  { type: 'morning', label: 'Morning Setup', icon: '☀️', description: 'Set a calm direction for the day.', fields: [metric('mood', 'How is your mood?'), metric('energy', 'How is your energy?'), metric('stress', 'How stressed do you feel?'), range('sleep', 'How did you sleep?', 'sleep'), { key: 'intention', label: 'What would make today feel good?', kind: 'text' }] },
  { type: 'startWork', label: 'Start Work', icon: '🎯', description: 'Capture your baseline before a focused task.', fields: [metric('mood', 'Mood'), metric('energy', 'Energy'), metric('stress', 'Stress'), metric('focus', 'Focus'), { key: 'task', label: 'What are you starting?', kind: 'text' }] },
  { type: 'midday', label: 'Midday Check', icon: '🌤️', description: 'Notice what has changed since the morning.', fields: [metric('mood', 'Mood'), metric('energy', 'Energy'), metric('stress', 'Stress'), metric('focus', 'Focus'), { key: 'context', label: 'What is shaping this moment?', kind: 'context', options: ['Work', 'People', 'Body', 'Environment', 'Time'] }] },
  { type: 'quick', label: 'Quick Check', icon: '⚡', description: 'A short check-in for busy moments.', fields: [metric('mood', 'Mood'), metric('energy', 'Energy'), metric('stress', 'Stress')] },
  { type: 'replan', label: 'Replan Day', icon: '🧭', description: 'Adjust the rest of the day to your capacity.', fields: [metric('energy', 'Energy'), metric('stress', 'Stress'), metric('focus', 'Focus'), { key: 'priority', label: 'What matters most next?', kind: 'text' }] },
  { type: 'afterTask', label: 'After Task', icon: '✅', description: 'Compare how a task affected you.', fields: [metric('mood', 'Mood'), metric('energy', 'Energy'), metric('stress', 'Stress'), metric('focus', 'Focus'), { key: 'task', label: 'What did you finish?', kind: 'text' }] },
  { type: 'evening', label: 'Evening Review', icon: '🌆', description: 'Reflect on the shape of your day.', fields: [metric('mood', 'Mood'), metric('energy', 'Energy'), metric('stress', 'Stress'), metric('focus', 'Focus'), { key: 'win', label: 'What went well?', kind: 'text' }] },
  { type: 'night', label: 'Night Reflection', icon: '🌙', description: 'Close the day with a gentle reflection.', fields: [metric('mood', 'Mood'), metric('energy', 'Energy'), metric('stress', 'Stress'), range('sleepQuality', 'Sleep readiness', 'sleep'), { key: 'note', label: 'Anything to carry forward?', kind: 'text' }] },
];

export const getCheckInConfig = (type: CheckInType) => CHECK_IN_CONFIGS.find((config) => config.type === type) || CHECK_IN_CONFIGS[0];
