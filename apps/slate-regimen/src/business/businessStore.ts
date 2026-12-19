export type BusinessProjectStatus = 'planned' | 'active' | 'complete' | 'paused';
export type PipelineStage = 'lead' | 'contacted' | 'discovery' | 'proposal' | 'negotiation' | 'won' | 'lost';
export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue';

export interface BusinessClient {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  notes: string;
  projectIds: string[];
  invoiceIds: string[];
}

export interface BusinessProject {
  id: string;
  name: string;
  clientId: string;
  dueDate: string;
  budget: number;
  invoiced: number;
  unpaid: number;
  status: BusinessProjectStatus;
  notes: string;
  taskIds: string[];
  invoiceIds: string[];
  calendarEventIds: string[];
}

export interface BusinessInvoice {
  id: string;
  number: string;
  clientId: string;
  projectId: string;
  amount: number;
  dueDate: string;
  status: InvoiceStatus;
}

export interface BusinessLead {
  id: string;
  company: string;
  contact: string;
  estimatedValue: number;
  probability: number;
  stage: PipelineStage;
  nextAction: string;
  nextActionDate: string;
  notes: string;
}

export interface BusinessOperation {
  id: string;
  kind: 'SOP' | 'Checklist' | 'Vendor' | 'Subscription' | 'Asset' | 'License';
  name: string;
  dueDate: string;
  notes: string;
  done: boolean;
}

export interface HorizonBusinessStore {
  clients: BusinessClient[];
  projects: BusinessProject[];
  invoices: BusinessInvoice[];
  pipeline: BusinessLead[];
  operations: BusinessOperation[];
}

export const BUSINESS_STORE_KEY = 'slate_horizon_business_v1';

const emptyStore = (): HorizonBusinessStore => ({ clients: [], projects: [], invoices: [], pipeline: [], operations: [] });

export function loadBusinessStore(): HorizonBusinessStore {
  try {
    const raw = JSON.parse(window.localStorage.getItem(BUSINESS_STORE_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return emptyStore();
    return {
      clients: Array.isArray(raw.clients) ? raw.clients : [],
      projects: Array.isArray(raw.projects) ? raw.projects : [],
      invoices: Array.isArray(raw.invoices) ? raw.invoices : [],
      pipeline: Array.isArray(raw.pipeline) ? raw.pipeline : [],
      operations: Array.isArray(raw.operations) ? raw.operations : [],
    };
  } catch {
    return emptyStore();
  }
}

export function saveBusinessStore(store: HorizonBusinessStore) {
  window.localStorage.setItem(BUSINESS_STORE_KEY, JSON.stringify(store));
}

export function createBusinessId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function parseQuickAdd(input: string, today = new Date()): { title: string; dueDate: string; time: string; estimateMinutes: number; projectName: string } {
  const source = input.trim();
  const projectMatch = source.match(/(?:^|\s)@([^\s]+)/);
  const estimateMatch = source.match(/(?:^|\s)(?:for\s+)?(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hour|hours)\b/i);
  // Require an AM/PM suffix or an explicit "at" so a duration such as 2h is
  // never mistaken for a time of day.
  const timeMatch = source.match(/(?:\bat\s+|\s)(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i);
  const dayMatch = source.match(/\b(today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i);
  const due = new Date(today);
  const day = dayMatch?.[1]?.toLowerCase();
  if (day === 'tomorrow') due.setDate(due.getDate() + 1);
  else if (day && !['today'].includes(day)) {
    const names = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const target = names.indexOf(day);
    const delta = (target - due.getDay() + 7) % 7 || 7;
    due.setDate(due.getDate() + delta);
  }
  const hour = timeMatch ? Number(timeMatch[1]) : 9;
  const minute = timeMatch?.[2] ? Number(timeMatch[2]) : 0;
  const meridiem = timeMatch?.[3]?.toLowerCase();
  const normalizedHour = meridiem === 'pm' && hour < 12 ? hour + 12 : meridiem === 'am' && hour === 12 ? 0 : hour;
  due.setHours(normalizedHour, minute, 0, 0);
  const title = source
    .replace(projectMatch?.[0] || '', '')
    .replace(estimateMatch?.[0] || '', '')
    .replace(timeMatch?.[0] || '', '')
    .replace(dayMatch?.[0] || '', '')
    .replace(/\s+/g, ' ')
    .trim() || 'Untitled business task';
  return { title, dueDate: due.toISOString().slice(0, 10), time: `${String(normalizedHour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`, estimateMinutes: estimateMatch ? Math.round(Number(estimateMatch[1]) * 60) : 30, projectName: projectMatch?.[1] || '' };
}
