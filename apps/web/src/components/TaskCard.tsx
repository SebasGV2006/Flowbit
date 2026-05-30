import { CSS } from '@dnd-kit/utilities';
import { useSortable } from '@dnd-kit/sortable';
import { memo } from 'react';
import { motion } from 'framer-motion';
import { LayoutList, Sparkles } from 'lucide-react';
import type { Task } from '../types';
import { statusStyles } from './statusStyles';

interface TaskCardProps {
  task: Task;
  overlay?: boolean;
  onOpenDetails?: (task: Task) => void;
}

function TaskCardInner({ task, overlay = false, onOpenDetails }: TaskCardProps) {
  const handleClick = () => {
    if (!overlay) onOpenDetails?.(task);
  };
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
      animate={{ opacity: 1, y: 0 }}
      whileHover={!overlay ? { y: -2 } : undefined}
      whileTap={!overlay ? { scale: 0.98 } : undefined}
      className="relative group cursor-grab rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/30"
      {...(!overlay ? sortable?.attributes : {})}
      {...(!overlay ? sortable?.listeners : {})}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-primary">{task.title}</p>
          <p className="mt-2 text-sm leading-6 text-muted">{task.description || 'Sin descripción'}</p>
        </div>
        <div
          className="shrink-0 rounded-3xl px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white/90"
          style={statusStyles[task.status].badge}
        >
          {task.status.replace('_', ' ')}
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between text-xs text-muted">
        <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-3 py-1 text-slate-300">
          <LayoutList className="h-3.5 w-3.5" /> Orden {task.order}
        </span>
        <span className="inline-flex items-center gap-1 text-slate-400">
          <Sparkles className="h-3.5 w-3.5" /> arrastra para mover
        </span>
      </div>
      {!overlay && sortable?.isDragging ? (
        <div className="pointer-events-none absolute inset-0 rounded-[1.75rem] bg-slate-950/80" />
      ) : null}
    </motion.article>
  );
}

export const TaskCard = memo(TaskCardInner);
