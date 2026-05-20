import { CSS } from '@dnd-kit/utilities';
import { useSortable } from '@dnd-kit/sortable';
import { memo } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, LayoutList, Sparkles } from 'lucide-react';
import type { Task } from '../types';
import { statusStyles } from './statusStyles';

interface TaskCardProps {
  task: Task;
}

function TaskCardInner({ task }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: {
      type: 'task',
      status: task.status,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <motion.article
      ref={setNodeRef}
      style={style}
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="group rounded-[1.75rem] border border-white/10 bg-slate-950/90 p-5 shadow-xl shadow-black/20"
      {...attributes}
      {...listeners}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-200">{task.title}</p>
          <p className="mt-2 text-sm leading-6 text-slate-400">{task.description || 'Sin descripción'}</p>
        </div>
        <div className="shrink-0 rounded-3xl px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white/90" style={statusStyles[task.status].badge}>
          {task.status.replace('_', ' ')}
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
        <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-3 py-1 text-slate-300">
          <LayoutList className="h-3.5 w-3.5" /> Orden {task.order}
        </span>
        <span className="inline-flex items-center gap-1 text-slate-400">
          <Sparkles className="h-3.5 w-3.5" /> arrastra para mover
        </span>
      </div>
      {isDragging ? (
        <div className="pointer-events-none absolute inset-0 rounded-[1.75rem] bg-slate-950/80" />
      ) : null}
    </motion.article>
  );
}

export const TaskCard = memo(TaskCardInner);
