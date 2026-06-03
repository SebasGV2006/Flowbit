import type { TaskPriority } from '../types';

interface PriorityStyle {
  badge: { backgroundColor: string; color: string };
  dot: string;
}

export const priorityStyles: Record<TaskPriority, PriorityStyle> = {
  LOW: {
    badge: { backgroundColor: '#065f46', color: '#d1fae5' },
    dot: 'bg-green-600',
  },
  MEDIUM: {
    badge: { backgroundColor: '#92400e', color: '#fef3c7' },
    dot: 'bg-yellow-600',
  },
  HIGH: {
    badge: { backgroundColor: '#7c2d12', color: '#fed7aa' },
    dot: 'bg-orange-600',
  },
};
