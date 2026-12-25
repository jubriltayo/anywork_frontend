"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/lib/hooks/use-auth";
import { useRouter } from "next/navigation";
import { JobSeekerService } from "@/lib/services/job-seeker";
import type { JobSeeker, Resume, Skill } from "@/lib/types/api";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FileUpload } from "@/components/ui/file-upload";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { AppShell } from "@/components/layout/app-shell";
import { cn, formatDate, formatDateTime } from "@/lib/utils";

export function JobSeekerProfilePageContent() {
  const { requireAuth, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && user.role !== "job_seeker") router.push("/dashboard");
  }, [user, router]);

  const [profile, setProfile] = useState<JobSeeker | null>(null);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [activeTab, setActiveTab] = useState("profile");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!requireAuth() || !user) return;
    setError(null);
    try {
      const [profileRes, resumesRes, skillsRes] = await Promise.all([
        JobSeekerService.getProfile(user.user_id),
        JobSeekerService.getAllResumes(),
        JobSeekerService.getAllSkills(),
      ]);
      setProfile(profileRes);
      setResumes(resumesRes);
      setSkills(skillsRes);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load your profile"
      );
    } finally {
      setLoading(false);
    }
  }, [requireAuth, user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const fullName = profile
    ? `${profile.first_name ?? ""} ${profile.last_name ?? ""}`.trim()
    : "";
  const displayName = fullName || user?.email?.split("@")[0] || "Account";

  if (loading) {
    return (
      <AppShell>
        <div role="status" aria-live="polite" className="flex flex-col gap-24">
          <div className="flex flex-col gap-8">
            <Skeleton className="h-[38px] w-[240px] max-w-full" />
            <Skeleton className="h-[22px] w-[380px] max-w-full" />
          </div>
          <Skeleton className="h-[44px] w-[320px] max-w-full rounded-control" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-24">
            <Skeleton className="lg:col-span-8 h-[320px] rounded-lg" />
            <Skeleton className="lg:col-span-4 h-[220px] rounded-lg" />
          </div>
          <span className="sr-only">Loading your profile…</span>
        </div>
      </AppShell>
    );
  }

  if (error || !profile) {
    return (
      <AppShell displayName={displayName}>
        <div className="flex flex-col gap-24">
          <div className="flex flex-col gap-4">
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-text">
              Candidate profile
            </h1>
            <p className="font-body text-body-md text-text-muted">
              Keep your details, resumes, and skills up to date for hiring
              teams.
            </p>
          </div>
          <ErrorState
            title="Unable to load your profile"
            description={error ?? "Your profile could not be found."}
            onRetry={() => {
              setLoading(true);
              loadData();
            }}
            action={{ label: "Browse open roles", href: "/jobs" }}
          />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell displayName={displayName}>
      <div className="flex flex-col gap-24">
        <div className="flex flex-col gap-4">
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-text">
            Candidate profile
          </h1>
          <p className="font-body text-body-md text-text-muted">
            Keep your details, resumes, and skills up to date for hiring teams.
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList aria-label="Profile sections" className="max-w-full overflow-x-auto">
            <TabsTrigger value="profile">
              <Icon name="person" size={18} />
              Personal info
            </TabsTrigger>
            <TabsTrigger value="resumes">
              <Icon name="description" size={18} />
              Resumes ({resumes.length})
            </TabsTrigger>
            <TabsTrigger value="skills">
              <Icon name="star" size={18} />
              Skills ({skills.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-24 items-start">
              <div className="lg:col-span-8">
                <ProfileForm profile={profile} onSuccess={loadData} />
              </div>
              <aside className="lg:col-span-4">
                <ProfileSummary
                  name={displayName}
                  email={user?.email ?? ""}
                  resumeCount={resumes.length}
                  skillCount={skills.length}
                />
              </aside>
            </div>
          </TabsContent>

          <TabsContent value="resumes">
            <ResumePanel
              resumes={resumes}
              onSuccess={loadData}
            />
          </TabsContent>

          <TabsContent value="skills">
            <SkillsPanel skills={skills} onSuccess={loadData} />
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}

function ProfileSummary({
  name,
  email,
  resumeCount,
  skillCount,
}: {
  name: string;
  email: string;
  resumeCount: number;
  skillCount: number;
}) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <section
      aria-label="Profile summary"
      className="rounded-lg border border-border bg-surface p-24 shadow-sm"
    >
      <div className="flex items-center gap-12">
        <span
          aria-hidden="true"
          className="flex h-48 w-48 shrink-0 items-center justify-center rounded-full bg-primary-subtle font-label text-label-lg text-on-primary-subtle"
        >
          {initials || "?"}
        </span>
        <div className="min-w-0">
          <h2 className="font-title text-title-lg text-text truncate">
            {name}
          </h2>
          {email && (
            <p className="font-body text-body-sm text-text-muted truncate">
              {email}
            </p>
          )}
        </div>
      </div>

      <dl className="mt-24 grid grid-cols-2 gap-12">
        <div className="rounded-control bg-surface-subtle px-12 py-8">
          <dt className="font-label text-label-md text-text-muted">Resumes</dt>
          <dd className="mt-2 font-mono text-[20px] leading-7 font-semibold text-text tabular-nums">
            {resumeCount}
          </dd>
        </div>
        <div className="rounded-control bg-surface-subtle px-12 py-8">
          <dt className="font-label text-label-md text-text-muted">Skills</dt>
          <dd className="mt-2 font-mono text-[20px] leading-7 font-semibold text-text tabular-nums">
            {skillCount}
          </dd>
        </div>
      </dl>
    </section>
  );
}

function ProfileForm({
  profile,
  onSuccess,
}: {
  profile: JobSeeker;
  onSuccess: () => void;
}) {
  const [form, setForm] = useState(profile);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await JobSeekerService.updateProfile(profile.user, form);
      setSaved(true);
      onSuccess();
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update your profile"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-lg border border-border bg-surface p-24 shadow-sm">
      <h2 className="font-title text-title-lg text-text mb-24">
        Personal details
      </h2>
      <form onSubmit={handleSubmit} className="flex flex-col gap-24">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-16">
          <div>
            <label
              htmlFor="first-name"
              className="mb-8 block font-label text-label-lg text-text"
            >
              First name
            </label>
            <Input
              id="first-name"
              type="text"
              value={form.first_name}
              onChange={(e) => setForm({ ...form, first_name: e.target.value })}
              autoComplete="given-name"
              required
            />
          </div>
          <div>
            <label
              htmlFor="last-name"
              className="mb-8 block font-label text-label-lg text-text"
            >
              Last name
            </label>
            <Input
              id="last-name"
              type="text"
              value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })}
              autoComplete="family-name"
              required
            />
          </div>
        </div>
        <div>
          <label
            htmlFor="phone-number"
            className="mb-8 block font-label text-label-lg text-text"
          >
            Phone number
          </label>
          <Input
            id="phone-number"
            type="tel"
            value={form.phone_number ?? ""}
            onChange={(e) => setForm({ ...form, phone_number: e.target.value })}
            placeholder="+234 800 000 0000"
            autoComplete="tel"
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

        <div className="flex flex-wrap items-center gap-12 pt-8 border-t border-border">
          <Button type="submit" disabled={loading}>
            <Icon name={saved ? "check" : "save"} size={18} />
            {loading ? "Saving…" : saved ? "Saved" : "Save changes"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={loading}
            onClick={() => {
              setForm(profile);
              setError("");
            }}
          >
            Discard
          </Button>
        </div>
      </form>
    </section>
  );
}

