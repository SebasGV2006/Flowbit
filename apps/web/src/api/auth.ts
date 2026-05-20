import { apiFetch } from './client';
import type { AuthResponse, User } from '../types';

export interface AuthInput {
  email: string;
  password: string;
}

export function register(input: AuthInput): Promise<AuthResponse> {
  return apiFetch<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function login(input: AuthInput): Promise<AuthResponse> {
  return apiFetch<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function getMe(): Promise<User> {
  return apiFetch<User>('/auth/me', {
    method: 'GET',
  });
}
