import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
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

type Props = {
  open: boolean;
  task: Task | null;
  onClose: () => void;
};

export function TaskDetailsModal({ open, task, onClose }: Props) {
  const [isOpen, setIsOpen] = useState(open);
  const { t } = useI18n();

  useEffect(() => {
    setIsOpen(open);
  }, [open]);

  useEffect(() => {
    if (!open) {
      // noop, but keeps state in sync for potential future extensions
      setIsOpen(false);
    }
  }, [open]);

  const statusBadgeStyle = useMemo(() => {
    if (!task) return undefined;
    return statusStyles[task.status].badge;
  }, [task]);

  if (!open || !task) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />

      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        className="relative mx-4 mb-8 w-full max-w-2xl rounded-2xl border border-[var(--border)] bg-[var(--surface-strong)] p-6 shadow-xl"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-semibold text-primary">{task.title}</h3>
            <div className="mt-2 inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white/90" style={statusBadgeStyle}>
              {task.status.replace('_', ' ')}
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-muted hover:bg-white/10"
            aria-label={t('close')}
            type="button"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-sm uppercase tracking-[0.22em] text-muted">{t('description')}</p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted">
              {task.description || t('no_description')}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/5 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-muted">{t('status')}</p>
              <p 
                className="mt-2 inline-flex rounded-full px-2 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white/90"
                style={statusStyles[task.status].badge}
              >
                {t(statusLabelKeys[task.status])}
              </p>
            </div>

            <div className="rounded-2xl border border-white/5 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-muted">{t('priority')}</p>
              <p 
                className="mt-2 inline-flex rounded-full px-2 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white/90"
                style={priorityStyles[task.priority].badge}
              >
                {t(priorityLabelKeys[task.priority])}
              </p>
            </div>

            <div className="rounded-2xl border border-white/5 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-muted">{t('order')}</p>
              <p className="mt-2 text-sm font-semibold text-primary">{task.order}</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

