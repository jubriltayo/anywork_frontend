"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  MapPin,
  Search,
  Briefcase,
  Building2,
  CheckCircle,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { JobCard } from "@/components/jobs/job-card";
import { JobService } from "@/lib/services/job";
import type { Job } from "@/lib/types/api";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/error-state";
import { Logo } from "@/components/ui/logo";

export function HomePageContent() {
  const [categories, setCategories] = useState<{ category_id: string; name: string }[]>([]);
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
    const url = `/jobs?${params.toString()}`;
    window.location.href = url;
  };

  if (loading) {
    return (
      <main className="bg-background min-h-screen">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="space-y-6">
            <Skeleton className="h-8 w-1/3" />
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
      <main className="bg-background min-h-screen">
        <div className="max-w-7xl mx-auto px-6 py-24">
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
    <main className="bg-background min-h-screen">
      {/* Hero */}
      <section className="pt-16 pb-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-xs font-semibold mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
              <span>Find work anywhere, hire talent anywhere</span>
            </div>

            <h1 className="font-display text-5xl md:text-7xl font-bold text-text tracking-tight leading-[1.1] mb-6">
              Your next opportunity starts here
            </h1>

            <p className="text-text-muted text-lg md:text-xl leading-relaxed mb-10 max-w-xl">
              Anywork connects job seekers and employers across Africa and
              beyond. Search roles, apply with your resume, and track every
              application in one place.
            </p>

            {/* Combined search bar */}
            <form onSubmit={handleSearch} className="flex flex-col lg:flex-row gap-4 max-w-xl">
              <div className="relative flex-1 min-w-[260px]">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <Input
                  placeholder="Job title, skill, or keyword"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-11"
                />
              </div>
              <div className="relative flex-1 min-w-[220px]">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <Input
                  placeholder="City, state, or remote"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="pl-11"
                />
              </div>
              <Button type="submit" className="min-w-[150px]">
                Search jobs <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </form>

            <p className="text-text text-xs mt-4">
              {totalCount?.toLocaleString()} open roles{" "}
              <span className="text-text-muted font-normal">across all categories</span>
            </p>
          </div>
        </div>
      </section>

      {/* Categories grid */}
      {categories.length > 0 && (
        <section className="pb-20 px-6 border-b border-border/50">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-display text-2xl font-bold text-text">Browse by category</h2>
              <Link
                href="/jobs"
                className="text-sm font-medium text-primary hover:text-primary/90 transition-colors"
              >
                View all categories <ArrowRight className="w-3 h-3 ml-1" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {categories.slice(0, 12).map((cat) => (
                <Link
                  key={cat.category_id}
                  href={`/jobs?category=${cat.category_id}`}
                  className="flex flex-col items-center gap-2 p-4 rounded-card border border-border bg-surface hover:shadow-soft hover:border-primary/50 transition-all group"
                >
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <span className="text-text text-sm font-medium text-center line-clamp-1">
                    {cat.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Latest jobs */}
      {jobs.length > 0 && (
        <section className="pb-24 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-display text-2xl font-bold text-text">Latest jobs</h2>
              <Link
                href="/jobs"
                className="text-sm font-medium text-primary hover:text-primary/90 transition-colors"
              >
                View all jobs <ArrowRight className="w-3 h-3 ml-1" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {jobs.map((job) => (
                <JobCard key={job.job_id} job={job} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How it works */}
      <section className="pb-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-16 items-start">
            <div>
              <h2 className="font-display text-2xl font-bold text-text mb-6">
                For job seekers
              </h2>
              <div className="space-y-5">
                {[
                  {
                    title: "Search & apply",
                    body: "Find roles by keyword, location, and job type. Apply in seconds with your uploaded resume.",
                  },
                  {
                    title: "Track applications",
                    body: "See the status of every application — pending, reviewed, accepted, or rejected — from your dashboard.",
                  },
                  {
                    title: "Get notified",
                    body: "Receive updates the moment an employer changes your application status.",
                  },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="mt-0.5 w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                      <CheckCircle className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-text font-semibold text-sm">{item.title}</p>
                      <p className="text-text-muted text-sm leading-relaxed mt-1">
                        {item.body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-text mb-6">
                For employers
              </h2>
              <div className="space-y-5">
                {[
                  {
                    title: "Post a job",
                    body: "Publish a listing in minutes — title, category, location, salary, and deadline.",
                  },
                  {
                    title: "Review applicants",
                    body: "Applications arrive with resumes and cover letters. Move candidates through your pipeline with status updates.",
                  },
                  {
                    title: "Track performance",
                    body: "View views, applications, and conversion rate per job from your analytics dashboard.",
                  },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="mt-0.5 w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-text font-semibold text-sm">{item.title}</p>
                      <p className="text-text-muted text-sm leading-relaxed mt-1">
                        {item.body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-16 pt-12 border-t border-border/50 text-center">
            <h2 className="font-display text-3xl font-bold text-text mb-4">
              Ready to get started?
            </h2>
            <p className="text-text-muted text-lg mb-8 max-w-2xl mx-auto">
              Join thousands of job seekers and employers using Anywork to find
              work and hire talent — anywhere.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button size="lg" className="px-10 py-4">
                Find a role <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link href="/register" className="px-10 py-4">
                  Post a job
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
