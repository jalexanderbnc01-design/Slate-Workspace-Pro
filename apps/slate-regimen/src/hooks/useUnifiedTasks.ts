import { useCallback, useEffect, useMemo, useState } from 'react';

// Phase 09 — unified scheduling task browser.
// Combines the Google Tasks projection (server authority) with native Slate
// tasks (client localStorage authority) into one inspectable list. Google
// Tasks remain read-only: external writes stay disabled.

export interface UnifiedTask {
  id: string;
  nativeStore?: 'slate_todo_list_maker_v1' | 'tm-v1';
  nativeTaskId?: string;
  title: string;
  notes?: string;
  source: 'google-tasks' | 'slate-tasks';
  recordType: 'google-task' | 'native-task';
  status: 'pending' | 'completed';
  dueDate: string | null;
  done: boolean;
  priority: 'Must' | 'Should' | 'Nice' | null;
  category: string;
  projectId?: string | null;
  estimateMinutes: number;
  scheduledEventId?: string | null;
  taskListId?: string | null;
  taskListTitle?: string | null;
  parentId?: string | null;
  position?: string | null;
  hidden?: boolean;
  readOnly: boolean;
  readOnlyReason?: string;
  syncState?: string;
  updatedAt?: number | null;
  googleTaskId?: string | null;
  slate?: Record<string, unknown>;
  editHistory?: Array<{ at: string; fields: string[] }>;
}

export interface TaskRecordDraft {
  title: string;
  notes: string;
  dueDate: string | null;
  done: boolean;
  priority: 'Must' | 'Should' | 'Nice';
  category: string;
  projectId: string;
  estimateMinutes: number;
  hidden: boolean;
}

export interface GoogleTaskListInfo {
  id: string;
  title: string;
  taskCount?: number;
  pending?: number;
  completed?: number;
  lastSyncAt?: string | null;
}

const NATIVE_KEYS = ['slate_todo_list_maker_v1', 'tm-v1'];
const NATIVE_TASKS_CHANGED = 'slate:native-tasks-change';
const GOOGLE_TASKS_CACHE_KEY = 'slate_scheduling_google_tasks_cache_v1';

function appendEditHistory(history: unknown, fields: string[]): Array<{ at: string; fields: string[] }> {
  const entries = Array.isArray(history) ? history : [];
  if (fields.length === 0) return entries;
  return [...entries, { at: new Date().toISOString(), fields }].slice(-20);
}

function estimateOrDefault(value: unknown): number {
  const estimate = Number(value);
  return value !== undefined && value !== null && Number.isFinite(estimate) ? estimate : 30;
}

