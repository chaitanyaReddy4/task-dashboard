'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, Loader2, CalendarDays, AlignLeft, Tag, CheckSquare } from 'lucide-react';
import { useEffect } from 'react';
import { TaskFormSchema, type TaskFormData } from '@/lib/validations';
import { ORDERED_STATUSES, STATUS_CONFIG, type Task } from '@/types/task';
import { useTaskMutation } from '@/hooks/useTaskMutation';
import { cn } from '@/lib/utils';

interface TaskFormProps {
  isOpen: boolean;
  editingTask?: Task | null;
  defaultStatus?: string;
  onClose: () => void;
}

const inputClass = cn(
  'w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5',
  'text-sm text-white placeholder:text-slate-500',
  'focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50',
  'transition-all duration-200'
);

const labelClass = 'flex items-center gap-2 text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wide';

export function TaskForm({ isOpen, editingTask, defaultStatus, onClose }: TaskFormProps) {
  const isEditing = !!editingTask;
  const { createTask, updateTask } = useTaskMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormData>({
    resolver: zodResolver(TaskFormSchema),
    defaultValues: {
      title: '',
      description: '',
      status: (defaultStatus as TaskFormData['status']) ?? 'todo',
      due_date: '',
    },
  });

  // Sync form when editing task changes
  useEffect(() => {
    if (isOpen) {
      if (editingTask) {
        reset({
          title: editingTask.title,
          description: editingTask.description ?? '',
          status: editingTask.status,
          due_date: editingTask.due_date ?? '',
        });
      } else {
        reset({
          title: '',
          description: '',
          status: (defaultStatus as TaskFormData['status']) ?? 'todo',
          due_date: '',
        });
      }
    }
  }, [isOpen, editingTask, defaultStatus, reset]);

  // Close on ESC
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const onSubmit = async (data: TaskFormData) => {
    const payload = {
      title: data.title,
      description: data.description || null,
      status: data.status,
      due_date: data.due_date || null,
    };

    if (isEditing && editingTask) {
      await updateTask.mutateAsync({ id: editingTask.id, data: payload });
    } else {
      await createTask.mutateAsync(payload);
    }
    onClose();
  };

  const isPending = createTask.isPending || updateTask.isPending || isSubmitting;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full max-w-lg bg-[#1a1a2e] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/8">
                <div>
                  <h2 className="text-white font-semibold text-base">
                    {isEditing ? 'Edit Task' : 'New Task'}
                  </h2>
                  <p className="text-slate-500 text-xs mt-0.5">
                    {isEditing ? 'Update task details below' : 'Fill in the details to create a task'}
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/8 transition-colors"
                  aria-label="Close form"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Form body */}
              <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
                {/* Title */}
                <div>
                  <label htmlFor="task-title" className={labelClass}>
                    <Tag size={12} /> Title <span className="text-red-400">*</span>
                  </label>
                  <input
                    id="task-title"
                    {...register('title')}
                    placeholder="e.g. Review Alice Chen's resume"
                    className={cn(inputClass, errors.title && 'border-red-500/60 focus:border-red-500')}
                    autoFocus
                  />
                  {errors.title && (
                    <p className="mt-1.5 text-xs text-red-400">{errors.title.message}</p>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label htmlFor="task-description" className={labelClass}>
                    <AlignLeft size={12} /> Description
                  </label>
                  <textarea
                    id="task-description"
                    {...register('description')}
                    placeholder="Add context, notes, or links…"
                    rows={3}
                    className={cn(inputClass, 'resize-none')}
                  />
                </div>

                {/* Status + Due Date row */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="task-status" className={labelClass}>
                      <CheckSquare size={12} /> Status
                    </label>
                    <select
                      id="task-status"
                      {...register('status')}
                      className={cn(inputClass, 'cursor-pointer')}
                    >
                      {ORDERED_STATUSES.map((s) => (
                        <option key={s} value={s} className="bg-[#1a1a2e]">
                          {STATUS_CONFIG[s].label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="task-due-date" className={labelClass}>
                      <CalendarDays size={12} /> Due Date
                    </label>
                    <input
                      id="task-due-date"
                      type="date"
                      {...register('due_date')}
                      className={cn(inputClass, 'cursor-pointer')}
                    />
                  </div>
                </div>

                {/* Footer actions */}
                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-300 bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    id="task-form-submit"
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-violet-600 hover:bg-violet-500 transition-colors disabled:opacity-60 disabled:cursor-not-allowed shadow-lg shadow-violet-900/30"
                  >
                    {isPending && <Loader2 size={14} className="animate-spin" />}
                    {isEditing ? 'Save Changes' : 'Create Task'}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
