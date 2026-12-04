"use client";

import { forwardRef, type SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  /** Validation state: error triggers error styling */
  hasError?: boolean;
  /** Add optional helper text below input */
  helperText?: React.ReactNode;
}

/**
 * Select component for dropdown selection.
 * Follows LegalLetterHub design tokens and Accessibility guidelines.
 */
export function Select({
  className,
  id,
  name,
  value,
  defaultValue,
  disabled = false,
  required = false,
  children,
  onChange,
  ...props
}: SelectProps) {
  return (
    <select
      id={id}
      name={name}
      value={value}
      defaultValue={defaultValue}
      disabled={disabled}
      required={required}
      onChange={onChange}
      {...props}
      className={cn(
        "block w-full appearance-none rounded-lg border border-ink/20 bg-white px-3 py-2 text-sm text-navy placeholder:text-ink/40 focus:border-royal focus:ring-2 focus:ring-royal/50 focus:outline-none transition-colors disabled:bg-white/50 disabled:text-ink/25 disabled:border-ink/10",
        className
      )}
    >
      {children}
    </select>
  );
}

export default Select;