import { useCallback, useEffect, useState } from 'react';
import type { ApiError } from './types';

// Where the API runs. Set VITE_API_URL in .env.local (or as a Docker build arg) to point somewhere else.
export const API_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

const TOKEN_KEY = 'moba.backoffice.token';

// The session token is kept in this browser, so a reload doesn't log you out. It's a separate session from the game's.
export const tokenStore = {
  get: (): string | null => {
    try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
  },
  set: (token: string) => {
    try { localStorage.setItem(TOKEN_KEY, token); } catch { /* storage blocked: stays logged in until reload */ }
  },
  clear: () => {
    try { localStorage.removeItem(TOKEN_KEY); } catch { /* nothing to clear */ }
  },
};

// A failed call: the HTTP status and the backend's error code and message (or our own for network trouble).
export class ApiFailure extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

// Fired when the API answers 401 (session expired or ended), so the app can send you back to the login page.
export const SESSION_ENDED_EVENT = 'moba:session-ended';

export async function apiFetch<T>(path: string, init: RequestInit = {}, token = tokenStore.get()): Promise<T> {
  const headers = new Headers(init.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (init.body) headers.set('Content-Type', 'application/json');

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...init, headers });
  } catch {
    throw new ApiFailure(0, 'network', `Can't reach the API at ${API_URL}. Is the backend running?`);
  }

  if (response.status === 401 && token) window.dispatchEvent(new Event(SESSION_ENDED_EVENT));
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiError | null;
    throw new ApiFailure(response.status, body?.error ?? 'http_error',
      body?.message ?? `The API answered ${response.status}.`);
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export interface ApiState<T> {
  data: T | null;
  error: ApiFailure | null;
  loading: boolean;
  reload: () => void;
}

// GETs `path` whenever it changes. Pass null to wait (for example until an id is known).
export function useApi<T>(path: string | null): ApiState<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<ApiFailure | null>(null);
  const [loading, setLoading] = useState(path !== null);
  const [attempt, setAttempt] = useState(0);
  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  useEffect(() => {
    if (path === null) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    apiFetch<T>(path)
      .then((result) => { if (!cancelled) setData(result); })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof ApiFailure ? e : new ApiFailure(0, 'unknown', String(e)));
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [path, attempt]);

  return { data, error, loading, reload };
}
