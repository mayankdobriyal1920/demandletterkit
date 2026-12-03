"use client";

import { useLicense } from "@/hooks/useLicense";
import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const PLAN_LABELS: Record<string, string> = {
  "case-kit": "Premium Case Kit",
  "case-plus": "Case Plus",
  "business-pro": "Business Pro",
  "business-pro-annual": "Business Pro",
};

/**
 * Green "Pro user" chip — rendered in the site header on every page.
 * Reads the license from IndexedDB via useLicense (pooltechtools pattern).
 * Renders nothing until a paid plan is active.
 */
export function PlanBadge({ className }: { className?: string }) {
  const { isActive, plan, loading } = useLicense();

  if (loading || !isActive || plan === "free") return null;

  const label = PLAN_LABELS[plan] ?? plan;

  return (
    <span
      title={`${label} — active`}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success-soft px-2.5 py-1 text-xs font-semibold text-success",
        className
      )}
    >
      <ShieldCheck aria-hidden="true" className="size-3.5" />
      Pro user
      <span className="hidden font-normal text-success/80 sm:inline">· {label}</span>
    </span>
  );
}