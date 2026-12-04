"use client";

import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Validation state: error triggers error styling */
  hasError?: boolean;
  /** Add optional helper text below input */
    helperText?: React.ReactNode;
}

/**
 * Input component for text, email, password, tel, url, number, search inputs.
 * Follows LegalLetterHub design tokens and Accessibility guidelines.
 */
export function Input({
  className,
  id,
  name,
  type = "text",
  value,
  defaultValue,
  placeholder,
  disabled = false,
  required = false,
  readOnly = false,
  autoComplete,
  pattern,
  min,
  max,
  step,
  onChange,
  onBlur,
  onFocus,
  ...props
}: InputProps) {
  return (
    <input
      id={id}
      name={name}
      type={type}
      value={value}
      defaultValue={defaultValue}
      placeholder={placeholder}
      disabled={disabled}
      required={required}
      readOnly={readOnly}
      autoComplete={autoComplete}
      pattern={pattern}
      min={min}
      max={max}
      step={step}
      onChange={onChange}
      onBlur={onBlur}
      onFocus={onFocus}
      {...props}
      className={cn(
        "relative block w-full appearance-none rounded-lg border border-ink/20 bg-white px-3 py-2 text-sm text-navy placeholder:text-ink/40 focus:border-royal focus:ring-2 focus:ring-royal/50 focus:outline-none transition-colors disabled:bg-white/50 disabled:text-ink/25 disabled:border-ink/10",
        className
      )}
    />
  </input>