"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AuthService } from "@/lib/services/auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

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
    <div className="bg-bg min-h-screen grid grid-cols-1 lg:grid-cols-12">
      {/* Left — form */}
      <main className="lg:col-span-6 flex flex-col justify-between p-32 sm:p-48 lg:p-48 bg-surface dark:bg-dark-surface">
        {/* Top Bar */}
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded" aria-label="Anywork home">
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
          <button
            id="theme-toggle"
            type="button"
            aria-label="Toggle dark mode"
            className="inline-flex items-center justify-center w-[44px] h-[44px] rounded text-text-muted dark:text-dark-muted hover:bg-surface-subtle dark:hover:bg-dark-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150 ease-out"
          >
            <Icon name="dark_mode" size="20px" className="dark:hidden" />
            <Icon name="light_mode" size="20px" className="hidden dark:inline-block" />
          </button>
        </div>

        {/* Centered Form */}
        <div className="w-full max-w-md mx-auto my-48 flex flex-col gap-32">
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-headline-lg-mobile md:text-headline-md text-text">
              Welcome back
            </h1>
            <p className="font-body text-body-md text-text-muted">
              Sign in to manage your applications, resumes, or open roles.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-32" noValidate>
            {/* Email */}
            <label className="flex flex-col gap-2">
              <span className="font-text font-semibold text-sm text-text">
                Email address
              </span>
              <div className="relative flex items-center">
                <Icon name="mail" className="absolute left-4 text-text-muted text-[20px] pointer-events-none" />
                <Input
                  type="email"
                  autoComplete="email"
                  placeholder="chidi@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="pl-12"
                />
              </div>
            </label>

            {/* Password with Reveal Toggle */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="font-text font-semibold text-sm text-text">
                  Password
                </label>
                <Link href="#forgot" className="font-text font-sm text-primary hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative flex items-center">
                <Icon name="lock" className="absolute left-4 text-text-muted text-[20px] pointer-events-none" />
                <Input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="pr-40"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Show password"
                  className="absolute right-1 inline-flex items-center justify-center w-9 h-9 rounded text-text-muted hover:text-text"
                >
                  <Icon name={showPassword ? "visibility_off" : "visibility"} size="20px" />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-16 w-full inline-flex items-center justify-center min-h-[44px] px-24 py-2 rounded bg-primary text-primary-foreground font-semibold hover:bg-primary/90 disabled:opacity-50 transition-colors duration-150 ease-out"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 rounded-full border-2 border-primary-foreground border-t-primary-foreground/30 animate-spin" />
                  Signing in…
                </span>
              ) : (
                <span>Sign in</span>
              )}
            </button>
          </form>

          <p className="font-body text-body-md text-text-muted text-center">
            New to Anywork?{" "}
            <Link href="/register" className="font-text font-medium text-primary hover:underline">
              Create an account
            </Link>
          </p>

          <p className="font-label text-label-sm text-text-muted">
            © {new Date().getFullYear()} Anywork. All rights reserved.
          </p>
        </div>
      </main>

      {/* Right — Deep Teal Brand Panel (hidden on mobile) */}
      <aside className="hidden lg:flex lg:col-span-6 bg-primary dark:bg-bg p-48 flex-col justify-between relative overflow-hidden">
        <div className="flex flex-col gap-32 max-w-lg z-10">
          <span className="inline-flex self-start items-center px-16 py-2 rounded-full bg-accent text-accent-foreground font-text font-sm">
            Africa & global remote
          </span>
          <h2 className="font-display text-headline-lg text-text tracking-tight">
            Your next career milestone starts with a clear match.
          </h2>
          <p className="font-body text-body-lg text-text dark:text-text-muted">
            Track every application in real time, share verified resumes, and connect directly with hiring teams.
          </p>
        </div>

        <div className="rounded-card overflow-hidden border border-white/10 shadow-lg max-w-lg z-10">
          <img
            src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&q=80"
            alt="Tech professionals collaborating at a modern desk"
            className="w-full h-72 object-cover"
            loading="lazy"
          />
        </div>
      </aside>
    </div>
  );
}

export default LoginPageContent;
