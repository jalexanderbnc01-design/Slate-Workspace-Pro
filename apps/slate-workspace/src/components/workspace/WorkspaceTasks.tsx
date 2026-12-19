/**
 * WorkspaceTasks.tsx
 * Google Tasks integration for Slate Workspace.
 * Grounded 100% in the user's authentic Google Tasks API.
 */

import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Plus,
  Calendar as CalendarIcon,
  ListTodo,
  RefreshCw,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { GoogleServicePermissions, GoogleTask } from '../../types/slate';
import { ServiceConnectPrompt } from './ServiceConnectPrompt';
import { ServiceErrorCard } from './ServiceErrorCard';
import { GoogleWorkspaceStore } from '../../services/GoogleWorkspaceStore';

interface WorkspaceTasksProps {
  tasks: GoogleTask[];
  isDemoMode: boolean;
  onRefresh: () => void;
  permissions?: GoogleServicePermissions;
  onOpenSetupGuide?: () => void;
  serviceError?: string | null;
  isSyncing?: boolean;
}

export const WorkspaceTasks: React.FC<WorkspaceTasksProps> = ({
  tasks,
  isDemoMode,
  onRefresh,
  permissions,
  onOpenSetupGuide,
  serviceError,
  isSyncing = false,
}) => {
  const isTasksAuthorized = permissions?.tasks === 'AUTHORIZED' || permissions?.tasks === 'NOT_REQUESTED' || isDemoMode;

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDue, setNewTaskDue] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'active' | 'completed'>('all');
  const [isAdding, setIsAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  // If there's an API error loading Google Tasks, show authentic error card
  if (serviceError) {
    return (
      <ServiceErrorCard
        serviceId="tasks"
        serviceTitle="Google Tasks"
        errorMessage={serviceError}
        onRetry={onRefresh}
        isRetrying={isSyncing}
      />
    );
  }

  const handleToggleTask = async (task: GoogleTask) => {
    await GoogleWorkspaceStore.toggleTaskCompletion(task);
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || isAdding) return;

    setIsAdding(true);
    setAddError(null);

    try {
      await GoogleWorkspaceStore.createTask(newTaskTitle.trim(), newTaskDue || undefined);
      setNewTaskTitle('');
      setNewTaskDue('');
      onRefresh();
    } catch (err: any) {
      setAddError(err?.message || 'Failed to create task on Google Tasks.');
    } finally {
      setIsAdding(false);
    }
  };

  const filtered = tasks.filter((t) => {
    if (filterMode === 'active') return !t.completed;
    if (filterMode === 'completed') return t.completed;
    return true;
  });

  return (
    <div id="workspace-tasks-container" className="h-full flex flex-col bg-[#111214] text-[#e2e2e6] overflow-hidden">
      {/* Tasks Header */}
      <div className="px-5 py-3.5 border-b border-[#444746] bg-[#1a1c1e] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-1.5 rounded-lg bg-[#a8c7fa]/10 text-[#a8c7fa]">
            <ListTodo className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">Google Tasks</h2>
            <p className="text-[10px] text-[#8e918f] hidden sm:block">
              {tasks.length} task{tasks.length === 1 ? '' : 's'} synced from Google
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center p-1 bg-[#282a2d] border border-[#444746] rounded-full text-xs">
            {(['all', 'active', 'completed'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setFilterMode(mode)}
                className={`px-3 py-1 rounded-full capitalize transition cursor-pointer ${
                  filterMode === mode ? 'bg-[#004a77] text-[#c2e7ff] font-semibold' : 'text-[#c4c7c5] hover:text-white'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <button
            onClick={onRefresh}
            title="Refresh tasks"
            className="p-1.5 rounded-full hover:bg-[#444746] text-[#c4c7c5] hover:text-white transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-6 max-w-2xl mx-auto w-full space-y-4">
        {/* Add Task Form */}
        <form
          onSubmit={handleAddTask}
          className="p-4 sm:p-5 rounded-3xl bg-[#1a1c1e] border border-[#444746] shadow-md space-y-3"
        >
          {addError && (
            <div className="p-2.5 rounded-xl bg-[#3f191b] text-[#ffb4ab] text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{addError}</span>
            </div>
          )}

          <div className="flex items-center gap-3">
            <Plus className="w-4 h-4 text-[#a8c7fa] shrink-0" />
            <input
              type="text"
              required
              placeholder="Add a task to Google Tasks..."
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              className="flex-1 bg-transparent text-xs text-white placeholder-[#8e918f] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[#444746] text-xs">
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-3.5 h-3.5 text-[#8e918f]" />
              <input
                type="date"
                value={newTaskDue}
                onChange={(e) => setNewTaskDue(e.target.value)}
                className="bg-transparent text-[#c4c7c5] text-xs focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isAdding}
              className="px-4 py-1.5 rounded-full bg-[#d3e3fd] hover:bg-[#c2d7f7] text-[#041e49] text-xs font-bold transition shadow disabled:opacity-50 cursor-pointer"
            >
              {isAdding ? 'Saving...' : 'Add Task'}
            </button>
          </div>
        </form>

        {/* Task List */}
        <div className="space-y-2">
          {filtered.length === 0 ? (
            <div className="py-16 text-center text-xs text-[#8e918f]">
              {filterMode === 'all'
                ? 'No tasks found in Google Tasks.'
                : `No ${filterMode} tasks.`}
            </div>
          ) : (
            filtered.map((task) => (
              <div
                key={task.id}
                onClick={() => handleToggleTask(task)}
                className="p-4 rounded-2xl bg-[#1a1c1e] hover:bg-[#202225] border border-[#444746] flex items-center justify-between gap-3 cursor-pointer transition group"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleTask(task);
                    }}
                    className="shrink-0 text-[#8e918f] group-hover:text-[#a8c7fa] transition"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-[#78d689] fill-emerald-950/40" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>

                  <div className="min-w-0">
                    <p
                      className={`text-xs font-medium ${
                        task.completed
                          ? 'line-through text-[#8e918f]'
                          : 'text-white'
                      }`}
                    >
                      {task.title}
                    </p>
                    {task.due && (
                      <span className="flex items-center gap-1 text-[11px] text-[#a8c7fa] mt-0.5">
                        <Clock className="w-3 h-3" />
                        Due: {new Date(task.due).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>

                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#282a2d] text-[#c4c7c5] font-mono shrink-0 hidden sm:inline-block">
                  {task.listTitle}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
