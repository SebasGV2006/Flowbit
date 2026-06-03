import { useState } from 'react';
import { ChevronDown, LogOut, Plus } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';
import { ThemeToggle } from './ThemeToggle';

interface AppHeaderProps {
  userEmail?: string;
  onCreate: () => void;
  onSignOut: () => void;
}

export function AppHeader({ userEmail, onCreate, onSignOut }: AppHeaderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { t, currentLanguage, changeLanguage } = useI18n();
  const initials = userEmail?.trim().split('@')[0].slice(0, 2).toUpperCase() || 'FL';

  return (
    <header className="surface-panel sticky top-0 z-40 border-b border-[var(--border)]">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-6 py-4 sm:px-10">
        <div className="flex flex-1 items-center gap-4">
          <div className="inline-flex items-center gap-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm font-semibold text-primary shadow-sm shadow-black/5">
            <span className="h-9 w-9 rounded-2xl bg-violet-500/15 text-violet-600 ring-1 ring-violet-500/25 flex items-center justify-center text-sm font-semibold">
              F
            </span>
            <span>Flowbit</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            className="inline-flex items-center rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm text-primary transition hover:bg-white/10"
            onClick={() => changeLanguage(currentLanguage === 'en' ? 'es' : 'en')}
            aria-label={t('language')}
          >
            {currentLanguage === 'en' ? 'ES' : 'EN'}
          </button>
          <ThemeToggle />

          <div className="relative">
            <button
              type="button"
              className="inline-flex items-center gap-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm text-primary transition hover:bg-white/10"
              onClick={() => setIsOpen((value) => !value)}
              aria-expanded={isOpen}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-2xl bg-violet-500/15 text-sm font-semibold text-violet-600">
                {initials}
              </span>
              <span className="text-left leading-none">
                <span className="block text-xs text-muted">{t('auth')}</span>
                <span className="block text-sm font-semibold text-primary">{userEmail ?? t('loading')}</span>
              </span>
              <ChevronDown className="h-4 w-4 text-muted" />
            </button>

            {isOpen ? (
              <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface-strong)] shadow-xl shadow-black/10">
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    onSignOut();
                  }}
                  className="flex w-full items-center gap-2 px-4 py-3 text-sm text-primary transition hover:bg-white/10"
                >
                  <LogOut className="h-4 w-4" /> {t('logout')}
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
