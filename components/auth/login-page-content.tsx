"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/hooks/use-auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { AuthBrandPanel } from "@/components/auth/auth-brand-panel";

const DEMO_ACCOUNTS = {
  job_seeker: {
    email: "demo.seeker@example.com",
    password: "anywork-demo",
    label: "Try as job seeker",
  },
  employer: {
    email: "demo.employer@example.com",
    password: "anywork-demo",
    label: "Try as employer",
  },
} as const;

type DemoRole = keyof typeof DEMO_ACCOUNTS;

export function LoginPageContent() {
  const router = useRouter();
  const { login, isAuthenticated, isLoading, authError } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState<DemoRole | null>(null);
  const busy = loading || demoLoading !== null;

  useEffect(() => {
    if (isLoading || !isAuthenticated) return;
    const params = new URLSearchParams(window.location.search);
    const callback = params.get("callback") || "/dashboard";
    router.push(callback);
  }, [isAuthenticated, isLoading, router]);

  const attemptLogin = async (emailValue: string, passwordValue: string) => {
    setError("");
    try {
      const response = await login(emailValue, passwordValue);
      if (!response.success) {
        setError(response.error || "Invalid email or password");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setLoading(true);
    try {
      await attemptLogin(email, password);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role: DemoRole) => {
    if (busy) return;
    setDemoLoading(role);
    try {
      await attemptLogin(DEMO_ACCOUNTS[role].email, DEMO_ACCOUNTS[role].password);
    } finally {
      setDemoLoading(null);
    }
  };

  const displayError = error || authError;

  return (
    <div className="bg-bg dark:bg-dark-background min-h-screen grid grid-cols-1 lg:grid-cols-12">
      {/* Left Column: Sign In Form */}
      <main className="lg:col-span-6 flex flex-col justify-between p-24 sm:p-32 lg:p-64 bg-surface dark:bg-dark-surface">
        {/* Top Bar */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-control"
            aria-label="Anywork home"
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="text-primary dark:text-dark-primary shrink-0"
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
          <ThemeToggle />
        </div>

        {/* Centered Form */}
        <div className="w-full max-w-md mx-auto my-64 flex flex-col gap-24">
          <div className="flex flex-col gap-4">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-md text-text">
              Welcome back
            </h1>
            <p className="font-body text-body-md text-text-muted">
              Sign in to manage your applications, resumes, or open roles.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-16"
            noValidate
          >
            {/* Email */}
            <label className="flex flex-col gap-4">
              <span className="font-label text-label-lg text-text">
                Email address
              </span>
              <div className="relative flex items-center">
                <Icon
                  name="mail"
                  size={20}
                  className="absolute left-16 text-text-muted pointer-events-none"
                />
                <Input
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="pl-[42px]"
                />
              </div>
            </label>

            {/* Password with Reveal Toggle */}
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-8">
                <label
                  htmlFor="login-password"
                  className="font-label text-label-lg text-text"
                >
                  Password
                </label>
              </div>
              <div className="relative flex items-center">
                <Icon
                  name="lock"
                  size={20}
                  className="absolute left-16 text-text-muted pointer-events-none"
                />
                <Input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="pl-[42px] pr-48"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-2 inline-flex items-center justify-center w-[44px] h-[44px] rounded-control text-text-muted hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors duration-150 ease-out"
                >
                  <Icon
                    name={showPassword ? "visibility_off" : "visibility"}
                    size={20}
                  />
                </button>
              </div>
            </div>

            {displayError && (
              <div
                role="alert"
                className="flex items-start gap-8 rounded-control border border-danger/30 bg-danger-subtle p-12 font-body text-body-md text-on-danger-subtle"
              >
                <Icon name="error" size={20} className="shrink-0 mt-1" />
                <span>{displayError}</span>
              </div>
            )}

            <Button
              type="submit"
              disabled={busy}
              className="mt-8 w-full"
            >
              {loading ? (
                <>
                  <span
                    aria-hidden="true"
                    className="w-[16px] h-[16px] rounded-full border-2 border-primary-foreground border-t-transparent animate-spin"
                  />
                  Signing in…
                </>
              ) : (
                "Sign in"
              )}
            </Button>
          </form>

          <section
            aria-labelledby="demo-accounts-heading"
            className="flex flex-col gap-12 rounded-lg border border-border bg-surface-subtle/50 p-16"
          >
            <div className="flex flex-col gap-4">
              <h2
                id="demo-accounts-heading"
                className="font-title text-title-md text-text"
              >
                Just exploring? Try a demo account
              </h2>
              <p className="font-body text-body-sm text-text-muted">
                Demo data is fictional and shared with other visitors.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
              {(Object.keys(DEMO_ACCOUNTS) as DemoRole[]).map((role) => {
                const isDemoLoading = demoLoading === role;
                return (
                  <Button
                    key={role}
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => handleDemoLogin(role)}
                    disabled={busy}
                    className="w-full"
                  >
                    {isDemoLoading ? (
                      <>
                        <span
                          aria-hidden="true"
                          className="h-[16px] w-[16px] rounded-full border-2 border-primary border-t-transparent animate-spin"
                        />
                        Signing in…
                      </>
                    ) : (
                      DEMO_ACCOUNTS[role].label
                    )}
                  </Button>
                );
              })}
            </div>
          </section>

          <p className="font-body text-body-md text-text-muted text-center">
            New to Anywork?{" "}
            <Link
              href="/register"
              className="font-label text-label-lg text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
            >
              Create an account
            </Link>
          </p>
        </div>

        <p className="font-label text-label-sm text-text-muted">
          © {new Date().getFullYear()} Anywork. All rights reserved.
        </p>
      </main>

      <AuthBrandPanel
        badge="Africa & global remote"
        title="Your next career milestone starts with a clear match."
        description="Track every application in real time, share verified resumes, and connect directly with hiring teams."
        imageSrc="/images/auth-team.jpg"
        imageAlt="Tech professionals collaborating at a modern desk"
      />
    </div>
  );
}

export default LoginPageContent;
