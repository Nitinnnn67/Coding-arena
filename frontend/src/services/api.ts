import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

const ACCESS_KEY = 'codearena_access_token';
const REFRESH_KEY = 'codearena_refresh_token';

function resolveApiOrigin(): string {
  const raw = (import.meta.env.VITE_API_URL as string | undefined)?.trim();
  if (!raw) return '';
  const withoutScheme = raw.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  const withDomain =
    !withoutScheme.includes('.') && !withoutScheme.startsWith('localhost')
      ? `${withoutScheme}.onrender.com`
      : withoutScheme;
  const scheme = /^http:\/\//i.test(raw) || withDomain.startsWith('localhost') ? 'http' : 'https';
  return `${scheme}://${withDomain}`;
}

export const API_ORIGIN = resolveApiOrigin();
export const API_BASE_URL = API_ORIGIN ? `${API_ORIGIN}/api` : '/api';

export const tokenStorage = {
  getAccess: () => localStorage.getItem(ACCESS_KEY),
  getRefresh: () => localStorage.getItem(REFRESH_KEY),
  setTokens: (access: string, refresh: string) => {
    localStorage.setItem(ACCESS_KEY, access);
    localStorage.setItem(REFRESH_KEY, refresh);
  },
  clear: () => {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = tokenStorage.getAccess();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

interface RetryableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetryableConfig | undefined;
    if (error.response?.status === 401 && original && !original._retry) {
      const refreshToken = tokenStorage.getRefresh();
      if (!refreshToken || original.url?.includes('/auth/refresh')) {
        tokenStorage.clear();
        return Promise.reject(error);
      }

      original._retry = true;
      try {
        const { data } = await axios.post<{ accessToken: string; refreshToken: string }>(
          `${API_BASE_URL}/auth/refresh`,
          { refreshToken }
        );
        tokenStorage.setTokens(data.accessToken, data.refreshToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch {
        tokenStorage.clear();
      }
    }
    return Promise.reject(error);
  }
);
