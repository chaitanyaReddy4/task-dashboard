'use client';

import { motion } from 'framer-motion';
import { format, isPast, isToday, parseISO } from 'date-fns';
import { Calendar, Clock, Edit2, Trash2, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import type { Task, TaskStatus } from '@/types/task';
import { STATUS_CONFIG, ORDERED_STATUSES } from '@/types/task';

import { ConfirmModal } from './ConfirmModal';
import { useTaskMutation } from '@/hooks/useTaskMutation';
import { cn } from '@/lib/utils';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  isDragging?: boolean;
}

function isOverdue(task: Task): boolean {
  if (!task.due_date || task.status === 'completed') return false;
  const date = parseISO(task.due_date);
  return isPast(date) && !isToday(date);
}

function formatDueDate(dateStr: string): string {
  const date = parseISO(dateStr);
  if (isToday(date)) return 'Today';
  return format(date, 'MMM d, yyyy');
}

export function TaskCard({ task, onEdit, isDragging = false }: TaskCardProps) {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const { deleteTask, updateTask } = useTaskMutation();
  const overdue = isOverdue(task);

  const handleStatusChange = (newStatus: TaskStatus) => {
    updateTask.mutate({ id: task.id, data: { status: newStatus } });
  };

  const handleDelete = () => {
    deleteTask.mutate(task.id);
    setShowDeleteModal(false);
  };

  return (
    <>
      <motion.div
        layout
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        className={cn(
          'group relative rounded-xl border bg-[#12122a] p-4 transition-all duration-200',
          'hover:border-violet-500/40 hover:shadow-lg hover:shadow-violet-900/20',
          isDragging
            ? 'border-violet-500/60 shadow-xl shadow-violet-900/30 rotate-1 scale-105'
            : overdue
            ? 'border-red-500/40 shadow-sm shadow-red-900/20'
            : 'border-white/8'
        )}
      >
        {/* Overdue ribbon */}
        {overdue && (
          <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-xl bg-gradient-to-r from-red-500 to-orange-500" />
        )}

        {/* Header: title + actions */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className={cn(
            'text-sm font-semibold leading-snug text-white flex-1 min-w-0',
            task.status === 'completed' && 'line-through text-slate-400'
          )}>
            {task.title}
          </h3>

          {/* Action buttons — visible on hover */}
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
            <button
              onClick={() => onEdit(task)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-violet-300 hover:bg-violet-500/15 transition-colors"
              aria-label={`Edit task: ${task.title}`}
            >
              <Edit2 size={13} />
            </button>
            <button
              onClick={() => setShowDeleteModal(true)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/15 transition-colors"
              aria-label={`Delete task: ${task.title}`}
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>

        {/* Description */}
        {task.description && (
          <p className="text-xs text-slate-500 leading-relaxed mb-3 line-clamp-2">
            {task.description}
          </p>
        )}

        {/* Footer: status + due date */}
        <div className="flex items-center justify-between gap-2 mt-3">
          {/* Inline status dropdown */}
          <select
            value={task.status}
            onChange={(e) => handleStatusChange(e.target.value as TaskStatus)}
            className={cn(
              'text-xs rounded-full px-2.5 py-1 border font-medium cursor-pointer transition-colors',
              'bg-transparent outline-none appearance-none',
              STATUS_CONFIG[task.status].color,
              STATUS_CONFIG[task.status].bg,
              STATUS_CONFIG[task.status].border,
            )}
            aria-label="Change task status"
          >
            {ORDERED_STATUSES.map((s) => (
              <option key={s} value={s} className="bg-[#12122a] text-white">
                {STATUS_CONFIG[s].label}
              </option>
            ))}
          </select>

          {/* Due date */}
          {task.due_date && (
            <div className={cn(
              'flex items-center gap-1 text-xs font-medium',
              overdue ? 'text-red-400' : isToday(parseISO(task.due_date)) ? 'text-amber-400' : 'text-slate-500'
            )}>
              {overdue ? <AlertCircle size={11} /> : isToday(parseISO(task.due_date)) ? <Clock size={11} /> : <Calendar size={11} />}
              {formatDueDate(task.due_date)}
            </div>
          )}
        </div>
      </motion.div>

      <ConfirmModal
        isOpen={showDeleteModal}
        title="Delete Task"
        message={`"${task.title}" will be permanently removed. This action cannot be undone.`}
        confirmLabel="Delete Task"
        isLoading={deleteTask.isPending}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteModal(false)}
      />
    </>
  );
}
