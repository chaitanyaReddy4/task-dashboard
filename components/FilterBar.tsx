'use client';

import { LayoutGrid, List, SlidersHorizontal, ArrowUpDown, PlusCircle } from 'lucide-react';
import type { TaskFilters, TaskStatus, SortField } from '@/types/task';
import { STATUS_CONFIG } from '@/types/task';
import { cn } from '@/lib/utils';

interface FilterBarProps {
  filters: TaskFilters;
  view: 'kanban' | 'list';
  onFiltersChange: (f: Partial<TaskFilters>) => void;
  onViewChange: (v: 'kanban' | 'list') => void;
  onCreateTask: () => void;
  totalCount: number;
}

const STATUS_FILTERS: Array<{ value: TaskStatus | 'all'; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'todo', label: 'Todo' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
];

const SORT_OPTIONS: Array<{ value: SortField; label: string }> = [
  { value: 'created_at', label: 'Date created' },
  { value: 'due_date', label: 'Due date' },
];

export function FilterBar({
  filters,
  view,
  onFiltersChange,
  onViewChange,
  onCreateTask,
  totalCount,
}: FilterBarProps) {
  const activeStatus = filters.status ?? 'all';
  const activeSort = filters.sort ?? 'created_at';

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {/* Left side: status filters */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <SlidersHorizontal size={14} className="text-slate-500 mr-1 flex-shrink-0" />
        {STATUS_FILTERS.map(({ value, label }) => {
          const isActive = activeStatus === value;
          const config = value !== 'all' ? STATUS_CONFIG[value as TaskStatus] : null;

          return (
            <button
              key={value}
              onClick={() => onFiltersChange({ status: value as TaskStatus | 'all' })}
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-150 border',
                isActive
                  ? config
                    ? `${config.bg} ${config.color} ${config.border}`
                    : 'bg-violet-600 text-white border-violet-500'
                  : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10 hover:text-slate-200'
              )}
            >
              {label}
            </button>
          );
        })}

        {totalCount > 0 && (
          <span className="ml-1 text-xs text-slate-600 font-medium">
            {totalCount} task{totalCount !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* Right side: sort + view toggle + new task */}
      <div className="flex items-center gap-2">
        {/* Sort */}
        <div className="flex items-center gap-1.5 bg-white/5 border border-white/10 rounded-xl px-3 py-1.5">
          <ArrowUpDown size={13} className="text-slate-500 flex-shrink-0" />
          <select
            value={activeSort}
            onChange={(e) => onFiltersChange({ sort: e.target.value as SortField })}
            className="bg-transparent text-xs text-slate-300 outline-none cursor-pointer"
            aria-label="Sort tasks"
          >
            {SORT_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value} className="bg-[#1a1a2e]">
                {label}
              </option>
            ))}
          </select>
        </div>

        {/* View toggle */}
        <div className="flex items-center bg-white/5 border border-white/10 rounded-xl p-1">
          <button
            onClick={() => onViewChange('kanban')}
            className={cn(
              'p-1.5 rounded-lg transition-colors',
              view === 'kanban' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
            )}
            aria-label="Kanban view"
            title="Kanban view"
          >
            <LayoutGrid size={14} />
          </button>
          <button
            onClick={() => onViewChange('list')}
            className={cn(
              'p-1.5 rounded-lg transition-colors',
              view === 'list' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
            )}
            aria-label="List view"
            title="List view"
          >
            <List size={14} />
          </button>
        </div>

        {/* New Task button */}
        <button
          id="new-task-btn"
          onClick={onCreateTask}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-violet-600 hover:bg-violet-500 transition-all shadow-lg shadow-violet-900/30 hover:shadow-violet-900/50 hover:-translate-y-0.5 active:translate-y-0"
        >
          <PlusCircle size={15} />
          <span className="hidden sm:inline">New Task</span>
          <span className="sm:hidden">New</span>
        </button>
      </div>
    </div>
  );
}
