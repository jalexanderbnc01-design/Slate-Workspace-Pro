import React, { useEffect, useMemo, useState } from 'react';
import { deleteNativeTask, duplicateNativeTask, linkNativeTaskWorkBlock, TaskRecordDraft, UnifiedTask, updateNativeTask, useUnifiedTasks } from '../hooks/useUnifiedTasks';
import { TaskRecordEditor } from './TaskRecordEditor';
import './regimenWorkspaces.css';

type Tab = 'all' | 'today' | 'upcoming' | 'overdue' | 'undated' | 'completed';
type SourceFilter = 'all' | 'google-tasks' | 'slate-tasks';
type SortBy = 'due-date' | 'priority' | 'title' | 'updated';

const todayKey = () => new Date().toISOString().slice(0, 10);

const priorityBadge: Record<string, string> = {
  Must: 'border-[#E9B4A8] bg-[#FFF0EC] text-[#A84C39]',
  Should: 'border-[#E7D39B] bg-[#FFF8DF] text-[#9A7625]',
  Nice: 'border-[#C9D8C0] bg-[#F0F7EC] text-[#5F7B55]',
};

const sourceBadge: Record<string, string> = {
  'google-tasks': 'border-[#C9D8C0] bg-[#F0F7EC] text-[#5F7B55]',
  'slate-tasks': 'border-[#D8D4C8] bg-[#F0EEE8] text-[#6B7264]',
};

function inTab(task: UnifiedTask, tab: Tab, today: string): boolean {
  switch (tab) {
    case 'today': return !task.done && !!task.dueDate && task.dueDate <= today;
    case 'upcoming': return !task.done && !!task.dueDate && task.dueDate > today;
    case 'overdue': return !task.done && !!task.dueDate && task.dueDate < today;
    case 'undated': return !task.done && !task.dueDate;
    case 'completed': return task.done;
    default: return true;
  }
}

/** Phase 09 — unified scheduling task workspace: Google Tasks projection +
 *  native Slate tasks in one browsable, filterable surface. Google records
 *  are read-only (external writes remain disabled). */
