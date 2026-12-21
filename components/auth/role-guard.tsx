"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/use-auth";

export type Role = "job_seeker" | "employer" | "admin";

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: Role[];
  redirectTo?: string;
}

function GuardLoading({ label }: { label: string }) {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center">
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center gap-12"
      >
        <span
          aria-hidden="true"
          className="h-[28px] w-[28px] rounded-full border-2 border-primary/30 border-t-primary animate-spin"
        />
        <p className="font-label text-label-md text-text-muted">{label}</p>
      </div>
    </div>
  );
}

export function RoleGuard({
  children,
  allowedRoles,
  redirectTo = "/dashboard",
}: RoleGuardProps) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const isAllowed = Boolean(user && allowedRoles.includes(user.role));

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated || !user) {
      router.push("/login");
      return;
    }
    if (!isAllowed) {
      router.push(redirectTo);
    }
  }, [isLoading, isAuthenticated, user, isAllowed, redirectTo, router]);

  if (isLoading) {
    return <GuardLoading label="Checking your session…" />;
  }

  if (!isAuthenticated || !user) {
    return <GuardLoading label="Redirecting to sign in…" />;
  }

  if (!isAllowed) {
    return <GuardLoading label="Redirecting to dashboard…" />;
  }

  return <>{children}</>;
}

export default RoleGuard;
