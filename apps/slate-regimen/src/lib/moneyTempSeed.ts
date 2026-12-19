export const MONEY_TEMP_SEED_SOURCE = 'money-habit-temp-seed' as const;
const MONEY_TEMP_STORE_KEY = 'habit_tracker_money_temp_seed_v1';

export type MoneyMode = 'unemployed' | 'employed' | 'both';
export type MoneyReminderType = 'task' | 'check-in';
export type MoneyFrequency = 'daily' | 'weekly' | 'monthly';

export interface MoneyTempReminder {
  id: string;
  title: string;
  category: 'TODAY' | 'MONEY' | 'CAREER' | 'SKILLS' | 'BUDGET' | 'OPPORTUNITIES' | 'WEEKLY REVIEW';
  mode: MoneyMode;
  type: MoneyReminderType;
  frequency: MoneyFrequency;
  enabled: boolean;
  temporary: true;
  completedDates: string[];
  completedAt?: string;
  checkInValue?: number;
  createdAt: string;
  source: typeof MONEY_TEMP_SEED_SOURCE;
}

export interface MoneyTempState {
  enabled: boolean;
  mode: Exclude<MoneyMode, 'both'>;
  reminders: MoneyTempReminder[];
  updatedAt: string;
  removed?: boolean;
}

type SeedDefinition = [string, MoneyMode, MoneyReminderType, MoneyFrequency, MoneyTempReminder['category']];

const SEED_DEFINITIONS: SeedDefinition[] = [
  ['Do something that could make money today', 'unemployed', 'task', 'daily', 'TODAY'],
  ['Apply to at least 1 good-fit job', 'unemployed', 'task', 'daily', 'CAREER'],
  ['Search for new job openings', 'unemployed', 'task', 'daily', 'CAREER'],
  ['Follow up on previous applications', 'unemployed', 'task', 'weekly', 'CAREER'],
  ['Check recruiter/job messages', 'unemployed', 'task', 'daily', 'CAREER'],
  ['Improve one part of résumé', 'unemployed', 'task', 'weekly', 'CAREER'],
  ['Improve or add a portfolio project', 'unemployed', 'task', 'weekly', 'SKILLS'],
  ['Practice a marketable skill', 'unemployed', 'task', 'daily', 'SKILLS'],
  ['Contact someone who could help my career', 'unemployed', 'task', 'weekly', 'OPPORTUNITIES'],
  ['Look for freelance or contract work', 'unemployed', 'task', 'weekly', 'OPPORTUNITIES'],
  ['Record money earned today', 'unemployed', 'check-in', 'daily', 'MONEY'],
  ['Record money spent today', 'unemployed', 'check-in', 'daily', 'BUDGET'],
  ['Check unnecessary spending', 'unemployed', 'task', 'weekly', 'BUDGET'],
  ['Review available financial runway', 'unemployed', 'task', 'weekly', 'BUDGET'],
  ["Choose tomorrow's #1 money priority", 'unemployed', 'task', 'daily', 'TODAY'],
  ["Rate today's employment progress", 'unemployed', 'check-in', 'daily', 'WEEKLY REVIEW'],
  ['Record earned income', 'employed', 'check-in', 'daily', 'MONEY'],
  ['Complete important work', 'employed', 'task', 'daily', 'TODAY'],
  ['Improve professional value', 'employed', 'task', 'weekly', 'CAREER'],
  ['Practice a valuable skill', 'employed', 'task', 'daily', 'SKILLS'],
  ['Record a work accomplishment', 'employed', 'task', 'weekly', 'CAREER'],
  ['Update résumé with major accomplishments', 'employed', 'task', 'monthly', 'CAREER'],
  ['Look for higher-paying opportunities', 'employed', 'task', 'monthly', 'OPPORTUNITIES'],
  ['Work on a second income source', 'employed', 'task', 'weekly', 'OPPORTUNITIES'],
  ['Check monthly income-goal progress', 'employed', 'check-in', 'monthly', 'MONEY'],
  ['Transfer money to savings', 'employed', 'task', 'weekly', 'MONEY'],
  ['Record spending', 'employed', 'check-in', 'daily', 'BUDGET'],
  ['Check daily budget', 'employed', 'task', 'daily', 'BUDGET'],
  ['Review upcoming bills', 'employed', 'task', 'weekly', 'BUDGET'],
  ['Plan debt payment', 'employed', 'task', 'monthly', 'BUDGET'],
  ['Identify something that could increase job income', 'employed', 'task', 'weekly', 'OPPORTUNITIES'],
  ['Choose the next financial move', 'employed', 'task', 'daily', 'TODAY'],
  ['Set/review monthly income goal', 'both', 'check-in', 'monthly', 'MONEY'],
  ['Check income-goal progress', 'both', 'check-in', 'weekly', 'MONEY'],
  ['Look for a new way to make money', 'both', 'task', 'weekly', 'OPPORTUNITIES'],
  ['Work on something that could generate future income', 'both', 'task', 'weekly', 'OPPORTUNITIES'],
  ['Update available-money total', 'both', 'check-in', 'weekly', 'MONEY'],
  ['Update savings total', 'both', 'check-in', 'weekly', 'MONEY'],
  ['Identify what made the most money this week', 'both', 'check-in', 'weekly', 'WEEKLY REVIEW'],
  ['Identify what wasted the most money this week', 'both', 'check-in', 'weekly', 'WEEKLY REVIEW'],
  ["Review what's working financially", 'both', 'task', 'weekly', 'WEEKLY REVIEW'],
  ['Decide what to stop doing', 'both', 'task', 'weekly', 'WEEKLY REVIEW'],
  ['Decide what to do more of', 'both', 'task', 'weekly', 'WEEKLY REVIEW'],
  ['Rate weekly financial progress from 1–10', 'both', 'check-in', 'weekly', 'WEEKLY REVIEW'],
];

