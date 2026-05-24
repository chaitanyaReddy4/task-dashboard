'use client';

import { ClipboardList, PlusCircle } from 'lucide-react';
import type { TaskStatus } from '@/types/task';
import { STATUS_CONFIG } from '@/types/task';

interface EmptyStateProps {
  status?: TaskStatus;
  onCreateTask?: () => void;
}

const COPY: Record<string, { heading: string; sub: string }> = {
  todo: {
    heading: "Nothing to do yet",
    sub: "Add your first task and start tracking progress.",
  },
  in_progress: {
    heading: "No tasks in progress",
    sub: "Move a task here when you start working on it.",
  },
  completed: {
    heading: "No completed tasks",
    sub: "Finished tasks will appear here. Keep going!",
  },
  all: {
    heading: "No tasks found",
    sub: "Create your first task to get started.",
  },
};

export function EmptyState({ status, onCreateTask }: EmptyStateProps) {
  const key = status ?? 'all';
  const copy = COPY[key] ?? COPY.all;
  const config = status ? STATUS_CONFIG[status] : null;

  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center select-none">
      <div
        className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 ${
          config ? config.bg : 'bg-white/5'
        } border ${config ? config.border : 'border-white/10'}`}
      >
        <ClipboardList size={28} className={config ? config.color : 'text-slate-500'} />
      </div>
      <h3 className="text-white font-semibold text-base mb-1">{copy.heading}</h3>
      <p className="text-slate-500 text-sm max-w-[200px] leading-relaxed mb-5">{copy.sub}</p>

      {onCreateTask && (
        <button
          onClick={onCreateTask}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white bg-violet-600 hover:bg-violet-500 transition-colors"
        >
          <PlusCircle size={15} />
          New Task
        </button>
      )}
    </div>
  );
}
