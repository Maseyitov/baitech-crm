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
