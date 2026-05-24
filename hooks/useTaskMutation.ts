'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { Task } from '@/types/task';
import type { CreateTaskData, UpdateTaskData } from '@/lib/validations';
import { TASKS_QUERY_KEY } from './useTasks';

// ---- API helpers -------------------------------------------------------

async function apiCreateTask(data: CreateTaskData): Promise<Task> {
  const res = await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? 'Failed to create task');
  }
  return res.json();
}

async function apiUpdateTask(id: string, data: UpdateTaskData): Promise<Task> {
  const res = await fetch(`/api/tasks/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? 'Failed to update task');
  }
  return res.json();
}

async function apiDeleteTask(id: string): Promise<void> {
  const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
  if (!res.ok && res.status !== 204) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? 'Failed to delete task');
  }
}

// ---- Hook --------------------------------------------------------------

export function useTaskMutation() {
  const queryClient = useQueryClient();

  // Invalidate all task queries (regardless of filters)
  const invalidateTasks = () =>
    queryClient.invalidateQueries({ queryKey: [TASKS_QUERY_KEY] });

  // Helper: get a snapshot of all cached task arrays for rollback
  const getTasksSnapshot = () =>
    queryClient.getQueriesData<Task[]>({ queryKey: [TASKS_QUERY_KEY] });

  const restoreSnapshot = (snapshot: ReturnType<typeof getTasksSnapshot>) => {
    snapshot.forEach(([key, data]) => queryClient.setQueryData(key, data));
  };

  // ── CREATE ────────────────────────────────────────────────────────────
  const createTask = useMutation({
    mutationFn: apiCreateTask,

    onMutate: async (newTask) => {
      await queryClient.cancelQueries({ queryKey: [TASKS_QUERY_KEY] });
      const snapshot = getTasksSnapshot();

      // Optimistically add a placeholder task
      const optimisticTask: Task = {
        id: `optimistic-${Date.now()}`,
        title: newTask.title,
        description: newTask.description ?? null,
        status: newTask.status ?? 'todo',
        due_date: newTask.due_date ?? null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      queryClient.setQueriesData<Task[]>({ queryKey: [TASKS_QUERY_KEY] }, (old) =>
        old ? [optimisticTask, ...old] : [optimisticTask]
      );

      return { snapshot };
    },

    onError: (_err, _vars, context) => {
      if (context?.snapshot) restoreSnapshot(context.snapshot);
      toast.error('Failed to create task', { description: 'Please try again.' });
    },

    onSuccess: (task) => {
      toast.success('Task created', { description: task.title });
    },

    onSettled: invalidateTasks,
  });

  // ── UPDATE ────────────────────────────────────────────────────────────
  const updateTask = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTaskData }) =>
      apiUpdateTask(id, data),

    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: [TASKS_QUERY_KEY] });
      const snapshot = getTasksSnapshot();

      queryClient.setQueriesData<Task[]>({ queryKey: [TASKS_QUERY_KEY] }, (old) =>
        old?.map((t) =>
          t.id === id ? { ...t, ...data, updated_at: new Date().toISOString() } : t
        )
      );

      return { snapshot };
    },

    onError: (_err, _vars, context) => {
      if (context?.snapshot) restoreSnapshot(context.snapshot);
      toast.error('Failed to update task', { description: 'Please try again.' });
    },

    onSuccess: () => {
      toast.success('Task updated');
    },

    onSettled: invalidateTasks,
  });

  // ── DELETE ────────────────────────────────────────────────────────────
  const deleteTask = useMutation({
    mutationFn: apiDeleteTask,

    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: [TASKS_QUERY_KEY] });
      const snapshot = getTasksSnapshot();

      queryClient.setQueriesData<Task[]>({ queryKey: [TASKS_QUERY_KEY] }, (old) =>
        old?.filter((t) => t.id !== id)
      );

      return { snapshot };
    },

    onError: (_err, _vars, context) => {
      if (context?.snapshot) restoreSnapshot(context.snapshot);
      toast.error('Failed to delete task', { description: 'Please try again.' });
    },

    onSuccess: () => {
      toast.success('Task deleted');
    },

    onSettled: invalidateTasks,
  });

  return { createTask, updateTask, deleteTask };
}
