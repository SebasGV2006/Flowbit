import type { TaskStatus } from '../types';

interface StatusStyle {
  label: string;
  badge: { backgroundColor: string; color: string };
}

export const statusStyles: Record<TaskStatus, StatusStyle> = {
  TODO: {
    label: 'Pendiente',
    badge: { backgroundColor: '#334155', color: '#cbd5e1' },
  },
  IN_PROGRESS: {
    label: 'En progreso',
    badge: { backgroundColor: '#4338ca', color: '#e0e7ff' },
  },
  DONE: {
    label: 'Completado',
    badge: { backgroundColor: '#0f766e', color: '#d1fae5' },
  },
};
