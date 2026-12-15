import Link from "next/link";

import { Icon } from "@/components/ui/icon";

const candidateLinks = [
  { label: "Find jobs", href: "/jobs" },
  { label: "Companies", href: "#companies" },
  { label: "Upload resume", href: "#resumes" },
];

const employerLinks = [
  { label: "Post a job", href: "#post" },
  { label: "Employer dashboard", href: "#dashboard" },
  { label: "Hiring analytics", href: "#analytics" },
];

const companyLinks = [
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
  { label: "Careers", href: "#careers" },
];

const legalLinks = [
  { label: "Privacy", href: "#privacy" },
  { label: "Terms", href: "#terms" },
  { label: "Cookies", href: "#cookies" },
];

export function Footer() {
  return (
    <footer className="bg-surface border-t border-border py-48 mt-auto">
      <div className="max-w-[1280px] mx-auto px-16 lg:px-24">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-32 pb-48 border-b border-border">
          <div className="md:col-span-2 flex flex-col gap-8">
            <div className="flex items-center gap-4">
              <svg
                width="24"
                height="24"
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className="text-primary dark:text-primary"
              >
                <path
                  d="M7 26L16 6L25 26"
                  stroke="currentColor"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                ></path>
                <line
                  x1="10.5"
                  y1="19"
                  x2="21.5"
                  y2="19"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                ></line>
                <circle cx="10.5" cy="19" r="2.6" className="fill-accent"></circle>
                <circle cx="21.5" cy="19" r="2.6" fill="currentColor"></circle>
              </svg>
              <span className="font-display text-title-md text-text tracking-tight">
                Anywork
              </span>
            </div>
            <p className="font-body text-body-md text-text-muted max-w-sm">
              Find work anywhere, hire talent anywhere. Built for clarity across
              African and global remote tech teams.
            </p>
          </div>
          <div className="flex flex-col gap-8">
            <h3 className="font-label text-label-lg text-text">
              Candidates
            </h3>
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
            <h3 className="font-label text-label-lg text-text">
              Employers
            </h3>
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
          <div className="flex flex-col gap-8">
            <h3 className="font-label text-label-lg text-text">
              Legal
            </h3>
            {legalLinks.map(({ label, href }) => (
              <Link
                key={label}
                href={href}
                className="font-body text-body-md text-text-muted hover:text-text transition-colors duration-150 ease-out"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>

        <div className="pt-32 flex flex-col sm:flex-row items-center justify-between gap-8">
          <p className="font-label text-label-sm text-text-muted">
            © {new Date().getFullYear()} Anywork. All rights reserved.
          </p>
          <div className="flex items-center gap-32">
            <Link
              href="#privacy"
              className="font-label text-label-sm text-text-muted hover:text-text transition-colors duration-150 ease-out"
            >
              Privacy
            </Link>
            <Link
              href="#terms"
              className="font-label text-label-sm text-text-muted hover:text-text transition-colors duration-150 ease-out"
            >
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
