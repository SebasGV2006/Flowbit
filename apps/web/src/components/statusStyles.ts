import type { TaskStatus } from '../types';

interface StatusStyle {
  badge: { backgroundColor: string; color: string };
}

export const statusStyles: Record<TaskStatus, StatusStyle> = {
  TODO: {
    badge: { backgroundColor: '#334155', color: '#cbd5e1' },
  },
  IN_PROGRESS: {
    badge: { backgroundColor: '#4338ca', color: '#e0e7ff' },
  },
  DONE: {
    badge: { backgroundColor: '#0f766e', color: '#d1fae5' },
  },
};
