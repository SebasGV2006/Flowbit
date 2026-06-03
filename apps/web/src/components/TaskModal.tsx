import { motion } from 'framer-motion';
import { X, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { TaskPriority, TaskStatus } from '../types';
import { useI18n } from '../hooks/useI18n';

type Priority = TaskPriority;

interface Props {
  open: boolean;
  onClose: () => void;
  onCreate: (payload: { title: string; description?: string; status: TaskStatus; priority?: TaskPriority }) => Promise<void> | void;
}

export function TaskModal({ open, onClose, onCreate }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('TODO');
  const [priority, setPriority] = useState<Priority>('MEDIUM');
  const { t } = useI18n();

  useEffect(() => {
    if (!open) {
      setTitle('');
      setDescription('');
      setStatus('TODO');
      setPriority('MEDIUM');
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      await onCreate({
        title: title.trim(),
        description: description.trim() || undefined,
        status,
        priority,
      });
      onClose();
    } catch (e) {
      // No cerrar el modal si falla el guardado.
      console.error(e);
    }
  };

  if (!open) return null;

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
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-primary">{t('create_task')}</h3>
          <button onClick={onClose} className="rounded-full p-2 text-muted hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm text-primary">
            {t('task_title')}
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-primary outline-none placeholder:text-muted focus:border-violet-400/60"
              placeholder={t('task_title')}
            />
          </label>

          <label className="block text-sm text-primary">
            {t('description')}
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-primary outline-none placeholder:text-muted focus:border-violet-400/60"
              placeholder={t('description')}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-primary">
              {t('status')}
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-primary outline-none"
              >
                <option value="TODO">{t('todo')}</option>
                <option value="IN_PROGRESS">{t('in_progress')}</option>
                <option value="DONE">{t('done')}</option>
              </select>
            </label>

            <label className="block text-sm text-primary">
              {t('priority')}
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-primary outline-none"
              >
                <option value="LOW">{t('low')}</option>
                <option value="MEDIUM">{t('medium')}</option>
                <option value="HIGH">{t('high')}</option>
              </select>
            </label>
          </div>

          <div className="flex items-center justify-end gap-3">
            <button type="button" onClick={onClose} className="rounded-2xl bg-[var(--surface)] px-4 py-2 text-sm text-primary transition hover:bg-white/10">
              {t('cancel')}
            </button>
            <button type="submit" className="inline-flex items-center gap-2 rounded-2xl bg-violet-500 px-4 py-2 text-sm font-semibold text-white">
              <Plus className="h-4 w-4" /> {t('create_task')}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
