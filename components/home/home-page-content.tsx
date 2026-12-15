"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { JobCard } from "@/components/jobs/job-card";
import { JobService } from "@/lib/services/job";
import type { Job } from "@/lib/types/api";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/error-state";

export function HomePageContent() {
  const [categories, setCategories] = useState<
    Array<{ category_id: string; name: string; description?: string | null }>
  >([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const [catsRes, jobsRes] = await Promise.all([
          JobService.getCategories(),
          JobService.getJobs(1, {}),
        ]);
        if (!mounted) return;
        setCategories(catsRes);
        setJobs(jobsRes.results.slice(0, 6));
        setTotalCount(jobsRes.count);
      } catch (err) {
        if (!mounted) return;
        setError(
          err instanceof Error ? err.message : "Failed to load homepage data"
        );
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => { mounted = false; };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (location) params.set("location", location);
    window.location.href = `/jobs?${params.toString()}`;
  };

  if (loading) {
    return (
      <main className="bg-bg min-h-screen flex-1">
        <div className="max-w-[1280px] mx-auto px-16 lg:px-24 py-48">
          <div className="space-y-8">
            <Skeleton className="h-5 w-1/4" />
            <Skeleton className="h-48 w-full rounded-card border border-border" />
            <Skeleton className="h-48 w-full rounded-card border border-border" />
            <Skeleton className="h-48 w-full rounded-card border border-border" />
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="bg-bg min-h-screen flex-1">
        <div className="max-w-[1280px] mx-auto px-16 lg:px-24 py-48">
          <ErrorState
            title="Unable to load homepage"
            description={error}
            onRetry={() => window.location.reload()}
          />
        </div>
      </main>
    );
  }

  return (
    <main className="bg-bg min-h-screen flex-1">
      {/* Hero */}
      <section className="bg-primary-subtle/40 dark:bg-dark-surface border-b border-border dark:border-border py-48 lg:py-48 overflow-hidden">
        <div className="max-w-[1280px] mx-auto px-16 lg:px-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-32 items-center">
            <div className="lg:col-span-7 flex flex-col items-start gap-32">
              <div className="inline-flex items-center gap-4 px-16 py-2 rounded-full bg-surface dark:bg-dark-surface-subtle border border-border dark:border-border shadow-soft">
                <span className="w-2 h-2 rounded-full bg-accent" aria-hidden="true"></span>
                <span className="font-label text-label-md text-text muted tabular-nums">
                  142 verified roles open across Africa & remote
                </span>
              </div>

              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-text text-balance">
                Work <span className="text-primary dark:text-primary">without borders.</span><br className="hidden sm:inline" /> Hire without noise.
              </h1>
              <p className="font-body text-body-lg text-text-muted max-w-xl">
                Direct opportunities with vetted engineering, product, and operations teams in Lagos, Nairobi, London, and global remote hubs.
              </p>

              {/* Combined Search Bar */}
              <form onSubmit={handleSearch} className="w-full bg-surface dark:bg-dark-surface-subtle border border-border dark:border-border rounded-card p-2 shadow-soft grid grid-cols-1 md:grid-cols-12 gap-2">
                <div className="md:col-span-5 relative flex items-center">
                  <Icon name="search" className="absolute left-16 text-text-muted text-[20px] pointer-events-none" />
                  <Input
                    placeholder="Role, skill, or company"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-40"
                  />
                </div>
                <div className="hidden md:block w-px bg-border dark:bg-border my-2 md:col-span-1 justify-self-center"></div>
                <div className="md:col-span-3 relative flex items-center">
                  <Icon name="location_on" className="absolute left-16 text-text-muted text-[20px] pointer-events-none" />
                  <Input
                    placeholder="Lagos or Remote"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="pl-40"
                  />
                </div>
                <div className="md:col-span-3 flex">
                  <Button type="submit" className="w-full">
                    Search jobs
                  </Button>
                </div>
              </form>

              {/* Quick Filter Pills + Hiring Teams */}
              <div className="flex flex-col gap-4 w-full">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="font-label text-label-md text-text-muted mr-2">
                    Popular:
                  </span>
                  <a href="/jobs" className="inline-flex items-center px-16 py-2 rounded-full bg-surface dark:bg-dark-surface-subtle border border-border dark:border-border text-text hover:border-primary hover:text-primary font-label text-label-md transition-colors duration-150 ease-out">
                    Remote
                  </a>
                  <a href="/jobs" className="inline-flex items-center px-16 py-2 rounded-full bg-surface dark:bg-dark-surface-subtle border border-border dark:border-border text-text hover:border-primary hover:text-primary font-label text-label-md transition-colors duration-150 ease-out">
                    Lagos
                  </a>
                  <a href="/jobs" className="inline-flex items-center px-16 py-2 rounded-full bg-surface dark:bg-dark-surface-subtle border border-border dark:border-border text-text hover:border-primary hover:text-primary font-label text-label-md transition-colors duration-150 ease-out">
                    Engineering
                  </a>
                  <a href="/jobs" className="inline-flex items-center px-16 py-2 rounded-full bg-surface dark:bg-dark-surface-subtle border border-border dark:border-border text-text hover:border-primary hover:text-primary font-label text-label-md transition-colors duration-150 ease-out">
                    Product Design
                  </a>
                </div>
                <p className="font-label text-label-sm text-text-muted pt-2">
                  Teams hiring this week:{" "}
                  <span className="text-text font-medium">
                    Paystack · Moniepoint · Flutterwave · Kuda · Andela
                  </span>
                </p>
              </div>
            </div>

            {/* Right: Editorial Visual + Layered Floating Product Cards */}
            <div className="lg:col-span-5 relative pb-32 lg:pb-0">
              <div className="relative rounded-card overflow-hidden border border-border shadow-lg">
                <img
                  src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&q=80"
                  alt="Software engineer and product designer collaborating"
                  className="w-full h-[340px] lg:h-[420px] object-cover"
                  loading="lazy"
                />
              </div>

              {/* Top-Right Live Pulse Pill */}
              <div className="hidden sm:inline-flex items-center gap-4 absolute -top-3 -right-3 bg-primary text-primary-foreground rounded-full px-16 py-2 shadow-lg">
                <Icon name="bolt" className="text-accent text-[18px]" />
                <span className="font-label text-label-md tabular-nums">
                  24 new roles today
                </span>
              </div>

              {/* Bottom-Left Floating Spotlight Card */}
              <Link
                href="/jobs/job-1"
                className="mt-16 lg:mt-0 lg:absolute lg:-bottom-6 lg:-left-6 bg-surface dark:bg-dark-surface border border-border dark:border-border rounded-card p-32 shadow-lg flex items-center gap-4 max-w-sm hover:border-primary dark:hover:border-primary transition-colors duration-150 ease-out"
              >
                <div className="w-11 h-11 rounded bg-primary text-primary-foreground flex items-center justify-center font-headline text-title-md shrink-0">
                  P
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-2 px-8 py-0.5 rounded-full bg-accent text-accent-foreground font-label text-label-md">
                      Featured
                    </span>
                    <span className="font-label text-label-sm text-text-muted tabular-nums">
                      4h ago
                    </span>
                  </div>
                  <p className="font-title text-title-md text-text truncate mt-0.5">
                    Senior Frontend Engineer
                  </p>
                  <p className="font-mono text-mono-sm text-text-muted tabular-nums">
                    Paystack · $4,000 – $5,500 / mo
                  </p>
                </div>
                <Icon name="arrow_forward" className="text-primary text-[20px] shrink-0" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Category Grid */}
      {categories.length > 0 && (
        <section className="py-48 max-w-[1280px] mx-auto px-16 lg:px-24">
          <div className="flex items-end justify-between gap-16 mb-32">
            <div>
              <h2 className="font-display text-headline-sm text-text">
                Explore by category
              </h2>
              <p className="font-body text-body-md text-text-muted mt-2">
                Equal access to active openings across every discipline.
              </p>
            </div>
            <Link
              href="/jobs"
              className="inline-flex items-center gap-2 font-label text-label-lg text-primary hover:underline whitespace-nowrap shrink-0"
            >
              <span>View all roles</span>
              <Icon name="arrow_forward" className="text-[18px]" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-16 items-stretch">
            {categories.slice(0, 12).map((cat) => (
              <Link
                key={cat.category_id}
                href={`/jobs?category=${cat.category_id}`}
                className="group h-full bg-surface border border-border hover:border-primary dark:hover:border-primary rounded-card p-32 shadow-sm hover:shadow-card flex flex-col justify-between gap-32 transition-all duration-150 ease-out"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="w-11 h-11 rounded bg-primary-subtle dark:bg-dark-primary-subtle text-primary-foreground dark:text-dark-on-primary-subtle flex items-center justify-center shrink-0">
                    <Icon name="work" className="text-[22px]" />
                  </div>
                  <span className="inline-flex items-center gap-2 px-8 py-2 rounded-full bg-surface-subtle dark:bg-dark-surface-subtle text-text font-label text-label-md tabular-nums">
                    {cat.description ? cat.description.split(" ").length : 0} roles
                  </span>
                </div>
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <h3 className="font-title text-title-md text-text group-hover:text-primary dark:group-hover:text-primary transition-colors duration-150 ease-out">
                      {cat.name}
                    </h3>
                    <p className="font-body text-body-md text-text-muted mt-2">
                      {cat.description || "Open roles in this category"}
                    </p>
                  </div>
                  <Icon
                    name="arrow_forward"
                    className="text-text-muted group-hover:text-primary group-hover:translate-x-1 text-[20px] shrink-0 transition-all duration-150 ease-out"
                  />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Latest Jobs */}
      {jobs.length > 0 && (
        <section
          id="jobs"
          className="py-48 bg-surface-subtle/70 dark:bg-dark-surface/40 border-y border-border dark:border-border"
        >
          <div className="max-w-[1280px] mx-auto px-16 lg:px-24 flex flex-col gap-32">
            <div className="flex items-end justify-between gap-16">
              <div>
                <h2 className="font-display text-headline-sm text-text">
                  Latest opportunities
                </h2>
                <p className="font-body text-body-md text-text-muted mt-2">
                  Freshly posted openings from verified hiring teams.
                </p>
              </div>
              <Link
                href="/jobs"
                className="inline-flex items-center gap-2 font-label text-label-lg text-primary hover:underline whitespace-nowrap shrink-0"
              >
                <span>All {totalCount.toLocaleString()} jobs</span>
                <Icon name="arrow_forward" className="text-[18px]" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-32 items-stretch">
              {jobs.map((job) => (
                <JobCard key={job.job_id} job={job} showCompany />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}

export default HomePageContent;
