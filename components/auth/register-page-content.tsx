"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AuthService } from "@/lib/services/auth";
import { Mail, Lock, Eye, EyeOff, User, Building2, ArrowRight } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Role = "job_seeker" | "employer";

const ROLE_OPTIONS: Record<Role, { label: string; description: string; icon: React.ElementType }> = {
  job_seeker: {
    label: "I'm looking for work",
    description: "Browse jobs, upload your resume, and track applications.",
    icon: User,
  },
  employer: {
    label: "I'm hiring talent",
    description: "Post jobs, review applications, and manage your company profile.",
    icon: Building2,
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
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (AuthService.isAuthenticated()) router.push("/dashboard");
  }, [router]);

  const RoleIcon = ROLE_OPTIONS[role].icon;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});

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
        const msg = response.error || "Registration failed";
        setError(msg);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-background min-h-screen flex flex-col lg:flex-row">
      {/* Left — form */}
      <div className="flex-1 flex flex-col justify-center px-6 py-12 lg:px-12 lg:py-24">
        <div className="max-w-md w-full mx-auto lg:mx-0">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-10 group">
            <Logo variant="mark" size={30} />
            <span className="font-display font-bold text-text tracking-tight">
              Anywork
            </span>
          </Link>

          <h1 className="font-display text-3xl font-bold text-text tracking-tight mb-2">
            Create your account
          </h1>
          <p className="text-text-muted text-lg mb-10">
            Join AnyWork and start in minutes
          </p>

          {/* Role choice */}
          <div className="grid grid-cols-2 gap-4 mb-10">
            {Object.entries(ROLE_OPTIONS).map(([key, opt]) => {
              const r = key as Role;
              const Icon = opt.icon;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setRole(r)}
                  className={cn(
                    "flex flex-col items-start gap-3 p-5 rounded-card border transition-all",
                    role === r
                      ? "border-primary bg-primary/5"
                      : "border-border bg-surface hover:border-primary/50 hover:bg-primary/5"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <Icon className={`w-5 h-5 ${role === r ? "text-primary" : "text-text-muted"}`} />
                    <span className={cn(
                      "font-semibold text-text",
                      role === r ? "text-primary" : ""
                    )}>{opt.label}</span>
                  </div>
                  <p className="text-text-muted text-sm leading-relaxed">
                    {opt.description}
                  </p>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div className="space-y-2">
              <label className="block text-text font-semibold text-sm">Email address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                  error={Boolean(fieldErrors.email)}
                />
              </div>
              {fieldErrors.email && (
                <p className="text-destructive text-xs">{fieldErrors.email}</p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-text font-semibold text-sm">Password</label>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <Input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 characters"
                  required
                  error={Boolean(fieldErrors.password)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text transition-colors"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="text-destructive text-xs">{fieldErrors.password}</p>
              )}
            </div>

            {/* Confirm password */}
            <div className="space-y-2">
              <label className="block text-text font-semibold text-sm">Confirm password</label>
              <Input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat your password"
                required
              />
            </div>

            {/* Role hint */}
            <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 flex items-start gap-3">
              <div className={`w-5 h-5 rounded bg-primary flex items-center justify-center text-primary-foreground shrink-0 mt-0.5`}>
                <RoleIcon className="w-3 h-3" />
              </div>
              <p className="text-text text-sm leading-relaxed">
                {role === "employer"
                  ? "You'll be able to post jobs, review applications, and manage your company profile."
                  : "You'll be able to browse jobs, upload your resume, and track all your applications."}
              </p>
            </div>

            {/* General error */}
            {error && (
              <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-destructive text-sm">
                {error}
              </div>
            )}

            {/* Submit */}
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 rounded-full border-2 border-primary-foreground border-t-primary-foreground/30 animate-spin" />
                  Creating account…
                </span>
              ) : (
                <>
                  Create account <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </form>

          <p className="text-text-muted text-sm mt-8 text-center">
            Already have an account?{" "}
            <Link href="/login" className="text-primary font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>

      {/* Right — brand panel (hidden on mobile) */}
      <div className="hidden lg:flex flex-1 flex-col justify-between border-l border-border/50 p-16 bg-primary/5">
        <div className="relative">
          <div className="absolute inset-0 pointer-events-none opacity-40" style={{ backgroundImage: `radial-gradient(circle at 80% 20%, var(--color-primary) 0%, transparent 40%)` }} />
          <p className="text-text font-semibold text-xs uppercase tracking-wider mb-6 relative z-10">
            Find work anywhere, hire talent anywhere
          </p>
          <div className="flex flex-wrap gap-4 relative z-10">
            {["Lagos", "Nairobi", "Accra", "Johannesburg", "Kampala", "Dakar"].map((city) => (
              <span
                key={city}
                className="px-4 py-2 rounded-lg border border-border/60 bg-surface text-text-muted text-sm hover:border-primary/50 transition-colors"
              >
                {city}
              </span>
            ))}
          </div>
        </div>

        <div className="relative mt-16">
          <div className="text-3xl font-display font-bold text-text tracking-tight leading-tight max-w-md relative z-10">
            "The modern job board for the African tech market and beyond."
          </div>
          <div className="mt-8 flex items-center gap-4 relative z-10">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <span className="font-bold text-xs">AW</span>
            </div>
            <div>
              <p className="text-text font-semibold text-sm">Anywork</p>
              <p className="text-text-muted text-xs">Connecting talent &amp; opportunity</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
