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
import { cn } from "@/lib/utils";

type Role = "job_seeker" | "employer";

const ROLE_OPTIONS: Record<
  Role,
  { label: string; description: string; icon: string }
> = {
  job_seeker: {
    label: "Looking for work",
    description: "Find and apply to open roles",
    icon: "person_search",
  },
  employer: {
    label: "Hiring talent",
    description: "Post jobs and review applicants",
    icon: "apartment",
  },
};

export function RegisterPageContent() {
  const router = useRouter();
  const [role, setRole] = useState<Role>("job_seeker");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (AuthService.isAuthenticated()) router.push("/dashboard");
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    let clientError: string | null = null;
    if (!email) clientError = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      clientError = "Enter a valid email address";
    else if (!password) clientError = "Password is required";
    else if (password.length < 8)
      clientError = "Password must be at least 8 characters";
    else if (password !== confirmPassword)
      clientError = "Passwords do not match";

    if (clientError) {
      setError(clientError);
      return;
    }

    setLoading(true);
    try {
      const response = await AuthService.register({ email, password, role });
      if (response.success) {
        router.push("/login");
      } else {
        setError(response.error || "Registration failed");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-bg dark:bg-dark-background min-h-screen grid grid-cols-1 lg:grid-cols-12">
      {/* Left Column: Role-First Registration Form */}
      <main className="lg:col-span-6 flex flex-col justify-between p-24 sm:p-32 lg:p-64 bg-surface dark:bg-dark-surface">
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

        <div className="w-full max-w-md mx-auto my-48 flex flex-col gap-24">
          <div className="flex flex-col gap-4">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-md text-text">
              Create your account
            </h1>
            <p className="font-body text-body-md text-text-muted">
              Choose how you want to use Anywork.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-16"
            noValidate
          >
            {/* Step 1: Role Choice Cards */}
            <fieldset className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <legend className="sr-only">Account role</legend>
              {(Object.keys(ROLE_OPTIONS) as Role[]).map((key) => {
                const opt = ROLE_OPTIONS[key];
                const selected = role === key;
                return (
                  <label
                    key={key}
                    className={cn(
                      "cursor-pointer rounded-card p-16 flex flex-col gap-4 transition-colors duration-150 ease-out focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-surface",
                      selected
                        ? "border-2 border-primary bg-primary-subtle"
                        : "border border-border bg-surface hover:border-primary"
                    )}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={key}
                      checked={selected}
                      onChange={() => setRole(key)}
                      className="sr-only"
                    />
                    <div className="flex items-center justify-between">
                      <Icon
                        name={opt.icon}
                        size={22}
                        className={cn(
                          selected
                            ? "text-on-primary-subtle"
                            : "text-text-muted"
                        )}
                      />
                      {selected && (
                        <Icon
                          name="check_circle"
                          size={18}
                          className="text-on-primary-subtle"
                        />
                      )}
                    </div>
                    <span className="font-title text-title-md text-text">
                      {opt.label}
                    </span>
                    <span
                      className={cn(
                        "font-label text-label-sm",
                        selected
                          ? "text-on-primary-subtle"
                          : "text-text-muted"
                      )}
                    >
                      {opt.description}
                    </span>
                  </label>
                );
              })}
            </fieldset>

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

            {/* Password */}
            <div className="flex flex-col gap-4">
              <label
                htmlFor="reg-password"
                className="font-label text-label-lg text-text"
              >
                Password
              </label>
              <div className="relative flex items-center">
                <Icon
                  name="lock"
                  size={20}
                  className="absolute left-16 text-text-muted pointer-events-none"
                />
                <Input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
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

            {/* Confirm password */}
            <div className="flex flex-col gap-4">
              <label
                htmlFor="reg-confirm-password"
                className="font-label text-label-lg text-text"
              >
                Confirm password
              </label>
              <div className="relative flex items-center">
                <Icon
                  name="lock"
                  size={20}
                  className="absolute left-16 text-text-muted pointer-events-none"
                />
                <Input
                  id="reg-confirm-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Repeat your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="pl-[42px]"
                />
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
                  Creating account…
                </>
              ) : (
                <>
                  Create account
                  <Icon name="arrow_forward" size={20} />
                </>
              )}
            </Button>
          </form>

          <p className="font-body text-body-md text-text-muted text-center">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-label text-label-lg text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
            >
              Sign in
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
            Built for clarity
          </span>
          <h2 className="font-headline text-headline-lg text-primary-foreground dark:text-text text-balance">
            Join job seekers and hiring teams on Anywork.
          </h2>
          <p className="font-body text-body-lg text-primary-foreground/90 dark:text-text-muted text-pretty">
            Whether you are looking for your next role or building a distributed
            product team, start in under two minutes.
          </p>
        </div>

        <div className="rounded-lg overflow-hidden border border-primary-foreground/20 dark:border-border shadow-lg max-w-lg z-10">
          <Image
            src="/images/employer-team.jpg"
            alt="Hiring team collaborating around a table"
            width={800}
            height={600}
            className="w-full h-72 object-cover"
          />
        </div>
      </aside>
    </div>
  );
}

export default RegisterPageContent;
