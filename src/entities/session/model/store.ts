import { create } from "zustand";

interface SessionState {
  token: string | null;
  setToken: (token: string) => void;
  logout: () => void;
}

// Token lives in localStorage under "token" because the axios interceptor reads it there.
export const useSession = create<SessionState>()((set) => ({
  token: localStorage.getItem("token"),
  setToken: (token) => {
    localStorage.setItem("token", token);
    set({ token });
  },
  logout: () => {
    localStorage.removeItem("token");
    set({ token: null });
  },
}));
