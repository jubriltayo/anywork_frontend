"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { JobCard } from "@/components/jobs/job-card";
import { JobService } from "@/lib/services/job";
import type { Category, Job } from "@/lib/types/api";
import { ErrorState } from "@/components/ui/error-state";
import { formatRelativeTime, formatDate } from "@/lib/utils";
import { formatSalary } from "@/lib/utils/job";

const CATEGORY_THEMES = [
  {
    pattern: /engineer|software|tech|develop/i,
    icon: "code",
    tile: "bg-primary-subtle text-on-primary-subtle",
  },
  {
    pattern: /design|product|ux|ui/i,
    icon: "design_services",
    tile: "bg-info-subtle text-on-info-subtle",
  },
  {
    pattern: /data|analytics|machine|ml|ai/i,
    icon: "analytics",
    tile: "bg-success-subtle text-on-success-subtle",
  },
  {
    pattern: /fintech|finance|operations|ops/i,
    icon: "account_balance",
    tile: "bg-warning-subtle text-on-warning-subtle",
  },
  {
    pattern: /marketing|growth|sales|brand/i,
    icon: "campaign",
    tile: "bg-danger-subtle text-on-danger-subtle",
  },
  {
    pattern: /support|customer|success/i,
    icon: "support_agent",
    tile: "bg-primary-subtle text-on-primary-subtle",
  },
];

const FALLBACK_THEMES = [
  { icon: "category", tile: "bg-primary-subtle text-on-primary-subtle" },
  { icon: "design_services", tile: "bg-info-subtle text-on-info-subtle" },
  { icon: "analytics", tile: "bg-success-subtle text-on-success-subtle" },
  { icon: "account_balance", tile: "bg-warning-subtle text-on-warning-subtle" },
  { icon: "campaign", tile: "bg-danger-subtle text-on-danger-subtle" },
  { icon: "support_agent", tile: "bg-primary-subtle text-on-primary-subtle" },
];

function themeForCategory(name: string, index: number) {
  const match = CATEGORY_THEMES.find((theme) => theme.pattern.test(name));
  return match ?? FALLBACK_THEMES[index % FALLBACK_THEMES.length];
}

