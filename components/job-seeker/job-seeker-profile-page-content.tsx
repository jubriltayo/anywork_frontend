"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useAuth } from "@/lib/hooks/use-auth";
import { useRouter } from "next/navigation";
import { JobSeekerService } from "@/lib/services/job-seeker";
import type { JobSeeker, Resume, Skill } from "@/lib/types/api";
import Link from "next/link";
import {
  ArrowLeft,
  User,
  FileText,
  Star,
  Upload,
  Trash2,
  Plus,
  X,
  Check,
  Save,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { FileUpload } from "@/components/ui/file-upload";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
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
  const [confirmDeleteResumeId, setConfirmDeleteResumeId] = useState<string | null>(null);
  const [deletingResumeId, setDeletingResumeId] = useState<string | null>(null);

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
      <main className="bg-background min-h-screen pt-24 pb-20 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-8 h-8 rounded-full border-2 border-primary border-t-primary-transparent animate-spin" />
            <p className="text-text-muted text-sm mt-3">Loading profile…</p>
          </div>
        </div>
      </main>
    );
  }

  const tabs = [
    { key: "profile", label: "Personal info", icon: User },
    { key: "resumes", label: `Resumes (${resumes.length})`, icon: FileText },
    { key: "skills", label: `Skills (${skills.length})`, icon: Star },
  ] as const;

  return (
    <main className="bg-background min-h-screen pt-24 pb-20 px-6">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/dashboard"
            className="w-9 h-9 rounded-card border border-border bg-surface flex items-center justify-center text-text-muted hover:text-primary hover:border-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="font-display text-2xl font-bold text-text tracking-tight">
              Your profile
            </h1>
            <p className="text-text-muted text-sm">
              Manage your info, resumes, and skills
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 rounded-card border border-border bg-surface mb-8">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all",
                activeTab === key
                  ? "bg-primary text-primary-foreground"
                  : "text-text-muted hover:text-text hover:bg-muted"
              )}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden sm:block">{label}</span>
            </button>
          ))}
        </div>

        {/* Confirm delete resume */}
        <ConfirmDialog
          open={Boolean(confirmDeleteResumeId)}
          onOpenChange={(open) => {
            if (!open) setConfirmDeleteResumeId(null);
          }}
          title="Delete resume?"
          description="This file will be removed and cannot be recovered."
          confirmLabel="Delete"
          cancelLabel="Cancel"
          onConfirm={() => {
            if (confirmDeleteResumeId) {
              setDeletingResumeId(confirmDeleteResumeId);
              JobSeekerService.deleteResume(confirmDeleteResumeId)
                .then(() => {
                  setResumes((prev) => prev.filter((r) => r.resume_id !== confirmDeleteResumeId));
                  setConfirmDeleteResumeId(null);
                  setDeletingResumeId(null);
                })
                .catch(() => setDeletingResumeId(null));
            }
          }}
          danger
        />

        {activeTab === "profile" && <ProfileForm profile={profile} onSuccess={loadData} />}
        {activeTab === "resumes" && <ResumePanel resumes={resumes} onSuccess={loadData} />}
        {activeTab === "skills" && <SkillsPanel skills={skills} onSuccess={loadData} />}
      </div>
    </main>
  );
}

/* ── Profile Form ── */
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
    <div className="rounded-card border border-border bg-surface shadow-soft p-8">
      <h2 className="font-display font-bold text-lg text-text mb-6">
        Personal information
      </h2>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-text font-semibold text-sm mb-2">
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
            <label className="block text-text font-semibold text-sm mb-2">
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
          <label className="block text-text font-semibold text-sm mb-2">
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
          <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-destructive text-sm">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 disabled:opacity-50 transition-all"
        >
          {loading ? (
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
  );
}

/* ── Resume Panel ── */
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
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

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
    setConfirmDeleteId(id);
  };

  const handleConfirmDelete = () => {
    if (!confirmDeleteId) return;
    setDeletingId(confirmDeleteId);
    JobSeekerService.deleteResume(confirmDeleteId)
      .then(() => {
        onSuccess();
        setConfirmDeleteId(null);
        setDeletingId(null);
      })
      .catch(() => setDeletingId(null));
  };

  return (
    <div className="space-y-6">
      {/* Upload zone */}
      <FileUpload
        accept=".pdf"
        onChange={(file) => {
          // Trigger via file input instead
        }}
      />
      <div className="rounded-card border border-dashed border-border bg-surface/50 hover:bg-primary/5 hover:border-primary/50 transition-all p-10 flex flex-col items-center gap-3 text-center group" onClick={() => fileInputRef.current?.click()}>
        <Upload className="w-8 h-8 text-text-muted group-hover:text-primary transition-colors" />
        <div>
          <p className="text-text font-semibold text-sm">
            {uploading ? "Uploading…" : "Upload a resume"}
          </p>
          <p className="text-text-muted text-xs mt-1">PDF only · Max 10MB</p>
        </div>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf"
        onChange={handleFile}
        className="hidden"
      />

      {error && (
        <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-destructive text-sm">
          {error}
        </div>
      )}

      {/* Resume list */}
      {resumes.length > 0 && (
        <div className="rounded-card border border-border bg-surface shadow-soft overflow-hidden">
          <div className="px-6 py-4 border-b border-border">
            <p className="text-text font-semibold text-xs uppercase tracking-wider">
              Uploaded resumes
            </p>
          </div>
          <div className="divide-y divide-border">
            {resumes.map((r) => (
              <div
                key={r.resume_id}
                className="flex items-center gap-4 px-6 py-4"
              >
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-text font-semibold text-sm truncate">Resume</p>
                  <p className="text-text-muted text-xs">
                    Uploaded {formatDate(r.uploaded_at)}
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(r.resume_id)}
                  disabled={deletingId === r.resume_id}
                  className="w-8 h-8 rounded-lg border border-border flex items-center justify-center text-text-muted hover:text-destructive hover:border-destructive/30 transition-all"
                >
                  {deletingId === r.resume_id ? (
                    <span className="w-3 h-3 border-2 border-destructive border-t-destructive rounded-full animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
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

/* ── Skills Panel ── */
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
    <div className="rounded-card border border-border bg-surface shadow-soft p-8 space-y-6">
      <h2 className="font-display font-bold text-lg text-text mb-4">
        Skills &amp; expertise
      </h2>

      {/* Add form */}
      <form onSubmit={handleAdd} className="flex gap-3 mb-4">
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
          className="w-12 h-12 rounded-lg bg-primary text-primary-foreground flex items-center justify-center disabled:opacity-50 hover:bg-primary/90 transition-all"
        >
          {loading ? (
            <span className="w-4 h-4 rounded-full border-2 border-primary-foreground border-t-primary-foreground/30 animate-spin" />
          ) : (
            <Plus className="w-5 h-5" />
          )}
        </button>
      </form>

      {error && (
        <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-destructive text-sm">
          {error}
        </div>
      )}

      {/* Skills grid */}
      {skills.length === 0 ? (
        <EmptyState
          title="No skills yet"
          description="Add your first skill above."
        />
      ) : (
        <div className="flex flex-wrap gap-2">
          {skills.map((skill) => (
            <div key={skill.skill_id} className="flex items-center gap-2 px-3 py-1.5 rounded-card border border-border bg-surface text-sm font-medium text-text hover:border-primary/50 transition-colors">
              <span>{skill.name}</span>
              <button
                onClick={() => handleDelete(skill.skill_id)}
                className="text-text-muted hover:text-destructive transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
