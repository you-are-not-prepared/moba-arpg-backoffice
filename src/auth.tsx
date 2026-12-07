import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ApiFailure, apiFetch, SESSION_ENDED_EVENT, tokenStore } from './api';
import type { AuthResponse, Profile } from './types';

interface AuthState {
  // null while the saved session is being checked on startup.
  profile: Profile | null;
  checking: boolean;
  login: (login: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

const NOT_ADMIN = "That account isn't an admin. Ask a maintainer to run: moba admin <username>";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [checking, setChecking] = useState(tokenStore.get() !== null);

  // A saved session from an earlier visit: check it's still alive and still an admin.
  useEffect(() => {
    if (!tokenStore.get()) return;
    apiFetch<Profile>('/me')
      .then((me) => {
        if (me.isAdmin) setProfile(me);
        else tokenStore.clear();
      })
      .catch(() => tokenStore.clear())
      .finally(() => setChecking(false));
  }, []);

  // Any 401 later on (session expired or logged out elsewhere) sends you back to the login page.
  useEffect(() => {
    const ended = () => {
      tokenStore.clear();
      setProfile(null);
    };
    window.addEventListener(SESSION_ENDED_EVENT, ended);
    return () => window.removeEventListener(SESSION_ENDED_EVENT, ended);
  }, []);

  const login = useCallback(async (login: string, password: string) => {
    const result = await apiFetch<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ login, password }),
    }, null);
    if (!result.profile.isAdmin) {
      // Don't leave the new session lying around for an account that can't use the backoffice.
      await apiFetch('/auth/logout', { method: 'POST' }, result.token).catch(() => undefined);
      throw new ApiFailure(403, 'forbidden', NOT_ADMIN);
    }
    tokenStore.set(result.token);
    setProfile(result.profile);
  }, []);

  const logout = useCallback(async () => {
    await apiFetch('/auth/logout', { method: 'POST' }).catch(() => undefined);
    tokenStore.clear();
    setProfile(null);
  }, []);

  const value = useMemo(() => ({ profile, checking, login, logout }), [profile, checking, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside <AuthProvider>.');
  return auth;
}
