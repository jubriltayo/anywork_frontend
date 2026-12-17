"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/hooks/use-auth";
import { useNotifications } from "@/lib/contexts/notification-context";
import { JobSeekerService } from "@/lib/services/job-seeker";
import { getCachedEmployer } from "@/lib/cache";
import { Icon } from "@/components/ui/icon";
import { Drawer } from "@/components/ui/drawer";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";

type ShellRole = "job_seeker" | "employer";

interface NavItem {
  label: string;
  shortLabel?: string;
  href: string;
  icon: string;
  isActive: (pathname: string) => boolean;
}

const SEEKER_NAV: NavItem[] = [
  {
    label: "Jobs",
    href: "/jobs",
    icon: "work",
    isActive: (pathname) => pathname === "/jobs" || pathname.startsWith("/jobs/"),
  },
  {
    label: "My applications",
    href: "/dashboard/applications",
    icon: "assignment",
    isActive: (pathname) =>
      pathname === "/dashboard/applications" ||
      pathname.startsWith("/dashboard/applications/"),
  },
  {
    label: "Profile",
    href: "/dashboard/job-seeker/profile",
    icon: "person",
    isActive: (pathname) =>
      pathname === "/dashboard/job-seeker" ||
      pathname.startsWith("/dashboard/job-seeker/"),
  },
];

const EMPLOYER_NAV: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: "dashboard",
    isActive: (pathname) => pathname === "/dashboard",
  },
  {
    label: "My jobs",
    href: "/dashboard/employer/jobs",
    icon: "work",
    isActive: (pathname) =>
      pathname === "/dashboard/employer/jobs" ||
      pathname.startsWith("/dashboard/employer/jobs/"),
  },
  {
    label: "Applications",
    shortLabel: "Applicants",
    href: "/dashboard/employer/applications",
    icon: "people",
    isActive: (pathname) =>
      pathname === "/dashboard/employer/applications" ||
      pathname.startsWith("/dashboard/employer/applications/"),
  },
  {
    label: "Analytics",
    href: "/dashboard/analytics",
    icon: "bar_chart",
    isActive: (pathname) =>
      pathname === "/dashboard/analytics" ||
      pathname.startsWith("/dashboard/analytics/"),
  },
  {
    label: "Company profile",
    shortLabel: "Company",
    href: "/dashboard/employer/profile",
    icon: "business",
    isActive: (pathname) =>
      pathname === "/dashboard/employer/profile" ||
      pathname.startsWith("/dashboard/employer/profile/"),
  },
];

