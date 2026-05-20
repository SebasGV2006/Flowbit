import { create } from 'zustand';
import type { AuthInput, AuthResponse, User } from '../types';
import { getMe, login as doLogin, register as doRegister } from '../api/auth';

interface AuthState {
  user: User | null;
  token: string | null;
  status: 'idle' | 'loading' | 'authenticated' | 'failed';
  error: string | null;
  isAuthenticated: boolean;
  initialize: () => Promise<void>;
  signIn: (input: AuthInput) => Promise<void>;
  signUp: (input: AuthInput) => Promise<void>;
  signOut: () => void;
}

const AUTH_TOKEN_KEY = 'flowbit_access_token';
const AUTH_USER_KEY = 'flowbit_user';

function saveAuth(token: string, user: User) {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
}

function clearAuth() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem(AUTH_TOKEN_KEY),
  status: 'idle',
  error: null,
  isAuthenticated: false,
  initialize: async () => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!token) {
      set({ user: null, token: null, isAuthenticated: false });
      return;
    }

    set({ status: 'loading', error: null });

    try {
      const user = await getMe();
      set({ user, token, status: 'authenticated', isAuthenticated: true });
    } catch (error) {
      clearAuth();
      set({ user: null, token: null, status: 'failed', isAuthenticated: false, error: 'Sesión expirada. Inicia de nuevo.' });
    }
  },
  signIn: async (input) => {
    set({ status: 'loading', error: null });
    const data = await doLogin(input);
    saveAuth(data.accessToken, data.user);
    set({ user: data.user, token: data.accessToken, status: 'authenticated', isAuthenticated: true });
  },
  signUp: async (input) => {
    set({ status: 'loading', error: null });
    const data = await doRegister(input);
    saveAuth(data.accessToken, data.user);
    set({ user: data.user, token: data.accessToken, status: 'authenticated', isAuthenticated: true });
  },
  signOut: () => {
    clearAuth();
    set({ user: null, token: null, status: 'idle', isAuthenticated: false });
  },
}));
