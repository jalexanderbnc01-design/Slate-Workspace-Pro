import React, { useEffect, useMemo, useState } from 'react';
import { DailyContext } from '../hooks/useSlateDailyContext';
import { getSlateBusinessReadModel, HorizonBusinessMode, SlateBusinessReadModel } from '../business/businessReadModel';
import { BusinessClient, BusinessInvoice, BusinessLead, BusinessOperation, BusinessProject, createBusinessId, loadBusinessStore, parseQuickAdd, saveBusinessStore } from '../business/businessStore';

interface Props { context: DailyContext | null; onTaskDone: (id: string, done: boolean) => void; }
const sections: Array<{ id: HorizonBusinessMode; label: string }> = [
  { id: 'overview', label: 'Business Overview' }, { id: 'projects', label: 'Projects' }, { id: 'pipeline', label: 'Clients / Pipeline' },
  { id: 'money', label: 'Invoices' }, { id: 'schedule', label: 'Capacity' }, { id: 'operations', label: 'Operations' }, { id: 'review', label: 'Review' },
];
const Empty = ({ children }: { children: React.ReactNode }) => <div className="businessEmpty">{children}</div>;
const money = (value: number) => `$${value.toFixed(2)}`;
const today = () => new Date().toISOString().slice(0, 10);

type QuickAddDraft = ReturnType<typeof parseQuickAdd> & { requestId: string; taskId: string };

function QuickAdd({ onTaskDone: _onTaskDone, onCreated }: { context: DailyContext | null; onTaskDone: Props['onTaskDone']; onCreated: () => void }) {
  const [input, setInput] = useState('');
  const [message, setMessage] = useState('');
  const [draft, setDraft] = useState<QuickAddDraft | null>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const packet = event.data || {};
      if (String(packet.type || '').toUpperCase() !== 'SLATE_TASK_CREATED') return;
      const payload = packet.payload || {};
      if (!draft || payload.requestId !== draft.requestId) return;
      if (!payload.ok || !payload.task?.id) { setSaving(false); setMessage(payload.error || 'Task Manager could not create this task.'); return; }
      const task = payload.task;
      const store = loadBusinessStore();
      const project = draft.projectName ? store.projects.find((item) => item.name.toLowerCase() === draft.projectName.toLowerCase()) : undefined;
      if (project && !project.taskIds.includes(task.id)) {
        store.projects = store.projects.map((item) => item.id === project.id ? { ...item, taskIds: [...item.taskIds, task.id] } : item);
        saveBusinessStore(store);
      }
      setSaving(false); setMessage(`Created in Task Manager: ${task.title}. ${project ? `Linked to ${project.name}.` : 'No matching Business project was linked.'}`); setDraft(null); onCreated();
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [draft, onCreated]);
  const preview = () => {
    const parsed = parseQuickAdd(input);
    if (!input.trim()) return;
    setDraft({ ...parsed, requestId: createBusinessId('request'), taskId: createBusinessId('task') }); setMessage('Review the task before it is created.');
  };
  const submit = () => {
    if (!draft) return;
    const payload = { requestId: draft.requestId, taskId: draft.taskId, title: draft.title, dueDate: draft.dueDate, time: draft.time, estimate: `${draft.estimateMinutes} min`, project: draft.projectName || undefined, businessArea: 'business', category: 'Business' };
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'SLATE_TASK_CREATE', sourceAppId: 'habitTracker', payload }, '*');
      setSaving(true); setMessage('Waiting for Task Manager confirmation…');
    } else setMessage('Quick add requires the Slate Task Manager host bridge. No duplicate task was created.');
  };
  return <section className="businessCard businessQuickAdd"><header><h2>Quick Add</h2><span>Task Manager authority</span></header><div className="businessQuickRow"><input value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && preview()} placeholder="Work on portfolio tomorrow at 9 AM for 2h @Acme" /><button type="button" onClick={preview}>Preview</button></div>{draft && <div className="businessQuickPreview"><b>{draft.title}</b><small>{draft.dueDate} · {draft.time} · {draft.estimateMinutes} min{draft.projectName ? ` · @${draft.projectName}` : ''}</small><div><button type="button" disabled={saving} onClick={submit}>{saving ? 'Creating…' : 'Create task'}</button><button type="button" disabled={saving} onClick={() => setDraft(null)}>Cancel</button></div></div>}{message && <small role="status">{message}</small>}<small>Previewing never creates an invoice, Calendar event, or external message. Calendar scheduling remains an explicit Planner action.</small></section>;
}

