import { CSS } from '@dnd-kit/utilities';
import { useSortable } from '@dnd-kit/sortable';
import { memo } from 'react';
import { motion } from 'framer-motion';
import { LayoutList, Sparkles } from 'lucide-react';
import type { Task, TaskPriority, TaskStatus } from '../types';
import { statusStyles } from './statusStyles';
import { priorityStyles } from './priorityStyles';
import { useI18n } from '../hooks/useI18n';

const statusLabelKeys: Record<TaskStatus, string> = {
  TODO: 'todo',
  IN_PROGRESS: 'in_progress',
  DONE: 'done',
};

const priorityLabelKeys: Record<TaskPriority, string> = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
};

interface TaskCardProps {
  task: Task;
  overlay?: boolean;
  onOpenDetails?: (task: Task) => void;
}

function TaskCardInner({ task, overlay = false, onOpenDetails }: TaskCardProps) {
  const handleClick = () => {
    if (!overlay) onOpenDetails?.(task);
  };
  const { t } = useI18n();
  const sortable = !overlay
    ? useSortable({
        id: task.id,
        data: {
          type: 'task',
          status: task.status,
        },
      })
    : null;

  const style = !overlay
    ? {
        transform: CSS.Transform.toString(sortable?.transform ?? null),
        transition: sortable?.transition,
      }
    : undefined;

  return (
    <motion.article
      onClick={handleClick}
      ref={!overlay ? sortable?.setNodeRef : undefined}
      style={style}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: task.status === 'DONE' ? 0.5 : 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      whileHover={!overlay && task.status !== 'DONE' ? { y: -4, boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)' } : undefined}
      whileTap={!overlay && task.status !== 'DONE' ? { scale: 0.98 } : undefined}
      className={`relative group rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-soft transition ${
        task.status !== 'DONE' ? 'cursor-grab hover:border-white/10' : 'cursor-default'
      } focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/30`}
      {...(!overlay ? sortable?.attributes : {})}
      {...(!overlay ? sortable?.listeners : {})}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-primary">{task.title}</p>
          <p className="mt-2 text-sm text-muted">{task.description || t('no_description')}</p>
        </div>
        <div className="shrink-0 flex flex-col gap-2">
          <div
            className="rounded-3xl px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white/90"
            style={statusStyles[task.status].badge}
          >
            {t(statusLabelKeys[task.status])}
          </div>
          <div
            className="rounded-3xl px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white/90"
            style={priorityStyles[task.priority].badge}
          >
            {t(priorityLabelKeys[task.priority])}
          </div>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between text-xs text-muted">
        <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-3 py-1 text-slate-300">
          <LayoutList className="h-3.5 w-3.5" /> {t('order')} {task.order}
        </span>
        <span className="inline-flex items-center gap-1 text-slate-400">
          <Sparkles className="h-3.5 w-3.5" /> {t('drag_to_move')}
        </span>
      </div>
      {!overlay && sortable?.isDragging ? (
        <div className="pointer-events-none absolute inset-0 rounded-[1.75rem] bg-slate-950/60 backdrop-blur-sm" />
      ) : null}
    </motion.article>
  );
}

export const TaskCard = memo(TaskCardInner);
