import { Moon, Sun, Laptop } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="inline-flex items-center gap-2 rounded-3xl bg-white/5 px-3 py-2">
      <button onClick={() => setTheme('light')} className={`px-2 py-1 text-sm ${theme === 'light' ? 'font-semibold text-white' : 'text-slate-300'}`}>
        <Sun className="inline-block h-4 w-4" />
      </button>
      <button onClick={() => setTheme('system')} className={`px-2 py-1 text-sm ${theme === 'system' ? 'font-semibold text-white' : 'text-slate-300'}`}>
        <Laptop className="inline-block h-4 w-4" />
      </button>
      <button onClick={() => setTheme('dark')} className={`px-2 py-1 text-sm ${theme === 'dark' ? 'font-semibold text-white' : 'text-slate-300'}`}>
        <Moon className="inline-block h-4 w-4" />
      </button>
    </div>
  );
}
