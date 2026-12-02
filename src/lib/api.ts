import { MusicResponse } from '@/dtos/music/base';
import { TokenResponse } from '@/dtos/music/auth';

const MUSIC_URL = (process.env.NEXT_PUBLIC_MUSIC_API_URL ?? '').replace(/\/$/, '');
const FOOD_URL = (process.env.NEXT_PUBLIC_FOOD_API_URL ?? '').replace(/\/$/, '');

const TOKEN_KEY = 'token';
const REFRESH_TOKEN_KEY = 'refreshToken';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const tokenStore = {
  get: () => (typeof window === 'undefined' ? null : localStorage.getItem(TOKEN_KEY)),
  getRefresh: () => (typeof window === 'undefined' ? null : localStorage.getItem(REFRESH_TOKEN_KEY)),
  set: (token: string, refreshToken?: string | null) => {
    localStorage.setItem(TOKEN_KEY, token);
    if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  },
  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  },
};

let refreshing: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = tokenStore.getRefresh();
  if (!refreshToken) return null;

  refreshing ??= fetch(`${MUSIC_URL}/auth/refresh-token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  })
    .then(r => (r.ok ? r.json() : null))
    .then((res: MusicResponse<TokenResponse> | null) => {
      const token = res?.data?.accessToken ?? null;
      if (token) tokenStore.set(token, res?.data?.refreshToken);
      return token;
    })
    .catch(() => null)
    .finally(() => {
      refreshing = null;
    });

  return refreshing;
}

function onUnauthorized() {
  tokenStore.clear();
  if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
    window.location.href = '/login';
  }
}

async function parse(res: Response) {
  const text = await res.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

async function request<T>(base: string, method: string, path: string, body?: unknown, auth = true, retry = true): Promise<T> {
  const headers: Record<string, string> = {};
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json';

  const token = auth ? tokenStore.get() : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${base}/${path.replace(/^\//, '')}`, {
    method,
    headers,
    body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
  });

  if (res.status === 401 && auth) {
    if (retry && (await refreshAccessToken())) {
      return request<T>(base, method, path, body, auth, false);
    }
    onUnauthorized();
    throw new ApiError(401, 'Phiên đăng nhập đã hết hạn');
  }

  const data = await parse(res);

  if (res.status === 403) throw new ApiError(403, 'Tài khoản không có quyền quản trị');
  if (!res.ok) throw new ApiError(res.status, data?.message || data?.title || 'Lỗi hệ thống');

  return data as T;
}

export const musicApi = {
  get: <T>(path: string) => request<T>(MUSIC_URL, 'GET', path),
  post: <T>(path: string, body?: unknown) => request<T>(MUSIC_URL, 'POST', path, body ?? {}),
  put: <T>(path: string, body?: unknown) => request<T>(MUSIC_URL, 'PUT', path, body ?? {}),
  postAnonymous: <T>(path: string, body?: unknown) => request<T>(MUSIC_URL, 'POST', path, body ?? {}, false),
};

export const foodApi = {
  get: <T>(path: string) => request<T>(FOOD_URL, 'GET', path, undefined, false),
  post: <T>(path: string, body?: unknown) => request<T>(FOOD_URL, 'POST', path, body ?? {}, false),
  put: <T>(path: string, body?: unknown) => request<T>(FOOD_URL, 'PUT', path, body ?? {}, false),
  delete: <T>(path: string) => request<T>(FOOD_URL, 'DELETE', path, undefined, false),
};

export function errorMessage(err: unknown, fallback = 'Lỗi hệ thống') {
  return err instanceof Error && err.message ? err.message : fallback;
}
