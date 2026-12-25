"use client";

import Link from "next/link";
import { useId } from "react";
import { cn } from "@/lib/utils";
import type { ProfileCompletion } from "@/lib/profile-completeness";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

interface ProfileOnboardingPromptProps {
  role: "job_seeker" | "employer";
  completion: ProfileCompletion;
  title?: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  showAction?: boolean;
  className?: string;
}

const ROLE_COPY = {
  job_seeker: {
    icon: "person",
    title: "Finish your profile to start applying",
    description:
      "Complete these steps so employers know who you are and you can attach a resume when you apply.",
    actionLabel: "Complete profile",
  },
  employer: {
    icon: "business",
    title: "Finish your company profile to start posting jobs",
    description:
      "Add your company details before publishing a role so candidates know who they are applying to.",
    actionLabel: "Complete company profile",
  },
} as const;

export function ProfileOnboardingPrompt({
  role,
  completion,
  title,
  description,
  actionLabel,
  actionHref = "/dashboard/profile",
  showAction = true,
  className,
}: ProfileOnboardingPromptProps) {
  const headingId = useId();
  const copy = ROLE_COPY[role];

  return (
    <section
      aria-labelledby={headingId}
      data-onboarding-prompt={role}
      className={cn(
        "rounded-lg border border-primary/30 bg-surface p-24 shadow-sm",
        className
      )}
    >
      <div className="flex flex-col gap-16 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 items-start gap-16">
          <span
            aria-hidden="true"
            className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-control bg-primary-subtle text-on-primary-subtle"
          >
            <Icon name={copy.icon} size={22} />
          </span>
          <div className="min-w-0">
            <p className="font-label text-label-sm uppercase tracking-wide text-primary">
              Profile setup
            </p>
            <h2
              id={headingId}
              className="mt-2 font-title text-title-lg text-text"
            >
              {title ?? copy.title}
            </h2>
            <p className="mt-4 font-body text-body-md text-text-muted">
              {description ?? copy.description}
            </p>
            <div className="mt-16 flex flex-wrap items-center gap-12">
              <div
                role="progressbar"
                aria-label="Profile completion"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={completion.percent}
                className="h-[8px] w-full max-w-[220px] overflow-hidden rounded-full bg-surface-subtle"
              >
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-200 ease-out"
                  style={{ width: `${completion.percent}%` }}
                />
              </div>
              <span className="font-label text-label-md text-text-muted tabular-nums">
                {completion.completedRequired} of {completion.totalRequired}{" "}
                required steps complete
              </span>
            </div>
          </div>
        </div>

        {showAction && (
          <Button asChild className="w-full shrink-0 sm:w-auto">
            <Link href={actionHref}>
              {actionLabel ?? copy.actionLabel}
              <Icon name="arrow_forward" size={18} />
            </Link>
          </Button>
        )}
      </div>

      <ul className="mt-24 grid grid-cols-1 gap-12 md:grid-cols-3">
        {completion.items.map((item) => (
          <li
            key={item.key}
            data-onboarding-step={item.key}
            data-complete={item.complete ? "true" : "false"}
            className={cn(
              "flex items-start gap-12 rounded-control border p-16",
              item.complete
                ? "border-success/30 bg-success-subtle/50"
                : "border-border bg-surface-subtle/50"
            )}
          >
            <Icon
              name={item.complete ? "check_circle" : "radio_button_unchecked"}
              size={20}
              className={cn(
                "mt-1",
                item.complete ? "text-success" : "text-text-muted"
              )}
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-8">
                <span className="font-label text-label-lg text-text">
                  {item.label}
                </span>
                {item.optional ? (
                  <Badge variant="subtle">Optional</Badge>
                ) : (
                  <Badge
                    variant={item.complete ? "success-subtle" : "warning-subtle"}
                  >
                    {item.complete ? "Done" : "Required"}
                  </Badge>
                )}
              </div>
              <p className="mt-4 font-body text-body-sm text-text-muted">
                {item.description}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default ProfileOnboardingPrompt;
