"use client";

import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";

interface AppShellProps {
  children: React.ReactNode;
  /** Display name from the loaded profile (falls back to the account email). */
  displayName?: string;
}

export function AppShell({ children, displayName }: AppShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-bg">
      <Navbar displayName={displayName} />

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
