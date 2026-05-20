import { Sparkles } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="rounded-[2rem] border border-white/10 bg-slate-950/80 p-9 text-center text-slate-400 shadow-soft">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-violet-500/10 text-violet-300">
        <Sparkles className="h-6 w-6" />
      </div>
      <h3 className="mt-6 text-lg font-semibold text-white">{title}</h3>
      <p className="mt-3 text-sm leading-6 text-slate-400">{description}</p>
    </div>
  );
}
