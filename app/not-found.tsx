import Link from "next/link";
import { Icon } from "@/components/ui/icon";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-bg px-16 py-48">
      <div className="flex w-full max-w-[480px] flex-col items-center rounded-lg border border-border bg-surface p-32 text-center shadow-sm">
        <div className="mb-16 flex h-[56px] w-[56px] items-center justify-center rounded-full bg-primary-subtle text-on-primary-subtle">
          <Icon name="search_off" size={28} />
        </div>
        <p className="font-mono text-mono-sm text-text-muted">404</p>
        <h1 className="mt-8 font-headline text-headline-sm text-text">
          Page not found
        </h1>
        <p className="mt-8 font-body text-body-md text-text-muted">
          We couldn&apos;t find the page you&apos;re looking for. It may have
          been moved or deleted.
        </p>
        <Link
          href="/jobs"
          className="mt-24 inline-flex min-h-[44px] items-center gap-8 rounded-control bg-primary px-24 py-8 font-label text-label-lg text-primary-foreground transition-colors duration-150 ease-out hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Browse open roles
          <Icon name="arrow_forward" size={18} />
        </Link>
      </div>
    </main>
  );
}
