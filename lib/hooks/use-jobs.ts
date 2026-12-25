import { useState, useEffect, useCallback, useRef } from "react";
import { JobService } from "@/lib/services/job";
import type { Job, JobSearchFilters } from "@/lib/types/api";

export type JobSort = "newest" | "oldest" | "salary_desc" | "salary_asc";

function compareByDate(a: Job, b: Job, direction: "asc" | "desc"): number {
  const diff =
    new Date(a.posted_at).getTime() - new Date(b.posted_at).getTime();
  return direction === "asc" ? diff : -diff;
}

function sortJobs(jobs: Job[], sort: JobSort): Job[] {
  const sorted = [...jobs];
  if (sort === "newest") {
    return sorted.sort((a, b) => compareByDate(a, b, "desc"));
  }
  if (sort === "oldest") {
    return sorted.sort((a, b) => compareByDate(a, b, "asc"));
  }
  const direction = sort === "salary_desc" ? -1 : 1;
  return sorted.sort((a, b) => {
    const aSalary = a.salary_max ?? a.salary_min;
    const bSalary = b.salary_max ?? b.salary_min;
    if (aSalary == null && bSalary == null) {
      return compareByDate(a, b, "desc");
    }
    if (aSalary == null) return 1;
    if (bSalary == null) return -1;
    if (aSalary !== bSalary) {
      return (aSalary - bSalary) * direction;
    }
    return compareByDate(a, b, "desc");
  });
}

export function useJobs(
  initialPage = 1,
  initialFilters: JobSearchFilters = {},
  initialSort: JobSort = "newest"
) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(Math.max(1, initialPage));
  const [totalCount, setTotalCount] = useState(0);
  const [pageCount, setPageCount] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);
  const [filters, setFilters] = useState<JobSearchFilters>(initialFilters);
  const [sort, setSort] = useState<JobSort>(initialSort);
  const requestIdRef = useRef(0);

  const searchJobs = useCallback((query: string) => {
    setFilters((prev) => ({ ...prev, search: query || undefined }));
    setPage(1);
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({});
    setPage(1);
  }, []);

  const updateFilters = useCallback(
    (newFilters: JobSearchFilters, nextPage = 1) => {
      setFilters(newFilters);
      setPage(Math.max(1, nextPage));
    },
    []
  );

  const updateSort = useCallback((nextSort: JobSort) => {
    setSort(nextSort);
    setPage(1);
  }, []);

  const syncQuery = useCallback(
    (newFilters: JobSearchFilters, nextPage = 1, nextSort?: JobSort) => {
      setFilters(newFilters);
      setPage(Math.max(1, nextPage));
      if (nextSort) setSort(nextSort);
    },
    []
  );

  const fetchJobs = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);

    try {
      if (sort === "newest") {
        const response = await JobService.getJobs(page, filters);
        if (requestId !== requestIdRef.current) return;

        const results = response.results ?? [];
        const count = response.count ?? 0;
        const next = response.next !== null;
        setJobs(results);
        setTotalCount(count);
        setHasNext(next);
        setHasPrevious(response.previous !== null);

        if (count === 0) {
          setPageCount(1);
        } else if (!next) {
          setPageCount(Math.max(page, 1));
        } else {
          const inferredSize = results.length || 1;
          setPageCount(Math.max(page + 1, Math.ceil(count / inferredSize)));
        }
      } else {
        const collection = await JobService.getAllJobs(filters);
        if (requestId !== requestIdRef.current) return;

        const sortedJobs = sortJobs(collection.jobs, sort);
        const size = collection.pageSize || 20;
        const pages = Math.max(1, Math.ceil(sortedJobs.length / size));
        const safePage = Math.min(page, pages);
        const start = (safePage - 1) * size;
        const pageJobs = sortedJobs.slice(start, start + size);

        setJobs(pageJobs);
        setTotalCount(sortedJobs.length);
        setPageCount(pages);
        setHasNext(safePage < pages);
        setHasPrevious(safePage > 1);
        if (safePage !== page) setPage(safePage);
      }
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(err instanceof Error ? err.message : "Failed to fetch jobs");
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [page, filters, sort]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const nextPage = useCallback(() => {
    if (hasNext) {
      setPage((prev) => prev + 1);
    }
  }, [hasNext]);

  const previousPage = useCallback(() => {
    if (hasPrevious) {
      setPage((prev) => Math.max(1, prev - 1));
    }
  }, [hasPrevious]);

  const refresh = useCallback(() => {
    fetchJobs();
  }, [fetchJobs]);

  return {
    jobs,
    loading,
    error,
    page,
    pageCount,
    totalCount,
    hasNext,
    hasPrevious,
    filters,
    sort,
    pagination: {
      count: totalCount,
      next: hasNext,
      previous: hasPrevious,
    },
    searchJobs,
    updateFilters,
    updateSort,
    syncQuery,
    clearFilters,
    nextPage,
    previousPage,
    setPage,
    refresh,
  };
}

export function useJob(jobId: string) {
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!jobId) return;

    const fetchJob = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await JobService.getJobById(jobId);
        setJob(response);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch job");
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [jobId]);

  return { job, loading, error };
}
