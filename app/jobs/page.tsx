import { Suspense } from "react";
import { JobsPageContent } from "@/components/jobs/jobs-page-content";
import { Skeleton } from "@/components/ui/skeleton";

export default function JobsPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-background min-h-screen pt-24 pb-20 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="space-y-6">
              <Skeleton className="h-8 w-1/3" />
              <Skeleton className="h-12 w-1/2" />
              {[...Array(6)].map((_, i) => (
                <Skeleton
                  key={i}
                  className="h-80 w-full rounded-card border border-border"
                />
              ))}
            </div>
          </div>
        </div>
      }
    >
      <JobsPageContent />
    </Suspense>
  );
}
