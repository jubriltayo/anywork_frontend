"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

interface FileUploadProps {
  onChange: (file: File) => void;
  accept?: string;
  disabled?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export function FileUpload({
  onChange,
  accept,
  disabled,
  className,
  children,
}: FileUploadProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onChange(file);
  };

  return (
    <div className={cn("w-full", className)}>
      <input
        type="file"
        accept={accept}
        disabled={disabled}
        onChange={handleChange}
        className="sr-only"
      />
      <label
        className={cn(
          "flex flex-col items-center justify-center w-full rounded-card border-2 border-dashed border-border bg-surface/50 px-8 py-10 text-center transition-colors hover:border-primary/50 hover:bg-primary/5 disabled:opacity-50 disabled:pointer-events-none",
          disabled && "cursor-not-allowed"
        )}
        onClick={() => {
          if (!disabled) {
            const input = document.querySelector(
              'input[type="file"]'
            ) as HTMLInputElement;
            input?.click();
          }
        }}
      >
        {children ?? (
          <>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mb-3 w-6 h-6 text-text-muted"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <p className="text-sm font-medium text-text-muted">Upload file</p>
          </>
        )}
      </label>
    </div>
  );
}

export default FileUpload;
