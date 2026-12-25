import { ApiError, apiClient } from "@/lib/api/client";
import { fetchAllPages } from "@/lib/api/pagination";
import type {
  PaginatedResponse,
  Employer,
  EmployerFormData,
  Job,
  Category,
  JobLocation,
  Application,
  JobFormData,
  JobUpdateData,
} from "@/lib/types/api";

export class EmployerService {
  // Profile Management
  static async getProfile(userId: string): Promise<Employer> {
    try {
      const employer = await apiClient.get<Employer>(`/employers/${userId}/`);

      if (employer) {
        return employer;
      }
      throw new Error("Employer profile not found");
    } catch (error) {
      throw new Error(
        error instanceof Error
          ? error.message
          : "Failed to fetch employer profile"
      );
    }
  }

  static async updateProfile(
    userId: string,
    data: EmployerFormData
  ): Promise<Employer> {
    try {
      const employer = await apiClient.put<Employer>(
        `/employers/${userId}/`,
        data
      );

      if (employer) {
        return employer;
      }
      throw new Error("Failed to update employer profile");
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new Error(
        error instanceof Error
          ? error.message
          : "Failed to update employer profile"
      );
    }
  }

  // Categories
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
  static async createCategory(data: {
    name: string;
    description?: string;
  }): Promise<Category> {
    try {
      const category = await apiClient.post<Category>("/categories/", data);

      if (category) {
        return category;
      }
      throw new Error("Failed to create category");
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : "Failed to create category"
      );
    }
  }

  // Locations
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

  static async createLocation(data: {
    city: string;
    state: string;
    country: string;
  }): Promise<JobLocation> {
    try {
      const location = await apiClient.post<JobLocation>("/locations/", data);

      if (location) {
        return location;
      }
      throw new Error("Failed to create location");
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : "Failed to create location"
      );
    }
  }

  // Job Management
  static async getJobs(): Promise<Job[]> {
    try {
      return await fetchAllPages((page) =>
        apiClient.get<PaginatedResponse<Job>>("/employer/jobs/", { page })
      );
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : "Failed to fetch jobs"
      );
    }
  }

  static async getJobById(jobId: string): Promise<Job> {
    try {
      const job = await apiClient.get<Job>(`/employer/jobs/${jobId}/`);

      if (job) {
        return job;
      }
      throw new Error("Job not found");
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : "Failed to fetch job"
      );
    }
  }

  static async createJob(data: JobFormData): Promise<Job> {
    try {
      const job = await apiClient.post<Job>("/jobs/", data);

      if (job) {
        return job;
      }
      throw new Error("Failed to create job");
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new Error(
        error instanceof Error ? error.message : "Failed to create job"
      );
    }
  }

  static async updateJob(jobId: string, data: JobUpdateData): Promise<Job> {
    try {
      const job = await apiClient.put<Job>(`/employer/jobs/${jobId}/`, data);

      if (job) {
        return job;
      }
      throw new Error("Failed to update job");
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new Error(
        error instanceof Error ? error.message : "Failed to update job"
      );
    }
  }

  static async toggleJobActive(
    jobId: string,
    isActive: boolean
  ): Promise<Job> {
    try {
      const job = await apiClient.patch<Job>(`/employer/jobs/${jobId}/`, {
        is_active: isActive,
      });
      if (job) return job;
      throw new Error("Failed to update job status");
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new Error(
        error instanceof Error
          ? error.message
          : "Failed to update job status"
      );
    }
  }

  static async deleteJob(jobId: string): Promise<void> {
    try {
      await apiClient.delete(`/employer/jobs/${jobId}/`);
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : "Failed to delete job"
      );
    }
  }

  // Application Management
  static async getApplicationsForJob(
    jobId: string
  ): Promise<PaginatedResponse<Application>> {
    try {
      // The API viewset ignores query filters, so fetch every page and
      // filter to the requested job client-side.
      const all = await fetchAllPages((page) =>
        apiClient.get<PaginatedResponse<Application>>("/applications/", {
          page,
        })
      );
      const results = all.filter((application) => application.job === jobId);
      return {
        count: results.length,
        next: null,
        previous: null,
        results,
      };
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : "Failed to fetch applications"
      );
    }
  }

  static async updateApplicationStatus(
    applicationId: string,
    status: "pending" | "reviewed" | "rejected" | "accepted"
  ): Promise<Application> {
    try {
      const application = await apiClient.patch<Application>(
        `/applications/${applicationId}/`,
        { status }
      );

      if (application) {
        return application;
      }
      throw new Error("Failed to update application status");
    } catch (error) {
      throw new Error(
        error instanceof Error
          ? error.message
          : "Failed to update application status"
      );
    }
  }
}
