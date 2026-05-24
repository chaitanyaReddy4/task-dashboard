'use client';

import { DragDropContext, Droppable, Draggable, type DropResult } from '@hello-pangea/dnd';
import { AnimatePresence } from 'framer-motion';
import { Plus } from 'lucide-react';
import type { Task, TaskStatus } from '@/types/task';
import { ORDERED_STATUSES, STATUS_CONFIG } from '@/types/task';
import { TaskCard } from './TaskCard';
import { EmptyState } from './EmptyState';
import { useTaskMutation } from '@/hooks/useTaskMutation';
import { cn } from '@/lib/utils';

interface KanbanBoardProps {
  tasks: Task[];
  onEditTask: (task: Task) => void;
  onCreateTask: (status: TaskStatus) => void;
}

export function KanbanBoard({ tasks, onEditTask, onCreateTask }: KanbanBoardProps) {
  const { updateTask } = useTaskMutation();

  const tasksByStatus = ORDERED_STATUSES.reduce<Record<TaskStatus, Task[]>>(
    (acc, status) => {
      acc[status] = tasks.filter((t) => t.status === status);
      return acc;
    },
    { todo: [], in_progress: [], completed: [] }
  );

  const handleDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) return;

    const newStatus = destination.droppableId as TaskStatus;
    updateTask.mutate({ id: draggableId, data: { status: newStatus } });
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
        {ORDERED_STATUSES.map((status) => {
          const config = STATUS_CONFIG[status];
          const columnTasks = tasksByStatus[status];

          return (
            <div
              key={status}
              className="flex flex-col rounded-2xl border border-white/8 bg-[#0f0f1e] overflow-hidden"
            >
              {/* Column header */}
              <div className={cn(
                'flex items-center justify-between px-4 py-3 border-b border-white/8',
              )}>
                <div className="flex items-center gap-2">
                  <span className={cn('w-2 h-2 rounded-full', config.dot)} />
                  <h2 className="text-sm font-semibold text-white">{config.label}</h2>
                  <span className={cn(
                    'text-xs font-medium rounded-full px-2 py-0.5',
                    config.bg, config.color, `border ${config.border}`
                  )}>
                    {columnTasks.length}
                  </span>
                </div>
                <button
                  onClick={() => onCreateTask(status)}
                  className="p-1 rounded-lg text-slate-500 hover:text-violet-400 hover:bg-violet-500/10 transition-colors"
                  aria-label={`Add task to ${config.label}`}
                  title={`Add to ${config.label}`}
                >
                  <Plus size={15} />
                </button>
              </div>

              {/* Droppable column */}
              <Droppable droppableId={status}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={cn(
                      'flex-1 p-3 space-y-2.5 min-h-[200px] transition-colors duration-200',
                      snapshot.isDraggingOver && 'bg-violet-500/5'
                    )}
                  >
                    {columnTasks.length === 0 && !snapshot.isDraggingOver ? (
                      <EmptyState
                        status={status}
                        onCreateTask={() => onCreateTask(status)}
                      />
                    ) : (
                      <AnimatePresence mode="popLayout">
                        {columnTasks.map((task, index) => (
                          <Draggable key={task.id} draggableId={task.id} index={index}>
                            {(drag, dragSnapshot) => (
                              <div
                                ref={drag.innerRef}
                                {...drag.draggableProps}
                                {...drag.dragHandleProps}
                              >
                                <TaskCard
                                  task={task}
                                  onEdit={onEditTask}
                                  isDragging={dragSnapshot.isDragging}
                                />
                              </div>
                            )}
                          </Draggable>
                        ))}
                      </AnimatePresence>
                    )}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          );
        })}
      </div>
    </DragDropContext>
  );
}
