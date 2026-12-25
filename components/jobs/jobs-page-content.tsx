"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import { useJobs, type JobSort } from "@/lib/hooks/use-jobs";
import { JobService } from "@/lib/services/job";
import { JobCard } from "@/components/jobs/job-card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Drawer } from "@/components/ui/drawer";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Pagination } from "@/components/ui/pagination";
import type { JobSearchFilters } from "@/lib/types/api";
import { cn } from "@/lib/utils";

const JOB_TYPE_OPTIONS = [
  { value: "full-time", label: "Full-time" },
  { value: "part-time", label: "Part-time" },
  { value: "remote", label: "Remote" },
];

const SORT_OPTIONS: { value: JobSort; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "salary_desc", label: "Highest salary" },
  { value: "salary_asc", label: "Lowest salary" },
];

function parseSort(value: string | null): JobSort {
  return SORT_OPTIONS.some((option) => option.value === value)
    ? (value as JobSort)
    : "newest";
}

function jobTypeLabel(value: string): string {
  return JOB_TYPE_OPTIONS.find((t) => t.value === value)?.label ?? value;
}

function filtersFromParams(params: URLSearchParams): JobSearchFilters {
  return {
    search: params.get("search") || undefined,
    job_type: params.get("job_type") || undefined,
    location: params.get("location") || undefined,
    category: params.get("category") || undefined,
  };
}

function sameFilters(a: JobSearchFilters, b: JobSearchFilters): boolean {
  return (
    (a.search ?? "") === (b.search ?? "") &&
    (a.job_type ?? "") === (b.job_type ?? "") &&
    (a.location ?? "") === (b.location ?? "") &&
    (a.category ?? "") === (b.category ?? "")
  );
}

