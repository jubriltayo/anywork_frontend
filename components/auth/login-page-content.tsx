"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AuthService } from "@/lib/services/auth";
import { Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function LoginPageContent() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});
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
        // Map server error to fields or show general error
        const msg = response.error || "Invalid email or password";
        setError(msg);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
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
            Welcome back
          </h1>
          <p className="text-text-muted text-lg mb-10">
            Sign in to your account to continue
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div className="space-y-2">
              <label className="block text-text font-semibold text-sm">
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                  error={Boolean(fieldErrors.email)}
                  className={cn(
                    fieldErrors.email && "border-destructive"
                  )}
                />
              </div>
              {fieldErrors.email && (
                <p className="text-destructive text-xs">{fieldErrors.email}</p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-text font-semibold text-sm">
                  Password
                </label>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <Input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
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
                  Signing in…
                </span>
              ) : (
                <>
                  Sign in <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </form>

          <p className="text-text-muted text-sm mt-8 text-center">
            Don't have an account?{" "}
            <Link href="/register" className="text-primary font-medium hover:underline">
              Create one free
            </Link>
          </p>
        </div>
      </div>

      {/* Right — brand panel (hidden on mobile) */}
      <div className="hidden lg:flex flex-1 flex-col justify-between border-l border-border/50 p-16 bg-primary/5">
        <div className="relative">
          <div className="absolute inset-0 pointer-events-none opacity-40" style={{ backgroundImage: `radial-gradient(circle at 20% 30%, var(--color-primary) 0%, transparent 40%)` }} />
          <p className="text-text font-semibold text-xs uppercase tracking-wider mb-6 relative z-10">
            Join teams hiring on Anywork
          </p>
          <div className="flex flex-wrap gap-4 relative z-10">
            {["Acme Corp", "Buildco", "Nexus", "Dataflow", "Stackd"].map((name) => (
              <span
                key={name}
                className="px-4 py-2 rounded-lg border border-border/60 bg-surface text-text-muted text-sm hover:border-primary/50 transition-colors"
              >
                {name}
              </span>
            ))}
          </div>
        </div>

        <div className="relative mt-16">
          <div className="text-3xl font-display font-bold text-text tracking-tight leading-tight max-w-md relative z-10">
            "Find work anywhere, hire talent anywhere."
          </div>
          <div className="mt-8 flex items-center gap-4 relative z-10">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <span className="font-bold text-xs">AW</span>
            </div>
            <div>
              <p className="text-text font-semibold text-sm">Anywork Team</p>
              <p className="text-text-muted text-xs">Building the future of work</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
