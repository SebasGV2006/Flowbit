import { motion } from 'framer-motion';
import { X, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { TaskStatus } from '../types';

// Tu backend no maneja prioridad todavía; la UI usa este valor solo para no romper el formulario.
type Priority = 'low' | 'medium' | 'high';

interface Props {
  open: boolean;
  onClose: () => void;
  onCreate: (payload: { title: string; description?: string; status: TaskStatus; priority?: any; stateId?: string | null }) => Promise<void> | void;
}

const statuses: Array<{ value: TaskStatus; label: string }> = [
  { value: 'TODO', label: 'To do' },
  { value: 'IN_PROGRESS', label: 'In progress' },
  { value: 'DONE', label: 'Done' },
];

export function TaskModal({ open, onClose, onCreate }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('TODO');
  const [priority, setPriority] = useState<Priority>('medium');

  useEffect(() => {
    if (!open) {
      setTitle('');
      setDescription('');
      setStatus('TODO');
      setPriority('medium');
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
          <h3 className="text-lg font-semibold text-primary">Crear tarea</h3>
          <button onClick={onClose} className="rounded-full p-2 text-muted hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm text-primary">
            Título
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-primary outline-none placeholder:text-muted focus:border-violet-400/60"
              placeholder="Ej. Reunión de producto"
            />
          </label>

          <label className="block text-sm text-primary">
            Descripción
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-primary outline-none placeholder:text-muted focus:border-violet-400/60"
              placeholder="Detalles clave"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-primary">
              Estado
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-primary outline-none"
              >
                {statuses.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </label>

            <label className="block text-sm text-primary">
              Prioridad
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-primary outline-none"
              >
                <option value="low">Baja</option>
                <option value="medium">Media</option>
                <option value="high">Alta</option>
              </select>
            </label>
          </div>

          <div className="flex items-center justify-end gap-3">
            <button type="button" onClick={onClose} className="rounded-2xl bg-[var(--surface)] px-4 py-2 text-sm text-primary transition hover:bg-white/10">
              Cancelar
            </button>
            <button type="submit" className="inline-flex items-center gap-2 rounded-2xl bg-violet-500 px-4 py-2 text-sm font-semibold text-white">
              <Plus className="h-4 w-4" /> Crear
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
