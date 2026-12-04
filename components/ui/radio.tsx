"use client";

import { Circle } from "lucide-react";
import { cn } from "@/lib/utils";

interface RadioProps {
  /** Value of the radio option */
  value: string;
  /** Label text */
  label?: string;
  /** Currently selected value */
  checked?: boolean;
  /** Disabled state */
  disabled?: boolean;
  /** Position of the label relative to the radio */
  labelPosition?: "left" | "right";
  /** onChange handler */
  onChange?: (value: string) => void;
  /** Name for radio group */
  name?: string;
  /** Additional className */
  className?: string;
}

/**
 * Radio button component for single selection from a group.
 * Works standalone or as part of a RadioGroup.
 */
export function Radio({
  value,
  label,
  checked = false,
  disabled = false,
  labelPosition = "right",
  onChange,
  name,
  className,
}: RadioProps) {
  const handleChange = () => {
    if (disabled) return;
    onChange?.(value);
  };

  return (
    <div className="flex items-start gap-2 cursor-pointer select-none disabled:text-ink/25 disabled:cursor-not-allowed">
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={handleChange}
        className="w-4 h-4 rounded-full border-ink/20 bg-white text-navy focus:ring-2 focus:ring-royal"
      />
      <span className={cn("text-sm text-navy", labelPosition === "right" && "ml-2")}>
        {label}
      </span>
    </div>
  );
}

export default Radio;