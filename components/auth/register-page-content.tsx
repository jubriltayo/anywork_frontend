"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AuthService } from "@/lib/services/auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

type Role = "job_seeker" | "employer";

const ROLE_OPTIONS: Record<Role, { label: string; description: string; icon: string }> = {
  job_seeker: {
    label: "I'm looking for work",
    description: "Browse jobs, upload your resume, and track applications.",
    icon: "work",
  },
  employer: {
    label: "I'm hiring talent",
    description: "Post jobs, review applications, and manage your company profile.",
    icon: "work",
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
      clientError = "Invalid email format";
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
    <div className="bg-bg min-h-screen grid grid-cols-1 lg:grid-cols-12">
      {/* Left — form */}
      <main className="lg:col-span-6 flex flex-col justify-between p-32 sm:p-48 lg:p-48 bg-surface dark:bg-dark-surface">
        <Link href="/" className="flex items-center gap-4 mb-40 group" aria-label="Anywork home">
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

        <div className="max-w-md w-full mx-auto">
          <h1 className="font-display text-3xl font-bold text-text tracking-tight mb-2">
            Create your account
          </h1>
          <p className="font-body text-body-lg text-text-muted mb-40">
            Join Anywork and start in minutes
          </p>

          {/* Role choice */}
          <div className="grid grid-cols-2 gap-16 mb-40">
            {Object.entries(ROLE_OPTIONS).map(([key, opt]) => {
              const r = key as Role;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setRole(r)}
                  className={cn(
                    "flex flex-col items-start gap-4 p-24 rounded-card border transition-all duration-150 ease-out",
                    role === r
                      ? "border-primary bg-primary/5"
                      : "border-border bg-surface hover:border-primary/50 hover:bg-primary/5"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <Icon name={opt.icon} className={`w-5 h-5 ${role === r ? "text-primary" : "text-text-muted"}`} />
                    <span className={cn("font-semibold text-text", role === r ? "text-primary" : "")}>
                      {opt.label}
                    </span>
                  </div>
                  <p className="font-body text-body-md text-text-muted leading-relaxed">
                    {opt.description}
                  </p>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="space-y-32">
            {/* Email */}
            <div className="space-y-8">
              <label className="font-text font-sm text-text block mb-2">
                Email address
              </label>
              <div className="relative">
                <Icon name="mail" className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                  className="pl-12"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-8">
              <label className="font-text font-sm text-text block mb-2">
                Password
              </label>
              <div className="relative">
                <Icon name="lock" className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <Input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 characters"
                  required
                  className="pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-text"
                  aria-label="Toggle password visibility"
                >
                  <Icon name={showPassword ? "visibility_off" : "visibility"} size="20px" />
                </button>
              </div>
            </div>

            {/* Confirm password */}
            <div className="space-y-8">
              <label className="font-text font-sm text-text block mb-2">
                Confirm password
              </label>
              <Input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat your password"
                required
                className="w-full"
              />
            </div>

            {/* Role hint */}
            <div className="rounded-card border border-primary/20 bg-primary/5 p-4 flex items-start gap-4">
              <div className="w-5 h-5 rounded bg-primary flex items-center justify-center text-primary-foreground shrink-0 mt-0.5">
                <Icon name={ROLE_OPTIONS[role].icon} className="w-3 h-3" />
              </div>
              <p className="font-body text-body-sm text-text leading-relaxed">
                {role === "employer"
                  ? "You'll be able to post jobs, review applications, and manage your company profile."
                  : "You'll be able to browse jobs, upload your resume, and track all your applications."}
              </p>
            </div>

            {/* General error */}
            {error && (
              <div className="rounded-lg border border-danger/20 bg-danger/10 p-4 text-danger text-sm">
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center min-h-[44px] px-24 py-2 rounded bg-primary text-primary-foreground font-semibold hover:bg-primary/90 disabled:opacity-50 transition-colors duration-150 ease-out"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 rounded-full border-2 border-primary-foreground border-t-primary-foreground/30 animate-spin" />
                  Creating account…
                </span>
              ) : (
                <>
                  Create account <Icon name="arrow_forward" size="20px" className="ml-2" />
                </>
              )}
            </button>
          </form>

          <p className="font-body text-body-sm text-text-muted text-center mt-40">
            Already have an account?{" "}
            <Link href="/login" className="font-text font-medium text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </main>

      {/* Right — brand panel */}
      <aside className="hidden lg:flex lg:col-span-6 bg-primary-subtle/5 p-48 flex-col justify-between relative overflow-hidden">
        <div className="relative">
          <div className="absolute inset-0 pointer-events-none opacity-40" style={{ backgroundImage: `radial-gradient(circle at 80% 20%, var(--color-primary) 0%, transparent 40%)` }} />
          <p className="font-text font-sm text-text uppercase tracking-wider mb-24 relative z-10">
            Find work anywhere, hire talent anywhere
          </p>
          <div className="flex flex-wrap gap-16 relative z-10">
            {["Lagos", "Nairobi", "Accra", "Johannesburg", "Kampala", "Dakar"].map((city) => (
              <span
                key={city}
                className="px-16 py-2 rounded-lg border border-border/60 bg-surface text-text-muted text-sm hover:border-primary/50 transition-colors duration-150 ease-out"
              >
                {city}
              </span>
            ))}
          </div>
        </div>

        <div className="relative mt-48">
          <div className="text-3xl font-display font-bold text-text tracking-tight leading-tight max-w-md relative z-10">
            "The modern job board for the African tech market and beyond."
          </div>
          <div className="mt-48 flex items-center gap-4 relative z-10">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <span className="font-bold text-xs">AW</span>
            </div>
            <div>
              <p className="font-text font-semibold text-sm">Anywork</p>
              <p className="font-body text-body-xs text-text-muted">
                Connecting talent & opportunity
              </p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export default RegisterPageContent;
