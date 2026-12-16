"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { AuthService } from "@/lib/services/auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export function LoginPageContent() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (AuthService.isAuthenticated()) router.push("/dashboard");
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await AuthService.login({ email, password });
      if (response.success && response.user) {
        const params = new URLSearchParams(
          typeof window !== "undefined" ? window.location.search : ""
        );
        const callback = params.get("callback") || "/dashboard";
        router.push(callback);
      } else {
        setError(response.error || "Invalid email or password");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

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

            {error && (
              <div
                role="alert"
                className="flex items-start gap-8 rounded-control border border-danger/30 bg-danger-subtle p-12 font-body text-body-md text-on-danger-subtle"
              >
                <Icon name="error" size={20} className="shrink-0 mt-1" />
                <span>{error}</span>
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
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

      {/* Right Column: Deep Teal Brand Panel (hidden on mobile) */}
      <aside className="hidden lg:flex lg:col-span-6 bg-primary dark:bg-dark-background p-64 flex-col justify-between relative overflow-hidden">
        <div className="flex flex-col gap-16 max-w-lg z-10">
          <span className="inline-flex self-start items-center px-16 py-4 rounded-full bg-accent text-on-accent font-label text-label-md">
            Africa &amp; global remote
          </span>
          <h2 className="font-headline text-headline-lg text-primary-foreground dark:text-text text-balance">
            Your next career milestone starts with a clear match.
          </h2>
          <p className="font-body text-body-lg text-primary-foreground/90 dark:text-text-muted text-pretty">
            Track every application in real time, share verified resumes, and
            connect directly with hiring teams.
          </p>
        </div>

        <div className="rounded-lg overflow-hidden border border-primary-foreground/20 dark:border-border shadow-lg max-w-lg z-10">
          <Image
            src="/images/auth-team.jpg"
            alt="Tech professionals collaborating at a modern desk"
            width={800}
            height={600}
            className="w-full h-72 object-cover"
            priority
          />
        </div>
      </aside>
    </div>
  );
}

export default LoginPageContent;
