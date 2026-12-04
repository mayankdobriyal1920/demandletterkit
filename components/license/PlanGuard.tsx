"use client";

import { useLicense, planIncludes } from "@/hooks/useLicense";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Lock, ArrowRight } from "lucide-react";

type RequiredPlan = "case-kit" | "case-plus" | "business-pro";

interface PlanGuardProps {
  /** The minimum plan required to access the content */
  required: RequiredPlan;
  /** Fallback content when loading */
  fallback?: React.ReactNode;
  /** Custom upgrade message */
  message?: string;
  /** Show compact inline version instead of full card */
  compact?: boolean;
  /** Children to render when access is granted */
  children: React.ReactNode;
}

/**
 * Component that gates content behind a minimum plan tier.
 * Usage:
 *   <PlanGuard required="case-kit">
 *     <PremiumFeature />
 *   </PlanGuard>
 */
export function PlanGuard({ required, fallback, message, compact = false, children }: PlanGuardProps) {
  const { isActive, plan, loading } = useLicense();

  if (loading) {
    return fallback ?? (
      <div
        role="status"
        aria-busy="true"
        className="mx-auto max-w-md py-10"
      >
        <span className="sr-only">Checking license…</span>
        <Skeleton className="mx-auto h-4 w-32" />
        <Skeleton className="mt-4 h-10 w-full" />
      </div>
    );
  }

  const hasAccess = isActive && planIncludes(plan, required);

  if (!hasAccess) {
    const planNames: Record<RequiredPlan, string> = {
      "case-kit": "Premium Case Kit",
      "case-plus": "Case Plus",
      "business-pro": "Business Pro",
    };

    const requiredName = planNames[required];

    if (compact) {
      return (
        <div className="inline-flex items-center gap-2 rounded-lg border border-gold/30 bg-gold/10 px-3 py-2">
          <Lock aria-hidden="true" className="size-4 text-gold-deep" />
          <span className="text-sm font-medium text-gold-deep">{requiredName} required</span>
          <Link href="/pricing" className="text-sm font-semibold text-royal hover:underline">
            Upgrade
            <ArrowRight aria-hidden="true" className="size-3.5 ml-1" />
          </Link>
        </div>
      );
    }

    return (
      <div className="mx-auto max-w-md rounded-xl border border-gold/25 bg-gold/10 p-6 text-center">
        <div className="inline-flex size-14 shrink-0 items-center justify-center rounded-xl border border-gold/30 bg-gold/15 text-gold-deep mx-auto">
          <Lock aria-hidden="true" className="size-7" />
        </div>
        <h3 className="mt-4 text-lg font-semibold text-navy">{requiredName} required</h3>
        <p className="mt-2 text-sm leading-relaxed text-ink/70">
          {message || `This feature is available with the ${requiredName} plan or higher.`}
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button href="/pricing" size="lg">
            View pricing
            <ArrowRight aria-hidden="true" className="size-4 ml-2" />
          </Button>
          {isActive && plan !== "free" && (
            <Button variant="ghost" href="/account" size="lg">
              Manage license
            </Button>
          )}
        </div>
        <p className="mt-4 text-xs text-ink/55">
          Your documents and data remain accessible regardless of plan.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}

/**
 * Badge showing the user's current plan (for UI display)
 */
export function PlanBadge() {
  const { isActive, plan, loading } = useLicense();

  if (loading) return null;
  if (!isActive || plan === "free") {
    return <Badge tone="neutral" className="gap-1"><Lock className="size-3" /> Free</Badge>;
  }

  const planConfig: Record<string, { label: string; tone: "navy" | "gold" | "mist" | "neutral" | "warn" | "onDark" }> = {
    "case-kit": { label: "Premium Case Kit", tone: "navy" },
    "case-plus": { label: "Case Plus", tone: "gold" },
    "business-pro": { label: "Business Pro", tone: "navy" },
  };

  const config = planConfig[plan] ?? { label: plan, tone: "neutral" };
  return <Badge tone={config.tone} className="gap-1"><Lock className="size-3" /> {config.label}</Badge>;
}