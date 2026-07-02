import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "@/lib/types";

interface AuthState {
  user: User | null;
  token: string | null;
  hydrated: boolean;
  setSession: (user: User, token: string) => void;
  setUser: (user: User) => void;
  clearSession: () => void;
  setHydrated: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      hydrated: false,
      setSession: (user, token) => {
        if (typeof window !== "undefined") localStorage.setItem("ql_token", token);
        set({ user, token });
      },
      setUser: (user) => set({ user }),
      clearSession: () => {
        if (typeof window !== "undefined") localStorage.removeItem("ql_token");
        set({ user: null, token: null });
      },
      setHydrated: () => set({ hydrated: true }),
    }),
    {
      name: "ql_auth",
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    }
  )
);
