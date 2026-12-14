import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <main className="bg-background min-h-screen flex flex-col items-center justify-center px-6">
      <div className="text-center">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6 text-primary">
          <span className="text-3xl font-black">404</span>
        </div>
        <h1 className="font-display text-3xl font-bold text-text mb-4">Page not found</h1>
        <p className="text-text-muted text-lg mb-8 max-w-xs">
          We couldn't find the page you're looking for. It may have been moved or deleted.
        </p>
        <Link
          href="/jobs"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors"
        >
          Browse jobs <ArrowRight className="w-4 h-4 ml-2" />
        </Link>
      </div>
    </main>
  );
}
