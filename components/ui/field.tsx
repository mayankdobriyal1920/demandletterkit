"use client";

import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface FieldProps {
  /** Label text for the field */
  label?: string;
  /** Helper text displayed below the field */
  helperText?: string;
  /** Error text displayed below the field */
  error?: string;
  /** Child elements (typically an input) */
  children: React.ReactNode;
  /** Additional className */
  className?: string;
}

/**
 * Field wrapper component for form fields.
 * Wraps an input with label, helper text, and error message.
 */
export function Field({
  label,
  helperText,
  error,
  children,
  className,
}: FieldProps) {
  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <label className="text-sm font-medium text-navy">{label}</label>
      )}
      <div className="flex flex-col gap-1">
        {children}
        {error && (
          <div className="flex items-start gap-1 text-xs text-gold-deep">
            <AlertCircle className="size-3 shrink-0" />
            {error}
          </div>
        )}
        {helperText && <p className="text-xs text-ink/50">{helperText}</p>}
      </div>
    </div>
  );
}

export default Field;