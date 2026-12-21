import { createStore } from "zustand/vanilla";

export interface Tokens {
  access: string | null;
  refresh: string | null;
}

const read = (): Tokens => ({
  access: localStorage.getItem("access"),
  refresh: localStorage.getItem("refresh"),
});

export const tokenStore = createStore<Tokens>()(read);

tokenStore.subscribe(({ access, refresh }) => {
  if (access) localStorage.setItem("access", access);
  else localStorage.removeItem("access");
  if (refresh) localStorage.setItem("refresh", refresh);
  else localStorage.removeItem("refresh");
});

export const setTokens = (tokens: { access: string; refresh: string }) =>
  tokenStore.setState(tokens);
export const clearTokens = () => tokenStore.setState({ access: null, refresh: null });

// Вход и выход в другой вкладке: подхватываем токены оттуда, иначе эта вкладка
// продолжит работать под старым пользователем и перезапишет чужие токены.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key !== null && e.key !== "access" && e.key !== "refresh") return;
    const next = read();
    const cur = tokenStore.getState();
    if (next.access !== cur.access || next.refresh !== cur.refresh) tokenStore.setState(next);
  });
}
