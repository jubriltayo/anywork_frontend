import type { PaginatedResponse } from "@/lib/types/api";

const DEFAULT_MAX_PAGES = 100;

/**
 * Walks every page of a DRF PageNumberPagination endpoint and returns the
 * combined results. The backend default page size is 20, so any view that
 * needs accurate totals or a complete list must follow `next` across pages.
 */
export async function fetchAllPages<T>(
  fetchPage: (page: number) => Promise<PaginatedResponse<T>>,
  maxPages = DEFAULT_MAX_PAGES
): Promise<T[]> {
  const all: T[] = [];
  let page = 1;

  while (page <= maxPages) {
    const response = await fetchPage(page);
    const results = response?.results ?? [];
    all.push(...results);

    if (!response?.next) break;
    page += 1;
  }

  return all;
}
