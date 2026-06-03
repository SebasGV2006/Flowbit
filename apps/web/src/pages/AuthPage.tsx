import { useState } from 'react';
import { ArrowRight, Lock, Mail } from 'lucide-react';
import { useAuthStore } from '../hooks/useAuthStore';
import { useI18n } from '../hooks/useI18n';

const states = {
  signIn: {
    title: 'Bienvenido de nuevo',
    subtitle: 'Accede a tu cuenta para continuar en Flowbit.',
    action: 'Iniciar sesión',
    toggle: 'Crear cuenta',
  },
  signUp: {
    title: 'Comienza con Flowbit',
    subtitle: 'Regístrate para organizar tus tareas con un tablero tipo Linear.',
    action: 'Crear cuenta',
    toggle: 'Ya tengo cuenta',
  },
};

type Mode = keyof typeof states;

export function AuthPage() {
  const [mode, setMode] = useState<Mode>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { t } = useI18n();

  const { signIn, signUp, status } = useAuthStore((state) => ({
    signIn: state.signIn,
    signUp: state.signUp,
    status: state.status,
  }));

  const current = states[mode];
  const loading = status === 'loading';

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!email || !password) {
      setError(t('invalid_credentials'));
      return;
    }

    try {
      if (mode === 'signIn') {
        await signIn({ email, password });
      } else {
        await signUp({ email, password });
      }
    } catch (err) {
      setError((err as Error).message || t('error'));
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-12 sm:px-10">
      <div className="grid flex-1 gap-12 lg:grid-cols-[1.2fr_0.9fr] lg:items-center">
        <section className="surface-panel space-y-8 rounded-3xl p-10 sm:p-12">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-violet-500/10 px-4 py-2 text-sm text-violet-300 ring-1 ring-violet-500/20">
              <ArrowRight className="h-4 w-4" /> {t('app_title')}
            </span>
            <div className="space-y-3">
              <h1 className="text-4xl font-semibold tracking-tight text-primary">{mode === 'signIn' ? 'Bienvenido de nuevo' : 'Comienza'}</h1>
              <p className="max-w-xl text-sm leading-6 text-muted">{mode === 'signIn' ? 'Accede a tu cuenta para continuar.' : 'Regístrate para organizar tus tareas.'}</p>
            </div>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="grid gap-4">
              <label className="group relative block">
                <span className="text-sm text-muted">{t('email')}</span>
                <div className="mt-2 flex items-center rounded-3xl border border-surface bg-surface p-3 shadow-inner shadow-black/10 transition focus-within:border-violet-400/50">
                  <Mail className="h-4 w-4 text-slate-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    className="ml-3 w-full border-none bg-transparent text-primary outline-none placeholder:text-slate-500"
                  />
                </div>
              </label>

              <label className="group relative block">
                <span className="text-sm text-muted">{t('password')}</span>
                <div className="mt-2 flex items-center rounded-3xl border border-surface bg-surface p-3 shadow-inner shadow-black/10 transition focus-within:border-violet-400/50">
                  <Lock className="h-4 w-4 text-slate-500" />
                  <input
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="••••••••"
                    className="ml-3 w-full border-none bg-transparent text-primary outline-none placeholder:text-slate-500"
                  />
                </div>
              </label>
            </div>

            {error ? <p className="text-sm text-rose-500">{error}</p> : null}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center rounded-3xl bg-violet-500 px-5 py-3 text-sm font-semibold text-white shadow-xl shadow-violet-500/20 transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? t('loading') : (mode === 'signIn' ? t('login') : t('register'))}
            </button>

            <button
              type="button"
              onClick={() => setMode(mode === 'signIn' ? 'signUp' : 'signIn')}
              className="inline-flex w-full justify-center rounded-3xl border border-surface bg-white/5 px-5 py-3 text-sm text-slate-300 transition hover:border-violet-400/30 hover:text-white"
            >
              {mode === 'signIn' ? t('register') : t('login')}
            </button>
          </form>
        </section>

        <aside className="surface-panel space-y-6 rounded-[2rem] p-10 sm:p-12">
          <p className="text-sm uppercase tracking-[0.35em] text-muted">Experiencia</p>
          <h2 className="text-3xl font-semibold text-primary">Tablero minimal, controles orgánicos.</h2>
          <p className="text-muted">Un panel de tareas inspirado en Linear con una interfaz limpia, distinta y enfocada en resultados.</p>

          <div className="grid gap-4 text-sm text-primary sm:grid-cols-2">
            <div className="rounded-3xl border border-surface bg-surface p-4">
              <p className="font-semibold text-primary">Dark Mode</p>
              <p className="mt-2 text-muted">Contraste premium y foco visual suave.</p>
            </div>
            <div className="rounded-3xl border border-surface bg-surface p-4">
              <p className="font-semibold text-primary">Autenticación</p>
              <p className="mt-2 text-muted">JWT moderno con sesión segura y token guardado localmente.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
