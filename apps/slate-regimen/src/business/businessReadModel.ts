import { DailyContext } from '../hooks/useSlateDailyContext';
import { HorizonBusinessStore, loadBusinessStore } from './businessStore';
import { intervalTouchesDay } from '../core/timelineRange';

export type HorizonBusinessMode =
  | 'overview'
  | 'pipeline'
  | 'projects'
  | 'schedule'
  | 'money'
  | 'operations'
  | 'review';

export type BusinessAvailability = 'ready' | 'unavailable' | 'stale';

export interface BusinessSummary { id: string; name: string; source: string; }
export interface ClientSummary { id: string; name: string; source: string; projectCount: number; }
export interface ProjectSummary {
  id: string;
  name: string;
  source: string;
  status: string;
  priority: string;
  owner: string;
  dueDate: string;
  progress: number | null;
  risk: string;
  clientId?: string;
}
export interface TaskSummary { id: string; title: string; done: boolean; priority: string; estimateMinutes: number; source: string; }
export interface CalendarEventSummary { id: string; title: string; start: string; end: string; source: string; }
export interface FinanceSummary { source: string; label: string; status: string; }
export interface BusinessAlert { id: string; title: string; detail: string; severity: string; source: string; }

export interface SlateBusinessReadModel {
  businesses: BusinessSummary[];
  clients: ClientSummary[];
  projects: ProjectSummary[];
  tasks: TaskSummary[];
  events: CalendarEventSummary[];
  finance: FinanceSummary | null;
  alerts: BusinessAlert[];
  availability: Record<string, BusinessAvailability>;
  generatedAt: string;
  store: HorizonBusinessStore;
}

const read = <T,>(key: string, fallback: T): T => {
  try {
    const value = JSON.parse(window.localStorage.getItem(key) || 'null');
    return (value == null ? fallback : value) as T;
  } catch {
    return fallback;
  }
};

const text = (value: unknown, fallback = 'Unavailable') => String(value ?? fallback).trim() || fallback;

const authorityFeed = (name: string, storageKey: string) => {
  try {
    const parent = window.parent && window.parent !== window ? window.parent : window;
    const live = (parent as any).VAM?.LiveDataService;
    const feed = live?.readFeed?.(name);
    if (feed && typeof feed === 'object') return feed;
  } catch {
    // Fall through to the shared persisted feed when the host is unavailable.
  }
  return read<any>(storageKey, null);
};

export function getSlateBusinessReadModel(context: DailyContext | null): SlateBusinessReadModel {
  const store = loadBusinessStore();
  const projectFeed = authorityFeed('projectsStatus', 'slate_live_projects_status');
  const alertFeed = authorityFeed('projectAlerts', 'slate_live_project_alerts');
  const financeFeed = authorityFeed('financeStatus', 'slate_live_finance_status');
  const rawProjects = Array.isArray(projectFeed?.projects) ? projectFeed.projects : [];
  const rawAlerts = Array.isArray(alertFeed?.data) ? alertFeed.data : [];
  const projects = rawProjects.map((project: any, index: number) => ({
    id: text(project.id || project.projectId, `project-${index}`),
    name: text(project.name || project.title || project.currentFocus, 'Unnamed project'),
    source: 'slate-live-projects',
    status: text(project.status, 'Unknown'),
    priority: text(project.priority, 'Unspecified'),
    owner: text(project.owner, 'Unassigned'),
    dueDate: text(project.dueDate, 'No due date'),
    progress: Number.isFinite(Number(project.progress)) ? Number(project.progress) : null,
    risk: text(project.risk, 'Unreported'),
    clientId: project.clientId ? String(project.clientId) : undefined,
  }));
  const clientMap = new Map<string, ClientSummary>();
  rawProjects.forEach((project: any, index: number) => {
    const name = project.clientName || project.client;
    if (!name) return;
    const id = String(project.clientId || `client-${String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`);
    const current = clientMap.get(id) || { id, name: String(name), source: 'slate-live-projects', projectCount: 0 };
    clientMap.set(id, { ...current, projectCount: current.projectCount + 1 });
  });
  const tasks = context?.tasks.map((task) => ({ id: task.id, title: task.title, done: task.done, priority: task.priority, estimateMinutes: task.estimateMinutes, source: task.source })) || [];
  // context.events spans a wider window for the Timeline; the Business Today view must show only the selected day.
  const events = context?.events
    .filter((event) => intervalTouchesDay(event, context.date))
    .map((event) => ({ id: event.id, title: event.title, start: event.start, end: event.end, source: event.source })) || [];
  const localProjects = store.projects.map((project) => ({
    id: project.id,
    name: project.name,
    source: 'horizon-business',
    status: project.status,
    priority: 'Business',
    owner: 'Horizon',
    dueDate: project.dueDate || 'No due date',
    progress: null,
    risk: project.unpaid > 0 ? 'Unpaid balance' : 'Unreported',
    clientId: project.clientId,
  }));
  const projectRecords = [...localProjects, ...projects];
  const invoiceAlerts = store.invoices.filter((invoice) => invoice.status === 'overdue' || (invoice.dueDate && invoice.dueDate < new Date().toISOString().slice(0, 10) && invoice.status !== 'paid')).map((invoice) => ({ id: `invoice-${invoice.id}`, title: `Invoice ${invoice.number} is overdue`, detail: `${invoice.amount.toFixed(2)} outstanding`, severity: 'High', source: 'horizon-business' }));
  return {
    businesses: [],
    clients: store.clients.length ? store.clients.map((client) => ({ id: client.id, name: client.name || client.company, source: 'horizon-business', projectCount: client.projectIds.length })) : [...clientMap.values()],
    projects: projectRecords,
    tasks,
    events,
    finance: financeFeed ? { source: 'slate-live-finance', label: text(financeFeed.label, 'Finance'), status: text(financeFeed.status, 'Ready') } : null,
    alerts: [...invoiceAlerts, ...rawAlerts.map((alert: any, index: number) => ({ id: text(alert.id, `alert-${index}`), title: text(alert.title, 'Project alert'), detail: text(alert.detail, 'No details available.'), severity: text(alert.severity, 'Review'), source: 'slate-live-project-alerts' }))],
    availability: {
      projects: projectFeed || store.projects.length ? (projectFeed?.lastUpdated ? 'ready' : 'ready') : 'unavailable',
      clients: store.clients.length || clientMap.size ? 'ready' : 'unavailable',
      tasks: context ? 'ready' : 'unavailable',
      calendar: context ? 'ready' : 'unavailable',
      finance: financeFeed ? 'ready' : 'unavailable',
      files: 'unavailable',
    },
    generatedAt: new Date().toISOString(),
    store,
  };
}