function ResumePanel({
  resumes,
  onSuccess,
}: {
  resumes: Resume[];
  onSuccess: () => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [confirmDeleteResumeId, setConfirmDeleteResumeId] = useState<string | null>(null);
  const [deletingResumeId, setDeletingResumeId] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setError("Only PDF files are allowed.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("The maximum file size that can be uploaded is 10MB.");
      return;
    }
    setError("");
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file_path", file);
      await JobSeekerService.uploadResume(fd);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteResumeId) return;
    setDeletingResumeId(confirmDeleteResumeId);
    setError("");
    try {
      await JobSeekerService.deleteResume(confirmDeleteResumeId);
      onSuccess();
      setConfirmDeleteResumeId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete resume");
      setConfirmDeleteResumeId(null);
    } finally {
      setDeletingResumeId(null);
    }
  };

  return (
    <div className="flex flex-col gap-24">
      <ConfirmDialog
        open={Boolean(confirmDeleteResumeId)}
        onOpenChange={(open) => {
          if (!open) setConfirmDeleteResumeId(null);
        }}
        title="Delete this resume?"
        description="This removes the CV from your library. Employers you've already applied to can still see it."
        confirmLabel="Delete resume"
        cancelLabel="Cancel"
        onConfirm={handleConfirmDelete}
        danger
        loading={Boolean(deletingResumeId)}
      />

      <section aria-label="Upload resume">
        <h2 className="font-title text-title-lg text-text mb-16">
          Upload a resume
        </h2>
        <FileUpload
          accept=".pdf,application/pdf"
          disabled={uploading}
          onChange={handleFile}
        >
          <span className="flex h-48 w-48 items-center justify-center rounded-full bg-primary-subtle text-on-primary-subtle mb-16">
            <Icon name="upload_file" size={24} />
          </span>
          <span className="font-title text-title-md text-text">
            {uploading
              ? "Uploading your resume…"
              : "Drop your resume here, or browse"}
          </span>
          <span className="mt-4 font-body text-body-md text-text-muted">
            PDF only · Up to 10 MB
          </span>
          <span className="mt-16 inline-flex min-h-[44px] items-center rounded-control bg-primary px-24 py-8 font-label text-label-lg text-primary-foreground">
            Choose file
          </span>
        </FileUpload>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-control border border-danger/30 bg-danger-subtle px-16 py-12 font-body text-body-md text-on-danger-subtle"
        >
          {error}
        </div>
      )}

      <section aria-label="Saved resumes" className="flex flex-col gap-16">
        <h2 className="font-title text-title-lg text-text">
          Saved resumes ({resumes.length})
        </h2>

        {resumes.length === 0 ? (
          <EmptyState
            title="No resumes uploaded yet"
            description="Upload a PDF resume above so you can attach it when you apply."
          />
        ) : (
          <ul className="flex flex-col gap-12">
            {resumes.map((r) => {
              const resumeName = r.original_name?.trim();
              const resumeLabel =
                resumeName || `Resume, uploaded ${formatDateTime(r.uploaded_at)}`;
              return (
                <li
                  key={r.resume_id}
                  className="flex flex-col gap-12 rounded-lg border border-border bg-surface p-16 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-12 min-w-0">
                    <span className="flex h-40 w-40 shrink-0 items-center justify-center rounded-control bg-primary-subtle text-on-primary-subtle">
                      <Icon name="description" size={20} />
                    </span>
                    <div className="min-w-0">
                      <h3
                        className="font-title text-title-md text-text truncate"
                        title={resumeLabel}
                      >
                        {resumeLabel}
                      </h3>
                      <p className="font-body text-body-sm text-text-muted">
                        Uploaded {formatDate(r.uploaded_at)}
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setConfirmDeleteResumeId(r.resume_id)}
                    disabled={deletingResumeId === r.resume_id}
                  >
                    <Icon name="delete" size={16} />
                    {deletingResumeId === r.resume_id ? "Deleting…" : "Delete"}
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

function SkillsPanel({
  skills,
  onSuccess,
}: {
  skills: Skill[];
  onSuccess: () => void;
}) {
  const [newSkill, setNewSkill] = useState("");
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill.trim()) return;
    setLoading(true);
    setError("");
    try {
      await JobSeekerService.addSkill(newSkill.trim());
      setNewSkill("");
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add skill");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setError("");
    try {
      await JobSeekerService.deleteSkill(id);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete skill");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="rounded-lg border border-border bg-surface p-24 shadow-sm flex flex-col gap-24">
      <div>
        <h2 className="font-title text-title-lg text-text">Skills</h2>
        <p className="mt-4 font-body text-body-md text-text-muted">
          Add the skills you want hiring teams to see on your profile.
        </p>
      </div>

      <form onSubmit={handleAdd} className="flex flex-col gap-8 sm:flex-row">
        <div className="flex-1">
          <label
            htmlFor="skill-input"
            className="mb-8 block font-label text-label-lg text-text"
          >
            Add a skill
          </label>
          <Input
            id="skill-input"
            type="text"
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            placeholder="e.g. React, Python, Figma"
          />
        </div>
        <Button
          type="submit"
          disabled={loading || !newSkill.trim()}
          className="sm:mt-[28px] sm:self-start"
        >
          <Icon name="add" size={18} />
          {loading ? "Adding…" : "Add skill"}
        </Button>
      </form>

      {error && (
        <div
          role="alert"
          className="rounded-control border border-danger/30 bg-danger-subtle px-16 py-12 font-body text-body-md text-on-danger-subtle"
        >
          {error}
        </div>
      )}

      {skills.length === 0 ? (
        <EmptyState
          title="No skills added yet"
          description="Add your first skill above to start building your profile."
        />
      ) : (
        <ul className="flex flex-wrap gap-8">
          {skills.map((skill) => (
            <li
              key={skill.skill_id}
              className={cn(
                "inline-flex items-center gap-4 rounded-full border border-border bg-surface-subtle py-4 pl-12 pr-4",
                "font-label text-label-md text-text"
              )}
            >
              <span>{skill.name}</span>
              <button
                type="button"
                aria-label={`Remove ${skill.name}`}
                disabled={deletingId === skill.skill_id}
                onClick={() => handleDelete(skill.skill_id)}
                className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-full text-text-muted hover:bg-danger-subtle hover:text-on-danger-subtle transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <Icon name="close" size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default JobSeekerProfilePageContent;
