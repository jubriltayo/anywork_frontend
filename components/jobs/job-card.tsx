import Link from "next/link";
import { formatRelativeTime } from "@/lib/utils";
import type { Job } from "@/lib/types/api";
import {
  MapPin,
  BanknoteIcon,
  Clock,
  ArrowRight,
  Building2,
} from "lucide-react";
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

const JOB_TYPE_VARIANTS: Record<string, string> = {
  "full-time": "default",
  "part-time": "outline",
  remote: "outline",
  contract: "outline",
  freelance: "outline",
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
  const jobTypeVariant = JOB_TYPE_VARIANTS[job.job_type] ?? "default";
  const posted = formatRelativeTime(job.posted_at);

  return (
    <Link
      href={`/jobs/${job.job_id}`}
      className="block rounded-card border border-border bg-surface shadow-soft hover:shadow-card transition-all group"
    >
      <div className="p-5">
        {/* Top: badges */}
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <Badge variant={jobTypeVariant as any} className="text-[11px]">
            {jobTypeLabel}
          </Badge>
          {isClosed && (
            <Badge variant="outline" className="text-[11px] text-danger border-danger">
              Closed
            </Badge>
          )}
          {closingSoon && (
            <Badge variant="outline" className="text-[11px] text-warning border-warning">
              Closing soon
            </Badge>
          )}
        </div>

        {/* Company avatar + title */}
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <Avatar
              name={employer?.company_name ?? job.title}
              size={36}
              className="shrink-0"
            />
            <div className="min-w-0">
              <h3 className="text-text font-semibold text-base leading-tight line-clamp-2 group-hover:text-primary transition-colors">
                {job.title}
              </h3>
              {employer ? (
                <p className="text-text-muted text-sm truncate">
                  {employer.company_name}
                </p>
              ) : (
                <p className="text-text-muted text-sm truncate animate-pulse">
                  Loading company…
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Meta row */}
        <div className="flex flex-wrap gap-4 text-xs text-text-muted mb-3">
          <span className="flex items-center gap-1.5">
            <MapPin className="w-3 h-3" />
            {location}
          </span>
          {job.salary_range && (
            <span className="flex items-center gap-1.5">
              <BanknoteIcon className="w-3 h-3" />
              {job.salary_range}
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <Clock className="w-3 h-3" />
            {posted}
          </span>
        </div>

        {/* Category chip + description preview */}
        <div className="flex items-center justify-between">
          <span className="text-text text-xs font-medium">
            {job.category.name}
          </span>
          <div className="w-8 h-8 rounded-lg border border-border flex items-center justify-center text-text-muted group-hover:border-primary/50 transition-colors">
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>
    </Link>
  );
}
