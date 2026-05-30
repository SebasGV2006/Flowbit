import {
  DndContext,
  DragEndEvent,
  DragStartEvent,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { SortableContext, arrayMove, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Sparkles } from 'lucide-react';
import { createTask, fetchTasks, reorderTasks, updateTask } from '../api/tasks';
import { useAuthStore } from '../hooks/useAuthStore';
import { AppHeader } from '../components/AppHeader';
import { EmptyState } from '../components/EmptyState';
import { KanbanColumn } from '../components/KanbanColumn';
import { TaskModal } from '../components/TaskModal';
import { TaskDetailsModal } from '../components/TaskDetailsModal';
import type { Task, TaskStatus } from '../types';

const columns: Array<{ status: TaskStatus; title: string }> = [
  { status: 'TODO', title: 'Por hacer' },
  { status: 'IN_PROGRESS', title: 'En progreso' },
  { status: 'DONE', title: 'Completado' },
];

function groupTasks(tasks: Task[]) {
  return columns.reduce((acc, column) => {
    acc[column.status] = tasks
      .filter((task) => task.status === column.status)
      .sort((a, b) => a.order - b.order);
    return acc;
  }, {} as Record<TaskStatus, Task[]>);
}

export function DashboardPage() {
  const [taskDetails, setTaskDetails] = useState<Task | null>(null);

  const openTaskDetails = (task: Task) => {
    setTaskDetails(task);
  };

  const closeTaskDetails = () => {
    setTaskDetails(null);
  };
  const { user, signOut } = useAuthStore((state) => ({
    user: state.user,
    signOut: state.signOut,
  }));

  const queryClient = useQueryClient();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const { data: tasks = [], isLoading, isError } = useQuery<Task[]>({
    queryKey: ['tasks'],
    queryFn: fetchTasks,
    staleTime: 1000 * 60,
  });

  type CreateTaskInput = Parameters<typeof createTask>[0];
  type ReorderTaskInput = Parameters<typeof reorderTasks>[0];

  const createMutation = useMutation<Task, Error, CreateTaskInput>({
    retry: false,
    mutationFn: createTask,
    onMutate: async (newTask) => {
      await queryClient.cancelQueries({ queryKey: ['tasks'] });
      const previous = queryClient.getQueryData<Task[]>(['tasks']);
      const temp: Task = {
        id: `temp-${Date.now()}`,
        title: newTask.title,
        description: newTask.description,
        status: 'TODO',
        order: previous ? previous.length : 0,
      };
      queryClient.setQueryData<Task[] | undefined>(['tasks'], (old = []) => {
        const current = old ?? [];
        // Evita duplicar temp si reintenta por alguna razón
        if (current.some((t) => t.id === temp.id)) return current;
        return [temp, ...current];
      });
      return { previous };
    },
    onError: (err, _newTask, context: any) => {
      if (context?.previous) queryClient.setQueryData(['tasks'], context.previous);
      // Log para saber el fallo real (p.ej. 401/500)
      console.error('Create task failed:', err);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  });

  const reorderMutation = useMutation<Task[], Error, ReorderTaskInput>({
    mutationFn: reorderTasks,
    onMutate: async (updates) => {
      await queryClient.cancelQueries({ queryKey: ['tasks'] });
      const previous = queryClient.getQueryData<Task[]>(['tasks']);
      if (previous) {
        const next = previous.map((task) => {
          const update = updates.find((item) => item.id === task.id);
          return update ? { ...task, order: update.order } : task;
        });
        queryClient.setQueryData(['tasks'], next);
      }
      return { previous };
    },
    onError: (_err, _updates, context: any) => {
      if (context?.previous) queryClient.setQueryData(['tasks'], context.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  });

  const grouped = useMemo(() => groupTasks(tasks), [tasks]);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 10 } }));

  const handleCreateFromModal = async (payload: { title: string; description?: string; status: TaskStatus; priority?: any }) => {
    // prioridad (priority) no existe en el backend ahora; solo enviamos lo soportado.
    // createTask soporta title/description (el backend ya no acepta priority).
    // status no se envía porque tu createTask() actual tipa el body sin status.
    await createMutation.mutateAsync({
      title: payload.title,
      description: payload.description,
    } as any);
  };

  const handleDragStart = ({ active }: DragStartEvent) => {
    setActiveId(active.id as string);
  };

  const handleDragEnd = async ({ active, over }: DragEndEvent) => {
    setActiveId(null);
    if (!over || active.id === over.id) return;

    const activeTask = tasks.find((task) => task.id === active.id);
    if (!activeTask) return;

    const overType = over.data.current?.type as string | undefined;
    const overStatus = over.data.current?.status as TaskStatus | undefined;
    const overTask = overType === 'task' ? tasks.find((task) => task.id === over.id) : undefined;

    if (overStatus && overStatus !== activeTask.status) {
      const targetTasks = grouped[overStatus];
      const updates = targetTasks
        .map((task, index) => ({ id: task.id, order: index }))
        .concat({ id: activeTask.id, order: targetTasks.length });

      await updateTask(activeTask.id, { status: overStatus, order: targetTasks.length });
      await reorderMutation.mutateAsync(updates);
      return;
    }

    if (overTask && overTask.status === activeTask.status) {
      const sameGroup = grouped[activeTask.status];
      const oldIndex = sameGroup.findIndex((task) => task.id === activeTask.id);
      const newIndex = sameGroup.findIndex((task) => task.id === overTask.id);
      if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return;
      const nextOrder = arrayMove(sameGroup, oldIndex, newIndex).map((task, index) => ({ id: task.id, order: index }));
      await reorderMutation.mutateAsync(nextOrder);
    }
  };

  const hasTasks = tasks.length > 0;

  return (
    <main className="mx-auto min-h-screen max-w-[1600px] px-6 py-6 sm:px-10">
      <AppHeader userEmail={user?.email} onCreate={() => setIsCreateOpen(true)} onSignOut={signOut} />

      <section className="mt-6 grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="surface-panel rounded-[2rem] p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.32em] text-muted">Bienvenido de nuevo</p>
              <h1 className="mt-3 text-4xl font-semibold text-primary">Tus tareas organizadas.</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
                Arrastra tareas entre columnas, controla el progreso y mantén una vista limpia y profesional.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="inline-flex items-center gap-2 rounded-full bg-violet-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:bg-violet-400"
            >
              <Sparkles className="h-4 w-4" /> Crear tarea
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="surface-panel rounded-[2rem] p-6">
            <div className="grid gap-4 sm:grid-cols-3">
              {columns.map((column) => (
                <div key={column.status} className="rounded-3xl border border-[var(--border)] bg-[var(--surface-strong)] p-4 text-center">
                  <p className="text-xs uppercase tracking-[0.32em] text-muted">{column.title}</p>
                  <p className="mt-3 text-3xl font-semibold text-primary">{grouped[column.status].length}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="surface-panel rounded-[2rem] p-6">
            <p className="text-sm uppercase tracking-[0.32em] text-muted">Feedback rápido</p>
            <p className="mt-3 text-sm leading-6 text-muted">
              El tablero está diseñado para mantener un flujo de trabajo estable y una experiencia minimalista con foco en resultados.
            </p>
          </div>
        </div>
      </section>

      <TaskModal open={isCreateOpen} onClose={() => setIsCreateOpen(false)} onCreate={handleCreateFromModal} />
      <TaskDetailsModal open={!!taskDetails} task={taskDetails} onClose={closeTaskDetails} />

      <section className="mt-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.32em] text-muted">Tablero Kanban</p>
            <h2 className="text-3xl font-semibold text-primary">Arrastra y ordena tu trabajo</h2>
          </div>
          {isError ? (
            <span className="rounded-full bg-rose-500/10 px-4 py-2 text-sm text-rose-300">Error cargando tareas</span>
          ) : null}
        </div>

        {isLoading ? (
          <div className="grid gap-6 xl:grid-cols-3">
            {[1, 2, 3].map((index) => (
              <div key={index} className="surface-panel animate-pulse rounded-[2rem] p-6">&nbsp;</div>
            ))}
          </div>
        ) : !hasTasks ? (
          <EmptyState title="Tu tablero está vacío" description="Crea tu primera tarea y comienza a moverla entre columnas." />
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
            <div className="grid gap-6 xl:grid-cols-3">
              {columns.map((column) => (
                <KanbanColumn
                  key={column.status}
                  status={column.status}
                  title={column.title}
                  tasks={grouped[column.status]}
                  onOpenDetails={openTaskDetails}

                />
              ))}
            </div>
          </DndContext>
        )}
      </section>
    </main>
  );
}