export function JobsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const [initialParams] = useState(() => ({
    page: Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1),
    filters: filtersFromParams(searchParams),
    sort: parseSort(searchParams.get("sort")),
  }));

  const {
    jobs,
    loading,
    error,
    filters,
    page,
    pageCount,
    totalCount,
    sort,
    syncQuery,
  } = useJobs(initialParams.page, initialParams.filters, initialParams.sort);

  const [categories, setCategories] = useState<
    { category_id: string; name: string }[]
  >([]);
  const [locations, setLocations] = useState<
    { location_id: string; city: string; state: string }[]
  >([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [locationFilter, setLocationFilter] = useState(
    initialParams.filters.location || ""
  );
  const [categoryFilter, setCategoryFilter] = useState(
    initialParams.filters.category || ""
  );
  const [jobTypeFilter, setJobTypeFilter] = useState(
    initialParams.filters.job_type || ""
  );
  const [searchQuery, setSearchQuery] = useState(
    initialParams.filters.search || ""
  );

  const hasActiveFilters =
    Boolean(filters.search) ||
    Boolean(filters.job_type) ||
    Boolean(filters.location) ||
    Boolean(filters.category);

  useEffect(() => {
    const nextFilters = filtersFromParams(searchParams);
    const nextPage = Math.max(
      1,
      parseInt(searchParams.get("page") || "1", 10) || 1
    );
    const nextSort = parseSort(searchParams.get("sort"));

    if (
      !sameFilters(filters, nextFilters) ||
      page !== nextPage ||
      sort !== nextSort
    ) {
      syncQuery(nextFilters, nextPage, nextSort);
      setSearchQuery(nextFilters.search ?? "");
      setJobTypeFilter(nextFilters.job_type ?? "");
      setLocationFilter(nextFilters.location ?? "");
      setCategoryFilter(nextFilters.category ?? "");
    }
  }, [searchParams, filters, page, sort, syncQuery]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const [cats, locs] = await Promise.all([
          JobService.getCategories(),
          JobService.getLocations(),
        ]);
        if (!mounted) return;
        setCategories(cats);
        setLocations(locs);
      } catch {
        // Filter options are non-critical
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const syncUrl = useCallback(
    (
      newFilters: JobSearchFilters,
      nextPage?: number,
      nextSort: JobSort = sort
    ) => {
      const params = new URLSearchParams();
      if (newFilters.search) params.set("search", newFilters.search);
      if (newFilters.job_type) params.set("job_type", newFilters.job_type);
      if (newFilters.location) params.set("location", newFilters.location);
      if (newFilters.category) params.set("category", newFilters.category);
      if (nextSort !== "newest") params.set("sort", nextSort);
      if (nextPage && nextPage > 1) params.set("page", String(nextPage));
      const query = params.toString();
      router.push(query ? `${pathname}?${query}` : pathname);
    },
    [router, pathname, sort]
  );

  const applyFilters = useCallback(
    (override?: Partial<{
      search: string;
      job_type: string;
      location: string;
      category: string;
    }>) => {
      const next = {
        search: (override?.search ?? searchQuery).trim() || undefined,
        job_type: (override?.job_type ?? jobTypeFilter) || undefined,
        location: (override?.location ?? locationFilter) || undefined,
        category: (override?.category ?? categoryFilter) || undefined,
      };
      syncUrl(next, 1);
    },
    [searchQuery, jobTypeFilter, locationFilter, categoryFilter, syncUrl]
  );

  const removeFilter = useCallback(
    (key: string) => {
      const next: JobSearchFilters = { ...filters };
      delete next[key as keyof JobSearchFilters];
      if (key === "search") setSearchQuery("");
      if (key === "job_type") setJobTypeFilter("");
      if (key === "location") setLocationFilter("");
      if (key === "category") setCategoryFilter("");
      syncUrl(next, 1);
    },
    [filters, syncUrl]
  );

  const handleClearAll = useCallback(() => {
    setSearchQuery("");
    setJobTypeFilter("");
    setLocationFilter("");
    setCategoryFilter("");
    syncUrl({}, 1);
  }, [syncUrl]);

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    applyFilters({ search: searchQuery });
  };

  const handleJobTypeChange = (value: string) => {
    setJobTypeFilter(value);
    applyFilters({ job_type: value });
  };

  const handleCategoryChange = (value: string) => {
    setCategoryFilter(value);
    applyFilters({ category: value });
  };

  const handleLocationChange = (value: string) => {
    setLocationFilter(value);
    applyFilters({ location: value });
  };

  const handleSortChange = (value: string) => {
    const nextSort = parseSort(value);
    syncUrl(filters, 1, nextSort);
  };

  const handlePageChange = (nextPage: number) => {
    syncUrl(filters, nextPage, sort);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const activeChips: { key: keyof JobSearchFilters; label: string }[] = [];
  if (filters.search) activeChips.push({ key: "search", label: filters.search });
  if (filters.job_type)
    activeChips.push({ key: "job_type", label: jobTypeLabel(filters.job_type) });
  if (filters.category)
    activeChips.push({
      key: "category",
      label:
        categories.find((c) => c.category_id === filters.category)?.name ||
        filters.category,
    });
  if (filters.location)
    activeChips.push({ key: "location", label: filters.location });

  const countLabel = loading
    ? "Loading open roles…"
    : error
      ? "Unable to load open roles right now"
      : totalCount === 0
        ? "No open roles right now"
        : `Showing ${jobs.length} of ${totalCount.toLocaleString()} open ${
            totalCount === 1 ? "role" : "roles"
          }`;

  const filterPanel = (
    <FilterPanel
      categories={categories}
      locations={locations}
      jobTypeFilter={jobTypeFilter}
      categoryFilter={categoryFilter}
      locationFilter={locationFilter}
      hasActiveFilters={hasActiveFilters}
      onJobTypeChange={handleJobTypeChange}
      onCategoryChange={handleCategoryChange}
      onLocationChange={handleLocationChange}
      onClearAll={handleClearAll}
    />
  );

  return (
    <main className="bg-bg min-h-screen flex-1">
      {/* Deep teal header strip */}
      <section className="bg-primary dark:bg-surface border-b border-primary-hover dark:border-border py-32">
        <div className="max-w-[1280px] mx-auto px-16 lg:px-24 flex flex-col gap-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-16">
            <div>
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-md text-primary-foreground dark:text-text">
                Open positions
              </h1>
              <p className="font-body text-body-md text-primary-foreground/90 dark:text-text-muted mt-4 tabular-nums">
                {countLabel}
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setFiltersOpen(true)}
              className="lg:hidden self-start md:self-auto"
              aria-haspopup="dialog"
            >
              <Icon name="tune" size={20} />
              Filters
              {hasActiveFilters && (
                <span className="ml-4 inline-flex min-w-[20px] h-[20px] items-center justify-center rounded-full bg-primary px-4 font-label text-label-sm text-primary-foreground tabular-nums">
                  {activeChips.length}
                </span>
              )}
            </Button>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="bg-surface dark:bg-surface-subtle border border-border rounded-control p-8 shadow-md grid grid-cols-1 md:grid-cols-12 gap-8"
          >
            <div className="md:col-span-6 relative flex items-center">
              <Icon
                name="search"
                size={20}
                className="absolute left-16 text-text-muted pointer-events-none"
              />
              <input
                type="search"
                name="search"
                aria-label="Search jobs"
                placeholder="Job title, company or category"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="min-h-[44px] w-full rounded-control border-0 bg-transparent pl-[40px] pr-16 py-8 font-body text-body-md text-text placeholder:text-text-muted focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>
            <div className="md:col-span-4 relative flex items-center border-t md:border-t-0 md:border-l border-border pt-8 md:pt-0 md:pl-8">
              <Icon
                name="location_on"
                size={20}
                className="absolute left-16 md:left-24 text-text-muted pointer-events-none"
              />
              <input
                type="text"
                name="location"
                aria-label="Location"
                placeholder="City or state"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    applyFilters({ location: locationFilter });
                  }
                }}
                className="min-h-[44px] w-full rounded-control border-0 bg-transparent pl-[40px] md:pl-[48px] pr-16 py-8 font-body text-body-md text-text placeholder:text-text-muted focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>
            <div className="md:col-span-2 flex">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center min-h-[44px] px-16 py-8 rounded-control bg-accent text-on-accent hover:opacity-90 font-label text-label-lg transition-opacity duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Search
              </button>
            </div>
          </form>
        </div>
      </section>

      <div className="max-w-[1280px] w-full mx-auto px-16 lg:px-24 py-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-32 items-start">
          {/* Desktop filter sidebar */}
          <aside
            aria-label="Job filters"
            className="hidden lg:flex lg:col-span-3 bg-surface border border-border rounded-card p-24 shadow-sm flex-col gap-24 lg:sticky lg:top-24"
          >
            {filterPanel}
          </aside>

          {/* Results */}
          <section
            aria-label="Job results"
            className="lg:col-span-9 flex flex-col gap-24"
          >
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-8">
                <span className="font-label text-label-md text-text-muted mr-4">
                  Active:
                </span>
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={() => removeFilter(chip.key)}
                    aria-label={`Remove ${chip.label} filter`}
                    className="inline-flex items-center gap-4 min-h-[32px] px-8 py-4 rounded-full bg-primary-subtle text-on-primary-subtle font-label text-label-md hover:opacity-85 transition-opacity duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span>{chip.label}</span>
                    <Icon name="close" size={16} />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="font-label text-label-md text-text-muted hover:text-primary inline-flex items-center min-h-[32px] px-4 transition-colors duration-150 ease-out"
                >
                  Clear all
                </button>
              </div>
            )}

            {!error && (
              <div className="flex flex-wrap items-center justify-between gap-12">
                <p className="font-label text-label-md text-text-muted">
                  Showing {jobs.length} of {totalCount.toLocaleString()}{" "}
                  {totalCount === 1 ? "role" : "roles"}
                </p>
                <div className="flex items-center gap-8">
                  <label
                    htmlFor="jobs-sort"
                    className="font-label text-label-md text-text-muted"
                  >
                    Sort by
                  </label>
                  <Select
                    id="jobs-sort"
                    value={sort}
                    onChange={(e) => handleSortChange(e.target.value)}
                    className="min-h-[40px] w-auto text-body-sm"
                  >
                    {SORT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
            )}

            {error ? (
              <ErrorState
                title="Unable to load jobs"
                description={error}
                onRetry={() => window.location.reload()}
              />
            ) : loading ? (
              <div className="flex flex-col gap-16">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-[168px] animate-pulse rounded-card border border-border bg-surface"
                  />
                ))}
              </div>
            ) : jobs.length === 0 ? (
              <EmptyState
                title="No jobs match these filters"
                description="Try removing a filter or searching with a broader term."
                action={{ label: "Clear filters", onClick: handleClearAll }}
                icon={<Icon name="search_off" size={24} />}
              />
            ) : (
              <div className="flex flex-col gap-16">
                {jobs.map((job) => (
                  <JobCard key={job.job_id} job={job} showCompany variant="list" />
                ))}
              </div>
            )}

            {pageCount > 1 && !loading && !error && (
              <Pagination
                page={page}
                pageCount={pageCount}
                onPageChange={handlePageChange}
              />
            )}
          </section>
        </div>
      </div>

      {/* Mobile filter drawer */}
      <Drawer open={filtersOpen} onOpenChange={setFiltersOpen} side="left">
        <div className="flex flex-col gap-24">
          {filterPanel}
          <Button
            type="button"
            onClick={() => setFiltersOpen(false)}
            className="w-full"
          >
            Show results
            {!loading && !error && (
              <span className="ml-4 tabular-nums">({totalCount.toLocaleString()})</span>
            )}
          </Button>
        </div>
      </Drawer>
    </main>
  );
}

