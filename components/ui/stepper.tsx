"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

interface StepperProps {
  steps: { label: string; description?: string }[];
  currentStep: number;
  className?: string;
}

interface StepProps {
  label: string;
  description?: string;
  status: "pending" | "current" | "completed";
}

function Step({ label, description, status }: StepProps) {
  const isCurrent = status === "current";
  const isCompleted = status === "completed";

  return (
    <div className="flex items-center gap-2">
      <div className={cn(
        "w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 font-medium text-xs border transition-colors",
        isCompleted
          ? "bg-success text-white border-success"
          : isCurrent
            ? "bg-primary text-primary-foreground border-primary"
            : "border-border text-text-muted"
      )}>
        {isCompleted ? "✓" : String.fromCharCode(65)}
      </div>
      <div>
        <p className={cn(
          "text-sm font-medium transition-colors",
          isCurrent ? "text-primary" : "text-text",
          isCompleted ? "text-text-muted" : ""
        )}>
          {label}
        </p>
        {description && (
          <p className="text-text-muted text-xs">{description}</p>
        )}
      </div>
    </div>
  );
}

export function Stepper({
  steps,
  currentStep,
  className,
}: StepperProps) {
  return (
    <div className={cn("flex flex-col gap-6", className)}>
      {steps.map((step, i) => {
        const status =
          i < currentStep
            ? "completed"
            : i === currentStep
              ? "current"
              : "pending";
        const isLast = i === steps.length - 1;

        return (
          <div
            key={step.label}
            className="relative flex items-start gap-3"
          >
            <div className="relative z-10">
              <Step label={step.label} description={step.description} status={status} />
            </div>
            {isLast ? null : (
              <div className="absolute left-3 top-7 bottom-0 w-px bg-border z-0" />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default Stepper;