export function HomePageContent() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [jobsError, setJobsError] = useState<string | null>(null);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");

  useEffect(() => {
    let mounted = true;
    const withTimeout = <T,>(p: Promise<T>, ms = 12000) =>
      Promise.race<T>([
        p,
        new Promise<T>((_, reject) =>
          setTimeout(() => reject(new Error("Request timed out")), ms)
        ),
      ]);

    const loadCategories = withTimeout(JobService.getCategories())
      .then((res) => {
        if (!mounted) return;
        setCategories(res);
        setCategoriesError(null);
      })
      .catch(() => {
        if (!mounted) return;
        setCategoriesError("Unable to load categories right now.");
      })
      .finally(() => {
        if (mounted) setLoadingCategories(false);
      });

    const loadJobs = withTimeout(JobService.getJobs(1, {}))
      .then((res) => {
        if (!mounted) return;
        setJobs(res.results.slice(0, 6));
        setTotalCount(res.count);
        setJobsError(null);
      })
      .catch(() => {
        if (!mounted) return;
        setJobsError("Unable to load open roles right now.");
      })
      .finally(() => {
        if (mounted) setLoadingJobs(false);
      });

    Promise.all([loadCategories, loadJobs]);
    return () => {
      mounted = false;
    };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (location.trim()) params.set("location", location.trim());
    const query = params.toString();
    router.push(query ? `/jobs?${query}` : "/jobs");
  };

  const featuredJob = jobs[0];

  return (
    <main id="top" className="bg-bg min-h-screen flex-1">
      {/* Asymmetric editorial hero */}
      <section className="bg-primary-subtle/40 border-b border-border py-32 lg:py-48 overflow-hidden">
        <div className="max-w-[1280px] mx-auto px-16 lg:px-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-32 items-center">
            {/* Left: headline, search, quick filters */}
            <div className="lg:col-span-7 flex flex-col items-start gap-24 min-w-0">
              {!loadingJobs && totalCount > 0 && (
                <div className="inline-flex items-center gap-8 px-16 py-4 rounded-full bg-surface border border-border shadow-sm">
                  <span className="w-[8px] h-[8px] rounded-full bg-accent" aria-hidden="true" />
                  <span className="font-label text-label-md text-text tabular-nums">
                    {totalCount.toLocaleString()} open role{totalCount === 1 ? "" : "s"} across Africa &amp; remote
                  </span>
                </div>
              )}

              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-text text-balance">
                Work <span className="text-primary">without borders.</span>
                <br className="hidden sm:inline" /> Hire without noise.
              </h1>
              <p className="font-body text-body-lg text-text-muted max-w-xl text-pretty">
                Direct opportunities with engineering, product, and operations
                teams across Africa and global remote hubs — clearly, directly,
                and without the noise.
              </p>

              <form
                onSubmit={handleSearch}
                className="w-full bg-surface border border-border rounded-card p-8 shadow-md grid grid-cols-1 md:grid-cols-12 gap-8"
              >
                <div className="md:col-span-5 relative flex items-center">
                  <Icon
                    name="search"
                    size={20}
                    className="absolute left-16 text-text-muted pointer-events-none"
                  />
                  <input
                    type="search"
                    name="search"
                    aria-label="Job title, skill, or keyword"
                    placeholder="Job title, company or category"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="min-h-[44px] w-full rounded-control border-0 bg-transparent pl-[40px] pr-8 py-8 font-body text-body-md text-text placeholder:text-text-muted focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                </div>
                <div className="hidden md:block w-px bg-border my-4 md:col-span-1 justify-self-center" />
                <div className="md:col-span-3 relative flex items-center">
                  <Icon
                    name="location_on"
                    size={20}
                    className="absolute left-16 text-text-muted pointer-events-none"
                  />
                  <input
                    type="text"
                    name="location"
                    aria-label="City, country, or remote"
                    placeholder="City or state"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="min-h-[44px] w-full rounded-control border-0 bg-transparent pl-[40px] pr-8 py-8 font-body text-body-md text-text placeholder:text-text-muted focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                </div>
                <div className="md:col-span-3 flex">
                  <Button type="submit" className="w-full">
                    Search jobs
                  </Button>
                </div>
              </form>

              {!loadingCategories && categories.length > 0 && (
                <div className="flex flex-wrap items-center gap-8">
                  <span className="font-label text-label-md text-text-muted mr-4">
                    Popular:
                  </span>
                  {categories.slice(0, 4).map((cat) => (
                    <Link
                      key={cat.category_id}
                      href={`/jobs?category=${cat.category_id}`}
                      className="inline-flex items-center min-h-[32px] px-16 py-4 rounded-full bg-surface border border-border text-text hover:border-primary hover:text-primary font-label text-label-md transition-colors duration-150 ease-out"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Right: editorial visual + floating latest-role card */}
            <div className="lg:col-span-5 relative pb-16 lg:pb-0">
              <div className="relative rounded-lg overflow-hidden border border-border shadow-lg">
                <img
                  src="/images/hero-collaboration.jpg"
                  alt="Colleagues collaborating around a table in a bright workspace"
                  className="w-full h-[340px] lg:h-[420px] object-cover"
                />
              </div>

              {featuredJob && (
                <Link
                  href={`/jobs/${featuredJob.job_id}`}
                  className="mt-16 lg:mt-0 lg:absolute lg:-bottom-6 lg:-left-6 w-full max-w-sm bg-surface border border-border rounded-card p-16 shadow-lg flex items-center gap-16 hover:border-primary transition-colors duration-150 ease-out"
                >
                  <div
                    className="w-[44px] h-[44px] rounded-control bg-primary-subtle text-on-primary-subtle flex items-center justify-center font-headline text-title-md shrink-0"
                    aria-hidden="true"
                  >
                    {(featuredJob.category?.name || featuredJob.title || "?").charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-8">
                      <span className="font-label text-label-sm text-text-muted tabular-nums" title={formatDate(featuredJob.posted_at)}>
                        {formatRelativeTime(featuredJob.posted_at)}
                      </span>
                    </div>
                    <p className="font-title text-title-md text-text truncate mt-2">
                      {featuredJob.title}
                    </p>
                    <p className="font-mono text-mono-sm text-text-muted tabular-nums truncate">
                      {[featuredJob.category?.name, formatSalary(featuredJob)]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <Icon
                    name="arrow_forward"
                    size={20}
                    className="text-primary shrink-0"
                  />
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Real API-backed stats strip */}
      <section
        aria-label="Anywork at a glance"
        className="border-b border-border bg-surface"
      >
        <div className="max-w-[1280px] mx-auto px-16 lg:px-24 py-24 grid grid-cols-2 gap-16">
          <div className="rounded-lg border border-border bg-surface-subtle/60 px-24 py-16">
            <p className="font-label text-label-md text-text-muted">
              Open roles
            </p>
            <p className="mt-4 font-headline text-headline-sm text-text tabular-nums">
              {loadingJobs ? "…" : totalCount.toLocaleString()}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-surface-subtle/60 px-24 py-16">
            <p className="font-label text-label-md text-text-muted">
              Job categories
            </p>
            <p className="mt-4 font-headline text-headline-sm text-text tabular-nums">
              {loadingCategories ? "…" : categories.length.toLocaleString()}
            </p>
          </div>
        </div>
      </section>

      {/* Explore by category */}
      {(loadingCategories || categories.length > 0 || categoriesError) && (
        <section className="py-48 max-w-[1280px] mx-auto px-16 lg:px-24">
          <div className="flex items-end justify-between gap-16 mb-24">
            <div>
              <h2 className="font-headline text-headline-sm text-text">
                Explore by category
              </h2>
              <p className="font-body text-body-md text-text-muted mt-4">
                Equal access to active openings across every discipline.
              </p>
            </div>
            <Link
              href="/jobs"
              className="inline-flex items-center gap-4 font-label text-label-lg text-primary hover:underline whitespace-nowrap shrink-0"
            >
              <span>View all roles</span>
              <Icon name="arrow_forward" size={18} />
            </Link>
          </div>

          {loadingCategories ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-16 items-stretch">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-[164px] animate-pulse rounded-lg border border-border bg-surface"
                />
              ))}
            </div>
          ) : categoriesError ? (
            <p className="font-body text-body-md text-text-muted">
              {categoriesError} Use the search above or view all roles.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-16 items-stretch">
              {categories.slice(0, 6).map((cat, index) => {
                const theme = themeForCategory(cat.name, index);
                return (
                  <Link
                    key={cat.category_id}
                    href={`/jobs?category=${cat.category_id}`}
                    className="group h-full bg-surface border border-border hover:border-primary rounded-lg p-24 shadow-sm hover:shadow-md flex flex-col justify-between gap-16 transition-all duration-150 ease-out"
                  >
                    <div className="flex items-center justify-between gap-8">
                      <div
                        className={`w-[44px] h-[44px] rounded-md ${theme.tile} flex items-center justify-center shrink-0`}
                      >
                        <Icon name={theme.icon} size={22} />
                      </div>
                    </div>
                    <div className="flex items-end justify-between gap-8">
                      <div className="min-w-0">
                        <h3 className="font-title text-title-md text-text group-hover:text-primary transition-colors duration-150 ease-out">
                          {cat.name}
                        </h3>
                        <p className="font-body text-body-md text-text-muted mt-4">
                          {cat.description || "Open roles in this category"}
                        </p>
                      </div>
                      <Icon
                        name="arrow_forward"
                        size={20}
                        className="text-text-muted group-hover:text-primary group-hover:translate-x-1 shrink-0 transition-all duration-150 ease-out"
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Latest opportunities */}
      <section
        id="jobs"
        className="py-48 bg-surface-subtle/70 border-y border-border"
      >
        <div className="max-w-[1280px] mx-auto px-16 lg:px-24 flex flex-col gap-24">
          <div className="flex items-end justify-between gap-16">
            <div>
              <h2 className="font-headline text-headline-sm text-text">
                Latest opportunities
              </h2>
              <p className="font-body text-body-md text-text-muted mt-4">
                Freshly posted openings from hiring teams.
              </p>
            </div>
            {totalCount > 0 && (
              <Link
                href="/jobs"
                className="inline-flex items-center gap-4 font-label text-label-lg text-primary hover:underline whitespace-nowrap shrink-0"
              >
                <span>All {totalCount.toLocaleString()} jobs</span>
                <Icon name="arrow_forward" size={18} />
              </Link>
            )}
          </div>

          {loadingJobs ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-24 items-stretch">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-[196px] animate-pulse rounded-lg border border-border bg-surface"
                />
              ))}
            </div>
          ) : jobsError ? (
            <ErrorState
              title="Unable to load open roles"
              description={jobsError}
              onRetry={() => window.location.reload()}
            />
          ) : jobs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-24 items-stretch">
              {jobs.map((job) => (
                <JobCard key={job.job_id} job={job} showCompany />
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-border bg-surface p-32 text-center">
              <p className="font-body text-body-md text-text-muted">
                No open roles have been posted yet. Check back soon or browse all jobs.
              </p>
              <Link
                href="/jobs"
                className="inline-flex items-center justify-center min-h-[44px] mt-16 px-24 py-8 rounded-control bg-primary text-primary-foreground font-label text-label-lg hover:bg-primary-hover transition-colors duration-150 ease-out"
              >
                Browse jobs
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Dual-audience section */}
      <section className="py-48 max-w-[1280px] mx-auto px-16 lg:px-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-24 items-stretch">
          <article className="lg:col-span-7 bg-primary border border-primary-hover rounded-lg overflow-hidden shadow-md grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-7 p-32 flex flex-col justify-between gap-24">
              <div className="flex flex-col gap-16">
                <span className="inline-flex self-start items-center px-8 py-4 rounded-full bg-accent text-on-accent font-label text-label-md">
                  For employers
                </span>
                <h2 className="font-headline text-headline-sm text-primary-foreground text-balance">
                  Reach vetted talent without the noise
                </h2>
                <p className="font-body text-body-md text-primary-foreground/90 text-pretty">
                  Publish structured roles in minutes, shortlist candidates in
                  one table, and track applicant activity across your listings.
                </p>
              </div>
              <div>
                <Link
                  href="/dashboard/jobs/new"
                  className="inline-flex items-center justify-center min-h-[44px] px-24 py-8 rounded-control bg-accent text-on-accent hover:bg-accent/90 font-label text-label-lg transition-colors duration-150 ease-out"
                >
                  Post a job
                </Link>
              </div>
            </div>
            <div className="md:col-span-5 min-h-[220px]">
              <img
                src="/images/employer-team.jpg"
                alt="A hiring team reviewing candidates together"
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          </article>

          <article className="lg:col-span-5 bg-surface border border-border rounded-lg p-32 shadow-sm flex flex-col justify-between gap-24">
            <div className="flex flex-col gap-16">
              <span className="inline-flex self-start items-center px-8 py-4 rounded-full bg-primary-subtle text-on-primary-subtle font-label text-label-md">
                For job seekers
              </span>
              <h2 className="font-headline text-headline-sm text-text">
                Apply with clarity, track every step
              </h2>
              <ul className="flex flex-col gap-8 font-body text-body-md text-text-muted">
                <li className="flex items-start gap-8">
                  <Icon
                    name="check_circle"
                    size={20}
                    className="text-primary mt-1 shrink-0"
                  />
                  <span>Upload your resume once and apply from one place.</span>
                </li>
                <li className="flex items-start gap-8">
                  <Icon
                    name="check_circle"
                    size={20}
                    className="text-primary mt-1 shrink-0"
                  />
                  <span>See salary ranges and follow live application status.</span>
                </li>
              </ul>
            </div>
            <div>
              <Link
                href="/jobs"
                className="inline-flex items-center justify-center min-h-[44px] px-24 py-8 rounded-control bg-surface border border-border text-text hover:border-primary font-label text-label-lg transition-colors duration-150 ease-out"
              >
                Find your next role
              </Link>
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}

export default HomePageContent;