function Overview({ model, onTaskDone, onCreated }: { model: SlateBusinessReadModel; onTaskDone: Props['onTaskDone']; onCreated: () => void }) {
  const openTasks = model.tasks.filter((task) => !task.done);
  const activeProjects = model.store.projects.filter((project) => project.status === 'active' || project.status === 'planned');
  const unpaid = model.store.invoices.filter((invoice) => invoice.status !== 'paid').reduce((sum, invoice) => sum + invoice.amount, 0);
  const overdue = model.store.invoices.filter((invoice) => invoice.status === 'overdue' || (invoice.dueDate < today() && invoice.status !== 'paid')).length;
  return <><div className="businessHero"><div><span className="businessEyebrow">BUSINESS OPERATING LAYER</span><h1>Command Center</h1><p>Projects, clients, tasks, capacity, and money in one Horizon workspace.</p></div><span className="businessFreshness">Real sources · read/write business authority</span></div><QuickAdd context={null} onTaskDone={onTaskDone} onCreated={onCreated} /><div className="businessMetrics"><div><small>ACTIVE PROJECTS</small><strong>{activeProjects.length}</strong><span>Horizon business store</span></div><div><small>OPEN TASKS</small><strong>{openTasks.length}</strong><span>existing Daily Context</span></div><div><small>OVERDUE</small><strong>{overdue}</strong><span>invoices</span></div><div><small>UNPAID</small><strong>{money(unpaid)}</strong><span>outstanding</span></div></div><div className="businessColumns"><section className="businessCard"><header><h2>Needs Attention</h2><span>{model.alerts.length + overdue} items</span></header>{model.alerts.length || overdue ? [...model.alerts.slice(0, 4).map((alert) => <div className="businessRow" key={alert.id}><b>{alert.title}</b><small>{alert.detail}</small></div>), ...model.store.invoices.filter((invoice) => invoice.status === 'overdue').slice(0, 4).map((invoice) => <div className="businessRow" key={invoice.id}><b>Invoice {invoice.number}</b><small>{money(invoice.amount)} overdue · due {invoice.dueDate}</small></div>)] : <Empty>No overdue or attention items.</Empty>}</section><section className="businessCard"><header><h2>Today</h2><span>{model.events.length} events</span></header>{model.events.length ? model.events.slice(0, 6).map((event) => <div className="businessRow" key={event.id}><b>{event.title}</b><small>{event.start.slice(11, 16)} · {event.source}</small></div>) : <Empty>No calendar events are available for this date.</Empty>}</section></div><section className="businessCard"><header><h2>Open Work</h2><span>{openTasks.length} tasks</span></header>{openTasks.length ? openTasks.slice(0, 8).map((task) => <div className="businessTaskRow" key={task.id}><button type="button" onClick={() => onTaskDone(task.id, true)} aria-label={`Complete ${task.title}`}>○</button><div><b>{task.title}</b><small>{task.priority} · {task.estimateMinutes} min · {task.source}</small></div></div>) : <Empty>No open tasks are available for this date.</Empty>}</section></>;
}

