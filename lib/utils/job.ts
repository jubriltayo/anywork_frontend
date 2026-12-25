import type { Job } from "@/lib/types/api";

export function formatJobType(jobType: string): string {
  const labels: Record<string, string> = {
    "full-time": "Full-time",
    "part-time": "Part-time",
    remote: "Remote",
  };
  return (
    labels[jobType] ??
    jobType
      .split("-")
      .map((word, index) =>
        index === 0 ? word : word.charAt(0).toUpperCase() + word.slice(1)
      )
      .join("-")
  );
}

export function getRelativeTime(dateString: string): string {
  const h = Math.floor(
    (Date.now() - new Date(dateString).getTime()) / 3600000
  );
  if (h < 24) return "Today";
  if (h < 48) return "Yesterday";
  if (h < 168) return `${Math.floor(h / 24)}d ago`;
  return `${Math.floor(h / 168)}w ago`;
}

export function formatSalary(
  job: Pick<
    Job,
    "salary_min" | "salary_max" | "salary_currency" | "salary_period"
  >
): string {
  const { salary_min, salary_max, salary_currency, salary_period } = job;

  if (salary_min == null && salary_max == null) {
    return "Salary not specified";
  }

  const formatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: salary_currency || "NGN",
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 0,
  });

  let amountRange: string;
  if (salary_min != null && salary_max != null) {
    amountRange = `${formatter.format(salary_min)} – ${formatter.format(salary_max)}`;
  } else {
    amountRange = formatter.format(salary_min ?? salary_max ?? 0);
  }

  return `${amountRange} / ${salary_period || "year"}`;
}