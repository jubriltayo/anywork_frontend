"use client";

import type React from "react";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/use-auth";
import { ApiError } from "@/lib/api/client";
import { EmployerService } from "@/lib/services/employer";
import type { Employer } from "@/lib/types/api";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";

export function EmployerProfilePageContent() {
  const { requireAuth, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && user.role !== "employer") router.push("/dashboard");
  }, [user, router]);

  const [profile, setProfile] = useState<Employer | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [websiteError, setWebsiteError] = useState("");

  const loadProfile = useCallback(async () => {
    if (!requireAuth() || !user) return;
    setLoading(true);
    setLoadError(null);
    try {
      const res = await EmployerService.getProfile(user.user_id);
      setProfile(res);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : "Failed to load your profile"
      );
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
    setError("");
    setWebsiteError("");
    setSaving(true);
    try {
      const updated = await EmployerService.updateProfile(user.user_id, {
        company_name: profile.company_name,
        company_description: profile.company_description ?? null,
        website: profile.website?.trim() || null,
      });
      setProfile(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      if (err instanceof ApiError) {
        const fieldWebsiteError = err.fieldErrors.website ?? "";
        setWebsiteError(fieldWebsiteError);
        const otherMessages = Object.entries(err.fieldErrors)
          .filter(([field]) => field !== "website")
          .map(([, message]) => message)
          .filter(Boolean);
        setError(
          otherMessages.length > 0
            ? otherMessages.join(" ")
            : fieldWebsiteError
              ? ""
              : err.message
        );
      } else {
        setError(
          err instanceof Error ? err.message : "Failed to update your profile"
        );
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AppShell>
        <div role="status" aria-live="polite" className="flex flex-col gap-24">
          <div className="flex flex-col gap-8">
            <Skeleton className="h-[38px] w-[240px] max-w-full" />
            <Skeleton className="h-[22px] w-[380px] max-w-full" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-24">
            <Skeleton className="lg:col-span-8 h-[360px] rounded-lg" />
            <Skeleton className="lg:col-span-4 h-[240px] rounded-lg" />
          </div>
          <span className="sr-only">Loading your company profile…</span>
        </div>
      </AppShell>
    );
  }

  if (loadError || !profile) {
    return (
      <AppShell>
        <div className="flex flex-col gap-24">
          <div className="flex flex-col gap-4">
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-text">
              Company profile
            </h1>
            <p className="font-body text-body-md text-text-muted">
              Information shown on every job listing you publish on Anywork.
            </p>
          </div>
          <ErrorState
            title="Unable to load your company profile"
            description={loadError ?? "Your company profile could not be found."}
            onRetry={loadProfile}
            action={{ label: "Back to dashboard", href: "/dashboard" }}
          />
        </div>
      </AppShell>
    );
  }

  const websiteLabel = profile.website?.replace(/^https?:\/\//, "");

  return (
    <AppShell displayName={profile.company_name}>
      <div className="flex flex-col gap-24">
        <div className="flex flex-col gap-4">
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-text">
            Company profile
          </h1>
          <p className="font-body text-body-md text-text-muted">
            Information shown on every job listing you publish on Anywork.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-24 items-start">
          <section className="lg:col-span-8 rounded-lg border border-border bg-surface p-24 shadow-sm">
            <h2 className="mb-24 font-title text-title-lg text-text">
              Organization details
            </h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-24">
              <div>
                <label
                  htmlFor="company-name"
                  className="mb-8 block font-label text-label-lg text-text"
                >
                  Company name
                </label>
                <Input
                  id="company-name"
                  type="text"
                  value={profile.company_name ?? ""}
                  onChange={(e) =>
                    setProfile({ ...profile, company_name: e.target.value })
                  }
                  placeholder="Your company name"
                  autoComplete="organization"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="company-website"
                  className="mb-8 block font-label text-label-lg text-text"
                >
                  Company website
                </label>
                <Input
                  id="company-website"
                  type="text"
                  inputMode="url"
                  value={profile.website ?? ""}
                  onChange={(e) => {
                    setWebsiteError("");
                    setProfile({ ...profile, website: e.target.value });
                  }}
                  placeholder="https://yourcompany.com"
                  autoComplete="url"
                  error={Boolean(websiteError)}
                  aria-invalid={websiteError ? true : undefined}
                  aria-describedby={
                    websiteError ? "company-website-error" : undefined
                  }
                />
                {websiteError && (
                  <p
                    id="company-website-error"
                    role="alert"
                    className="mt-8 font-label text-label-md text-danger"
                  >
                    {websiteError}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="company-description"
                  className="mb-8 block font-label text-label-lg text-text"
                >
                  About the company
                </label>
                <Textarea
                  id="company-description"
                  value={profile.company_description ?? ""}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      company_description: e.target.value,
                    })
                  }
                  placeholder="Tell candidates what your company does and what it's like to work there."
                  rows={6}
                  required
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-control border border-danger/30 bg-danger-subtle px-16 py-12 font-body text-body-md text-on-danger-subtle"
                >
                  {error}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-12 border-t border-border pt-16">
                <Button type="submit" disabled={saving}>
                  <Icon name={saved ? "check" : "save"} size={18} />
                  {saving
                    ? "Saving…"
                    : saved
                      ? "Saved"
                      : "Save company profile"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={saving}
                  onClick={() => {
                    loadProfile();
                    setError("");
                    setWebsiteError("");
                  }}
                >
                  Discard
                </Button>
              </div>
            </form>
          </section>

          <aside
            aria-label="Company card preview"
            className="lg:col-span-4 rounded-lg border border-border bg-surface p-24 shadow-sm"
          >
            <p className="mb-16 font-label text-label-md uppercase tracking-wide text-text-muted">
              Preview
            </p>
            <div className="flex items-center gap-12">
              <span
                aria-hidden="true"
                className="flex h-48 w-48 shrink-0 items-center justify-center rounded-control bg-primary-subtle font-label text-label-lg text-on-primary-subtle"
              >
                {(profile.company_name || "?").slice(0, 2).toUpperCase()}
              </span>
              <h2 className="min-w-0 font-title text-title-lg text-text break-words">
                {profile.company_name || "Your company"}
              </h2>
            </div>
            {profile.company_description ? (
              <p className="mt-16 font-body text-body-md text-text-muted whitespace-pre-line break-words">
                {profile.company_description}
              </p>
            ) : (
              <p className="mt-16 font-body text-body-md text-text-muted">
                No company description added yet. Add one so candidates know
                what you do.
              </p>
            )}
            {profile.website && (
              <p className="mt-16">
                <a
                  href={profile.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-8 font-label text-label-lg text-primary hover:underline break-all"
                >
                  <Icon name="open_in_new" size={16} />
                  {websiteLabel || profile.website}
                </a>
              </p>
            )}
          </aside>
        </div>
      </div>
    </AppShell>
  );
}

export default EmployerProfilePageContent;
