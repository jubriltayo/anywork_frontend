"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/hooks/use-auth";
import { useNotifications } from "@/lib/contexts/notification-context";
import { JobSeekerService } from "@/lib/services/job-seeker";
import { getCachedEmployer } from "@/lib/cache";
import { Icon } from "@/components/ui/icon";
import { Drawer } from "@/components/ui/drawer";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: string;
  isActive: (pathname: string) => boolean;
}

function isSection(pathname: string, base: string): boolean {
  return pathname === base || pathname.startsWith(`${base}/`);
}

const FIND_JOBS_ITEM: NavItem = {
  label: "Find jobs",
  href: "/jobs",
  icon: "work",
  isActive: (pathname) =>
    pathname === "/jobs" ||
    (pathname.startsWith("/jobs/") && !pathname.endsWith("/edit")),
};

const DASHBOARD_ITEM: NavItem = {
  label: "Dashboard",
  href: "/dashboard",
  icon: "dashboard",
  isActive: (pathname) => pathname === "/dashboard",
};

const SEEKER_ITEMS: NavItem[] = [
  FIND_JOBS_ITEM,
  DASHBOARD_ITEM,
  {
    label: "My applications",
    href: "/dashboard/applications",
    icon: "assignment",
    isActive: (pathname) => isSection(pathname, "/dashboard/applications"),
  },
];

const EMPLOYER_ITEMS: NavItem[] = [
  DASHBOARD_ITEM,
  {
    label: "My jobs",
    href: "/dashboard/employer/jobs",
    icon: "work",
    isActive: (pathname) => isSection(pathname, "/dashboard/employer/jobs"),
  },
  {
    label: "Applications",
    href: "/dashboard/employer/applications",
    icon: "people",
    isActive: (pathname) =>
      isSection(pathname, "/dashboard/employer/applications"),
  },
  {
    label: "Analytics",
    href: "/dashboard/analytics",
    icon: "bar_chart",
    isActive: (pathname) => isSection(pathname, "/dashboard/analytics"),
  },
];

const ADMIN_ITEMS: NavItem[] = [FIND_JOBS_ITEM, DASHBOARD_ITEM];
const PUBLIC_ITEMS: NavItem[] = [FIND_JOBS_ITEM];

function getNavItems(isAuthenticated: boolean, role?: string): NavItem[] {
  if (!isAuthenticated) return PUBLIC_ITEMS;
  if (role === "job_seeker") return SEEKER_ITEMS;
  if (role === "employer") return EMPLOYER_ITEMS;
  if (role === "admin") return ADMIN_ITEMS;
  return PUBLIC_ITEMS;
}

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

interface NavbarProps {
  /** Display name resolved from the loaded profile (falls back to the account email). */
  displayName?: string;
}

