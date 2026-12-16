import Link from "next/link";

const candidateLinks = [
  { label: "Find jobs", href: "/jobs" },
  { label: "Upload resume", href: "/dashboard/job-seeker/profile" },
];

const employerLinks = [
  { label: "Post a job", href: "/dashboard/employer/jobs/new" },
  { label: "Employer dashboard", href: "/dashboard" },
  { label: "Hiring analytics", href: "/dashboard/analytics" },
];

export function Footer() {
  return (
    <footer className="bg-surface border-t border-border py-48 mt-auto">
      <div className="max-w-[1280px] mx-auto px-16 lg:px-24">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-32 pb-48 border-b border-border">
          <div className="md:col-span-2 flex flex-col gap-8">
            <div className="flex items-center gap-8">
              <svg
                width="24"
                height="24"
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className="text-primary"
              >
                <path
                  d="M7 26L16 6L25 26"
                  stroke="currentColor"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <line
                  x1="10.5"
                  y1="19"
                  x2="21.5"
                  y2="19"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                <circle cx="10.5" cy="19" r="2.6" className="fill-accent" />
                <circle cx="21.5" cy="19" r="2.6" fill="currentColor" />
              </svg>
              <span className="font-headline text-title-md text-text tracking-tight">
                Anywork
              </span>
            </div>
            <p className="font-body text-body-md text-text-muted max-w-sm">
              Find work anywhere, hire talent anywhere. Built for clarity across
              African and global remote tech teams.
            </p>
          </div>

          <div className="flex flex-col gap-8">
            <h3 className="font-label text-label-lg text-text">Candidates</h3>
            {candidateLinks.map(({ label, href }) => (
              <Link
                key={label}
                href={href}
                className="font-body text-body-md text-text-muted hover:text-primary transition-colors duration-150 ease-out"
              >
                {label}
              </Link>
            ))}
          </div>

          <div className="flex flex-col gap-8">
            <h3 className="font-label text-label-lg text-text">Employers</h3>
            {employerLinks.map(({ label, href }) => (
              <Link
                key={label}
                href={href}
                className="font-body text-body-md text-text-muted hover:text-primary transition-colors duration-150 ease-out"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>

        <div className="pt-24 flex flex-col sm:flex-row items-center justify-between gap-16">
          <p className="font-label-sm text-label-sm text-text-muted">
            © {new Date().getFullYear()} Anywork. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
