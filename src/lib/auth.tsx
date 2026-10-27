'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { CurrentUser, TokenResponse } from '@/dtos/music/auth';
import { MusicResponse } from '@/dtos/music/base';
import { musicApi, tokenStore } from './api';

export type { CurrentUser };

interface AuthState {
  user: CurrentUser | null;
  loading: boolean;
  login: (userName: string, password: string) => Promise<void>;
  logout: () => void;
  reload: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export const isAdmin = (user: CurrentUser | null) => (user?.roleCode ?? '').includes('ADMIN');

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    if (!tokenStore.get()) {
      setUser(null);
      return;
    }
    const res = await musicApi.get<MusicResponse<CurrentUser>>('auth/current-user');
    setUser(res.data ?? null);
  }, []);

  useEffect(() => {
    reload()
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, [reload]);

  const login = useCallback(async (userName: string, password: string) => {
    const res = await musicApi.postAnonymous<MusicResponse<TokenResponse>>('auth/login', { userName, password });
    if (res.code !== '200' || !res.data?.accessToken) throw new Error(res.message || 'Lỗi hệ thống');

    tokenStore.set(res.data.accessToken, res.data.refreshToken);

    const current = await musicApi.get<MusicResponse<CurrentUser>>('auth/current-user');
    if (!isAdmin(current.data ?? null)) {
      tokenStore.clear();
      throw new Error('Tài khoản không có quyền quản trị');
    }
    setUser(current.data ?? null);
  }, []);

  const logout = useCallback(() => {
    const refreshToken = tokenStore.getRefresh();
    if (refreshToken) musicApi.postAnonymous('auth/logout', { refreshToken }).catch(() => undefined);
    tokenStore.clear();
    setUser(null);
  }, []);

  return <AuthContext.Provider value={{ user, loading, login, logout, reload }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