function getInitials(source: string): string {
  const cleaned = source.replace(/@.*/, "").replace(/[._-]+/g, " ").trim();
  if (!cleaned) return "?";
  const parts = cleaned.split(/\s+/).filter(Boolean);
  return parts
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

interface AppShellProps {
  role: ShellRole;
  children: React.ReactNode;
  /** Display name from the loaded profile (falls back to the account email). */
  displayName?: string;
}

export function AppShell({ role, children, displayName }: AppShellProps) {
  const { isAuthenticated, user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const pathname = usePathname() || "/";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [resolvedName, setResolvedName] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (displayName?.trim() || !user?.user_id) return;
    let active = true;
    const loadName =
      user.role === "employer"
        ? getCachedEmployer(user.user_id).then((profile) => profile?.company_name)
        : JobSeekerService.getProfile(user.user_id)
            .then((profile) =>
              [profile.first_name, profile.last_name]
                .map((part) => part?.trim())
                .filter(Boolean)
                .join(" ")
            )
            .catch(() => null);
    loadName.then((name) => {
      if (active && name?.trim()) setResolvedName(name.trim());
    });
    return () => {
      active = false;
    };
  }, [displayName, user]);

  const navItems = role === "employer" ? EMPLOYER_NAV : SEEKER_NAV;
  const isEmployer = role === "employer";
  const profileHref = isEmployer
    ? "/dashboard/employer/profile"
    : "/dashboard/job-seeker/profile";
  const secondaryHref = isEmployer
    ? "/dashboard/employer/applications"
    : "/dashboard/applications";
  const secondaryLabel = isEmployer ? "Applications" : "My applications";
  const accountName =
    displayName?.trim() ||
    resolvedName ||
    user?.email?.split("@")[0] ||
    "Account";
  const initials = getInitials(
    displayName?.trim() || resolvedName || user?.email || "?"
  );

  useEffect(() => {
    setMobileOpen(false);
    setUserMenuOpen(false);
  }, [pathname]);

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

  const navVisibility = isEmployer ? "hidden lg:flex" : "hidden md:flex";
  const menuButtonVisibility = isEmployer ? "lg:hidden" : "md:hidden";

  const renderNavLink = (item: NavItem, onNavigate?: () => void) => {
    const active = item.isActive(pathname);
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        onClick={onNavigate}
        className={cn(
          "inline-flex items-center min-h-[44px] px-8 rounded-control font-label text-label-lg whitespace-nowrap transition-colors duration-150 ease-out",
          active
            ? "text-primary bg-primary-subtle"
            : "text-text-muted hover:text-text hover:bg-surface-subtle"
        )}
      >
        {item.label}
      </Link>
    );
  };

  const renderMobileLink = (item: NavItem) => {
    const active = item.isActive(pathname);
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        onClick={() => setMobileOpen(false)}
        className={cn(
          "flex items-center gap-12 min-h-[44px] px-16 py-8 rounded-control font-label text-label-lg transition-colors duration-150 ease-out",
          active
            ? "bg-primary-subtle text-on-primary-subtle"
            : "text-text hover:bg-surface-subtle"
        )}
      >
        <Icon name={item.icon} size={20} />
        {item.label}
      </Link>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg">
      <header className="sticky top-0 z-40 w-full bg-surface/90 backdrop-blur-md border-b border-border">
        <div className="max-w-[1280px] mx-auto px-16 lg:px-24 h-[64px] flex items-center justify-between gap-16">
          <div className="flex items-center gap-24 min-w-0">
            <Link
              href="/"
              className="flex items-center gap-8 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 shrink-0"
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

            <nav
              aria-label={isEmployer ? "Employer navigation" : "Seeker navigation"}
              className={cn("items-center gap-4", navVisibility)}
            >
              {navItems.map((item) => renderNavLink(item))}
            </nav>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <ThemeToggle />
            <Link
              href="/notifications"
              aria-label={
                unreadCount > 0
                  ? `Notifications (${unreadCount} unread)`
                  : "Notifications"
              }
              className="relative inline-flex items-center justify-center w-[44px] h-[44px] rounded-control text-text-muted hover:text-text hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors duration-150 ease-out"
            >
              <Icon name="notifications" size={22} />
              {unreadCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute top-[5px] right-[5px] inline-flex items-center justify-center min-w-[18px] h-[18px] px-4 rounded-full bg-primary text-primary-foreground font-mono text-[10px] leading-none font-semibold tabular-nums"
                >
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-8 min-h-[44px] px-8 rounded-control text-text hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors duration-150 ease-out"
                  aria-label={`Open account menu for ${accountName}`}
                  aria-expanded={userMenuOpen}
                  aria-haspopup="menu"
                >
                  <span
                    className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-full bg-primary-subtle text-on-primary-subtle font-label text-label-md"
                    aria-hidden="true"
                  >
                    {initials}
                  </span>
                  <span className="hidden xl:inline font-label text-label-lg text-text max-w-[140px] truncate">
                    {accountName}
                  </span>
                  <Icon name="expand_more" size={18} className="text-text-muted hidden sm:inline-block" />
                </button>
                {userMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-8 w-[240px] rounded-card border border-border bg-surface shadow-modal py-8 z-50"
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
                      href="/dashboard"
                      className="flex items-center gap-12 px-16 min-h-[44px] font-body text-body-md text-text hover:bg-surface-subtle hover:text-primary transition-colors duration-150 ease-out"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Icon name="dashboard" size={18} />
                      Dashboard
                    </Link>
                    <Link
                      role="menuitem"
                      href={secondaryHref}
                      className="flex items-center gap-12 px-16 min-h-[44px] font-body text-body-md text-text hover:bg-surface-subtle hover:text-primary transition-colors duration-150 ease-out"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Icon name="assignment" size={18} />
                      {secondaryLabel}
                    </Link>
                    <Link
                      role="menuitem"
                      href={profileHref}
                      className="flex items-center gap-12 px-16 min-h-[44px] font-body text-body-md text-text hover:bg-surface-subtle hover:text-primary transition-colors duration-150 ease-out"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Icon name="person" size={18} />
                      {isEmployer ? "Company profile" : "Profile"}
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
              <Link
                href="/login"
                className="inline-flex items-center justify-center min-h-[44px] px-16 rounded-control text-text hover:bg-surface-subtle font-label text-label-lg transition-colors duration-150 ease-out"
              >
                Sign in
              </Link>
            )}

            <button
              type="button"
              className={cn(
                "items-center justify-center w-[44px] h-[44px] rounded-control text-text-muted hover:text-text hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors duration-150 ease-out",
                menuButtonVisibility,
                "inline-flex"
              )}
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
            >
              <Icon name="menu" size={22} />
            </button>
          </div>
        </div>
      </header>

      <Drawer open={mobileOpen} onOpenChange={setMobileOpen} side="left">
        <nav
          aria-label={isEmployer ? "Employer mobile navigation" : "Seeker mobile navigation"}
          className="flex flex-col gap-4"
        >
          {navItems.map((item) => renderMobileLink(item))}
          <div className="my-8 border-t border-border" />
          <Link
            href="/notifications"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-12 min-h-[44px] px-16 py-8 rounded-control font-label text-label-lg text-text hover:bg-surface-subtle transition-colors duration-150 ease-out"
          >
            <Icon name="notifications" size={20} />
            Notifications
            {unreadCount > 0 && (
              <span className="ml-auto min-w-[22px] h-[20px] px-6 rounded-full bg-primary text-primary-foreground font-mono text-[11px] font-semibold flex items-center justify-center tabular-nums">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </Link>
          <Link
            href="/settings"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-12 min-h-[44px] px-16 py-8 rounded-control font-label text-label-lg text-text hover:bg-surface-subtle transition-colors duration-150 ease-out"
          >
            <Icon name="settings" size={20} />
            Settings
          </Link>
          <div className="my-8 border-t border-border" />
          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                logout();
              }}
              className="flex w-full items-center gap-12 min-h-[44px] px-16 py-8 rounded-control font-label text-label-lg text-danger hover:bg-danger-subtle transition-colors duration-150 ease-out"
            >
              <Icon name="logout" size={20} />
              Sign out
            </button>
          ) : (
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center min-h-[44px] px-16 py-8 rounded-control bg-primary text-primary-foreground font-label text-label-lg hover:bg-primary-hover transition-colors duration-150 ease-out"
            >
              Sign in
            </Link>
          )}
        </nav>
      </Drawer>

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-16 lg:px-24 py-32 lg:py-48">
        {children}
      </main>

      <footer className="bg-surface border-t border-border py-24 mt-auto">
        <div className="max-w-[1280px] mx-auto px-16 lg:px-24 flex flex-col sm:flex-row items-center justify-between gap-16">
          <p className="font-label-sm text-label-sm text-text-muted">
            © {new Date().getFullYear()} Anywork. All rights reserved.
          </p>
          <div className="flex items-center gap-24">
            <Link
              href="/jobs"
              className="font-label-sm text-label-sm text-text-muted hover:text-text transition-colors duration-150 ease-out"
            >
              Find jobs
            </Link>
            <Link
              href="/settings"
              className="font-label-sm text-label-sm text-text-muted hover:text-text transition-colors duration-150 ease-out"
            >
              Settings
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default AppShell;
