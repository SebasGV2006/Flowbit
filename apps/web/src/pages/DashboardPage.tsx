import { DndContext, DragEndEvent, DragStartEvent, PointerSensor, closestCorners, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LogOut, Plus, Sparkles } from 'lucide-react';
import { createTask, fetchTasks, reorderTasks, updateTask } from '../api/tasks';
import { useAuthStore } from '../hooks/useAuthStore';
import { EmptyState } from '../components/EmptyState';
import { KanbanColumn } from '../components/KanbanColumn';
import { TaskModal } from '../components/TaskModal';
import { ThemeToggle } from '../components/ThemeToggle';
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
  const { user, signOut } = useAuthStore((state) => ({
    user: state.user,
    signOut: state.signOut,
  }));

  const queryClient = useQueryClient();
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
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
    mutationFn: createTask,
    onMutate: async (newTask) => {
      await queryClient.cancelQueries({ queryKey: ['tasks'] });
      const previous = queryClient.getQueryData<Task[]>(['tasks']);
      const temp = {
        id: `temp-${Date.now()}`,
        title: newTask.title,
        description: newTask.description,
        status: 'TODO' as const,
        order: previous ? previous.length : 0,
      } as Task;
      queryClient.setQueryData<Task[] | undefined>(['tasks'], (old = []) => [temp, ...old]);
      return { previous };
    },
    onError: (_err, _newTask, context: any) => {
      if (context?.previous) queryClient.setQueryData(['tasks'], context.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  });

  const reorderMutation = useMutation<Task[], Error, ReorderTaskInput>({
    mutationFn: reorderTasks,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  });

  const grouped = useMemo(() => groupTasks(tasks), [tasks]);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 10 } }));

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newTitle.trim()) return;
    await createMutation.mutateAsync({ title: newTitle.trim(), description: newDescription.trim() || undefined });
    setNewTitle('');
    setNewDescription('');
  };

  const handleCreateFromModal = async ({ title, description, status }: { title: string; description?: string; status: TaskStatus }) => {
    // Create and then set status if needed
    await createMutation.mutateAsync({ title, description });
    // If backend supports setting status at creation, prefer that; otherwise update after create
    // We'll optimistically rely on invalidation in onSettled
  };

  const handleDragStart = ({ active }: DragStartEvent) => {
    setActiveId(active.id as string);
  };

  const handleDragEnd = async ({ active, over }: DragEndEvent) => {
    setActiveId(null);
    if (!over || active.id === over.id) return;

    const activeTask = tasks.find((task) => task.id === active.id);
    if (!activeTask) return;

    const overTask = tasks.find((task) => task.id === over.id);
    const overColumn = over.data.current?.status as TaskStatus | undefined;

    if (overColumn && overColumn !== activeTask.status) {
      const targetTasks = grouped[overColumn];
      const updates = targetTasks
        .map((task, index) => ({ id: task.id, order: index }))
        .concat({ id: activeTask.id, order: targetTasks.length });

      await reorderMutation.mutateAsync(updates);
      await updateTask(activeTask.id, { status: overColumn, order: targetTasks.length });
      return;
    }

    if (overTask && overTask.status === activeTask.status) {
      const sameGroup = grouped[activeTask.status];
      const oldIndex = sameGroup.findIndex((task) => task.id === activeTask.id);
      const newIndex = sameGroup.findIndex((task) => task.id === overTask.id);
      const nextOrder = arrayMove(sameGroup, oldIndex, newIndex).map((task, index) => ({ id: task.id, order: index }));
      await reorderMutation.mutateAsync(nextOrder);
    }
  };

  return (
    <main className="mx-auto min-h-screen max-w-[1600px] px-6 py-8 sm:px-10">
      <header className="mb-8 flex flex-col gap-6 rounded-[2rem] border border-white/10 bg-slate-950/75 p-8 shadow-soft backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-violet-500/10 px-4 py-2 text-xs uppercase tracking-[0.32em] text-violet-300">
            Dashboard Flowbit
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl font-semibold tracking-tight text-white">Tus tareas organizadas.</h1>
            <p className="max-w-2xl text-slate-400">Arrastra tareas entre columnas, controla el progreso y mantén una vista limpia y profesional.</p>
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-[1.5rem] border border-white/10 bg-slate-950/80 px-5 py-4 shadow-lg shadow-black/10 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-[0.32em] text-slate-500">Usuario</p>
            <p className="font-medium text-white">{user?.email ?? 'Desconocido'}</p>
          </div>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-2 rounded-3xl bg-white/5 px-4 py-3 text-sm text-slate-200 transition hover:bg-white/10"
          >
            <LogOut className="h-4 w-4" /> Salir
          </button>
        </div>
      </header>

      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-6 rounded-[2rem] border border-white/10 bg-slate-950/80 p-6 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.32em] text-slate-500">Nueva tarea</p>
              <h2 className="text-2xl font-semibold text-white">Crea un trabajo rápido y arrástralo.</h2>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/5 px-4 py-2 text-sm text-slate-300">
              <Sparkles className="h-4 w-4 text-violet-300" /> Flujo suave
            </div>
          </div>

          <div className="space-y-4 rounded-[1.75rem] border border-white/10 bg-slate-950/90 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-300">Crea una tarea rápida</p>
                <p className="text-xs text-slate-400">Usa el botón + para abrir el modal moderno</p>
              </div>
              <div className="flex items-center gap-3">
                <ThemeToggle />
                <button onClick={() => setIsCreateOpen(true)} className="inline-flex items-center gap-2 rounded-3xl bg-violet-500 px-4 py-2 text-sm font-semibold text-white">
                  <Plus className="h-4 w-4" /> Nueva tarea
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-[1.75rem] border border-white/10 bg-slate-950/90 p-5">
            <p className="text-sm text-slate-400">Consejo</p>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              Mueve tareas entre columnas para actualizar su estado. Las tareas completadas tienen un aspecto más tenue y tachado para indicar progreso logrado.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-[2rem] border border-white/10 bg-slate-950/80 p-6 shadow-soft">
            <div className="grid gap-3 sm:grid-cols-3">
              {['TODO', 'En progreso', 'Hecho'].map((label) => (
                <div key={label} className="rounded-3xl border border-white/5 bg-white/5 px-4 py-5 text-center">
                  <p className="text-xs uppercase tracking-[0.32em] text-slate-500">{label}</p>
                  <p className="mt-3 text-3xl font-semibold text-white">
                    {label === 'TODO' ? grouped.TODO.length : label === 'En progreso' ? grouped.IN_PROGRESS.length : grouped.DONE.length}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-slate-950/80 p-6 shadow-soft">
            <p className="text-sm uppercase tracking-[0.32em] text-slate-500">Feedback rápido</p>
            <p className="mt-3 text-slate-300">El tablero está diseñado para mantener un flujo de trabajo estable y una experiencia minimalista con foco en resultados.</p>
          </div>
        </div>
      </section>

      <TaskModal open={isCreateOpen} onClose={() => setIsCreateOpen(false)} onCreate={handleCreateFromModal} />

      <section className="mt-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.32em] text-slate-500">Tablero Kanban</p>
            <h2 className="text-3xl font-semibold text-white">Arrastra y ordena tu trabajo</h2>
          </div>
          {isError ? (
            <span className="rounded-full bg-rose-500/10 px-4 py-2 text-sm text-rose-300">Error cargando tareas</span>
          ) : null}
        </div>

        <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div className="grid gap-6 xl:grid-cols-3">
            {columns.map((column) => (
              <KanbanColumn key={column.status} status={column.status} title={column.title} tasks={grouped[column.status]} />
            ))}
          </div>
        </DndContext>
      </section>

    </main>
  );
}
