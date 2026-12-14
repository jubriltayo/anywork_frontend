import Link from "next/link";

import { Logo } from "@/components/ui/logo";

const links = [
  {
    heading: "For Candidates",
    items: [
      { label: "Browse Jobs", href: "/jobs" },
      { label: "My Applications", href: "/dashboard/applications" },
      { label: "Resumes", href: "/dashboard/job-seeker/profile" },
    ],
  },
  {
    heading: "For Employers",
    items: [
      { label: "Post a Job", href: "/dashboard/employer/jobs/new" },
      { label: "My Jobs", href: "/dashboard/employer/jobs" },
      { label: "Analytics", href: "/dashboard/analytics" },
    ],
  },
  {
    heading: "Company",
    items: [
      { label: "About", href: "#" },
      { label: "Contact", href: "#" },
      { label: "Careers", href: "#" },
    ],
  },
  {
    heading: "Legal",
    items: [
      { label: "Privacy", href: "#" },
      { label: "Terms", href: "#" },
      { label: "Cookies", href: "#" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <Logo variant="mark" size={28} />
              <span className="font-display font-bold text-text tracking-tight">
                Anywork
              </span>
            </div>
            <p className="text-text-muted text-sm leading-relaxed max-w-xs">
              Find work anywhere, hire talent anywhere.
            </p>
          </div>
          {links.map(({ heading, items }) => (
            <div key={heading}>
              <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-6">
                {heading}
              </p>
              <ul className="space-y-3">
                {items.map(({ label, href }) => (
                  <li key={label}>
                    <Link
                      href={href}
                      className="text-sm text-text-muted hover:text-primary transition-colors"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-border pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-text-muted text-sm">
            © {new Date().getFullYear()} Anywork. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
