import { api, clearAuth, getAuth, setAuth } from './apiClient';
import type { AuthUser, PersonId } from './types';

export { getAuth };

export const REGISTERABLE_USERNAMES: PersonId[] = ['aditya', 'priyanka', 'anushka'];

interface AuthResponse extends AuthUser {
  token: string;
}

export async function register(username: PersonId, password: string): Promise<AuthUser> {
  const data = await api.post<AuthResponse>('/auth/register', { username, password }, { auth: false });
  setAuth(data);
  return { username: data.username, name: data.name };
}

export async function login(username: PersonId, password: string): Promise<AuthUser> {
  const data = await api.post<AuthResponse>('/auth/login', { username, password }, { auth: false });
  setAuth(data);
  return { username: data.username, name: data.name };
}

export function logout(): void {
  clearAuth();
}
