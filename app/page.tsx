'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, AlertTriangle, RefreshCw } from 'lucide-react';
import { useTasks } from '@/hooks/useTasks';
import { FilterBar } from '@/components/FilterBar';
import { KanbanBoard } from '@/components/KanbanBoard';
import { TaskList } from '@/components/TaskList';
import { TaskForm } from '@/components/TaskForm';
import type { Task, TaskFilters, TaskStatus } from '@/types/task';

export default function DashboardPage() {
  const [view, setView] = useState<'kanban' | 'list'>('kanban');
  const [filters, setFilters] = useState<TaskFilters>({ sort: 'created_at', direction: 'desc' });
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultStatus, setDefaultStatus] = useState<TaskStatus>('todo');

  const { data: tasks = [], isLoading, isError, refetch } = useTasks(filters);

  const handleFiltersChange = useCallback((partial: Partial<TaskFilters>) => {
    setFilters((prev) => ({ ...prev, ...partial }));
  }, []);

  const openCreateForm = useCallback((status: TaskStatus = 'todo') => {
    setEditingTask(null);
    setDefaultStatus(status);
    setFormOpen(true);
  }, []);

  const openEditForm = useCallback((task: Task) => {
    setEditingTask(task);
    setFormOpen(true);
  }, []);

  const closeForm = useCallback(() => {
    setFormOpen(false);
    setEditingTask(null);
  }, []);

  return (
    <main className="min-h-screen bg-[#080818] text-white">
      {/* Ambient background glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden>
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-violet-600/8 blur-[120px]" />
        <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] rounded-full bg-indigo-600/6 blur-[100px]" />
        <div className="absolute -bottom-20 left-1/3 w-[400px] h-[400px] rounded-full bg-fuchsia-600/5 blur-[90px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Header */}
        <header className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center">
              <Layers size={18} className="text-violet-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                Screening Dashboard
              </h1>
              <p className="text-slate-500 text-sm">
                Track your job application screening progress
              </p>
            </div>
          </div>
        </header>

        {/* Filter bar */}
        <FilterBar
          filters={filters}
          view={view}
          onFiltersChange={handleFiltersChange}
          onViewChange={setView}
          onCreateTask={() => openCreateForm()}
          totalCount={tasks.length}
        />

        {/* Content */}
        {isError ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
              <AlertTriangle size={24} className="text-red-400" />
            </div>
            <div className="text-center">
              <p className="text-white font-semibold">Failed to load tasks</p>
              <p className="text-slate-500 text-sm mt-1">
                Check your Supabase connection in <code className="text-violet-400">.env.local</code>
              </p>
            </div>
            <button
              onClick={() => refetch()}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white bg-white/8 hover:bg-white/12 border border-white/10 transition-colors"
            >
              <RefreshCw size={14} /> Retry
            </button>
          </div>
        ) : isLoading ? (
          <LoadingSkeleton view={view} />
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {view === 'kanban' ? (
                <KanbanBoard
                  tasks={tasks}
                  onEditTask={openEditForm}
                  onCreateTask={openCreateForm}
                />
              ) : (
                <TaskList
                  tasks={tasks}
                  onEditTask={openEditForm}
                  onCreateTask={() => openCreateForm()}
                />
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* Task form modal */}
      <TaskForm
        isOpen={formOpen}
        editingTask={editingTask}
        defaultStatus={defaultStatus}
        onClose={closeForm}
      />
    </main>
  );
}

// ── Loading Skeleton ──────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="rounded-xl border border-white/8 bg-[#12122a] p-4 space-y-3 animate-pulse">
      <div className="h-3.5 w-3/4 bg-white/8 rounded-full" />
      <div className="h-2.5 w-1/2 bg-white/5 rounded-full" />
      <div className="flex justify-between items-center pt-1">
        <div className="h-5 w-20 bg-white/8 rounded-full" />
        <div className="h-3 w-16 bg-white/5 rounded-full" />
      </div>
    </div>
  );
}

function LoadingSkeleton({ view }: { view: 'kanban' | 'list' }) {
  if (view === 'kanban') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[0, 1, 2].map((col) => (
          <div key={col} className="rounded-2xl border border-white/8 bg-[#0f0f1e] overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/8">
              <div className="w-2 h-2 rounded-full bg-white/10 animate-pulse" />
              <div className="h-3 w-20 bg-white/10 rounded-full animate-pulse" />
            </div>
            <div className="p-3 space-y-2.5">
              {Array.from({ length: col === 0 ? 3 : col === 1 ? 2 : 1 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-3 rounded-xl border border-white/8 bg-[#0f0f1e] animate-pulse">
          <div className="flex-1 space-y-1.5">
            <div className="h-3 w-2/3 bg-white/10 rounded-full" />
            <div className="h-2.5 w-1/3 bg-white/6 rounded-full" />
          </div>
          <div className="h-5 w-20 bg-white/8 rounded-full" />
          <div className="h-3 w-20 bg-white/6 rounded-full" />
        </div>
      ))}
    </div>
  );
}
