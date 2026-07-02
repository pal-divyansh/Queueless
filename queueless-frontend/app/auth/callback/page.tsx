"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authApi } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";
import { Skeleton } from "@/components/ui/skeleton";

function AuthCallbackContent() {
  const router = useRouter();
  const params = useSearchParams();
  const setSession = useAuthStore((s) => s.setSession);

  useEffect(() => {
    const token = params.get("token");
    if (!token) {
      router.replace("/login?error=missing_token");
      return;
    }
    localStorage.setItem("ql_token", token);
    authApi
      .me()
      .then((res) => {
        setSession(res.data.data.user, token);
        router.replace("/dashboard");
      })
      .catch(() => {
        router.replace("/login?error=session_failed");
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-sm flex-col items-center justify-center gap-4 px-4">
      <Skeleton className="h-10 w-10 rounded-full" />
      <p className="text-sm text-text-muted">Signing you in…</p>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-sm flex-col items-center justify-center gap-4 px-4">
          <Skeleton className="h-10 w-10 rounded-full" />
          <p className="text-sm text-text-muted">Signing you in…</p>
        </div>
      }
    >
      <AuthCallbackContent />
    </Suspense>
  );
}
