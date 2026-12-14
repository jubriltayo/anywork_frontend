"use client";

import type React from "react";
import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/lib/hooks/use-auth";
import { useRouter } from "next/navigation";
import { EmployerService } from "@/lib/services/employer";
import type { Employer } from "@/lib/types/api";
import Link from "next/link";
import { ArrowLeft, Save, Check, Building2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar } from "@/components/ui/avatar";

const labelClass = "block text-text font-semibold text-sm mb-2";

export function EmployerProfilePageContent() {
  const { requireAuth, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && user.role !== "employer") router.push("/dashboard");
  }, [user, router]);

  const [profile, setProfile] = useState<Employer | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const loadProfile = useCallback(async () => {
    if (!requireAuth() || !user) return;
    try {
      const res = await EmployerService.getProfile(user.user_id);
      setProfile(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load profile");
    } finally {
      setLoading(false);
    }
  }, [requireAuth, user]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !user) return;
    setError(""); setSaving(true);
    try {
      await EmployerService.updateProfile(user.user_id, {
        company_name: profile.company_name,
        company_description: profile.company_description ?? null,
        website: profile.website ?? null,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !profile) {
    return (
      <main className="bg-background min-h-screen pt-24 pb-20 px-6">
        <div className="max-w-2xl mx-auto">
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-8 h-8 rounded-full border-2 border-border border-t-primary animate-spin" />
            <p className="text-text-muted text-sm mt-3">Loading profile…</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-background min-h-screen pt-24 pb-20 px-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/dashboard"
            className="w-9 h-9 rounded-card border border-border bg-surface flex items-center justify-center text-text-muted hover:text-primary hover:border-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="font-display text-2xl font-bold text-text tracking-tight">
              Company profile
            </h1>
            <p className="text-text-muted text-sm">
              Update your company information
            </p>
          </div>
        </div>

        <div className="rounded-card border border-border bg-surface shadow-soft p-8">
          <div className="flex items-center gap-4 mb-8 pb-8 border-b border-border/50">
            <Avatar name={profile.company_name} size={44} />
            <div>
              <p className="text-text font-bold text-sm">{profile.company_name}</p>
              <p className="text-text-muted text-xs">Employer account</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className={labelClass}>Company name</label>
              <Input
                type="text"
                value={profile.company_name}
                onChange={(e) => setProfile({ ...profile, company_name: e.target.value })}
                placeholder="Your Company Inc."
                required
                className="w-full"
              />
            </div>

            <div>
              <label className={labelClass}>Company description</label>
              <Textarea
                value={profile.company_description ?? ""}
                onChange={(e) => setProfile({ ...profile, company_description: e.target.value })}
                placeholder="Tell candidates what makes your company a great place to work…"
                rows={5}
                className="w-full resize-none leading-relaxed"
              />
            </div>

            <div>
              <label className={labelClass}>Website</label>
              <Input
                type="url"
                value={profile.website ?? ""}
                onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                placeholder="https://yourcompany.com"
                className="w-full"
              />
            </div>

            {error && (
              <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-destructive text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-7 py-3.5 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 disabled:opacity-50 transition-all"
            >
              {saving ? (
                <span className="w-4 h-4 rounded-full border-2 border-primary-foreground border-t-primary-foreground/30 animate-spin" />
              ) : saved ? (
                <>
                  <Check className="w-4 h-4" /> Saved!
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" /> Save changes
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

export default EmployerProfilePageContent;
