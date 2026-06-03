import { apiFetch } from './client';
import type { Task } from '../types';

export function fetchTasks(): Promise<Task[]> {
  return apiFetch<Task[]>('/tasks', {
    method: 'GET',
  });
}

export function createTask(data: { title: string; description?: string; status?: Task['status']; priority?: Task['priority'] }): Promise<Task> {
  return apiFetch<Task>('/tasks', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateTask(id: string, payload: Partial<Omit<Task, 'id'>>): Promise<Task> {
  return apiFetch<Task>(`/tasks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function reorderTasks(items: Array<{ id: string; order: number }>): Promise<Task[]> {
  return apiFetch<Task[]>('/tasks/order', {
    method: 'PATCH',
    body: JSON.stringify({ items }),
  });
}