function Projects({ model, update }: { model: SlateBusinessReadModel; update: () => void }) {
  const [selected, setSelected] = useState<string | null>(null);
  const project = model.store.projects.find((item) => item.id === selected);
  const addProject = () => { const name = window.prompt('Project name'); if (!name) return; const next = loadBusinessStore(); const item: BusinessProject = { id: createBusinessId('project'), name, clientId: '', dueDate: '', budget: 0, invoiced: 0, unpaid: 0, status: 'planned', notes: '', taskIds: [], invoiceIds: [], calendarEventIds: [] }; next.projects = [item, ...next.projects]; saveBusinessStore(next); update(); };
  return <section className="businessCard"><header><h2>Projects</h2><button type="button" onClick={addProject}>+ New Project</button></header>{project ? <div className="businessDetail"><button type="button" onClick={() => setSelected(null)}>‹ All Projects</button><h3>{project.name}</h3><p>{project.status} · due {project.dueDate || 'not set'}</p><div className="businessReviewGrid"><div><b>{project.budget ? money(project.budget) : '—'}</b><small>Budget</small></div><div><b>{project.unpaid ? money(project.unpaid) : '—'}</b><small>Unpaid</small></div><div><b>{project.taskIds.length}</b><small>Linked tasks</small></div><div><b>{project.invoiceIds.length}</b><small>Invoices</small></div></div><p>{project.notes || 'No project notes yet.'}</p></div> : model.store.projects.length ? model.store.projects.map((item) => <button type="button" className="businessProjectRow" key={item.id} onClick={() => setSelected(item.id)}><span><b>{item.name}</b><small>{item.status} · {item.dueDate || 'No due date'}</small></span><strong>{item.unpaid ? money(item.unpaid) : '—'}</strong></button>) : <Empty>No business projects exist yet. Add one when a real project is ready.</Empty>}</section>;
}

function ClientsPipeline({ model, update }: { model: SlateBusinessReadModel; update: () => void }) {
  const addClient = () => { const name = window.prompt('Client name'); if (!name) return; const next = loadBusinessStore(); const item: BusinessClient = { id: createBusinessId('client'), name, email: '', phone: '', company: name, notes: '', projectIds: [], invoiceIds: [] }; next.clients = [item, ...next.clients]; saveBusinessStore(next); update(); };
  const addLead = () => { const company = window.prompt('Lead company'); if (!company) return; const next = loadBusinessStore(); const item: BusinessLead = { id: createBusinessId('lead'), company, contact: '', estimatedValue: 0, probability: 0, stage: 'lead', nextAction: '', nextActionDate: '', notes: '' }; next.pipeline = [item, ...next.pipeline]; saveBusinessStore(next); update(); };
  return <><section className="businessCard"><header><h2>Clients</h2><button type="button" onClick={addClient}>+ New Client</button></header>{model.store.clients.length ? model.store.clients.map((client) => <div className="businessRow" key={client.id}><b>{client.name}</b><small>{client.company || 'No company'} · {client.projectIds.length} projects · {client.email || 'No contact email'}</small></div>) : <Empty>No client records exist yet. Create a real client to begin linking projects.</Empty>}</section><section className="businessCard"><header><h2>Pipeline</h2><button type="button" onClick={addLead}>+ New Lead</button></header>{model.store.pipeline.length ? model.store.pipeline.map((lead) => <div className="businessRow" key={lead.id}><b>{lead.company}</b><small>{lead.stage} · {lead.probability}% · {lead.nextAction || 'No next action'}</small></div>) : <Empty>No pipeline records exist yet.</Empty>}</section></>;
}

