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