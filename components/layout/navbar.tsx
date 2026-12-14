"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "@/lib/hooks/use-auth";
import { useNotifications } from "@/lib/contexts/notification-context";
import {
  Bell,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  Briefcase,
  Users,
  Sun,
  Moon,
  User as UserIcon,
  Building2,
  ChevronDown,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { cn } from "@/lib/utils";

interface NavbarProps {}

export function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleScroll = useCallback(() => {
    setScrolled(window.scrollY > 10);
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  const isActive = (path: string) =>
    path === "/dashboard"
      ? pathname.startsWith("/dashboard")
      : pathname === path;

  const role = user?.role;

  const isSeeker = role === "job_seeker";
  const isEmployer = role === "employer";

  return (
    <>
      <nav
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
          scrolled
            ? "shadow-soft border-b border-border"
            : "border-b border-border/50"
        )}
        style={{
          backgroundColor:
            "rgba(255, 255, 255, " + (scrolled ? 0.95 : 0.9) + ")",
          backdropFilter: scrolled ? "blur(20px)" : "blur(10px)",
        }}
      >
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <Logo variant="mark" size={30} />
            <span className="font-display font-bold text-text tracking-tight">
              Anywork
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            <Link
              href="/jobs"
              className={cn(
                "flex items-center gap-2 px-5 py-2 rounded-card text-sm font-medium transition-colors",
                isActive("/jobs")
                  ? "bg-primary-subtle text-primary border border-primary/20"
                  : "text-text-muted hover:text-primary hover:bg-primary/5"
              )}
            >
              <Briefcase className="w-4 h-4" />
              Find Jobs
            </Link>

            {isAuthenticated && isEmployer && (
              <Link
                href="/dashboard/employer/jobs"
                className={cn(
                  "flex items-center gap-2 px-5 py-2 rounded-card text-sm font-medium transition-colors",
                  isActive("/dashboard/employer/jobs")
                    ? "bg-primary-subtle text-primary border border-primary/20"
                    : "text-text-muted hover:text-primary hover:bg-primary/5"
                )}
              >
                <Building2 className="w-4 h-4" />
                My Jobs
              </Link>
            )}

            {isAuthenticated && isSeeker && (
              <Link
                href="/dashboard"
                className={cn(
                  "flex items-center gap-2 px-5 py-2 rounded-card text-sm font-medium transition-colors",
                  isActive("/dashboard")
                    ? "bg-primary-subtle text-primary border border-primary/20"
                    : "text-text-muted hover:text-primary hover:bg-primary/5"
                )}
              >
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </Link>
            )}
          </div>

          {/* Right actions */}
          <div className="hidden md:flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 px-4 py-2 rounded-card border border-border text-text hover:bg-muted transition-colors"
                    aria-label="Open user menu"
                    aria-expanded={userMenuOpen}
                  >
                    <Avatar name={user?.email} size={28} />
                    <span className="hidden sm:inline text-text font-medium">
                      {user?.email?.split("@")[0]}
                    </span>
                    <ChevronDown className="w-3 h-3 text-text-muted" />
                  </button>
                  {userMenuOpen && (
                    <div
                      className="absolute right-0 mt-2 w-48 rounded-card border border-border bg-surface shadow-modal py-2 z-50"
                      onMouseLeave={() => setUserMenuOpen(false)}
                    >
                      <Link
                        href="/profile"
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-text hover:bg-primary/5 hover:text-primary transition-colors"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <UserIcon className="w-4 h-4" />
                        Profile
                      </Link>
                      <Link
                        href="/settings"
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-text hover:bg-primary/5 hover:text-primary transition-colors"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <Sun className="w-4 h-4" />
                        Settings
                      </Link>
                      <div className="border-t border-border pt-2" />
                      <button
                        onClick={logout}
                        className="flex w-full items-center gap-3 px-4 py-2.5 text-sm font-medium text-danger hover:bg-danger/5 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-medium text-text-muted hover:text-primary transition-colors"
                >
                  Sign in
                </Link>
                <Button asChild size="sm">
                  <Link href="/register">Get started</Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden p-2 rounded-card text-text-muted hover:text-text hover:bg-muted transition-colors"
            onClick={() => setOpen(!open)}
            aria-label="Open menu"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile drawer */}
        <Drawer open={open} onOpenChange={setOpen} side="left">
          <div className="space-y-4">
            <Link
              href="/jobs"
              className="flex items-center gap-3 px-4 py-3 rounded-card text-sm font-medium text-text hover:bg-primary/5 hover:text-primary transition-colors"
              onClick={() => setOpen(false)}
            >
              <Briefcase className="w-4 h-4" />
              Find Jobs
            </Link>
            {isAuthenticated && isSeeker && (
              <Link
                href="/dashboard"
                className="flex items-center gap-3 px-4 py-3 rounded-card text-sm font-medium text-text hover:bg-primary/5 hover:text-primary transition-colors"
                onClick={() => setOpen(false)}
              >
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </Link>
            )}
            {isAuthenticated && isEmployer && (
              <Link
                href="/dashboard/employer/jobs"
                className="flex items-center gap-3 px-4 py-3 rounded-card text-sm font-medium text-text hover:bg-primary/5 hover:text-primary transition-colors"
                onClick={() => setOpen(false)}
              >
                <Building2 className="w-4 h-4" />
                My Jobs
              </Link>
            )}
            {isAuthenticated && (
              <>
                <Link
                  href="/notifications"
                  className="flex items-center gap-3 px-4 py-3 rounded-card text-sm font-medium text-text hover:bg-primary/5 hover:text-primary transition-colors"
                  onClick={() => setOpen(false)}
                >
                  <Bell className="w-4 h-4" />
                  Notifications
                  {unreadCount > 0 && (
                    <span className="ml-auto w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </Link>
                <div className="border-t border-border pt-4" />
                <button
                  onClick={() => { logout(); setOpen(false); }}
                  className="flex w-full items-center gap-3 px-4 py-3 rounded-card text-sm font-medium text-danger hover:bg-danger/5 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign out
                </button>
              </>
            )}
            {!isAuthenticated && (
              <div className="pt-4 flex flex-col gap-3">
                <Link
                  href="/login"
                  className="flex items-center gap-3 px-4 py-3 rounded-card border border-border text-sm font-medium text-text text-center hover:bg-muted transition-colors"
                  onClick={() => setOpen(false)}
                >
                  Sign in
                </Link>
                <Button asChild className="w-full text-center">
                  <Link href="/register">Get started</Link>
                </Button>
              </div>
            )}
          </div>
        </Drawer>
      </nav>
    </>
  );
}

function Avatar({ name, size = 28 }: { name?: string; size?: number }) {
  let initials = "?";
  if (name) {
    initials = name
      .split("@")[0]
      .split("")
      .filter((c) => /[a-zA-Z]/.test(c))
      .slice(0, 2)
      .join("")
      .toUpperCase() || "?";
  }
  return (
    <span
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-border/60"
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.45),
        fontWeight: 600,
        background: "var(--color-primary-subtle)",
        color: "var(--color-primary)",
      }}
    >
      {initials}
    </span>
  );
}

export default Navbar;
