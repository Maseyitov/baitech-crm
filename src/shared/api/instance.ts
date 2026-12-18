import { getLang } from "@/shared/i18n";
import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { clearTokens, setTokens, tokenStore } from "./tokens";

export const API_URL = `${import.meta.env.VITE_API_URL ?? "/api"}/v1`;

export const api = axios.create({
  baseURL: API_URL,
  headers: { "Accept-Language": "ru" },
});

api.interceptors.request.use((config) => {
  const { access } = tokenStore.getState();
  if (access) config.headers.Authorization = `Bearer ${access}`;
  // Сообщения сервера (ошибки, подписи статусов) — на выбранном языке интерфейса.
  config.headers["Accept-Language"] = getLang();
  return config;
});

// One refresh at a time: parallel 401s wait for the same promise.
let refreshing: Promise<string> | null = null;

const refreshAccess = async () => {
  const { refresh } = tokenStore.getState();
  if (!refresh) throw new Error("No refresh token");
  const { data } = await axios.post<{ access: string; refresh: string }>(
    `${API_URL}/auth/refresh/`,
    { refresh },
    { headers: { "Accept-Language": "ru" } },
  );
  setTokens(data);
  return data.access;
};

const AUTH_URLS = ["/auth/login/", "/auth/refresh/"];

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const config = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    const isAuthUrl = AUTH_URLS.some((u) => config?.url?.endsWith(u));
    if (error.response?.status !== 401 || !config || config._retry || isAuthUrl) {
      return Promise.reject(error);
    }
    config._retry = true;
    try {
      refreshing ??= refreshAccess().finally(() => (refreshing = null));
      const access = await refreshing;
      config.headers.Authorization = `Bearer ${access}`;
      return api(config);
    } catch {
      clearTokens();
      return Promise.reject(error);
    }
  },
);
