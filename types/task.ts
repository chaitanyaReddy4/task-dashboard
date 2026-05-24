// ============================================================
// Task domain types — single source of truth
// ============================================================

export type TaskStatus = 'todo' | 'in_progress' | 'completed';

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  due_date: string | null; // ISO date string "YYYY-MM-DD"
  created_at: string;      // ISO timestamptz
  updated_at: string;      // ISO timestamptz
}

export type CreateTaskInput = Pick<Task, 'title' | 'description' | 'status' | 'due_date'>;
export type UpdateTaskInput = Partial<CreateTaskInput>;

// Utility types for UI
export type SortField = 'due_date' | 'created_at';
export type SortDirection = 'asc' | 'desc';

export interface TaskFilters {
  status?: TaskStatus | 'all';
  sort?: SortField;
  direction?: SortDirection;
}

// Status display metadata
export const STATUS_CONFIG: Record<TaskStatus, {
  label: string;
  color: string;
  bg: string;
  border: string;
  dot: string;
}> = {
  todo: {
    label: 'Todo',
    color: 'text-slate-300',
    bg: 'bg-slate-800',
    border: 'border-slate-600',
    dot: 'bg-slate-400',
  },
  in_progress: {
    label: 'In Progress',
    color: 'text-amber-300',
    bg: 'bg-amber-950',
    border: 'border-amber-700',
    dot: 'bg-amber-400',
  },
  completed: {
    label: 'Completed',
    color: 'text-emerald-300',
    bg: 'bg-emerald-950',
    border: 'border-emerald-700',
    dot: 'bg-emerald-400',
  },
};

export const ORDERED_STATUSES: TaskStatus[] = ['todo', 'in_progress', 'completed'];
