"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import { authApi, getApiErrorMessage } from "@/lib/api";

export function useAuth() {
  const { user, token, hydrated, setSession, setUser, clearSession } = useAuthStore();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // Re-fetch /auth/me once we have a token, to make sure session is still valid
  useEffect(() => {
    if (!hydrated) return;
    if (!token) return;
    authApi
      .me()
      .then((res) => setUser(res.data.data.user))
      .catch(() => clearSession());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, token]);

  const login = useCallback(
    async (email: string, password: string) => {
      setLoading(true);
      try {
        const res = await authApi.login({ email, password });
        setSession(res.data.data.user, res.data.data.token);
        return { ok: true as const };
      } catch (err) {
        return { ok: false as const, error: getApiErrorMessage(err).message };
      } finally {
        setLoading(false);
      }
    },
    [setSession]
  );

  const register = useCallback(
    async (name: string, email: string, password: string, role?: "user" | "business_owner") => {
      setLoading(true);
      try {
        const res = await authApi.register({ name, email, password, role });
        setSession(res.data.data.user, res.data.data.token);
        return { ok: true as const };
      } catch (err) {
        return { ok: false as const, error: getApiErrorMessage(err).message };
      } finally {
        setLoading(false);
      }
    },
    [setSession]
  );

  const logout = useCallback(async () => {
    clearSession();
    router.push("/");
    authApi.logout().catch(() => {});
  }, [clearSession, router]);

  return { user, token, hydrated, loading, login, register, logout };
}