export const UnifiedTasksView: React.FC = () => {
  const { allTasks, taskLists, loading, lastSyncAt, dataState, cachedAt, refresh } = useUnifiedTasks();
  const [tab, setTab] = useState<Tab>('all');
  const [source, setSource] = useState<SourceFilter>('all');
  const [listId, setListId] = useState<string>('all');
  const [priority, setPriority] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortBy>('due-date');
  const [q, setQ] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [workBlockStart, setWorkBlockStart] = useState('');
  const [workBlockSaving, setWorkBlockSaving] = useState(false);
  const [workBlockError, setWorkBlockError] = useState('');
  const [taskActionError, setTaskActionError] = useState('');
  const today = todayKey();

  useEffect(() => {
    setWorkBlockStart('');
    setWorkBlockError('');
    setTaskActionError('');
  }, [selectedId]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const matches = allTasks.filter((t) => {
      if (!inTab(t, tab, today)) return false;
      if (source !== 'all' && t.source !== source) return false;
      if (listId !== 'all' && t.taskListId !== listId) return false;
      if (priority !== 'all' && t.priority !== priority) return false;
      if (needle && !(`${t.title} ${t.notes || ''} ${t.taskListTitle || ''} ${t.category}`.toLowerCase().includes(needle))) return false;
      return true;
    });
    const priorityRank: Record<string, number> = { Must: 0, Should: 1, Nice: 2 };
    return matches.sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'priority') return (priorityRank[a.priority || ''] ?? 3) - (priorityRank[b.priority || ''] ?? 3);
      if (sortBy === 'updated') return (b.updatedAt || 0) - (a.updatedAt || 0);
      return (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31');
    });
  }, [allTasks, tab, source, listId, priority, q, sortBy, today]);

  // Parent/subtask hierarchy: children render indented under their parent.
  const rows = useMemo(() => {
    const byParent = new Map<string, UnifiedTask[]>();
    const roots: UnifiedTask[] = [];
    const ids = new Set(filtered.map((t) => t.id));
    filtered.forEach((t) => {
      const pid = t.parentId ? `gtask-${t.taskListId}-${t.parentId}` : null;
      if (pid && ids.has(pid)) {
        byParent.set(pid, [...(byParent.get(pid) || []), t]);
      } else {
        roots.push(t);
      }
    });
    const out: Array<{ task: UnifiedTask; depth: number }> = [];
    const walk = (list: UnifiedTask[], depth: number) => {
      list.forEach((t) => {
        out.push({ task: t, depth });
        const kids = byParent.get(t.id);
        if (kids) walk(kids, depth + 1);
      });
    };
    walk(roots, 0);
    // Orphans whose parent isn't in the result set render at depth 0.
    const seen = new Set(out.map((r) => r.task.id));
    filtered.forEach((t) => { if (!seen.has(t.id)) out.push({ task: t, depth: 0 }); });
    return out;
  }, [filtered]);

  const counts = useMemo(() => {
    const today_ = today;
    return {
      all: allTasks.length,
      today: allTasks.filter((t) => inTab(t, 'today', today_)).length,
      upcoming: allTasks.filter((t) => inTab(t, 'upcoming', today_)).length,
      overdue: allTasks.filter((t) => inTab(t, 'overdue', today_)).length,
      undated: allTasks.filter((t) => inTab(t, 'undated', today_)).length,
      completed: allTasks.filter((t) => inTab(t, 'completed', today_)).length,
    };
  }, [allTasks, today]);

  const selected = allTasks.find((t) => t.id === selectedId) || null;
  const saveTask = async (draft: TaskRecordDraft) => {
    if (!selected) return;
    if (selected.recordType === 'native-task') {
      updateNativeTask(selected, draft);
      setEditing(false);
      refresh();
      return;
    }

    const response = await fetch(`/api/google-tasks/tasks/${encodeURIComponent(selected.id)}/slate`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slate: {
          priority: draft.priority === 'Must' ? 'high' : draft.priority === 'Nice' ? 'low' : 'medium',
          category: draft.category.trim(),
          project: draft.projectId.trim(),
          estimatedDuration: draft.estimateMinutes,
          hidden: draft.hidden,
        },
      }),
    });
    const result = await response.json();
    if (!response.ok || result?.ok !== true) throw new Error(result?.error || 'Unable to save Google Task Slate metadata.');
    setEditing(false);
    refresh();
  };
  const duplicateTask = () => {
    if (!selected || selected.recordType !== 'native-task') return;
    try {
      const duplicateId = duplicateNativeTask(selected);
      setSelectedId(`native:${duplicateId}`);
      refresh();
    } catch (error) {
      setTaskActionError(error instanceof Error ? error.message : 'Unable to duplicate task.');
    }
  };
  const removeTask = () => {
    if (!selected || selected.recordType !== 'native-task') return;
    if (!window.confirm(`Delete "${selected.title}"? This cannot be undone.`)) return;
    try {
      deleteNativeTask(selected);
      setSelectedId(null);
      refresh();
    } catch (error) {
      setTaskActionError(error instanceof Error ? error.message : 'Unable to delete task.');
    }
  };
  const checkWorkBlockConflicts = async (event: Record<string, unknown>): Promise<string | null> => {
    const response = await fetch('/api/calendar/conflicts/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event }),
    });
    const result = await response.json();
    if (!response.ok || result?.ok !== true) throw new Error(result?.error || 'Unable to check Calendar conflicts.');
    if (!result.hasConflict) return null;
    return `This time conflicts with: ${result.conflicts.map((item: { title: string; start: string }) => `${item.title} (${new Date(item.start).toLocaleString()})`).join('; ')}. Choose another time before saving.`;
  };
  const createWorkBlock = async () => {
    if (!selected || !workBlockStart) {
      setWorkBlockError('Choose a start time before creating a work block.');
      return;
    }
    if (selected.scheduledEventId) {
      setWorkBlockError('This task is already linked to a calendar work block.');
      return;
    }
    const start = new Date(workBlockStart);
    if (Number.isNaN(start.getTime())) {
      setWorkBlockError('Enter a valid work-block start time.');
      return;
    }
    const durationMinutes = selected.estimateMinutes > 0 ? selected.estimateMinutes : 30;
    const end = new Date(start.getTime() + durationMinutes * 60000);
    const taskIdentity = selected.id;
    const assignmentId = `task-work-block:${selected.id}`;
    setWorkBlockSaving(true);
    setWorkBlockError('');
    let createdEventId: string | null = null;
    try {
      const conflict = await checkWorkBlockConflicts({
        title: `${selected.title} - Work block`,
        start: start.toISOString(),
        end: end.toISOString(),
        fixed: false,
        flexible: true,
        syncTarget: 'none',
      });
      if (conflict) {
        setWorkBlockError(conflict);
        return;
      }
      const response = await fetch('/api/calendar/regimen-task-blocks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskId: taskIdentity,
          assignmentId,
          title: `${selected.title} - Work block`,
          description: `Local Slate work block for task ${taskIdentity}.`,
          start: start.toISOString(),
          end: end.toISOString(),
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
          type: 'task',
          category: 'WORK',
          project: selected.projectId || 'Slate Tasks',
          syncTarget: 'none',
          metadata: {
            taskId: taskIdentity,
            taskRecordId: selected.id,
            taskSource: selected.source,
            relationshipType: 'task-work-block',
          },
        }),
      });
      const result = await response.json();
      if (!response.ok || result?.ok !== true) throw new Error(result?.error || 'Unable to create the local calendar work block.');
      createdEventId = String(result.event?.id || '');
      if (!createdEventId) throw new Error('The Calendar service did not return the saved work-block ID.');

      if (selected.recordType === 'native-task') {
        linkNativeTaskWorkBlock(selected, createdEventId);
      } else {
        const linkResponse = await fetch(`/api/google-tasks/tasks/${encodeURIComponent(selected.id)}/slate`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slate: { scheduledEventId: createdEventId } }),
        });
        const linkResult = await linkResponse.json();
        if (!linkResponse.ok || linkResult?.ok !== true) throw new Error(linkResult?.error || 'Unable to save the task-to-calendar link.');
      }

      setWorkBlockStart('');
      refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to create the work block.';
      setWorkBlockError(createdEventId
        ? `Work block ${createdEventId} was created, but the task link failed: ${message}`
        : message);
    } finally {
      setWorkBlockSaving(false);
    }
  };
  const rescheduleWorkBlock = async () => {
    if (!selected?.scheduledEventId || !workBlockStart) {
      setWorkBlockError('Choose a new start time before rescheduling this work block.');
      return;
    }
    const start = new Date(workBlockStart);
    if (Number.isNaN(start.getTime())) {
      setWorkBlockError('Enter a valid work-block start time.');
      return;
    }
    const durationMinutes = selected.estimateMinutes > 0 ? selected.estimateMinutes : 30;
    const end = new Date(start.getTime() + durationMinutes * 60000);
    setWorkBlockSaving(true);
    setWorkBlockError('');
    try {
      const conflict = await checkWorkBlockConflicts({
        id: selected.scheduledEventId,
        title: `${selected.title} - Work block`,
        start: start.toISOString(),
        end: end.toISOString(),
        fixed: false,
        flexible: true,
        syncTarget: 'none',
      });
      if (conflict) {
        setWorkBlockError(conflict);
        return;
      }
      const response = await fetch('/api/calendar/regimen-task-blocks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskId: selected.id,
          assignmentId: `task-work-block:${selected.id}`,
          title: `${selected.title} - Work block`,
          description: `Local Slate work block for task ${selected.id}.`,
          start: start.toISOString(),
          end: end.toISOString(),
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
          category: 'WORK',
          project: selected.projectId || 'Slate Tasks',
          syncTarget: 'none',
          metadata: {
            taskId: selected.id,
            taskRecordId: selected.id,
            taskSource: selected.source,
            relationshipType: 'task-work-block',
          },
        }),
      });
      const result = await response.json();
      if (!response.ok || result?.ok !== true) throw new Error(result?.error || 'Unable to reschedule the local calendar work block.');
      if (!result.event?.id || result.event.id !== selected.scheduledEventId) {
        throw new Error('The Calendar service did not update the existing linked work block.');
      }
      setWorkBlockStart('');
      refresh();
    } catch (error) {
      setWorkBlockError(error instanceof Error ? error.message : 'Unable to reschedule the work block.');
    } finally {
      setWorkBlockSaving(false);
    }
  };
  const unlinkWorkBlock = async () => {
    if (!selected?.scheduledEventId) return;
    setWorkBlockSaving(true);
    setWorkBlockError('');
    const eventId = selected.scheduledEventId;
    try {
      const response = await fetch(`/api/calendar/events/${encodeURIComponent(eventId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          metadata: {
            taskId: null,
            taskRecordId: null,
            taskSource: null,
            relationshipType: null,
            regimenSource: null,
            assignmentId: null,
          },
          source: 'slate-calendar-app',
        }),
      });
      const result = await response.json();
      if (!response.ok || result?.ok !== true) throw new Error(result?.error || 'Unable to detach the work block from its task.');

      if (selected.recordType === 'native-task') {
        linkNativeTaskWorkBlock(selected, null);
      } else {
        const linkResponse = await fetch(`/api/google-tasks/tasks/${encodeURIComponent(selected.id)}/slate`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slate: { scheduledEventId: null } }),
        });
        const linkResult = await linkResponse.json();
        if (!linkResponse.ok || linkResult?.ok !== true) throw new Error(linkResult?.error || 'Work block detached, but the task link could not be cleared.');
      }
      refresh();
    } catch (error) {
      setWorkBlockError(error instanceof Error ? error.message : 'Unable to unlink the work block.');
    } finally {
      setWorkBlockSaving(false);
    }
  };
  const tabs: Array<{ key: Tab; label: string }> = [
    { key: 'all', label: 'All' }, { key: 'today', label: 'Today' }, { key: 'upcoming', label: 'Upcoming' },
    { key: 'overdue', label: 'Overdue' }, { key: 'undated', label: 'Undated' }, { key: 'completed', label: 'Completed' },
  ];

  return (
    <section className="wsPage regimenDarkForm" aria-label="Unified scheduling tasks">
      <header className="wsToolbar">
        <div className="wsTitle"><div className="wsEyebrow">Regimen · Scheduling tasks</div><h1>All scheduling tasks</h1></div>
        <span className="wsChip">{allTasks.length} records</span>
        <span className="wsChip">Google Tasks {dataState === 'live' ? 'live' : dataState === 'cached' ? `cached${cachedAt ? ` ${new Date(cachedAt).toLocaleString()}` : ''}` : dataState === 'offline' ? 'offline' : 'checking'}</span>
        {lastSyncAt ? <span className="wsMuted">synced {new Date(lastSyncAt).toLocaleString()}</span> : null}
        <div className="wsSpacer" />
        <button type="button" className="wsButton" onClick={refresh}>Refresh</button>
      </header>

      <div className="wsToolbar" style={{ minHeight: 44, padding: '6px 16px' }}>
        <div className="wsSegment" role="tablist" aria-label="Task views">
          {tabs.map((t) => <button type="button" role="tab" key={t.key} aria-selected={tab === t.key} aria-pressed={tab === t.key} className={tab === t.key ? 'active' : ''} onClick={() => setTab(t.key)}>{t.label} <span className="wsMuted">{counts[t.key]}</span></button>)}
        </div>
        <input className="wsInput" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tasks, lists, projects" aria-label="Search tasks" style={{ width: 240 }} />
        <select className="wsSelect" value={source} onChange={(e) => setSource(e.target.value as SourceFilter)} aria-label="Source">
          <option value="all">All sources</option><option value="google-tasks">Google Tasks</option><option value="slate-tasks">Slate Tasks</option>
        </select>
        <select className="wsSelect" value={listId} onChange={(e) => setListId(e.target.value)} aria-label="List">
          <option value="all">All lists</option>{taskLists.map((l) => <option key={l.id} value={l.id}>{l.title} ({l.taskCount ?? '—'})</option>)}
        </select>
        <select className="wsSelect" value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Priority">
          <option value="all">All priorities</option><option value="Must">Must</option><option value="Should">Should</option><option value="Nice">Nice</option>
        </select>
        <select className="wsSelect" value={sortBy} onChange={(e) => setSortBy(e.target.value as SortBy)} aria-label="Sort tasks">
          <option value="due-date">Sort: due date</option><option value="priority">Sort: priority</option><option value="title">Sort: title</option><option value="updated">Sort: recently updated</option>
        </select>
        {loading ? <span className="wsMuted">Loading…</span> : null}
      </div>

      <div className="wsBody inspectorRight">
        <section className="wsPanel" aria-label="Task table" style={{ minWidth: 0 }}>
          <div className="wsPanelHead"><b>{tabs.find((t) => t.key === tab)?.label} tasks</b><span>{rows.length} shown</span></div>
          <div className="wsPanelBody flush" style={{ overflow: 'auto' }}>
            {rows.length === 0 ? (
              <div className="wsState" style={{ padding: 24 }}><strong>No tasks match this view</strong>Change the filters or add a task to see it here.</div>
            ) : (
              <table className="wsTable">
                <thead><tr><th>Task</th><th>Status</th><th>Source</th><th>List</th><th>Priority</th><th>Due</th><th className="num">Estimate</th><th>Work block</th></tr></thead>
                <tbody>
                  {rows.map(({ task, depth }) => {
                    const overdue = !task.done && !!task.dueDate && task.dueDate < today;
                    return (
                      <tr key={task.id} className={selectedId === task.id ? 'active' : ''} onClick={() => setSelectedId(task.id === selectedId ? null : task.id)} style={{ cursor: 'pointer' }}>
                        <td><span style={{ paddingLeft: depth * 16 }} className={task.done ? 'wsMuted' : ''}>{depth > 0 ? '↳ ' : ''}{task.title}</span></td>
                        <td style={{ color: task.done ? '#8fa88a' : overdue ? '#e2a08f' : '#c49a5a' }}>{task.done ? 'Done' : overdue ? 'Overdue' : task.dueDate ? 'Open' : 'Undated'}</td>
                        <td className="wsMuted">{task.source === 'google-tasks' ? 'Google' : 'Slate'}</td>
                        <td className="wsMuted">{task.taskListTitle || '—'}</td>
                        <td>{task.priority || '—'}</td>
                        <td className="wsMuted">{task.dueDate || 'Not set'}</td>
                        <td className="num">{task.estimateMinutes ? `${task.estimateMinutes}m` : '—'}</td>
                        <td className="wsMuted">{task.scheduledEventId ? 'Linked' : 'None'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </section>

        <aside className="wsPanel" aria-label="Task properties">
          <div className="wsPanelHead"><b>{selected ? (selected.recordType === 'google-task' ? 'Google task' : 'Slate task') : 'Properties'}</b><span>{selected ? selected.priority || '' : ''}</span></div>
          <div className="wsPanelBody flush" style={{ overflow: 'auto' }}>
            {selected ? (editing ? (
              <div style={{ padding: 12 }}><TaskRecordEditor key={selected.id} task={selected} onCancel={() => setEditing(false)} onSave={saveTask} /></div>
            ) : (
              <>
                <details open><summary>Details</summary>
                  <dl className="wsKV" style={{ padding: '4px 12px 12px' }}>
                    <dt>Title</dt><dd>{selected.title}</dd>
                    <dt>Source</dt><dd>{selected.source === 'google-tasks' ? 'Google Tasks' : 'Slate Tasks'}</dd>
                    {selected.taskListTitle && <><dt>List</dt><dd>{selected.taskListTitle}</dd></>}
                    <dt>Status</dt><dd>{selected.done ? 'Completed' : 'Pending'}</dd>
                    <dt>Due date</dt><dd>{selected.dueDate || 'Not assigned'}</dd>
                    <dt>Priority</dt><dd>{selected.priority || '—'}{selected.source === 'google-tasks' ? ' (Slate metadata)' : ''}</dd>
                    <dt>Estimate</dt><dd>{selected.estimateMinutes ? `${selected.estimateMinutes} min` : 'Not assigned'}</dd>
                    <dt>Category</dt><dd>{selected.category || '—'}</dd>
                    {selected.source === 'google-tasks' && <><dt>Google sync</dt><dd>{selected.syncState === 'SYNCED' ? 'Synchronized' : selected.syncState || '—'}</dd></>}
                  </dl>
                  {selected.notes && <div className="wsMuted" style={{ padding: '0 12px 12px', whiteSpace: 'pre-wrap' }}>{selected.notes}</div>}
                  {selected.readOnly && <div className="wsMuted" style={{ padding: '0 12px 12px' }}>Google task content is read-only. Slate metadata can be edited locally.</div>}
                </details>
                {selected.editHistory && selected.editHistory.length > 0 && (
                  <details><summary>Recent changes</summary><div>{selected.editHistory.slice(-3).reverse().map((entry, index) => <div className="wsMuted" key={`${entry.at}-${index}`} style={{ padding: '2px 0' }}>{new Date(entry.at).toLocaleString()} · {entry.fields.join(', ')}</div>)}</div></details>
                )}
                <details open><summary>Actions</summary>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: '4px 12px 12px' }}>
                    <button type="button" className="wsButton" onClick={() => setEditing(true)}>Edit</button>
                    {selected.recordType === 'native-task' && <>
                      <button type="button" className="wsButton" onClick={duplicateTask}>Duplicate</button>
                      <button type="button" className="wsButton" onClick={removeTask}>Delete</button>
                    </>}
                    <button type="button" className="wsButton" onClick={() => navigator.clipboard?.writeText(selected.id).catch(() => {})}>Copy ID</button>
                    {selected.googleTaskId && <button type="button" className="wsButton" onClick={() => window.open(`https://tasks.google.com/`, '_blank', 'noopener')}>View in Google</button>}
                  </div>
                  {taskActionError && <div role="alert" style={{ padding: '0 12px 12px', color: '#e2a08f' }}>{taskActionError}</div>}
                </details>
                <details open><summary>Calendar work block</summary>
                  <div style={{ display: 'grid', gap: 8, padding: '4px 12px 12px' }}>
                    {selected.scheduledEventId ? (
                      <>
                        <span className="wsMuted">Linked local event: {selected.scheduledEventId}</span>
                        <label className="wsMuted" style={{ display: 'grid', gap: 4 }}>New start time
                          <input className="wsInput" type="datetime-local" value={workBlockStart} onChange={(event) => setWorkBlockStart(event.target.value)} />
                        </label>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <button type="button" className="wsButton" disabled={workBlockSaving} onClick={rescheduleWorkBlock}>{workBlockSaving ? 'Saving…' : 'Reschedule'}</button>
                          <button type="button" className="wsButton" disabled={workBlockSaving} onClick={unlinkWorkBlock}>Unlink work block</button>
                        </div>
                        <span className="wsMuted">Unlinking keeps the Calendar event as a standalone local event.</span>
                      </>
                    ) : (
                      <>
                        <label className="wsMuted" style={{ display: 'grid', gap: 4 }}>Start time
                          <input className="wsInput" type="datetime-local" value={workBlockStart} onChange={(event) => setWorkBlockStart(event.target.value)} />
                        </label>
                        <button type="button" className="wsButton" disabled={workBlockSaving} onClick={createWorkBlock} style={{ justifySelf: 'start' }}>{workBlockSaving ? 'Creating…' : 'Create local work block'}</button>
                        <span className="wsMuted">Creates a Slate-only calendar record. Google sync remains disabled.</span>
                      </>
                    )}
                    {workBlockError && <div role="alert" style={{ color: '#e2a08f' }}>{workBlockError}</div>}
                  </div>
                </details>
              </>
            )) : (
              <div className="wsState"><strong>No task selected</strong>Select a task to see its source, list, deadline and work block.</div>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
};
