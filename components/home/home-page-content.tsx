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
      const withTimeout = <T,>(p: Promise<T>, ms = 8000) =>
        Promise.race<T>([
          p,
          new Promise<T>((_, reject) =>
            setTimeout(() => reject(new Error("Request timed out")), ms)
          ),
        ]);
      try {
        const [catsRes, jobsRes] = await Promise.all([
          withTimeout(JobService.getCategories()).catch(() => []),
          withTimeout(JobService.getJobs(1, {})).catch(() => ({ count: 0, next: null, previous: null, results: [] as Job[] })),
        ]);
        if (!mounted) return;
        setCategories(catsRes as Array<{ category_id: string; name: string; description?: string | null }>);
        setJobs((jobsRes as { results: Job[] }).results.slice(0, 6));
        setTotalCount((jobsRes as { count: number }).count);
      } catch (err) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : "Failed to load homepage data");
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
              {totalCount > 0 && (
                <div className="inline-flex items-center gap-4 px-16 py-2 rounded-full bg-surface dark:bg-dark-surface-subtle border border-border dark:border-border shadow-soft">
                  <span className="w-2 h-2 rounded-full bg-accent" aria-hidden="true"></span>
                  <span className="font-label text-label-md text-text-muted tabular-nums">
                    {totalCount.toLocaleString()} open role{totalCount === 1 ? "" : "s"} right now
                  </span>
                </div>
              )}

              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-text text-balance">
                Work <span className="text-primary dark:text-primary">without borders.</span><br className="hidden sm:inline" /> Hire without noise.
              </h1>
              <p className="font-body text-body-lg text-text-muted max-w-xl">
                Find real opportunities and connect with hiring teams — clearly, directly, and without the noise.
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

              {/* Popular categories as quick filters, bound to real data */}
              {categories.length > 0 && (
                <div className="flex flex-wrap items-center gap-4">
                  <span className="font-label text-label-md text-text-muted mr-2">Popular:</span>
                  {categories.slice(0, 4).map((cat) => (
                    <Link
                      key={cat.category_id}
                      href={`/jobs?category=${cat.category_id}`}
                      className="inline-flex items-center px-16 py-2 rounded-full bg-surface dark:bg-dark-surface-subtle border border-border dark:border-border text-text hover:border-primary hover:text-primary font-label text-label-md transition-colors duration-150 ease-out"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              )}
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


