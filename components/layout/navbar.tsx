"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/lib/hooks/use-auth";
import { useNotifications } from "@/lib/contexts/notification-context";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { cn } from "@/lib/utils";

export function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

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
      <header
        className={cn(
          "sticky top-0 z-40 w-full transition-all duration-300 border-b border-border",
          scrolled
            ? "shadow-soft border-border/50"
            : "border-border/50"
        )}
        style={{
          backgroundColor:
            "rgba(255, 255, 255, " + (scrolled ? 0.95 : 0.9) + ")",
          backdropFilter: scrolled ? "blur(20px)" : "blur(10px)",
        }}
      >
        <div className="max-w-[1280px] mx-auto px-16 lg:px-24 h-16 flex items-center justify-between gap-24">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-4 group">
            <svg
              width="28"
              height="28"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="text-primary dark:text-primary shrink-0"
            >
              <path
                d="M7 26L16 6L25 26"
                stroke="currentColor"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              ></path>
              <line
                x1="10.5"
                y1="19"
                x2="21.5"
                y2="19"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
              ></line>
              <circle cx="10.5" cy="19" r="2.6" className="fill-accent"></circle>
              <circle cx="21.5" cy="19" r="2.6" fill="currentColor"></circle>
            </svg>
            <span className="font-display text-title-lg text-text tracking-tight">
              Anywork
            </span>
          </Link>

          {/* Desktop nav */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-24"
          >
            <Link
              href="/jobs"
              className={cn(
                "font-label text-label-lg transition-colors duration-150 ease-out",
                isActive("/jobs")
                  ? "text-primary"
                  : "text-text-muted hover:text-text"
              )}
            >
              Find jobs
            </Link>
            <Link
              href="#companies"
              className="font-label text-label-lg text-text-muted hover:text-text transition-colors duration-150 ease-out"
            >
              Companies
            </Link>
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="inline-flex items-center justify-center w-[44px] h-[44px] rounded border border-border text-text hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150 ease-out"
                    aria-label="Open user menu"
                    aria-expanded={userMenuOpen}
                  >
                    <Avatar name={user?.email} size={28} />
                    <Icon name="arrow_drop_down" className="text-text-muted" />
                  </button>
                  {userMenuOpen && (
                    <div
                      className="absolute right-0 mt-2 w-[192px] rounded-card border border-border bg-surface shadow-modal py-2 z-50"
                      onMouseLeave={() => setUserMenuOpen(false)}
                    >
                      <Link
                        href="/profile"
                        className="flex items-center gap-3 px-6 py-3 text-sm font-medium text-text hover:bg-primary/5 hover:text-primary transition-colors duration-150 ease-out block"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <Icon name="person" size="16px" />
                        Profile
                      </Link>
                      <Link
                        href="/settings"
                        className="flex items-center gap-3 px-6 py-3 text-sm font-medium text-text hover:bg-primary/5 hover:text-primary transition-colors duration-150 ease-out block"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <Icon name="settings" size="16px" />
                        Settings
                      </Link>
                      <div className="border-t border-border pt-2" />
                      <button
                        onClick={logout}
                        className="flex w-full items-center gap-3 px-6 py-3 text-sm font-medium text-danger hover:bg-danger/5 transition-colors duration-150 ease-out"
                      >
                        <Icon name="logout" size="16px" />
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
                  className="hidden sm:inline-flex items-center justify-center min-h-[44px] px-16 py-2 rounded text-text hover:bg-surface-subtle font-label text-label-lg transition-colors duration-150 ease-out"
                >
                  Sign in
                </Link>
                <Button asChild size="md" className="hidden sm:inline-flex">
                  <Link href="/register">Get started</Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden p-2 rounded text-text-muted hover:text-text hover:bg-surface-subtle transition-colors duration-150 ease-out"
            onClick={() => setOpen(!open)}
            aria-label="Open menu"
          >
            {open ? (
              <Icon name="close" size="20px" />
            ) : (
              <Icon name="menu" size="20px" />
            )}
          </button>
        </div>

        {/* Mobile drawer */}
        <Drawer open={open} onOpenChange={setOpen} side="left">
          <div className="space-y-4">
            <Link
              href="/jobs"
              className="flex items-center gap-3 px-6 py-3 rounded-card text-sm font-medium text-text hover:bg-primary/5 hover:text-primary transition-colors duration-150 ease-out block"
              onClick={() => setOpen(false)}
            >
              <Icon name="work" size="18px" />
              Find jobs
            </Link>
            {isAuthenticated && isSeeker && (
              <Link
                href="/dashboard"
                className="flex items-center gap-3 px-6 py-3 rounded-card text-sm font-medium text-text hover:bg-primary/5 hover:text-primary transition-colors duration-150 ease-out block"
                onClick={() => setOpen(false)}
              >
                <Icon name="dashboard" size="18px" />
                Dashboard
              </Link>
            )}
            {isAuthenticated && isEmployer && (
              <Link
                href="/dashboard/employer/jobs"
                className="flex items-center gap-3 px-6 py-3 rounded-card text-sm font-medium text-text hover:bg-primary/5 hover:text-primary transition-colors duration-150 ease-out block"
                onClick={() => setOpen(false)}
              >
                <Icon name="work" size="18px" />
                My jobs
              </Link>
            )}
            {isAuthenticated && (
              <>
                <Link
                  href="/notifications"
                  className="flex items-center gap-3 px-6 py-3 rounded-card text-sm font-medium text-text hover:bg-primary/5 hover:text-primary transition-colors duration-150 ease-out block"
                  onClick={() => setOpen(false)}
                >
                  <Icon name="notifications" size="18px" />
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
                  className="flex w-full items-center gap-3 px-6 py-3 rounded-card text-sm font-medium text-danger hover:bg-danger/5 transition-colors duration-150 ease-out"
                >
                  <Icon name="logout" size="18px" />
                  Sign out
                </button>
              </>
            )}
            {!isAuthenticated && (
              <div className="pt-4 flex flex-col gap-3">
                <Link
                  href="/login"
                  className="flex items-center gap-3 px-6 py-3 rounded-card border border-border text-sm font-medium text-text hover:bg-surface-subtle transition-colors duration-150 ease-out block"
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
      </header>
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
