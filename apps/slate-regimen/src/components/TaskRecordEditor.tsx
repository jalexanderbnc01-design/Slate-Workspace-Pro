import React, { useState } from 'react';
import { TaskRecordDraft, UnifiedTask } from '../hooks/useUnifiedTasks';

interface TaskRecordEditorProps {
  task: UnifiedTask;
  onCancel: () => void;
  onSave: (draft: TaskRecordDraft) => Promise<void>;
}

function draftFromTask(task: UnifiedTask): TaskRecordDraft {
  return {
    title: task.title,
    notes: task.notes || '',
    dueDate: task.dueDate || null,
    done: task.done,
    priority: task.priority || 'Should',
    category: task.category || '',
    projectId: task.projectId || '',
    estimateMinutes: task.estimateMinutes || 0,
    hidden: task.hidden === true,
  };
}

export const TaskRecordEditor: React.FC<TaskRecordEditorProps> = ({ task, onCancel, onSave }) => {
  const [draft, setDraft] = useState<TaskRecordDraft>(() => draftFromTask(task));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const nativeTask = task.recordType === 'native-task';
  const set = <K extends keyof TaskRecordDraft>(key: K, value: TaskRecordDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onSave(draft);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save task changes.');
    } finally {
      setSaving(false);
    }
  };

  const fieldClass = 'w-full rounded-lg border border-[#E2DFD5] bg-white px-2.5 py-2 text-xs text-[#3E463A]';
  const labelClass = 'block space-y-1 text-[10px] font-bold uppercase tracking-wide text-[#7A8275]';

  return (
    <form className="space-y-3" onSubmit={submit} aria-label={`Edit ${task.source === 'google-tasks' ? 'Google Task Slate metadata' : 'Slate task'}`}>
      {nativeTask && (
        <>
          <label className={labelClass}>Title
            <input className={fieldClass} value={draft.title} maxLength={200} required onChange={(event) => set('title', event.target.value)} />
          </label>
          <label className={labelClass}>Notes
            <textarea className={fieldClass} value={draft.notes} maxLength={10000} rows={4} onChange={(event) => set('notes', event.target.value)} />
          </label>
          <label className={labelClass}>Due date
            <input className={fieldClass} type="date" value={draft.dueDate || ''} onChange={(event) => set('dueDate', event.target.value || null)} />
          </label>
          <label className="flex items-center gap-2 text-xs font-medium text-[#3E463A]">
            <input type="checkbox" checked={draft.done} onChange={(event) => set('done', event.target.checked)} />
            Completed
          </label>
        </>
      )}
      <label className={labelClass}>Priority
        <select className={fieldClass} value={draft.priority} onChange={(event) => set('priority', event.target.value as TaskRecordDraft['priority'])}>
          <option value="Must">Must</option>
          <option value="Should">Should</option>
          <option value="Nice">Nice</option>
        </select>
      </label>
      <label className={labelClass}>Category
        <input className={fieldClass} value={draft.category} maxLength={100} onChange={(event) => set('category', event.target.value)} />
      </label>
      <label className={labelClass}>Project
        <input className={fieldClass} value={draft.projectId} maxLength={120} onChange={(event) => set('projectId', event.target.value)} />
      </label>
      <label className={labelClass}>Estimated duration (minutes)
        <input className={fieldClass} type="number" min={0} max={1440} step={1} value={draft.estimateMinutes} onChange={(event) => set('estimateMinutes', Number(event.target.value))} />
      </label>
      {!nativeTask && (
        <label className="flex items-center gap-2 text-xs font-medium text-[#3E463A]">
          <input type="checkbox" checked={draft.hidden} onChange={(event) => set('hidden', event.target.checked)} />
          Hide in Slate task views
        </label>
      )}
      {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-2 text-xs text-rose-700">{error}</p>}
      <div className="flex gap-2 border-t border-[#E8E5DC] pt-3">
        <button type="submit" disabled={saving} className="rounded-lg border border-[#8C9A7E] bg-[#8C9A7E] px-3 py-1.5 text-[11px] font-semibold text-white disabled:opacity-60">
          {saving ? 'Saving…' : 'Save changes'}
        </button>
        <button type="button" disabled={saving} onClick={onCancel} className="rounded-lg border border-[#C8D2C1] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#52624D] disabled:opacity-60">
          Cancel
        </button>
      </div>
    </form>
  );
};
