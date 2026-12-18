import * as React from "react";

import { cn } from "@/lib/utils";

interface AvatarProps {
  src?: string;
  alt?: string;
  name?: string;
  size?: number;
  className?: string;
}

export function Avatar({
  src,
  alt,
  name,
  size = 32,
  className,
}: AvatarProps) {
  const initials = name
    ? name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  const hasImage = Boolean(src);

  return (
    <span
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden",
        className
      )}
      style={{ width: size, height: size }}
    >
      {hasImage && (
        <img
          src={src}
          alt={alt ?? ""}
          className="h-full w-full object-cover"
          decoding="async"
          loading="lazy"
        />
      )}
      {!hasImage && (
        <span
          className="flex items-center justify-center text-text-muted font-medium"
          style={{
            fontSize: Math.round(size * 0.45),
          }}
        >
          {initials}
        </span>
      )}
    </span>
  );
}
