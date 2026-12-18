import { Suspense } from "react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { JobsPageContent } from "@/components/jobs/jobs-page-content";
import { Skeleton } from "@/components/ui/skeleton";

export default function JobsPage() {
  return (
    <>
      <Navbar />
      <Suspense
        fallback={
          <main className="bg-bg min-h-screen flex-1 py-48">
            <div className="max-w-[1280px] mx-auto px-16 lg:px-24">
              <div className="flex flex-col gap-16">
                <Skeleton className="h-40 w-1/3" />
                <Skeleton className="h-48 w-full rounded-control" />
                <div className="grid lg:grid-cols-12 gap-32 mt-16">
                  <Skeleton className="hidden lg:block lg:col-span-3 h-[420px] rounded-card" />
                  <div className="lg:col-span-9 flex flex-col gap-16">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <Skeleton key={i} className="h-[168px] w-full rounded-card" />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </main>
        }
      >
        <JobsPageContent />
      </Suspense>
      <Footer />
    </>
  );
}
