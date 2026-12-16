"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/hooks/use-auth";
import { useNotifications } from "@/lib/contexts/notification-context";
import { Icon } from "@/components/ui/icon";
import { Drawer } from "@/components/ui/drawer";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";

export function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const role = user?.role;
  const isEmployer = role === "employer";

  const jobsActive = pathname === "/jobs" || pathname.startsWith("/jobs/");

  useEffect(() => {
    if (!userMenuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setUserMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [userMenuOpen]);

  const dashboardHref = "/dashboard";
  const dashboardLabel = isEmployer ? "Employer dashboard" : "Dashboard";

  const initials = (() => {
    const source = user?.email || "";
    return (
      source
        .split("@")[0]
        .split(/[._-]/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase() || "?"
    );
  })();

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-surface/90 backdrop-blur-md border-b border-border">
        <div className="max-w-[1280px] mx-auto px-16 lg:px-24 h-[64px] flex items-center justify-between gap-16">
          <div className="flex items-center gap-32 min-w-0">
            <Link
              href="/"
              className="flex items-center gap-8 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary shrink-0"
              aria-label="Anywork home"
            >
              <svg
                width="28"
                height="28"
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className="text-primary shrink-0"
              >
                <path
                  d="M7 26L16 6L25 26"
                  stroke="currentColor"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <line
                  x1="10.5"
                  y1="19"
                  x2="21.5"
                  y2="19"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                <circle cx="10.5" cy="19" r="2.6" className="fill-accent" />
                <circle cx="21.5" cy="19" r="2.6" fill="currentColor" />
              </svg>
              <span className="font-headline text-title-lg text-text tracking-tight">
                Anywork
              </span>
            </Link>

            <nav aria-label="Primary" className="hidden md:flex items-center gap-24">
              <Link
                href="/jobs"
                aria-current={jobsActive ? "page" : undefined}
                className={cn(
                  "font-label text-label-lg transition-colors duration-150 ease-out",
                  jobsActive
                    ? "text-primary"
                    : "text-text-muted hover:text-text"
                )}
              >
                Find jobs
              </Link>
              {isAuthenticated && (
                <Link
                  href={dashboardHref}
                  aria-current={
                    pathname === dashboardHref || pathname.startsWith(`${dashboardHref}/`)
                      ? "page"
                      : undefined
                  }
                  className={cn(
                    "font-label text-label-lg transition-colors duration-150 ease-out",
                    pathname === dashboardHref || pathname.startsWith(`${dashboardHref}/`)
                      ? "text-primary"
                      : "text-text-muted hover:text-text"
                  )}
                >
                  {dashboardLabel}
                </Link>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-8 shrink-0">
            <ThemeToggle />

            {isAuthenticated ? (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((v) => !v)}
                  className="inline-flex items-center justify-center gap-4 min-w-[44px] min-h-[44px] px-8 rounded-control border border-border text-text hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150 ease-out"
                  aria-label="Open account menu"
                  aria-expanded={userMenuOpen}
                  aria-haspopup="menu"
                >
                  <span
                    className="flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-full bg-primary-subtle text-on-primary-subtle font-label text-label-md"
                    aria-hidden="true"
                  >
                    {initials}
                  </span>
                  <Icon name="arrow_drop_down" size={20} className="text-text-muted" />
                </button>
                {userMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-8 w-[224px] rounded-card border border-border bg-surface shadow-modal py-8 z-50"
                  >
                    <div className="px-16 py-8 border-b border-border mb-4">
                      <p className="font-label text-label-md text-text-muted">
                        Signed in as
                      </p>
                      <p className="font-body text-body-md text-text truncate">
                        {user?.email || "Account"}
                      </p>
                    </div>
                    <Link
                      role="menuitem"
                      href={dashboardHref}
                      className="flex items-center gap-12 px-16 min-h-[44px] font-body text-body-md text-text hover:bg-surface-subtle hover:text-primary transition-colors duration-150 ease-out"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Icon name="dashboard" size={18} />
                      {dashboardLabel}
                    </Link>
                    <Link
                      role="menuitem"
                      href={
                        isEmployer
                          ? "/dashboard/employer/profile"
                          : "/dashboard/job-seeker/profile"
                      }
                      className="flex items-center gap-12 px-16 min-h-[44px] font-body text-body-md text-text hover:bg-surface-subtle hover:text-primary transition-colors duration-150 ease-out"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Icon name="person" size={18} />
                      Profile
                    </Link>
                    <Link
                      role="menuitem"
                      href="/notifications"
                      className="flex items-center gap-12 px-16 min-h-[44px] font-body text-body-md text-text hover:bg-surface-subtle hover:text-primary transition-colors duration-150 ease-out"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Icon name="notifications" size={18} />
                      Notifications
                      {unreadCount > 0 && (
                        <span className="ml-auto min-w-[20px] h-[20px] px-4 rounded-full bg-primary text-primary-foreground font-label text-label-sm flex items-center justify-center tabular-nums">
                          {unreadCount > 9 ? "9+" : unreadCount}
                        </span>
                      )}
                    </Link>
                    <Link
                      role="menuitem"
                      href="/settings"
                      className="flex items-center gap-12 px-16 min-h-[44px] font-body text-body-md text-text hover:bg-surface-subtle hover:text-primary transition-colors duration-150 ease-out"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Icon name="settings" size={18} />
                      Settings
                    </Link>
                    <div className="my-4 border-t border-border" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setUserMenuOpen(false);
                        logout();
                      }}
                      className="flex w-full items-center gap-12 px-16 min-h-[44px] font-body text-body-md text-danger hover:bg-danger-subtle transition-colors duration-150 ease-out"
                    >
                      <Icon name="logout" size={18} />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden sm:inline-flex items-center justify-center min-h-[44px] px-16 py-8 rounded-control text-text hover:bg-surface-subtle font-label text-label-lg transition-colors duration-150 ease-out"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center min-h-[44px] px-16 sm:px-24 py-8 rounded-control bg-primary text-primary-foreground hover:bg-primary-hover font-label text-label-lg transition-colors duration-150 ease-out"
                >
                  Get started
                </Link>
              </>
            )}

            <button
              type="button"
              className="md:hidden inline-flex items-center justify-center w-[44px] h-[44px] rounded-control text-text-muted hover:text-text hover:bg-surface-subtle transition-colors duration-150 ease-out"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
            >
              <Icon name="menu" size={22} />
            </button>
          </div>
        </div>
      </header>

      <Drawer open={open} onOpenChange={setOpen} side="left">
        <nav aria-label="Mobile" className="flex flex-col gap-4">
          <Link
            href="/jobs"
            aria-current={jobsActive ? "page" : undefined}
            className={cn(
              "flex items-center gap-12 min-h-[44px] px-16 py-8 rounded-control font-label text-label-lg transition-colors duration-150 ease-out",
              jobsActive
                ? "bg-primary-subtle text-on-primary-subtle"
                : "text-text hover:bg-surface-subtle"
            )}
            onClick={() => setOpen(false)}
          >
            <Icon name="work" size={20} />
            Find jobs
          </Link>
          {isAuthenticated && (
            <>
              <Link
                href={dashboardHref}
                className="flex items-center gap-12 min-h-[44px] px-16 py-8 rounded-control font-label text-label-lg text-text hover:bg-surface-subtle transition-colors duration-150 ease-out"
                onClick={() => setOpen(false)}
              >
                <Icon name="dashboard" size={20} />
                {dashboardLabel}
              </Link>
              <Link
                href={
                  isEmployer
                    ? "/dashboard/employer/profile"
                    : "/dashboard/job-seeker/profile"
                }
                className="flex items-center gap-12 min-h-[44px] px-16 py-8 rounded-control font-label text-label-lg text-text hover:bg-surface-subtle transition-colors duration-150 ease-out"
                onClick={() => setOpen(false)}
              >
                <Icon name="person" size={20} />
                Profile
              </Link>
              <Link
                href="/notifications"
                className="flex items-center gap-12 min-h-[44px] px-16 py-8 rounded-control font-label text-label-lg text-text hover:bg-surface-subtle transition-colors duration-150 ease-out"
                onClick={() => setOpen(false)}
              >
                <Icon name="notifications" size={20} />
                Notifications
                {unreadCount > 0 && (
                  <span className="ml-auto min-w-[20px] h-[20px] px-4 rounded-full bg-primary text-primary-foreground font-label text-label-sm flex items-center justify-center tabular-nums">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </Link>
              <Link
                href="/settings"
                className="flex items-center gap-12 min-h-[44px] px-16 py-8 rounded-control font-label text-label-lg text-text hover:bg-surface-subtle transition-colors duration-150 ease-out"
                onClick={() => setOpen(false)}
              >
                <Icon name="settings" size={20} />
                Settings
              </Link>
              <div className="my-8 border-t border-border" />
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  logout();
                }}
                className="flex w-full items-center gap-12 min-h-[44px] px-16 py-8 rounded-control font-label text-label-lg text-danger hover:bg-danger-subtle transition-colors duration-150 ease-out"
              >
                <Icon name="logout" size={20} />
                Sign out
              </button>
            </>
          )}
          {!isAuthenticated && (
            <div className="pt-16 flex flex-col gap-8">
              <Link
                href="/login"
                className="flex items-center justify-center min-h-[44px] px-16 py-8 rounded-control border border-border font-label text-label-lg text-text hover:bg-surface-subtle transition-colors duration-150 ease-out"
                onClick={() => setOpen(false)}
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="flex items-center justify-center min-h-[44px] px-16 py-8 rounded-control bg-primary text-primary-foreground hover:bg-primary-hover font-label text-label-lg transition-colors duration-150 ease-out"
                onClick={() => setOpen(false)}
              >
                Get started
              </Link>
            </div>
          )}
        </nav>
      </Drawer>
    </>
  );
}

export default Navbar;