function FilterRow({
  name,
  label,
  checked,
  onChange,
}: {
  name: string;
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex items-center gap-8 min-h-[44px] cursor-pointer group">
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChange}
        className="sr-only peer"
      />
      <span
        aria-hidden="true"
        className={cn(
          "flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-sm border transition-colors duration-150 ease-out peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2",
          checked
            ? "border-primary bg-primary text-primary-foreground"
            : "border-border bg-surface group-hover:border-primary"
        )}
      >
        {checked && <Icon name="check" size={12} />}
      </span>
      <span className="font-body text-body-md text-text flex-1">{label}</span>
    </label>
  );
}

function FilterPanel({
  categories,
  locations,
  jobTypeFilter,
  categoryFilter,
  locationFilter,
  hasActiveFilters,
  onJobTypeChange,
  onCategoryChange,
  onLocationChange,
  onClearAll,
}: {
  categories: { category_id: string; name: string }[];
  locations: { location_id: string; city: string; state: string }[];
  jobTypeFilter: string;
  categoryFilter: string;
  locationFilter: string;
  hasActiveFilters: boolean;
  onJobTypeChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onLocationChange: (value: string) => void;
  onClearAll: () => void;
}) {
  return (
    <>
      <div className="flex items-center justify-between pb-8 border-b border-border">
        <h2 className="font-title text-title-md text-text">Filters</h2>
        <button
          type="button"
          onClick={onClearAll}
          disabled={!hasActiveFilters}
          className="font-label text-label-md text-primary hover:underline disabled:text-text-muted disabled:no-underline disabled:opacity-60 transition-colors duration-150 ease-out"
        >
          Clear all
        </button>
      </div>

      <fieldset className="flex flex-col gap-4">
        <legend className="font-label text-label-lg text-text mb-4">
          Job type
        </legend>
        {JOB_TYPE_OPTIONS.map((opt) => (
          <FilterRow
            key={opt.value}
            name="job-type-filter"
            label={opt.label}
            checked={jobTypeFilter === opt.value}
            onChange={() => {
              if (jobTypeFilter !== opt.value) onJobTypeChange(opt.value);
            }}
          />
        ))}
      </fieldset>

      <fieldset className="flex flex-col gap-4 pt-16 border-t border-border">
        <legend className="font-label text-label-lg text-text mb-4">
          Category
        </legend>
        {categories.length === 0 ? (
          <p className="font-body text-body-md text-text-muted">
            Job categories aren&apos;t available right now.
          </p>
        ) : (
          <div className="flex flex-col gap-4 max-h-[264px] overflow-y-auto pr-4">
            {categories.map((cat) => (
              <FilterRow
                key={cat.category_id}
                name="category-filter"
                label={cat.name}
                checked={categoryFilter === cat.category_id}
                onChange={() => onCategoryChange(cat.category_id)}
              />
            ))}
          </div>
        )}
      </fieldset>

      <div className="flex flex-col gap-4 pt-16 border-t border-border">
        <label
          htmlFor="location-filter"
          className="font-label text-label-lg text-text"
        >
          Location
        </label>
        <Select
          id="location-filter"
          value={locationFilter}
          onChange={(e) => onLocationChange(e.target.value)}
        >
          <option value="">All locations</option>
          {locations.map((loc) => (
            <option
              key={loc.location_id}
              value={`${loc.city}, ${loc.state}`}
            >
              {loc.city}, {loc.state}
            </option>
          ))}
        </Select>
        {locationFilter &&
          !locations.some(
            (loc) => `${loc.city}, ${loc.state}` === locationFilter
          ) && (
            <p className="font-label text-label-sm text-text-muted">
              Searching for “{locationFilter}”
            </p>
          )}
      </div>
    </>
  );
}

export default JobsPageContent;
