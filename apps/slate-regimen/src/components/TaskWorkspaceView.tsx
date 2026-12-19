import React from 'react';
import { Check, ClipboardList, Clock3, FolderKanban } from 'lucide-react';
import { DailyContextTask } from '../hooks/useSlateDailyContext';

interface TaskWorkspaceViewProps {
  tasks: DailyContextTask[];
  selectedDate: string;
  onTaskDone: (taskId: string, done: boolean) => void;
}

const priorityStyles: Record<DailyContextTask['priority'], string> = {
  Must: 'border-[#E9B4A8] bg-[#FFF0EC] text-[#A84C39]',
  Should: 'border-[#E7D39B] bg-[#FFF8DF] text-[#9A7625]',
  Nice: 'border-[#C9D8C0] bg-[#F0F7EC] text-[#5F7B55]',
};

const formatDay = (value: string) => new Date(`${value}T12:00:00`).toLocaleDateString(undefined, {
  weekday: 'long', month: 'short', day: 'numeric',
});

/** Shows the shared Task Manager's normalized Daily Context projection. */
export const TaskWorkspaceView: React.FC<TaskWorkspaceViewProps> = ({ tasks, selectedDate, onTaskDone }) => {
  return (
    <section className="space-y-4" aria-label="Tasks for selected day">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2DFD5] bg-[#EFEDE6] p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8C9A7E] text-white"><ClipboardList className="h-5 w-5" /></div>
          <div>
            <h2 className="font-serif-title text-lg font-bold text-[#2D332A]">Tasks</h2>
            <p className="text-xs text-[#626B5D]">{formatDay(selectedDate)} · shared Task Manager projection</p>
          </div>
        </div>
        <span className="rounded-xl border border-[#C8D2C1] bg-[#F9F7F2] px-3 py-2 text-xs font-semibold text-[#52624D]">Managed in Horizon</span>
      </div>

      <div className="rounded-2xl border border-[#D8D4C8] bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#2D332A]"><FolderKanban className="h-4 w-4 text-[#8C9A7E]" /> Today&apos;s task focus</div>
          <span className="text-[11px] font-medium text-[#7A8275]">{tasks.length} open</span>
        </div>
        {tasks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#D8D4C8] bg-[#FAF9F5] px-4 py-8 text-center text-sm text-[#7A8275]">No open tasks are due on this day.</div>
        ) : (
          <div className="space-y-2">
            {tasks.map((task) => (
              <div key={task.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E8E5DC] bg-[#FCFBF8] px-3 py-3">
                <button type="button" aria-label={`Complete ${task.title}`} aria-pressed={task.done} onClick={() => onTaskDone(task.id, !task.done)} className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${task.done ? 'border-[#7D9A74] bg-[#7D9A74] text-white' : 'border-[#C8D2C1] bg-white text-transparent hover:text-[#7D9A74]'}`}><Check className="h-4 w-4" /></button>
                <div className="min-w-[12rem] flex-1">
                  <div className={`text-sm font-semibold ${task.done ? 'text-[#8A9188] line-through' : 'text-[#30372D]'}`}>{task.title}</div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#7A8275]"><span>{task.category}</span>{task.time && <span className="inline-flex items-center gap-1"><Clock3 className="h-3 w-3" />{task.time}</span>}<span>{task.estimateMinutes} min est.</span></div>
                </div>
                <span className={`rounded-full border px-2 py-1 text-[10px] font-bold uppercase tracking-wide ${priorityStyles[task.priority]}`}>{task.priority}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
