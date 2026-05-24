'use client';

import { format, isPast, isToday, parseISO } from 'date-fns';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, AlertCircle, Clock, Edit2, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { Task, TaskStatus } from '@/types/task';
import { ORDERED_STATUSES, STATUS_CONFIG } from '@/types/task';
import { StatusBadge } from './StatusBadge';
import { EmptyState } from './EmptyState';
import { ConfirmModal } from './ConfirmModal';
import { useTaskMutation } from '@/hooks/useTaskMutation';
import { cn } from '@/lib/utils';

interface TaskListProps {
  tasks: Task[];
  onEditTask: (task: Task) => void;
  onCreateTask: () => void;
}

function isOverdue(task: Task) {
  if (!task.due_date || task.status === 'completed') return false;
  const d = parseISO(task.due_date);
  return isPast(d) && !isToday(d);
}

function DueDateChip({ dateStr, completed }: { dateStr: string; completed: boolean }) {
  const date = parseISO(dateStr);
  const overdue = isPast(date) && !isToday(date) && !completed;
  const today = isToday(date);

  return (
    <span className={cn(
      'inline-flex items-center gap-1 text-xs font-medium',
      overdue ? 'text-red-400' : today ? 'text-amber-400' : 'text-slate-500'
    )}>
      {overdue ? <AlertCircle size={11} /> : today ? <Clock size={11} /> : <Calendar size={11} />}
      {today ? 'Today' : format(date, 'MMM d, yyyy')}
    </span>
  );
}

function TaskRow({ task, onEdit }: { task: Task; onEdit: (t: Task) => void }) {
  const [showConfirm, setShowConfirm] = useState(false);
  const { deleteTask, updateTask } = useTaskMutation();
  const overdue = isOverdue(task);

  return (
    <>
      <motion.div
        layout
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 10 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        className={cn(
          'group flex items-center gap-3 px-4 py-3 rounded-xl border transition-all duration-150',
          'hover:border-violet-500/30 hover:bg-violet-500/5',
          overdue ? 'border-red-500/25 bg-red-500/5' : 'border-white/8 bg-[#0f0f1e]'
        )}
      >
        {/* Overdue indicator */}
        {overdue && <span className="w-1 h-8 rounded-full bg-red-500/70 flex-shrink-0" />}

        {/* Title + description */}
        <div className="flex-1 min-w-0">
          <p className={cn(
            'text-sm font-medium truncate',
            task.status === 'completed' ? 'line-through text-slate-500' : 'text-white'
          )}>
            {task.title}
          </p>
          {task.description && (
            <p className="text-xs text-slate-600 truncate mt-0.5">{task.description}</p>
          )}
        </div>

        {/* Status badge — hidden on very small screens */}
        <div className="hidden sm:block flex-shrink-0">
          <StatusBadge status={task.status} size="sm" />
        </div>

        {/* Inline status change */}
        <select
          value={task.status}
          onChange={(e) => updateTask.mutate({ id: task.id, data: { status: e.target.value as TaskStatus } })}
          className="hidden sm:block bg-transparent text-xs text-slate-400 border border-white/10 rounded-lg px-2 py-1 outline-none cursor-pointer hover:border-violet-500/40 transition-colors"
          aria-label="Change status"
        >
          {ORDERED_STATUSES.map((s) => (
            <option key={s} value={s} className="bg-[#1a1a2e] text-white">
              {STATUS_CONFIG[s].label}
            </option>
          ))}
        </select>

        {/* Due date */}
        <div className="hidden md:block flex-shrink-0 w-28 text-right">
          {task.due_date ? (
            <DueDateChip dateStr={task.due_date} completed={task.status === 'completed'} />
          ) : (
            <span className="text-xs text-slate-700">No due date</span>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <button
            onClick={() => onEdit(task)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-violet-300 hover:bg-violet-500/15 transition-colors"
            aria-label={`Edit: ${task.title}`}
          >
            <Edit2 size={13} />
          </button>
          <button
            onClick={() => setShowConfirm(true)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/15 transition-colors"
            aria-label={`Delete: ${task.title}`}
          >
            <Trash2 size={13} />
          </button>
        </div>
      </motion.div>

      <ConfirmModal
        isOpen={showConfirm}
        title="Delete Task"
        message={`"${task.title}" will be permanently removed.`}
        confirmLabel="Delete Task"
        isLoading={deleteTask.isPending}
        onConfirm={() => { deleteTask.mutate(task.id); setShowConfirm(false); }}
        onCancel={() => setShowConfirm(false)}
      />
    </>
  );
}

export function TaskList({ tasks, onEditTask, onCreateTask }: TaskListProps) {
  if (tasks.length === 0) {
    return <EmptyState onCreateTask={onCreateTask} />;
  }

  return (
    <div className="space-y-2">
      {/* Column headers */}
      <div className="hidden sm:flex items-center gap-3 px-4 py-2 text-xs font-medium text-slate-600 uppercase tracking-wide">
        <div className="flex-1">Task</div>
        <div className="w-24">Status</div>
        <div className="w-24">Change to</div>
        <div className="hidden md:block w-28 text-right">Due Date</div>
        <div className="w-16" />
      </div>

      <AnimatePresence mode="popLayout">
        {tasks.map((task) => (
          <TaskRow key={task.id} task={task} onEdit={onEditTask} />
        ))}
      </AnimatePresence>
    </div>
  );
}