function validateDraft(draft: TaskRecordDraft): void {
  if (!draft.title.trim()) throw new Error('Task title is required.');
  if (draft.title.length > 200) throw new Error('Task title must be 200 characters or fewer.');
  if (draft.notes.length > 10000) throw new Error('Task notes must be 10,000 characters or fewer.');
  if (draft.category.length > 100) throw new Error('Category must be 100 characters or fewer.');
  if (draft.projectId.length > 120) throw new Error('Project must be 120 characters or fewer.');
  if (!Number.isInteger(draft.estimateMinutes) || draft.estimateMinutes < 0 || draft.estimateMinutes > 1440) {
    throw new Error('Estimated duration must be a whole number between 0 and 1,440 minutes.');
  }
  if (draft.dueDate) {
    const date = new Date(`${draft.dueDate}T00:00:00.000Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.dueDate) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== draft.dueDate) {
      throw new Error('Due date must be a valid date in YYYY-MM-DD format.');
    }
  }
}

export function updateNativeTask(task: UnifiedTask, draft: TaskRecordDraft): void {
  validateDraft(draft);
  if (!task.nativeStore || !task.nativeTaskId) throw new Error('Native task storage identity is missing.');

  const storageKey = task.nativeStore;
  const raw = localStorage.getItem(storageKey);
  if (raw === null) throw new Error(`Native task store '${storageKey}' is unavailable.`);
  let updated = false;
  const priority = draft.priority === 'Must' ? 'high' : draft.priority === 'Nice' ? 'low' : 'med';
  const patchRecord = (record: any) => {
    const changedFields = [
      ['title', record.title, draft.title.trim()],
      ['notes', record.notes || record.description || record.desc || '', draft.notes],
      ['dueDate', record.dueDate || record.due || null, draft.dueDate || null],
      ['done', record.done === true || record.status === 'completed' || record.col === 'done', draft.done],
      ['priority', String(record.priority || '').toLowerCase(), priority],
      ['category', record.category || record.tags?.[0] || 'General', draft.category.trim()],
      ['projectId', record.projectId || record.project || record.proj || '', draft.projectId.trim()],
      ['estimateMinutes', estimateOrDefault(record.estimateMinutes ?? record.estimate), draft.estimateMinutes],
    ].filter(([, before, after]) => JSON.stringify(before) !== JSON.stringify(after)).map(([field]) => String(field));
    const next = {
      ...record,
      title: draft.title.trim(),
      dueDate: draft.dueDate || null,
      done: draft.done,
      priority,
      category: draft.category.trim(),
      projectId: draft.projectId.trim() || null,
      estimateMinutes: draft.estimateMinutes,
      updatedAt: Date.now(),
      editHistory: appendEditHistory(record.editHistory, changedFields),
    };
    if (storageKey === 'tm-v1') {
      next.desc = draft.notes;
      if (Object.prototype.hasOwnProperty.call(record, 'notes')) next.notes = draft.notes;
      if (Object.prototype.hasOwnProperty.call(record, 'description')) next.description = draft.notes;
      if (Object.prototype.hasOwnProperty.call(record, 'due')) next.due = draft.dueDate || null;
      if (Object.prototype.hasOwnProperty.call(record, 'status')) next.status = draft.done ? 'completed' : 'pending';
      next.col = draft.done ? 'done' : record.col === 'done' ? 'prog' : record.col || 'new';
      if (Object.prototype.hasOwnProperty.call(record, 'proj')) next.proj = draft.projectId.trim();
      if (Object.prototype.hasOwnProperty.call(record, 'project')) next.project = draft.projectId.trim();
    } else {
      next.notes = draft.notes;
      if (Object.prototype.hasOwnProperty.call(record, 'description')) next.description = draft.notes;
    }
    return next;
  };

  if (storageKey === 'slate_todo_list_maker_v1') {
    const records = JSON.parse(raw);
    if (!Array.isArray(records)) throw new Error(`Native task store '${storageKey}' has an invalid format.`);
    const nextRecords = records.map((record: any) => {
      if (String(record?.id) !== task.nativeTaskId) return record;
      updated = true;
      return patchRecord(record);
    });
    if (!updated) throw new Error('Native task no longer exists; refresh and try again.');
    localStorage.setItem(storageKey, JSON.stringify(nextRecords));
  } else {
    const store = JSON.parse(raw);
    if (!store || !Array.isArray(store.tasks)) throw new Error(`Native task store '${storageKey}' has an invalid format.`);
    const nextTasks = store.tasks.map((record: any) => {
      if (String(record?.id) !== task.nativeTaskId) return record;
      updated = true;
      return patchRecord(record);
    });
    if (!updated) throw new Error('Native task no longer exists; refresh and try again.');
    localStorage.setItem(storageKey, JSON.stringify({ ...store, tasks: nextTasks }));
  }

  window.dispatchEvent(new Event(NATIVE_TASKS_CHANGED));
}

export function duplicateNativeTask(task: UnifiedTask): string {
  if (!task.nativeStore || !task.nativeTaskId) throw new Error('Native task storage identity is missing.');
  const raw = localStorage.getItem(task.nativeStore);
  if (raw === null) throw new Error(`Native task store '${task.nativeStore}' is unavailable.`);
  const copyRecord = (record: any) => {
    const copySuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const id = `${task.nativeTaskId}-copy-${copySuffix}`;
    return {
      ...record,
      id,
      title: `${String(record.title || 'Untitled task').slice(0, 193)} (Copy)`,
      done: false,
      status: Object.prototype.hasOwnProperty.call(record, 'status') ? 'pending' : record.status,
      col: Object.prototype.hasOwnProperty.call(record, 'col') ? 'new' : record.col,
      scheduledEventId: null,
      calendarEventId: null,
      googleTaskId: null,
      googleEventId: null,
      externalId: null,
      approvalGrant: null,
      approvalId: null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      editHistory: [],
      subs: Array.isArray(record.subs) ? record.subs.map((sub: any) => ({
        ...sub,
        ...(sub?.id ? { id: `${sub.id}-copy-${copySuffix}` } : {}),
        done: false,
      })) : record.subs,
      subtasks: Array.isArray(record.subtasks) ? record.subtasks.map((subtask: any) => ({
        ...subtask,
        ...(subtask?.id ? { id: `${subtask.id}-copy-${copySuffix}` } : {}),
        done: false,
      })) : record.subtasks,
      tags: Array.isArray(record.tags) ? [...record.tags] : record.tags,
      who: Array.isArray(record.who) ? [...record.who] : record.who,
    };
  };
  let duplicateId = '';
  if (task.nativeStore === 'slate_todo_list_maker_v1') {
    const records = JSON.parse(raw);
    if (!Array.isArray(records)) throw new Error(`Native task store '${task.nativeStore}' has an invalid format.`);
    const source = records.find((record: any) => String(record?.id) === task.nativeTaskId);
    if (!source) throw new Error('Native task no longer exists; refresh and try again.');
    const duplicate = copyRecord(source);
    duplicateId = String(duplicate.id);
    localStorage.setItem(task.nativeStore, JSON.stringify([...records, duplicate]));
  } else {
    const store = JSON.parse(raw);
    if (!store || !Array.isArray(store.tasks)) throw new Error(`Native task store '${task.nativeStore}' has an invalid format.`);
    const source = store.tasks.find((record: any) => String(record?.id) === task.nativeTaskId);
    if (!source) throw new Error('Native task no longer exists; refresh and try again.');
    const duplicate = copyRecord(source);
    duplicateId = String(duplicate.id);
    localStorage.setItem(task.nativeStore, JSON.stringify({ ...store, tasks: [...store.tasks, duplicate] }));
  }
  window.dispatchEvent(new Event(NATIVE_TASKS_CHANGED));
  return duplicateId;
}

export function deleteNativeTask(task: UnifiedTask): void {
  if (!task.nativeStore || !task.nativeTaskId) throw new Error('Native task storage identity is missing.');
  if (task.scheduledEventId) throw new Error('Unlink the task work block before deleting this task.');
  const raw = localStorage.getItem(task.nativeStore);
  if (raw === null) throw new Error(`Native task store '${task.nativeStore}' is unavailable.`);
  let deleted = false;
  if (task.nativeStore === 'slate_todo_list_maker_v1') {
    const records = JSON.parse(raw);
    if (!Array.isArray(records)) throw new Error(`Native task store '${task.nativeStore}' has an invalid format.`);
    const next = records.filter((record: any) => {
      const keep = String(record?.id) !== task.nativeTaskId;
      if (!keep) deleted = true;
      return keep;
    });
    if (!deleted) throw new Error('Native task no longer exists; refresh and try again.');
    localStorage.setItem(task.nativeStore, JSON.stringify(next));
  } else {
    const store = JSON.parse(raw);
    if (!store || !Array.isArray(store.tasks)) throw new Error(`Native task store '${task.nativeStore}' has an invalid format.`);
    const nextTasks = store.tasks.filter((record: any) => {
      const keep = String(record?.id) !== task.nativeTaskId;
      if (!keep) deleted = true;
      return keep;
    });
    if (!deleted) throw new Error('Native task no longer exists; refresh and try again.');
    localStorage.setItem(task.nativeStore, JSON.stringify({ ...store, tasks: nextTasks }));
  }
  window.dispatchEvent(new Event(NATIVE_TASKS_CHANGED));
}

export function linkNativeTaskWorkBlock(task: UnifiedTask, eventId: string | null): void {
  if (!task.nativeStore || !task.nativeTaskId) throw new Error('Native task storage identity is missing.');
  const raw = localStorage.getItem(task.nativeStore);
  if (raw === null) throw new Error(`Native task store '${task.nativeStore}' is unavailable.`);
  let found = false;
  let updated = false;
  const linkRecord = (record: any) => {
    found = true;
    const currentId = record.scheduledEventId || record.calendarEventId || null;
    if (currentId === eventId) return record;
    updated = true;
    return {
      ...record,
      scheduledEventId: eventId,
      calendarEventId: eventId,
      updatedAt: Date.now(),
      editHistory: appendEditHistory(record.editHistory, ['scheduledEventId']),
    };
  };
  if (task.nativeStore === 'slate_todo_list_maker_v1') {
    const records = JSON.parse(raw);
    if (!Array.isArray(records)) throw new Error(`Native task store '${task.nativeStore}' has an invalid format.`);
    const nextRecords = records.map((record: any) => String(record?.id) === task.nativeTaskId ? linkRecord(record) : record);
    if (!found) throw new Error('Native task no longer exists; refresh and try again.');
    if (!updated) return;
    localStorage.setItem(task.nativeStore, JSON.stringify(nextRecords));
  } else {
    const store = JSON.parse(raw);
    if (!store || !Array.isArray(store.tasks)) throw new Error(`Native task store '${task.nativeStore}' has an invalid format.`);
    const nextTasks = store.tasks.map((record: any) => String(record?.id) === task.nativeTaskId ? linkRecord(record) : record);
    if (!found) throw new Error('Native task no longer exists; refresh and try again.');
    if (!updated) return;
    localStorage.setItem(task.nativeStore, JSON.stringify({ ...store, tasks: nextTasks }));
  }
  window.dispatchEvent(new Event(NATIVE_TASKS_CHANGED));
}

function readNativeTasks(): UnifiedTask[] {
  const out: UnifiedTask[] = [];
  try {
    const listRaw = JSON.parse(localStorage.getItem('slate_todo_list_maker_v1') || '[]');
    const list = Array.isArray(listRaw) ? listRaw : [];
    list.forEach((t: any) => {
      if (!t || !t.id) return;
      const pri = String(t.priority || (t.col === 'done' ? 'low' : 'med')).toLowerCase();
      out.push({
        id: `native:${t.id}`,
        nativeStore: 'slate_todo_list_maker_v1',
        nativeTaskId: String(t.id),
        title: t.title || 'Untitled task',
        notes: t.notes || t.description || t.desc || '',
        source: 'slate-tasks',
        recordType: 'native-task',
        status: t.done === true || t.col === 'done' ? 'completed' : 'pending',
        done: t.done === true || t.col === 'done',
        dueDate: t.dueDate || null,
        priority: pri === 'high' ? 'Must' : pri === 'low' ? 'Nice' : 'Should',
        category: t.category || t.tags?.[0] || 'General',
        projectId: t.projectId || t.project || null,
        estimateMinutes: estimateOrDefault(t.estimateMinutes ?? t.estimate),
        scheduledEventId: t.scheduledEventId || t.calendarEventId || null,
        editHistory: Array.isArray(t.editHistory) ? t.editHistory : [],
        taskListId: null,
        taskListTitle: 'Slate Tasks',
        readOnly: false,
      });
    });
    const tm = JSON.parse(localStorage.getItem('tm-v1') || 'null');
    const tmTasks = Array.isArray(tm?.tasks) ? tm.tasks : [];
    tmTasks.forEach((t: any) => {
      if (!t || !t.id) return;
      const id = `native:${t.id}`;
      if (out.some((x) => x.id === id)) return;
      out.push({
        id,
        nativeStore: 'tm-v1',
        nativeTaskId: String(t.id),
        title: t.title || 'Untitled task',
        notes: t.notes || t.desc || t.description || '',
        source: 'slate-tasks',
        recordType: 'native-task',
        status: t.done === true || t.status === 'completed' || t.col === 'done' ? 'completed' : 'pending',
        done: t.done === true || t.status === 'completed' || t.col === 'done',
        dueDate: t.dueDate || t.due || null,
        priority: String(t.priority || '').toLowerCase() === 'high' ? 'Must' : String(t.priority || '').toLowerCase() === 'low' ? 'Nice' : 'Should',
        category: t.category || t.tags?.[0] || 'General',
        projectId: t.projectId || t.project || t.proj || null,
        estimateMinutes: estimateOrDefault(t.estimateMinutes ?? t.estimate),
        scheduledEventId: t.scheduledEventId || t.calendarEventId || null,
        editHistory: Array.isArray(t.editHistory) ? t.editHistory : [],
        taskListTitle: 'Slate Tasks',
        readOnly: false,
      });
    });
  } catch (error) {
    console.warn('[UnifiedTasks] Native task records could not be read:', error);
  }
  return out;
}

function mapGoogleTask(t: any): UnifiedTask {
  const slate = t.slate || {};
  const pri = slate.priority;
  return {
    id: String(t.id),
    title: t.title || '(untitled)',
    notes: t.notes || '',
    source: 'google-tasks',
    recordType: 'google-task',
    status: t.status === 'completed' ? 'completed' : 'pending',
    done: t.status === 'completed',
    dueDate: t.due || null,
    priority: pri === 'high' || pri === 'Must' ? 'Must' : pri === 'low' || pri === 'Nice' ? 'Nice' : 'Should',
    category: slate.category || t.taskListTitle || 'Google Tasks',
    projectId: slate.project || null,
    estimateMinutes: estimateOrDefault(slate.estimatedDuration ?? slate.estimateMinutes),
    scheduledEventId: slate.scheduledEventId || null,
    taskListId: t.taskListId || null,
    taskListTitle: t.taskListTitle || null,
    parentId: t.parent || null,
    position: t.position || null,
    hidden: (slate.hidden ?? t.hidden) === true,
    readOnly: true,
    readOnlyReason: 'Google writes disabled',
    syncState: t.syncState || 'SYNCED',
    updatedAt: t.updatedAt || null,
    googleTaskId: t.googleTaskId || null,
    slate,
    editHistory: Array.isArray(slate.changeHistory) ? slate.changeHistory : [],
  };
}

export function useUnifiedTasks() {
  const [googleTasks, setGoogleTasks] = useState<UnifiedTask[]>([]);
  const [taskLists, setTaskLists] = useState<GoogleTaskListInfo[]>([]);
  const [nativeTasks, setNativeTasks] = useState<UnifiedTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(null);
  const [dataState, setDataState] = useState<'loading' | 'live' | 'cached' | 'offline'>('loading');
  const [cachedAt, setCachedAt] = useState<string | null>(null);

  const load = useCallback(() => {
    setNativeTasks(readNativeTasks());
    let cached: any = null;
    try {
      const rawCache = localStorage.getItem(GOOGLE_TASKS_CACHE_KEY);
      cached = rawCache ? JSON.parse(rawCache) : null;
      if (cached && Array.isArray(cached.tasks)) {
        setGoogleTasks(cached.tasks.map(mapGoogleTask));
        setTaskLists(Array.isArray(cached.taskLists) ? cached.taskLists : []);
        setLastSyncAt(cached.lastSyncAt || null);
        setCachedAt(cached.cachedAt || null);
        setDataState('cached');
      }
    } catch (error) {
      console.warn('[UnifiedTasks] Cached Google task data could not be read:', error);
    }

    const fetchJson = async (url: string) => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Request failed (${response.status}): ${url}`);
      return response.json();
    };
    Promise.allSettled([
      fetchJson('/api/google-tasks?includeCompleted=true&limit=2000'),
      fetchJson('/api/google-tasks/lists'),
      fetchJson('/api/google-tasks/status'),
    ]).then((results) => {
      const tasksJson = results[0].status === 'fulfilled' ? results[0].value : null;
      const listsJson = results[1].status === 'fulfilled' ? results[1].value : null;
      const statusJson = results[2].status === 'fulfilled' ? results[2].value : null;
      let receivedLiveTasks = false;
      if (tasksJson && Array.isArray(tasksJson.tasks)) {
        const tasks = tasksJson.tasks.filter((t: any) => !t.deleted);
        setGoogleTasks(tasks.map(mapGoogleTask));
        receivedLiveTasks = true;
        try {
          const taskLists = listsJson && Array.isArray(listsJson.lists) ? listsJson.lists : [];
          const nextCachedAt = new Date().toISOString();
          localStorage.setItem(GOOGLE_TASKS_CACHE_KEY, JSON.stringify({
            tasks,
            taskLists,
            lastSyncAt: statusJson?.lastRunAt || null,
            cachedAt: nextCachedAt,
          }));
          setCachedAt(nextCachedAt);
        } catch (error) {
          console.warn('[UnifiedTasks] Google task cache could not be saved:', error);
        }
      }
      if (listsJson && Array.isArray(listsJson.lists)) {
        setTaskLists(listsJson.lists.map((l: any) => ({
          id: String(l.id),
          title: l.title || l.id,
          taskCount: l.taskCount, pending: l.pending, completed: l.completed,
          lastSyncAt: l.lastSyncAt || null,
        })));
      }
      if (statusJson) {
        setLastSyncAt(statusJson.lastRunAt || null);
      }
      setDataState(receivedLiveTasks ? 'live' : cached ? 'cached' : 'offline');
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    load();
    const onStorage = (e: StorageEvent) => { if (NATIVE_KEYS.includes(e.key || '')) setNativeTasks(readNativeTasks()); };
    const onNativeTasksChanged = () => setNativeTasks(readNativeTasks());
    window.addEventListener('storage', onStorage);
    window.addEventListener(NATIVE_TASKS_CHANGED, onNativeTasksChanged);
    let stream: EventSource | null = null;
    try {
      stream = new EventSource('/api/scheduling/stream');
      stream.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data || '{}');
          if (payload && payload.type === 'slate-scheduling-change') load();
        } catch (_) {}
      };
    } catch (_) { stream = null; }
    const timer = window.setInterval(load, 120000);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(NATIVE_TASKS_CHANGED, onNativeTasksChanged);
      try { stream?.close(); } catch (_) {}
      window.clearInterval(timer);
    };
  }, [load]);

  const allTasks = useMemo(() => [...googleTasks, ...nativeTasks], [googleTasks, nativeTasks]);

  return { allTasks, googleTasks, nativeTasks, taskLists, loading, lastSyncAt, dataState, cachedAt, refresh: load };
}
