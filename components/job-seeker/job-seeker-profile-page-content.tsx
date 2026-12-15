"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useAuth } from "@/lib/hooks/use-auth";
import { useRouter } from "next/navigation";
import { JobSeekerService } from "@/lib/services/job-seeker";
import type { JobSeeker, Resume, Skill } from "@/lib/types/api";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate } from "@/lib/utils";

export function JobSeekerProfilePageContent() {
  const { requireAuth, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && user.role !== "job_seeker") router.push("/dashboard");
  }, [user, router]);

  const [profile, setProfile] = useState<JobSeeker | null>(null);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [activeTab, setActiveTab] = useState<"profile" | "resumes" | "skills">("profile");
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!requireAuth() || !user) return;
    try {
      const [profileRes, resumesRes, skillsRes] = await Promise.all([
        JobSeekerService.getProfile(user.user_id),
        JobSeekerService.getResumes(),
        JobSeekerService.getSkills(),
      ]);
      setProfile(profileRes);
      setResumes(resumesRes.results);
      setSkills(skillsRes.results);
    } catch (err) {
      console.error("Failed to load profile data:", err);
    } finally {
      setLoading(false);
    }
  }, [requireAuth, user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading || !profile) {
    return (
      <main className="bg-bg min-h-screen pt-24 pb-20 px-16 lg:px-24">
        <div className="max-w-3xl mx-auto">
          <div className="flex flex-col items-center justify-center py-48">
            <div className="w-8 h-8 rounded-full border-2 border-border border-t-primary animate-spin" />
            <p className="font-body text-body-sm text-text-muted mt-4">Loading profile…</p>
          </div>
        </div>
      </main>
    );
  }

  const tabs = [
    { key: "profile", label: "Personal info", icon: "person" },
    { key: "resumes", label: `Resumes (${resumes.length})`, icon: "assignment" },
    { key: "skills", label: `Skills (${skills.length})`, icon: "star" },
  ] as const;

  return (
    <main className="bg-bg min-h-screen pt-24 pb-20 px-16 lg:px-24">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-4 mb-48">
          <Link
            href="/dashboard"
            className="w-9 h-9 rounded-card border border-border bg-surface flex items-center justify-center text-text-muted hover:text-primary hover:border-primary transition-colors duration-150 ease-out"
          >
            <Icon name="arrow_back" size="18px" />
          </Link>
          <div>
            <h1 className="font-display text-2xl font-bold text-text tracking-tight">
              Your profile
            </h1>
            <p className="font-body text-body-sm text-text-muted">
              Manage your info, resumes, and skills
            </p>
          </div>
        </div>

        <div className="flex gap-1 p-1 rounded-card border border-border bg-surface mb-48">
          {tabs.map(({ key, label, icon: iconName }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-150 ease-out",
                activeTab === key
                  ? "bg-primary text-primary-foreground"
                  : "text-text-muted hover:text-text hover:bg-surface-subtle"
              )}
            >
              <Icon name={iconName} size="18px" />
              <span className="hidden sm:block">{label}</span>
            </button>
          ))}
        </div>

        {activeTab === "profile" && <ProfileForm profile={profile} onSuccess={loadData} />}
        {activeTab === "resumes" && <ResumePanel resumes={resumes} onSuccess={loadData} />}
        {activeTab === "skills" && <SkillsPanel skills={skills} onSuccess={loadData} />}
      </div>
    </main>
  );
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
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
      setError(err instanceof Error ? err.message : "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-card border border-border bg-surface shadow-soft p-32">
      <h2 className="font-display font-bold text-lg text-text mb-24">
        Personal information
      </h2>
      <form onSubmit={handleSubmit} className="space-y-32">
        <div className="grid sm:grid-cols-2 gap-32">
          <div>
            <label className="font-text font-sm text-text block mb-2">
              First name
            </label>
            <Input
              type="text"
              value={form.first_name}
              onChange={(e) => setForm({ ...form, first_name: e.target.value })}
              placeholder="John"
              required
              className="w-full"
            />
          </div>
          <div>
            <label className="font-text font-sm text-text block mb-2">
              Last name
            </label>
            <Input
              type="text"
              value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })}
              placeholder="Doe"
              required
              className="w-full"
            />
          </div>
        </div>
        <div>
          <label className="font-text font-sm text-text block mb-2">
            Phone number
          </label>
          <Input
            type="tel"
            value={form.phone_number ?? ""}
            onChange={(e) => setForm({ ...form, phone_number: e.target.value })}
            placeholder="+234 800 000 0000"
            className="w-full"
          />
        </div>

        {error && (
          <div className="rounded-lg border border-danger/20 bg-danger/10 p-4 text-danger text-sm">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 px-24 py-2 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 disabled:opacity-50 transition-colors duration-150 ease-out"
        >
          {loading ? (
            <span className="w-4 h-4 rounded-full border-2 border-primary-foreground border-t-primary-foreground/30 animate-spin" />
          ) : saved ? (
            <>
              <Icon name="check" size="20px" /> Saved!
            </>
          ) : (
            <>
              <Icon name="save" size="20px" /> Save changes
            </>
          )}
        </button>
      </form>
    </div>
  );
}

