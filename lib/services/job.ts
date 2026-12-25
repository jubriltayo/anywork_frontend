import { apiClient } from "@/lib/api/client";
import { fetchAllPages } from "@/lib/api/pagination";
import type {
  PaginatedResponse,
  Job,
  JobLocation,
  Category,
  JobFormData,
  JobUpdateData,
  JobSearchFilters,
} from "@/lib/types/api";

export interface JobCollection {
  jobs: Job[];
  totalCount: number;
  pageSize: number;
}

// Share an in-flight public job-detail request between concurrent callers
// (e.g. Strict Mode effect re-runs or route components mounting together) so
// one page visit does not increment the backend view counter multiple times.
// The entry is removed as soon as the request settles so later visits still
// fetch fresh data.
const jobDetailRequests = new Map<string, Promise<Job>>();

function buildJobParams(
  page: number,
  filters: JobSearchFilters
): Record<string, unknown> {
  const params: Record<string, unknown> = { page };

  for (const [key, value] of Object.entries(filters)) {
    if (key === "page" || key === "location") continue;
    if (value !== undefined && value !== null && value !== "") {
      params[key] = value;
    }
  }

  const trimmedLocation = filters.location?.trim();
  if (trimmedLocation) {
    // "City, State" values come from the location picker: filter by city.
    const commaIndex = trimmedLocation.indexOf(",");
    if (commaIndex > 0) {
      params.location__city = trimmedLocation.slice(0, commaIndex).trim();
    } else {
      // Free-text locations (state, country, etc.) go through full-text search.
      params.search = [filters.search, trimmedLocation]
        .filter(Boolean)
        .join(" ");
    }
  }

  return params;
}

export class JobService {
  static async getJobs(
    page = 1,
    filters: JobSearchFilters = {}
  ): Promise<PaginatedResponse<Job>> {
    try {
      return await apiClient.get<PaginatedResponse<Job>>(
        "/jobs/",
        buildJobParams(page, filters)
      );
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : "Failed to fetch jobs"
      );
    }
  }

  // Fetches every page for callers that need complete results (client-side
  // sorting, totals, or "similar jobs" filtering). The first page's result
  // count provides the backend page size, so nothing assumes PAGE_SIZE=20.
  static async getAllJobs(
    filters: JobSearchFilters = {}
  ): Promise<JobCollection> {
    const first = await this.getJobs(1, filters);
    const jobs = [...(first.results ?? [])];
    let page = 2;

    while (first.next && page <= 100) {
      const response = await this.getJobs(page, filters);
      jobs.push(...(response.results ?? []));
      if (!response.next) break;
      page += 1;
    }

    const firstPageLength = first.results?.length ?? 0;
    const pageSize =
      first.next !== null
        ? firstPageLength
        : jobs.length > 0
          ? jobs.length
          : 20;

    return {
      jobs,
      totalCount: Math.max(first.count ?? 0, jobs.length),
      pageSize: pageSize || 20,
    };
  }

  static getJobById(jobId: string): Promise<Job> {
    const existing = jobDetailRequests.get(jobId);
    if (existing) return existing;

    const request = apiClient
      .get<Job>(`/jobs/${jobId}/`)
      .catch((error) => {
        throw new Error(
          error instanceof Error ? error.message : "Failed to fetch job"
        );
      })
      .finally(() => {
        jobDetailRequests.delete(jobId);
      });

    jobDetailRequests.set(jobId, request);
    return request;
  }

  static async createJob(data: JobFormData): Promise<Job> {
    try {
      return await apiClient.post<Job>("/jobs/", data);
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : "Failed to create job"
      );
    }
  }

  static async updateJob(
    jobId: string,
    data: JobUpdateData
  ): Promise<Job> {
    try {
      return await apiClient.patch<Job>(`/jobs/${jobId}/`, data);
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : "Failed to update job"
      );
    }
  }

  static async deleteJob(jobId: string): Promise<void> {
    try {
      await apiClient.delete(`/jobs/${jobId}/`);
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : "Failed to delete job"
      );
    }
  }

  static async searchJobs(
    query: string,
    page = 1
  ): Promise<PaginatedResponse<Job>> {
    try {
      return await this.getJobs(page, { search: query });
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : "Failed to search jobs"
      );
    }
  }

  static async getLocations(): Promise<JobLocation[]> {
    try {
      return await fetchAllPages((page) =>
        apiClient.get<PaginatedResponse<JobLocation>>("/locations/", { page })
      );
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : "Failed to fetch locations"
      );
    }
  }

  static async getCategories(): Promise<Category[]> {
    try {
      return await fetchAllPages((page) =>
        apiClient.get<PaginatedResponse<Category>>("/categories/", { page })
      );
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : "Failed to fetch categories"
      );
    }
  }
}