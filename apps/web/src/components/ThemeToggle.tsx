import { Laptop, Moon, Sun } from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import { useTheme, Theme } from '../hooks/useTheme';

const options: Array<{ value: Theme; icon: typeof Sun; label: string }> = [
  { value: 'light', icon: Sun, label: 'Claro' },
  { value: 'system', icon: Laptop, label: 'Sistema' },
  { value: 'dark', icon: Moon, label: 'Oscuro' },
];

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1">
      {options.map((option) => {
        const Icon = option.icon;
        const active = theme === option.value;

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setTheme(option.value)}
            className={twMerge(
              'inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-300 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/50',
              active ? 'bg-violet-500 text-white shadow-lg shadow-violet-500/20' : 'hover:bg-white/10 hover:text-white',
            )}
            aria-label={`Cambiar a ${option.label}`}
            aria-pressed={active}
          >
            <Icon className="h-4 w-4" />
          </button>
        );
      })}
    </div>
  );
}