function Invoices({ model, update }: { model: SlateBusinessReadModel; update: () => void }) {
  const addInvoice = () => { const number = window.prompt('Invoice number'); if (!number) return; const amount = Number(window.prompt('Amount', '0') || 0); const next = loadBusinessStore(); const item: BusinessInvoice = { id: createBusinessId('invoice'), number, clientId: '', projectId: '', amount: Number.isFinite(amount) ? amount : 0, dueDate: today(), status: 'draft' }; next.invoices = [item, ...next.invoices]; saveBusinessStore(next); update(); };
  const setStatus = (invoice: BusinessInvoice, status: BusinessInvoice['status']) => { const next = loadBusinessStore(); next.invoices = next.invoices.map((item) => item.id === invoice.id ? { ...item, status } : item); saveBusinessStore(next); update(); };
  const outstanding = model.store.invoices.filter((invoice) => invoice.status !== 'paid').reduce((sum, invoice) => sum + invoice.amount, 0);
  return <section className="businessCard"><header><h2>Invoices</h2><span>Outstanding {money(outstanding)}</span><button type="button" onClick={addInvoice}>+ New Invoice</button></header>{model.store.invoices.length ? model.store.invoices.map((invoice) => <div className="businessRow businessInvoiceRow" key={invoice.id}><span><b>{invoice.number}</b><small>{money(invoice.amount)} · due {invoice.dueDate} · {invoice.status}</small></span>{invoice.status !== 'paid' && <button type="button" onClick={() => setStatus(invoice, invoice.status === 'draft' ? 'sent' : 'paid')}>{invoice.status === 'draft' ? 'Mark Sent' : 'Mark Paid'}</button>}</div>) : <Empty>No invoices exist yet.</Empty>}</section>;
}

