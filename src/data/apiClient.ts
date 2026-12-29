import type { AuthUser } from './types';

const DEFAULT_BASE_URL = 'https://aditya-universal-backend.onrender.com/api/v1/study-sync';

// Vite inlines import.meta.env.VITE_API_URL at build time; falls back to the
// production backend so Vercel needs no extra configuration.
const BASE_URL = import.meta.env.VITE_API_URL || DEFAULT_BASE_URL;

const AUTH_KEY = 'studysync:auth:v1';

interface StoredAuth extends AuthUser {
  token: string;
}

export class ApiError extends Error {
  code: string;
  status: number;
  constructor(code: string, message: string, status = 0) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

let hooks = {
  onUnauthorized: () => {},
  onWakingChange: (_waking: boolean) => {},
};

export function configureApiClient(h: Partial<typeof hooks>) {
  hooks = { ...hooks, ...h };
}

let cachedAuth: StoredAuth | null | undefined;

function readAuth(): StoredAuth | null {
  if (cachedAuth !== undefined) return cachedAuth;
  if (typeof window === 'undefined') return (cachedAuth = null);
  try {
    const raw = window.localStorage.getItem(AUTH_KEY);
    cachedAuth = raw ? (JSON.parse(raw) as StoredAuth) : null;
  } catch {
    cachedAuth = null;
  }
  return cachedAuth;
}

export function getAuth(): AuthUser | null {
  const auth = readAuth();
  return auth ? { username: auth.username, name: auth.name } : null;
}

export function setAuth(auth: StoredAuth) {
  cachedAuth = auth;
  try {
    window.localStorage.setItem(AUTH_KEY, JSON.stringify(auth));
  } catch {
    // ignore storage failures
  }
  // Best-effort: ask the browser not to evict this site's storage under pressure, so a
  // login (meant to last until the person logs out) survives as long as possible.
  navigator.storage?.persist?.().catch(() => {});
}

export function clearAuth() {
  cachedAuth = null;
  try {
    window.localStorage.removeItem(AUTH_KEY);
  } catch {
    // ignore storage failures
  }
}

let pending = 0;
let wakeTimer: ReturnType<typeof setTimeout> | undefined;

function beginRequest() {
  pending++;
  if (pending === 1) {
    wakeTimer = setTimeout(() => hooks.onWakingChange(true), 3500);
  }
}

function endRequest() {
  pending--;
  if (pending <= 0) {
    pending = 0;
    clearTimeout(wakeTimer);
    hooks.onWakingChange(false);
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  auth?: boolean;
}

async function request<T>(path: string, { method = 'GET', body, auth = true }: RequestOptions = {}): Promise<T> {
  beginRequest();
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (auth) {
      const stored = readAuth();
      if (stored) headers.Authorization = `Bearer ${stored.token}`;
    }

    let res: Response;
    try {
      res = await fetch(`${BASE_URL}${path}`, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch {
      throw new ApiError('NETWORK_ERROR', 'Could not reach the server. Check your connection and try again.');
    }

    if (res.status === 204) return undefined as T;

    const json = await res.json().catch(() => null);

    if (res.status === 401) {
      clearAuth();
      hooks.onUnauthorized();
    }

    if (!json || json.success === false) {
      const message = json?.error?.message || `Request failed (${res.status})`;
      throw new ApiError(json?.error?.code || 'UNKNOWN', message, res.status);
    }

    return json.data as T;
  } finally {
    endRequest();
  }
}

export const api = {
  get: <T>(path: string, opts?: Omit<RequestOptions, 'method' | 'body'>) => request<T>(path, { ...opts, method: 'GET' }),
  post: <T>(path: string, body?: unknown, opts?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...opts, method: 'POST', body }),
  patch: <T>(path: string, body?: unknown, opts?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...opts, method: 'PATCH', body }),
  delete: <T>(path: string, body?: unknown, opts?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...opts, method: 'DELETE', body }),
};
