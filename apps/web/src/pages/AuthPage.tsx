import { useState } from 'react';
import { ArrowRight, Lock, Mail } from 'lucide-react';
import { useAuthStore } from '../hooks/useAuthStore';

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
      setError('Completa ambos campos.');
      return;
    }

    try {
      if (mode === 'signIn') {
        await signIn({ email, password });
      } else {
        await signUp({ email, password });
      }
    } catch (err) {
      setError((err as Error).message || 'Error desconocido.');
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-12 sm:px-10">
      <div className="grid flex-1 gap-12 lg:grid-cols-[1.2fr_0.9fr] lg:items-center">
        <section className="space-y-8 rounded-3xl border border-white/10 bg-white/5 p-10 shadow-soft backdrop-blur-xl sm:p-12">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-violet-500/10 px-4 py-2 text-sm text-violet-300 ring-1 ring-violet-500/20">
              <ArrowRight className="h-4 w-4" /> Lista de prioridades
            </span>
            <div className="space-y-3">
              <h1 className="text-4xl font-semibold tracking-tight text-white">{current.title}</h1>
              <p className="max-w-xl text-sm leading-6 text-slate-300">{current.subtitle}</p>
            </div>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="grid gap-4">
              <label className="group relative block">
                <span className="text-sm text-slate-400">Correo electrónico</span>
                <div className="mt-2 flex items-center rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 shadow-inner shadow-black/10 transition focus-within:border-violet-400/50">
                  <Mail className="h-4 w-4 text-slate-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="tu@correo.com"
                    className="ml-3 w-full border-none bg-transparent text-white outline-none placeholder:text-slate-500"
                  />
                </div>
              </label>

              <label className="group relative block">
                <span className="text-sm text-slate-400">Contraseña</span>
                <div className="mt-2 flex items-center rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 shadow-inner shadow-black/10 transition focus-within:border-violet-400/50">
                  <Lock className="h-4 w-4 text-slate-500" />
                  <input
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="••••••••"
                    className="ml-3 w-full border-none bg-transparent text-white outline-none placeholder:text-slate-500"
                  />
                </div>
              </label>
            </div>

            {error ? <p className="text-sm text-rose-300">{error}</p> : null}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center rounded-3xl bg-violet-500 px-5 py-3 text-sm font-semibold text-white shadow-xl shadow-violet-500/20 transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? 'Procesando...' : current.action}
            </button>

            <button
              type="button"
              onClick={() => setMode(mode === 'signIn' ? 'signUp' : 'signIn')}
              className="inline-flex w-full justify-center rounded-3xl border border-white/10 bg-white/5 px-5 py-3 text-sm text-slate-300 transition hover:border-violet-400/30 hover:text-white"
            >
              {current.toggle}
            </button>
          </form>
        </section>

        <aside className="space-y-6 rounded-[2rem] border border-white/10 bg-slate-950/70 p-10 shadow-soft backdrop-blur-xl sm:p-12">
          <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Experiencia</p>
          <h2 className="text-3xl font-semibold text-white">Tablero minimal, controles orgánicos.</h2>
          <p className="text-slate-400">Un panel de tareas inspirado en Linear con una interfaz limpia, distinta y enfocada en resultados.</p>

          <div className="grid gap-4 text-sm text-slate-300 sm:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
              <p className="font-semibold text-white">Dark Mode</p>
              <p className="mt-2 text-slate-400">Contraste premium y foco visual suave.</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
              <p className="font-semibold text-white">Autenticación</p>
              <p className="mt-2 text-slate-400">JWT moderno con sesión segura y token guardado localmente.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
