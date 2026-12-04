"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface CheckboxProps {
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
  name?: string;
  value?: string;
  label?: string;
  labelPosition?: "left" | "right";
  className?: string;
}

/**
 * Checkbox component for selecting boolean values.
 * Works standalone or as part of a checkbox group.
 */
export function Checkbox({
  checked: controlled,
  defaultChecked = false,
  disabled = false,
  onChange,
  name,
  value,
  label,
  labelPosition = "right",
  className,
}: CheckboxProps) {
  const [uncontrolledChecked, setChecked] = useState(defaultChecked);
  const isChecked = controlled ?? uncontrolledChecked;

  const handleChange = () => {
    if (disabled) return;
    if (controlled === undefined) {
      setChecked(!isChecked);
    }
    onChange?.(!isChecked);
  };

  return (
    <div className="flex items-start gap-2 cursor-pointer select-none disabled:text-ink/25 disabled:cursor-not-allowed">
      <input
        type="checkbox"
        checked={isChecked}
        disabled={disabled}
        onChange={handleChange}
        name={name}
        value={value}
        className="peer size-4 rounded border-ink/20 bg-white focus:border-royal focus:ring-2 focus:ring-royal/50 focus:outline-none disabled:bg-white/50 disabled:text-ink/25 disabled:border-ink/25"
      />
      {label && (
        <label className={cn("text-sm text-navy", labelPosition === "right" && "ml-2")}>
          {label}
        </label>
      )}
    </div>
  );
}

export default Checkbox;