function ResumePanel({
  resumes,
  onSuccess,
}: {
  resumes: Resume[];
  onSuccess: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [confirmDeleteResumeId, setConfirmDeleteResumeId] = useState<string | null>(null);
  const [deletingResumeId, setDeletingResumeId] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      setError("Only PDF files are allowed");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("File must be under 10MB");
      return;
    }
    setError("");
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file_path", file);
      await JobSeekerService.uploadResume(fd);
      onSuccess();
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = (id: string) => {
    setConfirmDeleteResumeId(id);
  };

  const handleConfirmDelete = () => {
    if (!confirmDeleteResumeId) return;
    setDeletingResumeId(confirmDeleteResumeId);
    JobSeekerService.deleteResume(confirmDeleteResumeId)
      .then(() => {
        onSuccess();
        setConfirmDeleteResumeId(null);
        setDeletingResumeId(null);
      })
      .catch(() => setDeletingResumeId(null));
  };

  return (
    <div className="space-y-32">
      <ConfirmDialog
        open={Boolean(confirmDeleteResumeId)}
        onOpenChange={(open) => {
          if (!open) setConfirmDeleteResumeId(null);
        }}
        title="Delete resume?"
        description="This file will be removed and cannot be recovered."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={handleConfirmDelete}
        danger
      />
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="w-full rounded-card border-2 border-dashed border-border bg-surface/50 hover:bg-primary/5 hover:border-primary/50 transition-all duration-150 ease-out p-48 flex flex-col items-center gap-4 text-center group"
      >
        <Icon name="cloud_upload" size="32px" className="text-text-muted group-hover:text-primary transition-colors" />
        <div>
          <p className="font-text font-semibold text-sm">
            {uploading ? "Uploading…" : "Upload a resume"}
          </p>
          <p className="font-body text-body-xs text-text-muted mt-1">
            PDF only · Max 10MB
          </p>
        </div>
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf"
        onChange={handleFile}
        className="hidden"
      />

      {error && (
        <div className="rounded-lg border border-danger/20 bg-danger/10 p-4 text-danger text-sm">
          {error}
        </div>
      )}

      {resumes.length > 0 && (
        <div className="rounded-card border border-border bg-surface shadow-soft overflow-hidden">
          <div className="px-24 py-16 border-b border-border">
            <p className="font-text font-sm text-text uppercase tracking-wider">
              Uploaded resumes
            </p>
          </div>
          <div className="divide-y divide-border">
            {resumes.map((r) => (
              <div
                key={r.resume_id}
                className="flex items-center gap-16 px-24 py-24"
              >
                <div className="w-9 h-9 rounded bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <Icon name="assignment" size="16px" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-text font-semibold text-sm truncate">Resume</p>
                  <p className="font-body text-body-xs text-text-muted">
                    Uploaded {formatDate(r.uploaded_at)}
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(r.resume_id)}
                  disabled={deletingResumeId === r.resume_id}
                  className="w-8 h-8 rounded-lg border border-border flex items-center justify-center text-text-muted hover:text-destructive hover:border-destructive/30 transition-colors duration-150 ease-out"
                >
                  {deletingResumeId === r.resume_id ? (
                    <span className="w-3 h-3 border-2 border-destructive border-t-destructive rounded-full animate-spin" />
                  ) : (
                    <Icon name="delete" size="14px" />
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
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
    try {
      await JobSeekerService.deleteSkill(id);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete skill");
    }
  };

  return (
    <div className="rounded-card border border-border bg-surface shadow-soft p-32 space-y-32">
      <h2 className="font-display font-bold text-lg text-text mb-16">
        Skills & expertise
      </h2>

      <form onSubmit={handleAdd} className="flex gap-16 mb-4">
        <Input
          type="text"
          value={newSkill}
          onChange={(e) => setNewSkill(e.target.value)}
          placeholder="e.g. React, Python, Figma…"
          className="flex-1"
        />
        <button
          type="submit"
          disabled={loading || !newSkill.trim()}
          className="w-12 h-12 rounded-lg bg-primary text-primary-foreground flex items-center justify-center disabled:opacity-50 hover:bg-primary/90 transition-colors duration-150 ease-out"
        >
          {loading ? (
            <span className="w-4 h-4 rounded-full border-2 border-primary-foreground border-t-primary-foreground/30 animate-spin" />
          ) : (
            <Icon name="add" size="20px" />
          )}
        </button>
      </form>

      {error && (
        <div className="rounded-lg border border-danger/20 bg-danger/10 p-4 text-danger text-sm">
          {error}
        </div>
      )}

      {skills.length === 0 ? (
        <EmptyState title="No skills yet" description="Add your first skill above." />
      ) : (
        <div className="flex flex-wrap gap-4">
          {skills.map((skill) => (
            <div
              key={skill.skill_id}
              className="flex items-center gap-2 px-12 py-2 rounded-card border border-border bg-surface text-sm font-medium text-text hover:border-primary/50 transition-colors duration-150 ease-out"
            >
              <span>{skill.name}</span>
              <button
                onClick={() => handleDelete(skill.skill_id)}
                className="text-text-muted hover:text-destructive transition-colors duration-150 ease-out"
              >
                <Icon name="close" size="14px" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import { JobSeekerService as JSS } from "@/lib/services/job-seeker";
