"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { useJobs } from "@/lib/hooks/use-jobs";
import { JobCard } from "@/components/jobs/job-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Drawer } from "@/components/ui/drawer";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Pagination } from "@/components/ui/pagination";
import type { JobSearchFilters } from "@/lib/types/api";

export function JobsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const {
    jobs,
    loading,
    error,
    filters,
    page,
    totalCount,
    hasNext,
    hasPrevious,
    searchJobs,
    updateFilters,
    clearFilters,
    nextPage,
    previousPage,
  } = useJobs(1, {
    search: searchParams.get("search") || undefined,
    job_type: searchParams.get("job_type") || undefined,
    location: searchParams.get("location") || undefined,
    category: searchParams.get("category") || undefined,
  });

  const [categories, setCategories] = useState<
    { category_id: string; name: string }[]
  >([]);
  const [locations, setLocations] = useState<
    { location_id: string; city: string; state: string }[]
  >([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [locationFilter, setLocationFilter] = useState(
    searchParams.get("location") || ""
  );
  const [categoryFilter, setCategoryFilter] = useState(
    searchParams.get("category") || ""
  );
  const [jobTypeFilter, setJobTypeFilter] = useState(
    searchParams.get("job_type") || ""
  );
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");

  const hasActiveFilters =
    Boolean(filters.search) ||
    Boolean(filters.job_type) ||
    Boolean(filters.location) ||
    Boolean(filters.category);

  const paramsRef = useRef(searchParams);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const [cats, locs] = await Promise.all([
          fetch("/api/categories/").then((r) => r.json()),
          fetch("/api/locations/").then((r) => r.json()),
        ]);
        if (!mounted) return;
        setCategories(cats.results ?? cats);
        setLocations(locs.results ?? locs);
      } catch {
        // Filter options non-critical
      }
    };
    load();
    return () => { mounted = false; };
  }, []);

  const syncUrl = useCallback(
    (newFilters: JobSearchFilters) => {
      const params = new URLSearchParams(paramsRef.current);
      Object.entries(newFilters).forEach(([key, value]) => {
        if (value === undefined || value === "" || value === null) {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      });
      params.set("page", "1");
      router.push(`${pathname}?${params.toString()}`);
    },
    [router, pathname]
  );

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchQuery(e.target.value);
    },
    []
  );

  const applyFilters = useCallback(() => {
    updateFilters({
      search: searchQuery || undefined,
      job_type: jobTypeFilter || undefined,
      location: locationFilter || undefined,
      category: categoryFilter || undefined,
    });
    syncUrl({
      search: searchQuery || undefined,
      job_type: jobTypeFilter || undefined,
      location: locationFilter || undefined,
      category: categoryFilter || undefined,
    });
    setFiltersOpen(false);
  }, [searchQuery, jobTypeFilter, locationFilter, categoryFilter, updateFilters, syncUrl]);

  const removeFilter = useCallback((key: string) => {
    const next: JobSearchFilters = { ...filters };
    delete next[key as keyof JobSearchFilters];
    if (key === "search") setSearchQuery("");
    if (key === "job_type") setJobTypeFilter("");
    if (key === "location") setLocationFilter("");
    if (key === "category") setCategoryFilter("");
    updateFilters(next);
    syncUrl(next);
  }, [filters, updateFilters, syncUrl]);

  const handleClearAll = useCallback(() => {
    clearFilters();
    setSearchQuery("");
    setJobTypeFilter("");
    setLocationFilter("");
    setCategoryFilter("");
    syncUrl({});
  }, [clearFilters, syncUrl]);

  const jobTypeOptions = [
    { value: "full-time", label: "Full-time" },
    { value: "part-time", label: "Part-time" },
    { value: "remote", label: "Remote" },
  ];

  if (loading) {
    return (
      <main className="bg-bg min-h-screen pt-24 pb-20 px-16 lg:px-24">
        <div className="max-w-[1280px] mx-auto">
          <div className="space-y-8">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-10 w-1/2" />
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-80 w-full rounded-card border border-border" />
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="bg-bg min-h-screen pt-24 pb-20 px-16 lg:px-24">
        <div className="max-w-[1280px] mx-auto">
          <ErrorState
            title="Unable to load jobs"
            description={error}
            onRetry={() => window.location.reload()}
          />
        </div>
      </main>
    );
  }

  return (
    <main className="bg-bg min-h-screen pt-24 pb-20 px-16 lg:px-24">
      <div className="max-w-[1280px] mx-auto">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-32 mb-48">
          <div>
            <p className="font-label text-label-lg text-primary uppercase tracking-wider mb-2">
              Open roles
            </p>
            <h1 className="font-display text-3xl font-bold text-text tracking-tight">
              Find your next opportunity
            </h1>
            <p className="font-body text-body-md text-text-muted mt-2">
              {totalCount.toLocaleString()} {totalCount === 1 ? "job" : "jobs"} available
            </p>
          </div>

          <div className="flex flex-wrap gap-16 lg:flex-nowrap lg:gap-24">
            <div className="relative flex-1 min-w-[240px]">
              <Icon name="search" className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              <Input
                placeholder="Search by title, skill, or keyword…"
                value={searchQuery}
                onChange={handleSearchChange}
                className="pl-12"
              />
            </div>

            <Button
              onClick={() => setFiltersOpen(true)}
              className="flex items-center gap-2"
            >
              <Icon name="tune" size="20px" />
              Filters
              {hasActiveFilters && (
                <Badge variant="danger-subtle" className="h-5 w-5 px-2 text-[10px]">
                  !
                </Badge>
              )}
            </Button>

            {hasActiveFilters && (
              <Button variant="outline" onClick={handleClearAll} size="md">
                <Icon name="close" size="20px" className="mr-2" /> Clear all
              </Button>
            )}
          </div>
        </div>

        {/* Active filter chips */}
        {hasActiveFilters && (
          <div className="flex flex-wrap gap-4 mb-48">
            {filters.search && (
              <span className="inline-flex items-center gap-2 px-16 py-3.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-xs font-medium">
                {filters.search}
                <button
                  onClick={() => removeFilter("search")}
                  className="ml-1 text-primary hover:underline"
                >
                  ×
                </button>
              </span>
            )}
            {filters.job_type && (
              <span className="inline-flex items-center gap-2 px-16 py-3.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-xs font-medium">
                {jobTypeOptions.find((t) => t.value === filters.job_type)?.label}
                <button
                  onClick={() => removeFilter("job_type")}
                  className="ml-1 text-primary hover:underline"
                >
                  ×
                </button>
              </span>
            )}
            {filters.location && (
              <span className="inline-flex items-center gap-2 px-16 py-3.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-xs font-medium">
                {filters.location}
                <button
                  onClick={() => removeFilter("location")}
                  className="ml-1 text-primary hover:underline"
                >
                  ×
                </button>
              </span>
            )}
            {filters.category && (
              <span className="inline-flex items-center gap-2 px-16 py-3.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-xs font-medium">
                {categories.find((c) => c.category_id === filters.category)?.name ||
                  filters.category}
                <button
                  onClick={() => removeFilter("category")}
                  className="ml-1 text-primary hover:underline"
                >
                  ×
                </button>
              </span>
            )}
            <button
              onClick={handleClearAll}
              className="px-16 py-3.5 rounded-full border border-border text-text-muted hover:bg-surface-subtle transition-colors duration-150 ease-out text-xs"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Results */}
        <div className="grid lg:grid-cols-[280px_1fr] gap-48">
          {/* Filter sidebar (desktop) */}
          <aside className="hidden lg:block flex-col gap-48">
            <FilterPanel
              categories={categories}
              locations={locations}
              categoryFilter={categoryFilter}
              locationFilter={locationFilter}
              jobTypeFilter={jobTypeFilter}
              onCategoryChange={setCategoryFilter}
              onLocationChange={setLocationFilter}
              onJobTypeChange={setJobTypeFilter}
            />
          </aside>

          {/* Listings */}
          <div className="flex flex-col gap-16">
            <div className="flex items-center justify-between">
              <p className="font-body text-body-md text-text-muted">
                Showing {jobs.length} of {totalCount.toLocaleString()} jobs
              </p>
              <div className="flex items-center gap-2 text-text-muted text-sm">
                <span>Page {page}</span>
              </div>
            </div>

            {jobs.length === 0 ? (
              <EmptyState
                title="No jobs found"
                description="Try adjusting your search or filters"
                action={{ label: "Clear filters", href: "/jobs" }}
              />
            ) : (
              <div className="space-y-16">
                {jobs.map((job) => (
                  <JobCard key={job.job_id} job={job} showCompany />
                ))}
              </div>
            )}

            {(hasNext || hasPrevious) && (
              <div className="mt-32 flex items-center justify-center gap-16 pt-16 border-t border-border/50">
                <Pagination
                  page={page}
                  pageCount={Math.max(1, Math.ceil(totalCount / 10))}
                  onPageChange={(p) => {
                    const params = new URLSearchParams(paramsRef.current);
                    params.set("page", String(p));
                    router.push(`${pathname}?${params.toString()}`);
                  }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Mobile filter drawer */}
        <Drawer open={filtersOpen} onOpenChange={setFiltersOpen} side="left">
          <FilterPanel
            categories={categories}
            locations={locations}
            categoryFilter={categoryFilter}
            locationFilter={locationFilter}
            jobTypeFilter={jobTypeFilter}
            onCategoryChange={setCategoryFilter}
            onLocationChange={setLocationFilter}
            onJobTypeChange={setJobTypeFilter}
            onApply={applyFilters}
            mobile
          />
        </Drawer>
      </div>
    </main>
  );
}

function FilterPanel({
  categories,
  locations,
  categoryFilter,
  locationFilter,
  jobTypeFilter,
  onCategoryChange,
  onLocationChange,
  onJobTypeChange,
  onApply,
  mobile = false,
}: {
  categories: { category_id: string; name: string }[];
  locations: { location_id: string; city: string; state: string }[];
  categoryFilter: string;
  locationFilter: string;
  jobTypeFilter: string;
  onCategoryChange: (v: string) => void;
  onLocationChange: (v: string) => void;
  onJobTypeChange: (v: string) => void;
  onApply?: () => void;
  mobile?: boolean;
}) {
  const jobTypeOptions = [
    { value: "full-time", label: "Full-time" },
    { value: "part-time", label: "Part-time" },
    { value: "remote", label: "Remote" },
  ];

  return (
    <div className="space-y-32">
      <div className="space-y-8">
        <p className="font-label text-label-md text-text uppercase tracking-wider mb-2">
          Job type
        </p>
        <Select
          value={jobTypeFilter}
          onChange={(e) => onJobTypeChange(e.target.value)}
          className="w-full"
        >
          <option value="">All types</option>
          {jobTypeOptions.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </Select>
      </div>

      <div className="space-y-8">
        <p className="font-label text-label-md text-text uppercase tracking-wider mb-2">
          Category
        </p>
        <Select value={categoryFilter} onChange={(e) => onCategoryChange(e.target.value)} className="w-full">
          <option value="">All categories</option>
          {categories.map((cat) => (
            <option key={cat.category_id} value={cat.category_id}>
              {cat.name}
            </option>
          ))}
        </Select>
      </div>

      <div className="space-y-8">
        <p className="font-label text-label-md text-text uppercase tracking-wider mb-2">
          Location
        </p>
        <Select value={locationFilter} onChange={(e) => onLocationChange(e.target.value)} className="w-full">
          <option value="">All locations</option>
          {locations.map((loc) => (
            <option key={loc.location_id} value={`${loc.city}, ${loc.state}`}>
              {loc.city}, {loc.state}
            </option>
          ))}
        </Select>
      </div>

      {mobile && onApply && (
        <div className="pt-32 border-t border-border/50 flex gap-16">
          <div className="flex-1">
            <Button variant="outline" onClick={() => {}} className="w-full">
              Cancel
            </Button>
          </div>
          <div className="flex-1">
            <Button onClick={onApply} className="w-full">
              Show results
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