export function Navbar({ displayName }: NavbarProps = {}) {
  const { isAuthenticated, user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const pathname = usePathname() || "/";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [resolvedName, setResolvedName] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setResolvedName(null);
    if (!isAuthenticated || displayName?.trim() || !user?.user_id) return;
    if (user.role !== "job_seeker" && user.role !== "employer") return;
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
  }, [displayName, isAuthenticated, user]);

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

  const role = user?.role;
  const isEmployer = isAuthenticated && role === "employer";
  const navItems = getNavItems(isAuthenticated, role);

  const profileHref =
    role === "employer"
      ? "/dashboard/employer/profile"
      : role === "job_seeker"
        ? "/dashboard/job-seeker/profile"
        : null;
  const profileLabel = role === "employer" ? "Company profile" : "Profile";
  const profileIcon = role === "employer" ? "business" : "person";

  const accountName =
    displayName?.trim() ||
    resolvedName ||
    user?.email?.split("@")[0] ||
    "Account";
  const initials = getInitials(
    displayName?.trim() || resolvedName || user?.email || "?"
  );

  // Employer navigation is wider, so it collapses to the menu one breakpoint later.
  const navVisibility = isEmployer ? "hidden lg:flex" : "hidden md:flex";
  const menuButtonVisibility = isEmployer ? "lg:hidden" : "md:hidden";

  const renderNavLink = (item: NavItem) => {
    const active = item.isActive(pathname);
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "inline-flex items-center min-h-[44px] px-8 rounded-control font-label text-label-lg whitespace-nowrap transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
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
    <>
      <header className="sticky top-0 z-40 w-full bg-surface/90 backdrop-blur-md border-b border-border">
        <div className="max-w-[1280px] mx-auto px-16 lg:px-24 h-[64px] grid grid-cols-[auto_1fr_auto] md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-8 md:gap-16">
          <div className="col-start-1 flex items-center min-w-0">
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
          </div>

          <nav
            aria-label="Primary"
            className={cn(
              "col-start-2 items-center justify-center gap-4",
              navVisibility
            )}
          >
            {navItems.map((item) => renderNavLink(item))}
          </nav>

          <div className="col-start-3 flex items-center justify-end gap-4 min-w-0">
            <ThemeToggle />

            {isAuthenticated ? (
              <>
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
                    <Icon
                      name="expand_more"
                      size={18}
                      className="text-text-muted hidden lg:inline-block"
                    />
                  </button>
                  {userMenuOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 top-full mt-8 w-[240px] rounded-card border border-border bg-surface shadow-modal py-8 z-50"
                    >
                      <div className="px-16 py-8 border-b border-border mb-4">
                        <p className="font-label text-label-md text-text-muted">
                          Signed in as
                        </p>
                        <p className="font-body text-body-md text-text truncate">
                          {user?.email || "Account"}
                        </p>
                      </div>
                      {profileHref && (
                        <Link
                          role="menuitem"
                          href={profileHref}
                          className="flex items-center gap-12 px-16 min-h-[44px] font-body text-body-md text-text hover:bg-surface-subtle hover:text-primary transition-colors duration-150 ease-out"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <Icon name={profileIcon} size={18} />
                          {profileLabel}
                        </Link>
                      )}
                      {role === "employer" && (
                        <Link
                          role="menuitem"
                          href="/jobs"
                          className="flex items-center gap-12 px-16 min-h-[44px] font-body text-body-md text-text hover:bg-surface-subtle hover:text-primary transition-colors duration-150 ease-out"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <Icon name="work" size={18} />
                          Browse job board
                        </Link>
                      )}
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
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden sm:inline-flex items-center justify-center min-h-[44px] px-12 rounded-control text-text hover:bg-surface-subtle font-label text-label-lg transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="hidden sm:inline-flex items-center justify-center min-h-[44px] px-16 rounded-control bg-primary text-primary-foreground hover:bg-primary-hover font-label text-label-lg transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  Sign up
                </Link>
              </>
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
        <div className="flex flex-col gap-4">
          {isAuthenticated && (
            <div className="mb-8 rounded-control bg-surface-subtle px-16 py-12">
              <p className="font-label text-label-md text-text-muted">
                Signed in as
              </p>
              <p className="font-body text-body-md text-text truncate">
                {user?.email || "Account"}
              </p>
            </div>
          )}

          <nav aria-label="Mobile navigation" className="flex flex-col gap-4">
            {navItems.map((item) => renderMobileLink(item))}
          </nav>

          <div className="my-8 border-t border-border" />

          {isAuthenticated ? (
            <>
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
              {profileHref && (
                <Link
                  href={profileHref}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-12 min-h-[44px] px-16 py-8 rounded-control font-label text-label-lg text-text hover:bg-surface-subtle transition-colors duration-150 ease-out"
                >
                  <Icon name={profileIcon} size={20} />
                  {profileLabel}
                </Link>
              )}
              <Link
                href="/settings"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-12 min-h-[44px] px-16 py-8 rounded-control font-label text-label-lg text-text hover:bg-surface-subtle transition-colors duration-150 ease-out"
              >
                <Icon name="settings" size={20} />
                Settings
              </Link>
              <div className="my-8 border-t border-border" />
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
            </>
          ) : (
            <div className="flex flex-col gap-8 pt-8">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center min-h-[44px] px-16 py-8 rounded-control border border-border font-label text-label-lg text-text hover:bg-surface-subtle transition-colors duration-150 ease-out"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center min-h-[44px] px-16 py-8 rounded-control bg-primary text-primary-foreground hover:bg-primary-hover font-label text-label-lg transition-colors duration-150 ease-out"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </Drawer>
    </>
  );
}

export default Navbar;
