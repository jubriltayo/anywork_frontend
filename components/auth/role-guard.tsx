"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/use-auth";

type Role = "job_seeker" | "employer" | "admin";

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: Role[];
  redirectTo: string;
}

export function RoleGuard({
  children,
  allowedRoles,
  redirectTo = "/dashboard",
}: RoleGuardProps) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading || !isAuthenticated) return;
    if (!user || !allowedRoles.includes(user.role)) {
      router.push(redirectTo);
    }
  }, [user, isAuthenticated, isLoading, allowedRoles, redirectTo, router]);

  if (isLoading || !isAuthenticated || !user) return null;

  if (!allowedRoles.includes(user.role)) return null;

  return <>{children}</>;
}

export default RoleGuard;