const now = () => new Date().toISOString();
const makeSeed = (definition: SeedDefinition, createdAt: string): MoneyTempReminder => {
  const [title, mode, type, frequency, category] = definition;
  return { id: `money-temp-${definition[1]}-${SEED_DEFINITIONS.indexOf(definition) + 1}`, title, category, mode, type, frequency, enabled: true, temporary: true, completedDates: [], createdAt, source: MONEY_TEMP_SEED_SOURCE };
};

const defaultState = (): MoneyTempState => {
  const createdAt = now();
  return { enabled: false, mode: 'unemployed', reminders: SEED_DEFINITIONS.map((item) => makeSeed(item, createdAt)), updatedAt: createdAt };
};

export function loadMoneyTempState(): MoneyTempState {
  try {
    const raw = window.localStorage.getItem(MONEY_TEMP_STORE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as Partial<MoneyTempState>;
    const reminders = Array.isArray(parsed.reminders) ? parsed.reminders.filter((item) => item?.source === MONEY_TEMP_SEED_SOURCE).map((item) => ({ ...item, temporary: true, completedDates: Array.isArray(item.completedDates) ? item.completedDates : [] })) as MoneyTempReminder[] : [];
    return { enabled: parsed.enabled === true, mode: parsed.mode === 'employed' ? 'employed' : 'unemployed', reminders, updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : now(), removed: parsed.removed === true };
  } catch {
    return defaultState();
  }
}

export function saveMoneyTempState(state: MoneyTempState): void {
  window.localStorage.setItem(MONEY_TEMP_STORE_KEY, JSON.stringify({ ...state, updatedAt: now(), reminders: state.reminders.filter((item) => item.source === MONEY_TEMP_SEED_SOURCE) }));
}

export function setMoneyTempEnabled(state: MoneyTempState, enabled: boolean): MoneyTempState { return { ...state, enabled }; }
export function setMoneyTempMode(state: MoneyTempState, mode: MoneyTempState['mode']): MoneyTempState { return { ...state, mode }; }
export function resetMoneyTempCompletion(state: MoneyTempState): MoneyTempState { return { ...state, reminders: state.reminders.map((item) => ({ ...item, completedDates: [], completedAt: undefined, checkInValue: undefined })) }; }
export function removeMoneyTempSeed(): void {
  const current = loadMoneyTempState();
  const remaining = current.reminders.filter((item) => item.source !== MONEY_TEMP_SEED_SOURCE);
  saveMoneyTempState({ ...current, enabled: false, reminders: remaining, removed: remaining.length === 0 });
}

export function isMoneyTempDue(reminder: MoneyTempReminder, date = new Date()): boolean {
  if (reminder.frequency === 'daily') return true;
  if (reminder.frequency === 'weekly') return date.getDay() === 1;
  return date.getDate() === 1;
}

export function isMoneyTempVisible(reminder: MoneyTempReminder, state: MoneyTempState): boolean { return reminder.enabled && (reminder.mode === 'both' || reminder.mode === state.mode); }
export function isMoneyTempComplete(reminder: MoneyTempReminder, date = new Date()): boolean { return reminder.completedDates.includes(date.toISOString().slice(0, 10)); }
export function toggleMoneyTempCompletion(state: MoneyTempState, id: string, date = new Date(), checkInValue?: number): MoneyTempState {
  const day = date.toISOString().slice(0, 10);
  return { ...state, reminders: state.reminders.map((item) => {
    if (item.id !== id) return item;
    const completedDates = item.completedDates.includes(day) ? item.completedDates.filter((value) => value !== day) : [...item.completedDates, day];
    return { ...item, completedDates, completedAt: completedDates.includes(day) ? now() : item.completedAt, checkInValue: checkInValue ?? item.checkInValue };
  }) };
}
