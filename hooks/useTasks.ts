'use client';

import { useQuery } from '@tanstack/react-query';
import type { Task, TaskFilters } from '@/types/task';

async function fetchTasks(filters: TaskFilters): Promise<Task[]> {
  const params = new URLSearchParams();

  if (filters.status && filters.status !== 'all') {
    params.set('status', filters.status);
  }
  if (filters.sort) params.set('sort', filters.sort);
  if (filters.direction) params.set('direction', filters.direction);

  const res = await fetch(`/api/tasks?${params.toString()}`, {
    // Disable Next.js cache so React Query controls freshness
    cache: 'no-store',
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Failed to fetch tasks (${res.status})`);
  }

  return res.json();
}

export const TASKS_QUERY_KEY = 'tasks' as const;

export function useTasks(filters: TaskFilters = {}) {
  return useQuery({
    queryKey: [TASKS_QUERY_KEY, filters],
    queryFn: () => fetchTasks(filters),
    staleTime: 30_000,      // Consider fresh for 30s
    refetchOnWindowFocus: true,
  });
}
