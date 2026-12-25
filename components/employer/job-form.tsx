"use client";

import type React from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ApiError } from "@/lib/api/client";
import { EmployerService } from "@/lib/services/employer";
import type {
  Category,
  Job,
  JobFormData,
  JobLocation,
  SalaryCurrency,
  SalaryPeriod,
} from "@/lib/types/api";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { formatSalary } from "@/lib/utils/job";

interface JobFormProps {
  job?: Job;
  onSuccess?: () => void;
}

type JobFormState = {
  title: string;
  description: string;
  location_id: string;
  category_id: string;
  salary_min: string;
  salary_max: string;
  salary_currency: SalaryCurrency;
  salary_period: SalaryPeriod;
  job_type: JobFormData["job_type"];
  expires_at: string;
};

type JobField =
  | "title"
  | "description"
  | "location_id"
  | "category_id"
  | "salary_min"
  | "salary_max"
  | "salary_currency"
  | "salary_period"
  | "job_type"
  | "expires_at";

type JobFieldErrors = Partial<Record<JobField, string>>;

const FIELD_IDS: Record<JobField, string> = {
  title: "job-title",
  description: "job-description",
  location_id: "job-location",
  category_id: "job-category",
  salary_min: "job-salary-min",
  salary_max: "job-salary-max",
  salary_currency: "job-salary-currency",
  salary_period: "job-salary-period",
  job_type: "job-type",
  expires_at: "job-deadline",
};

const JOB_FIELDS = Object.keys(FIELD_IDS) as JobField[];

function errorProps(field: JobField, errors: JobFieldErrors) {
  const message = errors[field];
  return {
    error: Boolean(message),
    "aria-invalid": message ? true : undefined,
    "aria-describedby": message ? `${FIELD_IDS[field]}-error` : undefined,
  };
}

