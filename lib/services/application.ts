import { apiClient } from "@/lib/api/client";
import { fetchAllPages } from "@/lib/api/pagination";
import type {
  PaginatedResponse,
  Application,
  ApplicationFormData,
  ApplicationUpdateData,
} from "@/lib/types/api";

export class ApplicationService {
  static async getApplications(
    page = 1,
    filters: {
      status?: string;
      job?: string;
      job_seeker?: string;
    } = {}
  ): Promise<PaginatedResponse<Application>> {
    try {
      const params: Record<string, unknown> = { page, ...filters };
      return await apiClient.get<PaginatedResponse<Application>>(
        "/applications/",
        params
      );
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : "Failed to fetch applications"
      );
    }
  }

  // Walks every page of the existing paginated endpoint so callers can show
  // accurate totals and status counts across all of the user's applications.
  // The API viewset ignores query filters, so filters are applied client-side.
  static async getAllApplications(
    filters: {
      status?: string;
      job?: string;
      job_seeker?: string;
    } = {}
  ): Promise<Application[]> {
    const all = await fetchAllPages((page) =>
      this.getApplications(page, filters)
    );
    return all.filter(
      (application) =>
        (!filters.status || application.status === filters.status) &&
        (!filters.job || application.job === filters.job) &&
        (!filters.job_seeker || application.job_seeker === filters.job_seeker)
    );
  }

  static async getApplicationById(applicationId: string): Promise<Application> {
    try {
      const application = await apiClient.get<Application>(
        `/applications/${applicationId}/`
      );

      if (application) {
        return application;
      }
      throw new Error("Application not found");
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : "Failed to fetch application"
      );
    }
  }

  static async createApplication(
    data: ApplicationFormData
  ): Promise<Application> {
    try {
      const application = await apiClient.post<Application>(
        "/applications/",
        data
      );

      if (application) {
        return application;
      }
      throw new Error("Failed to create application");
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : "Failed to create application"
      );
    }
  }

  static async updateApplicationStatus(
    applicationId: string,
    status: Application["status"]
  ): Promise<Application> {
    try {
      const application = await apiClient.patch<Application>(
        `/applications/${applicationId}/`,
        { status }
      );

      if (application) {
        return application;
      }
      throw new Error("Failed to update application");
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : "Failed to update application"
      );
    }
  }

  static async updateApplication(
    applicationId: string,
    data: ApplicationUpdateData
  ): Promise<Application> {
    try {
      const payload: ApplicationUpdateData = {};
      if (data.cover_letter !== undefined) {
        payload.cover_letter = data.cover_letter;
      }
      if (Object.keys(payload).length === 0) {
        throw new Error("No changes to update");
      }

      const application = await apiClient.patch<Application>(
        `/applications/${applicationId}/`,
        payload
      );

      if (application) {
        return application;
      }
      throw new Error("Failed to update application");
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : "Failed to update application"
      );
    }
  }

  static async deleteApplication(applicationId: string): Promise<void> {
    try {
      await apiClient.delete(`/applications/${applicationId}/`);
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : "Failed to delete application"
      );
    }
  }

  static async getApplicationsByJob(
    jobId: string
  ): Promise<PaginatedResponse<Application>> {
    try {
      return await apiClient.get<PaginatedResponse<Application>>(
        "/applications/",
        { job: jobId }
      );
    } catch (error) {
      throw new Error(
        error instanceof Error
          ? error.message
          : "Failed to fetch job applications"
      );
    }
  }
}
