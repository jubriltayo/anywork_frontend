import type { Employer, JobSeeker, Resume, Skill } from "@/lib/types/api";

export interface ProfileChecklistItem {
  key: string;
  label: string;
  description: string;
  complete: boolean;
  optional?: boolean;
}

export interface ProfileCompletion {
  items: ProfileChecklistItem[];
  requiredItems: ProfileChecklistItem[];
  completedRequired: number;
  totalRequired: number;
  isComplete: boolean;
  percent: number;
}

function hasText(value?: string | null): boolean {
  return Boolean(value?.trim());
}

function summarize(items: ProfileChecklistItem[]): ProfileCompletion {
  const requiredItems = items.filter((item) => !item.optional);
  const completedRequired = requiredItems.filter((item) => item.complete).length;
  const totalRequired = requiredItems.length;

  return {
    items,
    requiredItems,
    completedRequired,
    totalRequired,
    isComplete: completedRequired === totalRequired,
    percent:
      totalRequired > 0
        ? Math.round((completedRequired / totalRequired) * 100)
        : 100,
  };
}

export function getJobSeekerProfileCompletion(
  profile: JobSeeker | null | undefined,
  resumes: Pick<Resume, "resume_id">[] = [],
  skills: Pick<Skill, "skill_id">[] = []
): ProfileCompletion {
  return summarize([
    {
      key: "personal-details",
      label: "Personal details",
      description:
        "Add your first and last name so employers know who you are.",
      complete: hasText(profile?.first_name) && hasText(profile?.last_name),
    },
    {
      key: "resume",
      label: "Resume",
      description: "Upload at least one PDF resume to attach when you apply.",
      complete: resumes.length > 0,
    },
    {
      key: "skills",
      label: "Skills",
      description: "Add skills to help employers understand your strengths.",
      complete: skills.length > 0,
      optional: true,
    },
  ]);
}

export function getEmployerProfileCompletion(
  profile: Employer | null | undefined
): ProfileCompletion {
  return summarize([
    {
      key: "company-name",
      label: "Company name",
      description:
        "Enter the company name candidates will see on your job listings.",
      complete: hasText(profile?.company_name),
    },
    {
      key: "company-description",
      label: "Company overview",
      description:
        "Describe what your company does and what it is like to work there.",
      complete: hasText(profile?.company_description),
    },
    {
      key: "website",
      label: "Company website",
      description: "Add a website so candidates can learn more about you.",
      complete: hasText(profile?.website),
      optional: true,
    },
  ]);
}
