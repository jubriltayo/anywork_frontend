"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { EmployerService } from "@/lib/services/employer";
import type { Job, Category, JobLocation, JobFormData } from "@/lib/types/api";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";

interface JobFormProps {
  job?: Job;
  onSuccess?: () => void;
}

function getLocationId(job?: Job): string {
  if (!job?.location) return "";
  if (typeof job.location === "string") return job.location;
  return (job.location as JobLocation).location_id ?? "";
}

function getCategoryId(job?: Job): string {
  if (!job?.category) return "";
  if (typeof job.category === "string") return job.category;
  return (job.category as Category).category_id ?? "";
}

const labelClass = "font-text font-sm text-text block mb-2";

export function JobForm({ job, onSuccess }: JobFormProps) {
  const [formData, setFormData] = useState<JobFormData>({
    title: job?.title ?? "",
    description: job?.description ?? "",
    location_id: getLocationId(job),
    category_id: getCategoryId(job),
    salary_range: job?.salary_range ?? "",
    job_type: job?.job_type ?? "full-time",
    expires_at: job?.expires_at?.split("T")[0] ?? "",
  });

  const [categories, setCategories] = useState<Category[]>([]);
  const [locations, setLocations] = useState<JobLocation[]>([]);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const [cats, locs] = await Promise.all([
          EmployerService.getCategories(),
          EmployerService.getLocations(),
        ]);
        setCategories(cats);
        setLocations(locs);
      } catch {
        // Non-critical
      }
    })();
  }, []);

  useEffect(() => {
    if (job) {
      setFormData({
        title: job.title ?? "",
        description: job.description ?? "",
        location_id: getLocationId(job),
        category_id: getCategoryId(job),
        salary_range: job?.salary_range ?? "",
        job_type: job.job_type ?? "full-time",
        expires_at: job.expires_at?.split("T")[0] ?? "",
      });
    }
  }, [job]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      if (job) {
        await EmployerService.updateJob(job.job_id, formData);
      } else {
        await EmployerService.createJob(formData);
      }
      setSaved(true);
      onSuccess?.();
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save job");
    } finally {
      setLoading(false);
    }
  };

  const isEdit = Boolean(job);

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-48">
        <Link
          href="/dashboard/employer/jobs"
          className="w-9 h-9 rounded-card border border-border bg-surface flex items-center justify-center text-text-muted hover:text-primary hover:border-primary transition-colors duration-150 ease-out"
        >
          <Icon name="arrow_back" size="18px" />
        </Link>
        <div>
          <h1 className="font-display text-2xl font-bold text-text tracking-tight">
            {isEdit ? "Edit job" : "Post a new job"}
          </h1>
          <p className="font-body text-body-sm text-text-muted truncate max-w-xs">
            {isEdit ? job?.title ?? "" : "Fill in the details to publish your listing"}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="rounded-card border border-border bg-surface shadow-soft p-32 space-y-32">
        <div>
          <label className={labelClass}>Job title</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g. Senior React Developer"
            required
            className="w-full rounded-card border border-border bg-surface px-4 py-2 text-body-sm shadow-xs focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors duration-150 ease-out"
          />
        </div>

        <div>
          <label className={labelClass}>Description</label>
          <Textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe the role, responsibilities, and requirements…"
            required
            rows={7}
            className="w-full resize-none leading-relaxed"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-32">
          <div>
            <label className={labelClass}>Category</label>
            <select
              name="category_id"
              value={formData.category_id}
              onChange={handleChange}
              required
              className="w-full rounded-card border border-border bg-surface px-4 py-2 text-body-sm shadow-xs focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors duration-150 ease-out"
            >
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat.category_id} value={cat.category_id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Location</label>
            <select
              name="location_id"
              value={formData.location_id}
              onChange={handleChange}
              required
              className="w-full rounded-card border border-border bg-surface px-4 py-2 text-body-sm shadow-xs focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors duration-150 ease-out"
            >
              <option value="">Select a location</option>
              {locations.map((loc) => (
                <option key={loc.location_id} value={loc.location_id}>
                  {loc.city}, {loc.state}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-32">
          <div>
            <label className={labelClass}>Salary range</label>
            <input
              type="text"
              name="salary_range"
              value={formData.salary_range}
              onChange={handleChange}
              placeholder="e.g. $80,000 – $120,000"
              className="w-full rounded-card border border-border bg-surface px-4 py-2 text-body-sm shadow-xs focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors duration-150 ease-out"
            />
          </div>

          <div>
            <label className={labelClass}>Job type</label>
            <select
              name="job_type"
              value={formData.job_type}
              onChange={handleChange}
              className="w-full rounded-card border border-border bg-surface px-4 py-2 text-body-sm shadow-xs focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors duration-150 ease-out"
            >
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="remote">Remote</option>
            </select>
          </div>
        </div>

        <div>
          <label className={labelClass}>Application deadline</label>
          <input
            type="date"
            name="expires_at"
            value={formData.expires_at}
            onChange={handleChange}
            required
            className="w-full rounded-card border border-border bg-surface px-4 py-2 text-body-sm shadow-xs focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors duration-150 ease-out"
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
              <Icon name="check" size="20px" /> {isEdit ? "Updated!" : "Posted!"}
            </>
          ) : (
            <>
              <Icon name="save" size="20px" /> {isEdit ? "Update job" : "Post job"}
            </>
          )}
        </button>
      </form>

      {!isEdit && (
        <p className="font-body text-body-sm text-text-muted text-center mt-16">
          Your job will be reviewed before going live. You can edit it anytime
          from My Jobs.
        </p>
      )}
    </div>
  );
}

export default JobForm;
