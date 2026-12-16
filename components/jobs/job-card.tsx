"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatRelativeTime, formatDate } from "@/lib/utils";
import type { Job } from "@/lib/types/api";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { getCachedEmployer } from "@/lib/cache";
import { cn } from "@/lib/utils";

const JOB_TYPE_LABELS: Record<string, string> = {
  "full-time": "Full-time",
  "part-time": "Part-time",
  remote: "Remote",
  contract: "Contract",
  freelance: "Freelance",
};

interface JobCardProps {
  job: Job;
  showCompany?: boolean;
  variant?: "grid" | "list";
}

export function JobCard({ job, showCompany = true, variant = "grid" }: JobCardProps) {
  const [employer, setEmployer] = useState<{ company_name: string } | null>(null);

  useEffect(() => {
    if (showCompany && job.employer) {
      getCachedEmployer(job.employer).then((e) => {
        if (e) setEmployer(e);
      });
    }
  }, [job.employer, showCompany]);

  const isClosed =
    !job.is_active || (job.expires_at && new Date(job.expires_at) < new Date());
  const closingSoon =
    !isClosed &&
    job.expires_at &&
    new Date(job.expires_at) < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const location = [job.location?.city, job.location?.state]
    .filter(Boolean)
    .join(", ");
  const jobTypeLabel = JOB_TYPE_LABELS[job.job_type] ?? job.job_type;
  const posted = formatRelativeTime(job.posted_at);
  const initial =
    employer?.company_name?.[0] ??
    job.category?.name?.[0] ??
    job.title?.[0] ??
    "?";
  const meta = showCompany
    ? [employer?.company_name, location].filter(Boolean).join(" · ")
    : location;

  const isList = variant === "list";

  const cardClassName = cn(
    "group h-full bg-surface border border-border p-24 shadow-sm transition-colors duration-150 ease-out",
    isList ? "rounded-card" : "rounded-lg",
    isClosed
      ? "opacity-90"
      : "hover:border-primary hover:shadow-md"
  );

  const header = (
    <div className="flex items-start justify-between gap-16 min-w-0">
      <div className="flex items-start gap-16 min-w-0">
        <div
          className={cn(
            "rounded-control bg-primary-subtle text-on-primary-subtle flex items-center justify-center font-headline shrink-0",
            isList
              ? "h-[48px] w-[48px] text-title-lg"
              : "h-[44px] w-[44px] text-title-md"
          )}
          aria-hidden="true"
        >
          {initial.toUpperCase()}
        </div>
        <div className="min-w-0">
          <h3
            className={cn(
              "font-title text-title-md text-text transition-colors duration-150 ease-out",
              !isClosed && "group-hover:text-primary"
            )}
          >
            {job.title}
          </h3>
          {meta && (
            <p className="font-body text-body-md text-text-muted mt-2">
              {meta}
            </p>
          )}
        </div>
      </div>
      {!isClosed && (
        <Icon
          name="arrow_outward"
          size={20}
          className="text-text-muted group-hover:text-primary shrink-0 transition-colors duration-150 ease-out"
        />
      )}
    </div>
  );

  const badges = (
    <div className="flex flex-wrap items-center gap-8">
      <Badge
        variant={
          job.job_type === "remote"
            ? "info-subtle"
            : job.job_type === "part-time"
              ? "subtle"
              : "primary-subtle"
        }
      >
        {jobTypeLabel}
      </Badge>
      {job.category?.name && <Badge variant="subtle">{job.category.name}</Badge>}
      {closingSoon && <Badge variant="warning-subtle">Closing soon</Badge>}
      {isClosed && <Badge variant="danger-subtle">Closed</Badge>}
    </div>
  );

  const salaryAndTime = (
    <>
      <span className="font-mono text-mono-sm text-text tabular-nums">
        {job.salary_range || "Salary not listed"}
      </span>
      <span
        className="font-label text-label-sm text-text-muted tabular-nums whitespace-nowrap"
        title={formatDate(job.posted_at)}
      >
        {posted}
      </span>
    </>
  );

  if (isList) {
    const listBody = (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-16 w-full">
        <div className="flex flex-col gap-16 min-w-0">
          {header}
          {badges}
        </div>
        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-8 sm:gap-4 pt-16 sm:pt-0 sm:pl-24 border-t sm:border-t-0 sm:border-l border-border shrink-0">
          {salaryAndTime}
        </div>
      </div>
    );

    if (isClosed) {
      return (
        <div aria-disabled="true" className={cardClassName}>
          {listBody}
        </div>
      );
    }
    return (
      <Link href={`/jobs/${job.job_id}`} className={cardClassName}>
        {listBody}
      </Link>
    );
  }

  const gridBody = (
    <>
      <div className="flex flex-col gap-16">
        {header}
        {badges}
      </div>
      <div className="flex items-center justify-between gap-16 pt-16 border-t border-border">
        {salaryAndTime}
      </div>
    </>
  );

  if (isClosed) {
    return (
      <div
        aria-disabled="true"
        className={cn(cardClassName, "flex flex-col justify-between gap-16")}
      >
        {gridBody}
      </div>
    );
  }

  return (
    <Link
      href={`/jobs/${job.job_id}`}
      className={cn(cardClassName, "flex flex-col justify-between gap-16")}
    >
      {gridBody}
    </Link>
  );
}

export default JobCard;