function FieldError({
  field,
  errors,
}: {
  field: JobField;
  errors: JobFieldErrors;
}) {
  const message = errors[field];
  if (!message) return null;
  return (
    <p
      id={`${FIELD_IDS[field]}-error`}
      role="alert"
      className="mt-8 font-label text-label-md text-danger"
    >
      {message}
    </p>
  );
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

function getInitialFormState(job?: Job): JobFormState {
  return {
    title: job?.title ?? "",
    description: job?.description ?? "",
    location_id: getLocationId(job),
    category_id: getCategoryId(job),
    salary_min: job?.salary_min != null ? String(job.salary_min) : "",
    salary_max: job?.salary_max != null ? String(job.salary_max) : "",
    salary_currency: job?.salary_currency ?? "NGN",
    salary_period: job?.salary_period ?? "year",
    job_type: job?.job_type ?? "full-time",
    expires_at: job?.expires_at?.split("T")[0] ?? "",
  };
}

const labelClass = "mb-8 block font-label text-label-lg text-text";

export function JobForm({ job, onSuccess }: JobFormProps) {
  const [formData, setFormData] = useState<JobFormState>(() =>
    getInitialFormState(job)
  );

  const [categories, setCategories] = useState<Category[]>([]);
  const [locations, setLocations] = useState<JobLocation[]>([]);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [optionsError, setOptionsError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<JobFieldErrors>({});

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
      setFormData(getInitialFormState(job));
    }
  }, [job]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    const field = name as JobField;
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});

    const salaryMinRaw = formData.salary_min.trim();
    const salaryMaxRaw = formData.salary_max.trim();
    const hasSalaryMin = salaryMinRaw !== "";
    const hasSalaryMax = salaryMaxRaw !== "";
    const salaryMin = hasSalaryMin ? Number(salaryMinRaw) : null;
    const salaryMax = hasSalaryMax ? Number(salaryMaxRaw) : null;
    const nextErrors: JobFieldErrors = {};

    if (hasSalaryMin !== hasSalaryMax) {
      const message = "Enter both minimum and maximum, or neither.";
      if (hasSalaryMin) nextErrors.salary_max = message;
      else nextErrors.salary_min = message;
    }

    if (
      hasSalaryMin &&
      (salaryMin === null ||
        !Number.isInteger(salaryMin) ||
        salaryMin < 0)
    ) {
      nextErrors.salary_min = "Enter a whole number of 0 or more.";
    }

    if (
      hasSalaryMax &&
      (salaryMax === null ||
        !Number.isInteger(salaryMax) ||
        salaryMax < 0)
    ) {
      nextErrors.salary_max = "Enter a whole number of 0 or more.";
    }

    if (
      hasSalaryMin &&
      hasSalaryMax &&
      salaryMin !== null &&
      salaryMax !== null &&
      Number.isInteger(salaryMin) &&
      Number.isInteger(salaryMax) &&
      salaryMin > salaryMax
    ) {
      nextErrors.salary_max = "Maximum must not be less than minimum.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    const payload: JobFormData = {
      title: formData.title,
      description: formData.description,
      location_id: formData.location_id,
      category_id: formData.category_id,
      salary_min: salaryMin,
      salary_max: salaryMax,
      salary_currency: formData.salary_currency,
      salary_period: formData.salary_period,
      job_type: formData.job_type,
      expires_at: formData.expires_at,
    };

    setLoading(true);
    try {
      if (job) {
        await EmployerService.updateJob(job.job_id, payload);
      } else {
        await EmployerService.createJob(payload);
      }
      setSaved(true);
      onSuccess?.();
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      if (err instanceof ApiError) {
        const knownFields = new Set<string>(JOB_FIELDS);
        const mappedErrors: JobFieldErrors = {};
        for (const field of JOB_FIELDS) {
          const message = err.fieldErrors[field];
          if (message) mappedErrors[field] = message;
        }
        setFieldErrors(mappedErrors);
        const unmatchedMessages = Object.entries(err.fieldErrors)
          .filter(([field]) => !knownFields.has(field))
          .map(([, message]) => message);
        setError(
          unmatchedMessages.length > 0
            ? unmatchedMessages.join(" ")
            : Object.keys(mappedErrors).length > 0
              ? ""
              : err.message
        );
      } else {
        setError(
          err instanceof Error ? err.message : "Failed to save the job listing"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const isEdit = Boolean(job);

  const previewSalary = formatSalary({
    salary_min:
      formData.salary_min.trim() !== "" &&
      Number.isFinite(Number(formData.salary_min))
        ? Number(formData.salary_min)
        : null,
    salary_max:
      formData.salary_max.trim() !== "" &&
      Number.isFinite(Number(formData.salary_max))
        ? Number(formData.salary_max)
        : null,
    salary_currency: formData.salary_currency,
    salary_period: formData.salary_period,
  });
  const previewCategory =
    categories.find((cat) => cat.category_id === formData.category_id)?.name ??
    "Category";
  const previewLocation = locations.find(
    (loc) => loc.location_id === formData.location_id
  );
  const previewLocationLabel = previewLocation
    ? `${previewLocation.city}, ${previewLocation.state}`
    : "Location";
  const previewJobTypeLabels: Record<string, string> = {
    "full-time": "Full-time",
    "part-time": "Part-time",
    remote: "Remote",
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-24">
      <div className="flex flex-col gap-8">
        <Link
          href="/dashboard/jobs"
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
          <h2 className="font-title text-title-lg text-text">Basics</h2>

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
              {...errorProps("title", fieldErrors)}
            />
            <FieldError field="title" errors={fieldErrors} />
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
                {...errorProps("category_id", fieldErrors)}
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
              <FieldError field="category_id" errors={fieldErrors} />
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
                {...errorProps("job_type", fieldErrors)}
              >
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="remote">Remote</option>
              </Select>
              <FieldError field="job_type" errors={fieldErrors} />
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-24 rounded-lg border border-border bg-surface p-24 shadow-sm">
          <h2 className="font-title text-title-lg text-text">Location</h2>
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
              {...errorProps("location_id", fieldErrors)}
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
            <FieldError field="location_id" errors={fieldErrors} />
          </div>
        </section>

        <section className="flex flex-col gap-24 rounded-lg border border-border bg-surface p-24 shadow-sm">
          <h2 className="font-title text-title-lg text-text">Compensation</h2>
          <div className="flex flex-col gap-16">
            <div>
              <h3 className="font-title text-title-md text-text">
                Salary range
              </h3>
              <p className="mt-4 font-body text-body-sm text-text-muted">
                Optional. Enter both amounts, or leave both empty.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-16">
              <div>
                <label htmlFor="job-salary-min" className={labelClass}>
                  Minimum amount
                </label>
                <Input
                  id="job-salary-min"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1}
                  name="salary_min"
                  value={formData.salary_min}
                  onChange={handleChange}
                  placeholder="e.g. 500000"
                  {...errorProps("salary_min", fieldErrors)}
                />
                <FieldError field="salary_min" errors={fieldErrors} />
              </div>

              <div>
                <label htmlFor="job-salary-max" className={labelClass}>
                  Maximum amount
                </label>
                <Input
                  id="job-salary-max"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1}
                  name="salary_max"
                  value={formData.salary_max}
                  onChange={handleChange}
                  placeholder="e.g. 800000"
                  {...errorProps("salary_max", fieldErrors)}
                />
                <FieldError field="salary_max" errors={fieldErrors} />
              </div>

              <div>
                <label htmlFor="job-salary-currency" className={labelClass}>
                  Currency
                </label>
                <Select
                  id="job-salary-currency"
                  name="salary_currency"
                  value={formData.salary_currency}
                  onChange={handleChange}
                  {...errorProps("salary_currency", fieldErrors)}
                >
                  <option value="NGN">NGN – Nigerian Naira</option>
                  <option value="USD">USD – US Dollar</option>
                  <option value="GBP">GBP – British Pound</option>
                  <option value="EUR">EUR – Euro</option>
                </Select>
                <FieldError field="salary_currency" errors={fieldErrors} />
              </div>

              <div>
                <label htmlFor="job-salary-period" className={labelClass}>
                  Pay period
                </label>
                <Select
                  id="job-salary-period"
                  name="salary_period"
                  value={formData.salary_period}
                  onChange={handleChange}
                  {...errorProps("salary_period", fieldErrors)}
                >
                  <option value="month">Month</option>
                  <option value="year">Year</option>
                </Select>
                <FieldError field="salary_period" errors={fieldErrors} />
              </div>
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-24 rounded-lg border border-border bg-surface p-24 shadow-sm">
          <h2 className="font-title text-title-lg text-text">Description</h2>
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
              {...errorProps("description", fieldErrors)}
            />
            <div className="mt-8 flex flex-wrap items-center justify-between gap-8">
              <FieldError field="description" errors={fieldErrors} />
              <p className="font-body text-body-sm text-text-muted tabular-nums">
                {formData.description.length.toLocaleString()} characters
              </p>
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-24 rounded-lg border border-border bg-surface p-24 shadow-sm">
          <h2 className="font-title text-title-lg text-text">Expiry</h2>
          <div>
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
              {...errorProps("expires_at", fieldErrors)}
            />
            <FieldError field="expires_at" errors={fieldErrors} />
          </div>
        </section>

        <section
          aria-labelledby="job-preview-heading"
          className="flex flex-col gap-16 rounded-lg border border-border bg-surface p-24 shadow-sm"
        >
          <div>
            <h2
              id="job-preview-heading"
              className="font-title text-title-lg text-text"
            >
              Live preview
            </h2>
            <p className="mt-4 font-body text-body-sm text-text-muted">
              How candidates will see the key details of this role.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-surface-subtle/40 p-20">
            <div className="flex flex-wrap items-center gap-8">
              <span className="rounded-full bg-secondary px-10 py-4 font-label text-label-sm text-on-secondary">
                {previewJobTypeLabels[formData.job_type] ?? formData.job_type}
              </span>
              <span className="rounded-full bg-secondary px-10 py-4 font-label text-label-sm text-on-secondary">
                {previewCategory}
              </span>
            </div>
            <h3 className="mt-12 font-headline text-headline-sm text-text break-words">
              {formData.title.trim() || "Job title"}
            </h3>
            <p className="mt-4 font-body text-body-md text-text-muted">
              {previewLocationLabel} · {previewSalary}
            </p>
            <p className="mt-12 font-body text-body-md text-text whitespace-pre-line break-words">
              {formData.description.trim() ||
                "Your role description will appear here."}
            </p>
            <p className="mt-12 font-label text-label-sm text-text-muted">
              {formData.expires_at
                ? `Apply by ${formData.expires_at}`
                : "No application deadline set"}
            </p>
          </div>
        </section>

        <section className="flex flex-col gap-24 rounded-lg border border-border bg-surface p-24 shadow-sm">
          {error && (
            <div
              role="alert"
              className="rounded-control border border-danger/30 bg-danger-subtle px-16 py-12 font-body text-body-md text-on-danger-subtle"
            >
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-12">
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
              <Link href="/dashboard/jobs">Cancel</Link>
            </Button>
          </div>
        </section>
      </form>
    </div>
  );
}

export default JobForm;