function Capacity({ context }: { model: SlateBusinessReadModel; context: DailyContext | null }) {
  // Canonical Daily Context measures only. Workload (tasks and habits against the target) and calendar time are separate.
  const cap = context?.capacity;
  const target = cap?.workloadTargetMinutes || 0;
  const effort = cap?.scheduledEffortMinutes || 0;
  const remaining = cap?.remainingWorkloadMinutes || 0;
  const over = cap?.workloadOvercapacityMinutes || 0;
  const occupied = cap?.occupiedMinutes || 0;
  const window = cap?.schedulingWindowMinutes || 0;
  const hours = (minutes: number) => `${Math.round(minutes / 60)}h`;
  const tasks = (context?.tasks || []).filter((task) => !task.done);
  const habits = context?.habits || [];
  const week = context?.weekCapacity || [];
  const pct = (value: number | null | undefined, fallback: number) => Math.max(0, Math.min(100, Math.round(value ?? fallback)));
  return (
    <section className="businessCard businessCapacityPanel">
      <header>
        <h2>Business Capacity</h2>
        <span className={over > 0 ? 'businessStatus businessStatus-stale' : 'businessStatus businessStatus-ready'}>{over > 0 ? 'OVER WORKLOAD' : 'WITHIN WORKLOAD'}</span>
      </header>
      <div className="businessCapacityGrid">
        <div><b>{hours(target)}</b><small>Workload target</small></div>
        <div><b>{hours(effort)}</b><small>Tasks and habits</small></div>
        <div><b>{hours(over > 0 ? over : remaining)}</b><small>{over > 0 ? 'Over target' : 'Remaining'}</small></div>
        <div><b>{hours(occupied)}</b><small>Calendar time of {hours(window)} window</small></div>
      </div>
      <p className="businessCapacityNote">Workload is tasks and habits measured against the daily target. Calendar time is occupancy of the work window and is shown separately.</p>
      <div className="businessCapacityColumns">
        <section aria-label="Workload sources">
          <h3>Workload sources today</h3>
          {tasks.length === 0 && habits.length === 0 ? <Empty>No open tasks or habits are measured for this day.</Empty> : (
            <table className="businessCapacityTable">
              <thead><tr><th>Item</th><th>Kind</th><th>Minutes</th></tr></thead>
              <tbody>
                {tasks.slice(0, 8).map((task) => <tr key={`t-${task.id}`}><td>{task.title}</td><td>Task</td><td>{task.estimateMinutes || 0}m</td></tr>)}
                {habits.filter((habit) => !habit.completed).slice(0, 8).map((habit) => <tr key={`h-${habit.id}`}><td>{habit.title}</td><td>Habit</td><td>{habit.estimateMinutes || 0}m</td></tr>)}
              </tbody>
            </table>
          )}
          {(tasks.length > 8 || habits.length > 8) && <small className="businessMuted">Showing the first eight of each.</small>}
        </section>
        <section aria-label="Next seven days">
          <h3>Next seven days</h3>
          {week.length === 0 ? <Empty>Week capacity is not loaded for this view.</Empty> : (
            <ol className="businessCapacityWeek">
              {week.map((day) => {
                const value = pct(day.workloadUtilizationPercent, day.utilizationPercent);
                return (
                  <li key={day.date}>
                    <span>{new Date(`${day.date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                    <i aria-hidden><b style={{ width: `${value}%` }} /></i>
                    <em>{value}%</em>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </div>
    </section>
  );
}

function Operations({ update }: { update: () => void }) { const [items, setItems] = useState(() => loadBusinessStore().operations); const add = () => { const name = window.prompt('Operation name'); if (!name) return; const next = loadBusinessStore(); const item: BusinessOperation = { id: createBusinessId('operation'), kind: 'SOP', name, dueDate: '', notes: '', done: false }; next.operations = [item, ...next.operations]; saveBusinessStore(next); setItems(next.operations); update(); }; return <section className="businessCard"><header><h2>Operations</h2><button type="button" onClick={add}>+ New SOP / Checklist</button></header>{items.length ? items.map((item) => <div className="businessRow" key={item.id}><b>{item.name}</b><small>{item.kind} · {item.dueDate || 'No renewal date'}</small></div>) : <Empty>No operating procedures, vendors, subscriptions, or assets exist yet.</Empty>}</section>; }
function Review({ model }: { model: SlateBusinessReadModel }) { const paid = model.store.invoices.filter((invoice) => invoice.status === 'paid').length; return <section className="businessCard"><header><h2>Business Review</h2><span>Source snapshot</span></header><div className="businessReviewGrid"><div><b>{model.store.clients.length}</b><small>Clients</small></div><div><b>{model.store.projects.length}</b><small>Projects</small></div><div><b>{model.store.invoices.length}</b><small>Invoices</small></div><div><b>{paid}</b><small>Paid</small></div></div><Empty>Review combines the Horizon business authority and live Slate feeds. Tasks, calendar events, and habits remain external authorities.</Empty></section>; }

export const BusinessWorkspaceView: React.FC<Props> = ({ context, onTaskDone }) => {
  const [mode, setMode] = useState<HorizonBusinessMode>(() => (window.localStorage.getItem('horizon_business_mode_v1') as HorizonBusinessMode) || 'overview');
  const [refresh, setRefresh] = useState(0); const model = useMemo(() => getSlateBusinessReadModel(context), [context, refresh]); const update = () => setRefresh((value) => value + 1); const changeMode = (next: HorizonBusinessMode) => { setMode(next); window.localStorage.setItem('horizon_business_mode_v1', next); };
  return <section className="businessWorkspace" aria-label="Slate Business workspace"><nav className="businessSectionNav" aria-label="Business sections">{sections.map((section) => <button type="button" key={section.id} className={mode === section.id ? 'active' : ''} onClick={() => changeMode(section.id)}>{section.label}</button>)}<button type="button" className="businessRefresh" onClick={update}>Refresh</button></nav>{mode === 'overview' && <Overview model={model} onTaskDone={onTaskDone} onCreated={update} />}{mode === 'projects' && <Projects model={model} update={update} />}{mode === 'pipeline' && <ClientsPipeline model={model} update={update} />}{mode === 'money' && <Invoices model={model} update={update} />}{mode === 'schedule' && <Capacity model={model} context={context} />}{mode === 'operations' && <Operations update={update} />}{mode === 'review' && <Review model={model} />}</section>;
};
