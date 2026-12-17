"use client";

import type React from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { EmployerService } from "@/lib/services/employer";
import type { Category, Job, JobFormData, JobLocation } from "@/lib/types/api";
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

const labelClass = "mb-8 block font-label text-label-lg text-text";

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
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [optionsError, setOptionsError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const loadOptions = async () => {
    setOptionsLoading(true);
    setOptionsError(null);
    try {
      const [cats, locs] = await Promise.all([
        EmployerService.getCategories(),
        EmployerService.getLocations(),
      ]);
      setCategories(cats);
      setLocations(locs);
    } catch (err) {
      setOptionsError(
        err instanceof Error
          ? err.message
          : "Couldn't load categories and locations"
      );
    } finally {
      setOptionsLoading(false);
    }
  };

  useEffect(() => {
    loadOptions();
  }, []);

  useEffect(() => {
    if (job) {
      setFormData({
        title: job.title ?? "",
        description: job.description ?? "",
        location_id: getLocationId(job),
        category_id: getCategoryId(job),
        salary_range: job.salary_range ?? "",
        job_type: job.job_type ?? "full-time",
        expires_at: job.expires_at?.split("T")[0] ?? "",
      });
    }
  }, [job]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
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
      setError(
        err instanceof Error ? err.message : "Failed to save the job listing"
      );
    } finally {
      setLoading(false);
    }
  };

  const isEdit = Boolean(job);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-24">
      <div className="flex flex-col gap-8">
        <Link
          href="/dashboard/employer/jobs"
          className="inline-flex min-h-[44px] items-center gap-8 self-start rounded-control font-label text-label-lg text-text-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors duration-150 ease-out"
        >
          <Icon name="arrow_back" size={18} />
          Back to my jobs
        </Link>
        <div className="flex flex-col gap-4">
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-text">
            {isEdit ? "Edit job" : "Post a new role"}
          </h1>
          <p className="font-body text-body-md text-text-muted">
            {isEdit
              ? job?.title ?? "Update the details candidates see."
              : "Publish clear role expectations and compensation to attract qualified candidates."}
          </p>
        </div>
      </div>

      {optionsError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-12 rounded-control border border-danger/30 bg-danger-subtle px-16 py-12 font-body text-body-md text-on-danger-subtle"
        >
          <span>
            Couldn&apos;t load categories and locations.{" "}
            {optionsError ? `(${optionsError})` : ""}
          </span>
          <button
            type="button"
            onClick={loadOptions}
            className="inline-flex min-h-[44px] items-center rounded-control px-8 font-label text-label-lg underline underline-offset-2"
          >
            Try again
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-24">
        <section className="flex flex-col gap-24 rounded-lg border border-border bg-surface p-24 shadow-sm">
          <h2 className="font-title text-title-lg text-text">Role details</h2>

          <div>
            <label htmlFor="job-title" className={labelClass}>
              Job title
            </label>
            <Input
              id="job-title"
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Senior Frontend Engineer"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-16">
            <div>
              <label htmlFor="job-category" className={labelClass}>
                Category
              </label>
              <Select
                id="job-category"
                name="category_id"
                value={formData.category_id}
                onChange={handleChange}
                required
                disabled={optionsLoading}
              >
                <option value="">
                  {optionsLoading ? "Loading categories…" : "Select a category"}
                </option>
                {categories.map((cat) => (
                  <option key={cat.category_id} value={cat.category_id}>
                    {cat.name}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label htmlFor="job-type" className={labelClass}>
                Employment type
              </label>
              <Select
                id="job-type"
                name="job_type"
                value={formData.job_type}
                onChange={handleChange}
              >
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="remote">Remote</option>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-16">
            <div>
              <label htmlFor="job-location" className={labelClass}>
                Location
              </label>
              <Select
                id="job-location"
                name="location_id"
                value={formData.location_id}
                onChange={handleChange}
                required
                disabled={optionsLoading}
              >
                <option value="">
                  {optionsLoading ? "Loading locations…" : "Select a location"}
                </option>
                {locations.map((loc) => (
                  <option key={loc.location_id} value={loc.location_id}>
                    {loc.city}, {loc.state}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label htmlFor="job-salary" className={labelClass}>
                Salary range
              </label>
              <Input
                id="job-salary"
                type="text"
                name="salary_range"
                value={formData.salary_range ?? ""}
                onChange={handleChange}
                placeholder="e.g. NGN 900,000 – 1,400,000 / month"
              />
            </div>
          </div>

          <div className="sm:max-w-[50%]">
            <label htmlFor="job-deadline" className={labelClass}>
              Application deadline
            </label>
            <Input
              id="job-deadline"
              type="date"
              name="expires_at"
              value={formData.expires_at}
              onChange={handleChange}
              required
            />
          </div>
        </section>

        <section className="flex flex-col gap-24 rounded-lg border border-border bg-surface p-24 shadow-sm">
          <h2 className="font-title text-title-lg text-text">
            Description &amp; requirements
          </h2>
          <div>
            <label htmlFor="job-description" className={labelClass}>
              Role overview
            </label>
            <Textarea
              id="job-description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe what the person will build, who they will work with, and the impact of this role."
              required
              rows={8}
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
            <Button type="submit" disabled={loading}>
              <Icon name={saved ? "check" : "save"} size={18} />
              {loading
                ? "Saving…"
                : saved
                  ? "Saved"
                  : isEdit
                    ? "Save changes"
                    : "Publish role"}
            </Button>
            <Button asChild variant="ghost">
              <Link href="/dashboard/employer/jobs">Cancel</Link>
            </Button>
          </div>
        </section>
      </form>
    </div>
  );
}

export default JobForm;
