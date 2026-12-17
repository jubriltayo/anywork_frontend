"use client";

import Image from "next/image";

interface AuthBrandPanelProps {
  badge: string;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
}

/**
 * Shared right-hand brand panel for the split login/register layout.
 * The photograph fills the space beneath the copy instead of sitting as a
 * short strip at the bottom of a flat teal column.
 */
export function AuthBrandPanel({
  badge,
  title,
  description,
  imageSrc,
  imageAlt,
}: AuthBrandPanelProps) {
  return (
    <aside className="relative hidden lg:flex lg:col-span-6 flex-col gap-32 overflow-hidden bg-primary dark:bg-dark-background p-48 xl:p-64">
      {/* Subtle ambient accents so the teal field has depth behind the copy */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 h-[340px] w-[340px] rounded-full bg-accent/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-24 h-[360px] w-[360px] rounded-full bg-white/10 blur-3xl dark:bg-primary/10"
      />

      <div className="relative z-10 flex flex-col gap-16 max-w-lg">
        <span className="inline-flex self-start items-center px-16 py-4 rounded-full bg-accent text-on-accent font-label text-label-md">
          {badge}
        </span>
        <h2 className="font-headline text-headline-lg text-primary-foreground dark:text-text text-balance">
          {title}
        </h2>
        <p className="font-body text-body-lg text-primary-foreground/90 dark:text-text-muted text-pretty">
          {description}
        </p>
      </div>

      <figure className="relative z-10 flex-1 min-h-[280px] w-full overflow-hidden rounded-card border border-primary-foreground/20 dark:border-border shadow-lg bg-primary-hover dark:bg-surface">
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-card ring-1 ring-inset ring-white/15"
        />
      </figure>
    </aside>
  );
}

export default AuthBrandPanel;
