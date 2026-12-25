import { apiClient } from "@/lib/api/client";
import { fetchAllPages } from "@/lib/api/pagination";
import type { PaginatedResponse, Analytics } from "@/lib/types/api";

export class AnalyticsService {
  static async getAnalytics(): Promise<PaginatedResponse<Analytics>> {
    try {
      return await apiClient.get<PaginatedResponse<Analytics>>("/analytics/");
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : "Failed to fetch analytics"
      );
    }
  }

  // The analytics viewset has no filter backends and is paginated, so walk
  // every page before computing totals/charts.
  static async getAllAnalytics(): Promise<Analytics[]> {
    try {
      return await fetchAllPages((page) =>
        apiClient.get<PaginatedResponse<Analytics>>("/analytics/", { page })
      );
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : "Failed to fetch analytics"
      );
    }
  }

  static async getAnalyticsById(analyticsId: string): Promise<Analytics> {
    try {
      const analytics = await apiClient.get<Analytics>(
        `/analytics/${analyticsId}/`
      );

      if (analytics) {
        return analytics;
      }
      throw new Error("Analytics not found");
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : "Failed to fetch analytics"
      );
    }
  }

  static async getJobAnalytics(
    jobId: string
  ): Promise<PaginatedResponse<Analytics>> {
    try {
      // The endpoint ignores query params, so filter after fetching all pages.
      const all = await this.getAllAnalytics();
      const results = all.filter((item) => item.job === jobId);
      return {
        count: results.length,
        next: null,
        previous: null,
        results,
      };
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : "Failed to fetch job analytics"
      );
    }
  }
}
