import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { memo } from 'react';
import type { Task, TaskStatus } from '../types';
import { TaskCard } from './TaskCard';
import { statusStyles } from './statusStyles';
import { useI18n } from '../hooks/useI18n';

const statusLabelKeys: Record<TaskStatus, string> = {
  TODO: 'todo',
  IN_PROGRESS: 'in_progress',
  DONE: 'done',
};

interface KanbanColumnProps {
  status: TaskStatus;
  title: string;
  tasks: Task[];
  onOpenDetails?: (task: Task) => void;
}

function KanbanColumnInner({ status, title, tasks, onOpenDetails }: KanbanColumnProps) {
  const { t } = useI18n();
  const { setNodeRef, isOver } = useDroppable({
    id: status,
    data: {
      type: 'column',
      status,
    },
  });

  const emptyMessageKeys: Record<TaskStatus, string> = {
    TODO: 'add_new_task',
    IN_PROGRESS: 'drag_to_move',
    DONE: 'no_tasks',
  };

  return (
    <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-soft">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-primary">{title}</h2>
          <p className="text-xs uppercase tracking-[0.24em] text-muted">{tasks.length} {t('tasks')}</p>
        </div>
        <span className="rounded-full bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.22em] text-muted">
          {t(statusLabelKeys[status])}
        </span>
      </div>

      <div
        ref={setNodeRef}
        className={`min-h-[320px] space-y-4 rounded-[1.75rem] border border-dashed border-white/5 p-4 transition-all duration-200 ${
          isOver ? 'bg-violet-500/15 ring-2 ring-violet-400/50 border-violet-400/30' : 'bg-[var(--surface)]'
        }`}
      >
        {tasks.length > 0 ? (
          <SortableContext items={tasks.map((task) => task.id)} strategy={verticalListSortingStrategy}>
            {tasks.map((task) => (
              <TaskCard key={task.id} task={task} onOpenDetails={onOpenDetails} />
            ))}
          </SortableContext>
        ) : (
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 text-sm text-muted">
            {t(emptyMessageKeys[status])}
          </div>
        )}
      </div>
    </section>
  );
}

export const KanbanColumn = memo(KanbanColumnInner);
