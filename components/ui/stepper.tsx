"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";

interface StepperProps {
  steps: { label: string; description?: string }[];
  currentStep: number;
  className?: string;
}

interface StepProps {
  index: number;
  label: string;
  description?: string;
  status: "pending" | "current" | "completed";
}

function Step({ index, label, description, status }: StepProps) {
  const isCurrent = status === "current";
  const isCompleted = status === "completed";

  return (
    <div className="flex items-center gap-12">
      <div
        className={cn(
          "flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-full border font-mono text-mono-sm tabular-nums transition-colors duration-150 ease-out",
          isCompleted
            ? "border-success bg-success text-white"
            : isCurrent
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-surface text-text-muted"
        )}
      >
        {isCompleted ? <Icon name="check" size={16} /> : index + 1}
      </div>
      <div>
        <p
          className={cn(
            "font-label text-label-lg transition-colors duration-150 ease-out",
            isCurrent ? "text-primary" : isCompleted ? "text-text" : "text-text-muted"
          )}
        >
          {label}
        </p>
        {description && (
          <p className="font-body text-body-xs text-text-muted">{description}</p>
        )}
      </div>
    </div>
  );
}

export function Stepper({ steps, currentStep, className }: StepperProps) {
  return (
    <ol className={cn("flex flex-col gap-16", className)}>
      {steps.map((step, i) => {
        const status =
          i < currentStep ? "completed" : i === currentStep ? "current" : "pending";
        return (
          <li key={step.label} className="relative">
            <Step
              index={i}
              label={step.label}
              description={step.description}
              status={status}
            />
          </li>
        );
      })}
    </ol>
  );
}

export default Stepper;
