"use client";

import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Validation state: error triggers error styling */
  hasError?: boolean;
  /** Add optional helper text below input */
  helperText?: React.ReactNode;
}

/**
 * Textarea component for multi-line text input.
 * Follows LegalLetterHub design tokens and Accessibility guidelines.
 */
export function Textarea({
  className,
  id,
  name,
  value,
  defaultValue,
  placeholder,
  disabled = false,
  required = false,
  readOnly = false,
  autoComplete,
  minLength,
  maxLength,
  onChange,
  onBlur,
  onFocus,
  ...props
}: TextareaProps) {
  return (
    <textarea
      id={id}
      name={name}
      value={value}
      defaultValue={defaultValue}
      placeholder={placeholder}
      disabled={disabled}
      required={required}
      readOnly={readOnly}
      autoComplete={autoComplete}
      minLength={minLength}
      maxLength={maxLength}
      onChange={onChange}
      onBlur={onBlur}
      onFocus={onFocus}
      {...props}
      className={cn(
        "block w-full appearance-none rounded-lg border border-ink/20 bg-white px-3 py-2 text-sm text-navy placeholder:text-ink/40 focus:border-royal focus:ring-2 focus:ring-royal/50 focus:outline-none transition-colors disabled:bg-white/50 disabled:text-ink/25 disabled:border-ink/10",
        className
      )}
    />
  );
}
