import Link from "next/link";
import { formatRelativeTime, formatDate } from "@/lib/utils";
import type { Job } from "@/lib/types/api";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { getCachedEmployer } from "@/lib/cache";
import { useState, useEffect } from "react";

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
}

export function JobCard({ job, showCompany = true }: JobCardProps) {
  const [employer, setEmployer] = useState<{
    company_name: string;
  } | null>(null);

  useEffect(() => {
    if (showCompany && job.employer) {
      getCachedEmployer(job.employer).then((e) => {
        if (e) setEmployer(e);
      });
    }
  }, [job.employer, showCompany]);

  const isClosed = !job.is_active || new Date(job.expires_at) < new Date();
  const closingSoon =
    job.is_active &&
    new Date(job.expires_at) < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const location = `${job.location.city}, ${job.location.state}`;
  const jobTypeLabel = JOB_TYPE_LABELS[job.job_type] ?? job.job_type;
  const posted = formatRelativeTime(job.posted_at);

  return (
    <Link
      href={`/jobs/${job.job_id}`}
      className="group h-full bg-surface dark:bg-dark-surface border border-border dark:border-border hover:border-primary dark:hover:border-primary rounded-card p-32 shadow-sm hover:shadow-card flex flex-col justify-between gap-32 transition-all duration-150 ease-out"
    >
      <div className="flex flex-col gap-32">
        <header className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-16 min-w-0">
            <div className="w-11 h-11 rounded bg-primary-subtle dark:bg-dark-primary-subtle text-primary-foreground dark:text-dark-on-primary-subtle flex items-center justify-center font-headline text-title-md shrink-0">
              {employer?.company_name?.[0] ?? job.title[0]}
            </div>
            <div className="min-w-0">
              <h3 className="font-title text-title-md text-text group-hover:text-primary dark:group-hover:text-primary transition-colors duration-150 ease-out">
                {job.title}
              </h3>
              <p className="font-body text-body-md text-text-muted">
                {employer?.company_name ?? "Employer"} · {location}
              </p>
            </div>
          </div>
          <Icon name="arrow_outward" className="text-text-muted group-hover:text-primary text-[20px] shrink-0 transition-colors duration-150 ease-out" />
        </header>
        <div className="flex flex-wrap items-center gap-4">
          <Badge variant="primary-subtle" className="text-[11px]">
            {jobTypeLabel}
          </Badge>
          {closingSoon && (
            <Badge variant="warning-subtle" className="text-[11px]">
              Closing soon
            </Badge>
          )}
          {isClosed && (
            <Badge variant="danger-subtle" className="text-[11px]">
              Closed
            </Badge>
          )}
        </div>
      </div>
      <div className="flex items-center justify-between pt-2 border-t border-border dark:border-border">
        <span className="font-mono text-mono-sm text-text tabular-nums">
          {job.salary_range ?? "Competitive"}
        </span>
        <span className="font-label text-label-sm text-text-muted tabular-nums">
          {posted}
        </span>
      </div>
    </Link>
  );
}
