"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";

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
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onChange(file);
    e.target.value = "";
  };

  return (
    <div className={cn("w-full", className)}>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        disabled={disabled}
        onChange={handleChange}
        className="sr-only"
      />
      <button
        type="button"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "flex min-h-[44px] flex-col items-center justify-center w-full rounded-card border-2 border-dashed border-border bg-surface/50 px-24 py-40 text-center transition-colors duration-150 ease-out hover:border-primary/50 hover:bg-primary/5 disabled:opacity-50 disabled:pointer-events-none"
        )}
      >
        {children ?? (
          <>
            <Icon name="upload_file" size={28} className="mb-8 text-text-muted" />
            <p className="font-body text-body-md font-medium text-text-muted">Upload file</p>
          </>
        )}
      </button>
    </div>
  );
}

export default FileUpload;
