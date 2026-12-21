"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/use-auth";

interface AuthGuardProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  redirectTo?: string;
}

function GuardLoading({ label }: { label: string }) {
  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-8 h-8 rounded-full border-2 border-[#e8ff47]/30 border-t-[#e8ff47] animate-spin" />
        <p className="text-white/30 text-sm">{label}</p>
      </div>
    </div>
  );
}

export function AuthGuard({
  children,
  requireAuth = true,
  redirectTo = "/login",
}: AuthGuardProps) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (requireAuth && !isAuthenticated) {
      router.push(redirectTo);
    }
    if (!requireAuth && isAuthenticated) {
      router.push("/dashboard");
    }
  }, [requireAuth, isAuthenticated, isLoading, redirectTo, router]);

  if (isLoading) {
    return <GuardLoading label="Checking your session…" />;
  }

  // Blocking states
  if (requireAuth && !isAuthenticated) {
    return <GuardLoading label="Redirecting…" />;
  }

  if (!requireAuth && isAuthenticated) {
    return <GuardLoading label="Redirecting to dashboard…" />;
  }

  return <>{children}</>;
}
