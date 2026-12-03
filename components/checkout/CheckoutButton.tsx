"use client";

import { useState } from "react";
import { CreditCard, Loader2, Lock, ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCheckout, type PlanTier } from "@/hooks/useCheckout";
import { useLicense } from "@/hooks/useLicense";
import { cn } from "@/lib/utils";

interface CheckoutButtonProps {
  /** Plan to purchase */
  plan: PlanTier;
  /** Button label override */
  label?: string;
  /** Show as outline variant */
  outline?: boolean;
  /** Custom className */
  className?: string;
  /** Disable if user already has this plan or higher */
  disableIfOwned?: boolean;
  /** Custom data to pass to checkout */
  customData?: Record<string, string>;
  /** Discount code to apply at checkout (controlled by parent, e.g. shared field) */
  discountCode?: string;
  /** Compact mode: button only — no plan info, no discount input (for pricing cards) */
  compact?: boolean;
}

/* Plan labels & descriptions — only used for display, not checkout */
const PLAN_LABELS: Record<PlanTier, string> = {
  "case-kit": "Premium Case Kit — $9.99",
  "case-plus": "Case Plus — $19.99",
  "business-pro": "Business Pro — $19.99/mo",
  "business-pro-annual": "Business Pro — $199/yr",
};

const PLAN_DESCRIPTIONS: Record<PlanTier, string> = {
  "case-kit": "One case, 90 days. Editable DOCX, evidence index, follow-up templates, 5 exports.",
  "case-plus": "One case, 90 days hosted. Everything in Kit + workspace, reminders, version history, 20 exports.",
  "business-pro": "Per seat/month. 25 active cases, 50 exports/mo, reusable profiles, invoice dashboard, team roles.",
  "business-pro-annual": "Per seat/year. Everything in Business Pro monthly, save ~17%.",
};

export function CheckoutButton({
  plan,
  label,
  outline = false,
  className,
  disableIfOwned = true,
  customData,
  discountCode = "",
  compact = false,
}: CheckoutButtonProps) {
  const { checkout, loading, error } = useCheckout();
  const { isActive, plan: currentPlan } = useLicense();

  const tiers = ["free", "case-kit", "case-plus", "business-pro", "business-pro-annual"] as const;
  const hasAccess = isActive && tiers.indexOf(currentPlan as typeof tiers[number]) >= tiers.indexOf(plan);

  const [showError, setShowError] = useState(false);
  // Local code state for standalone (full) mode; compact mode uses the prop
  const [localCode, setLocalCode] = useState("");
  const code = compact ? discountCode : localCode;

  const handleClick = async () => {
    if (disableIfOwned && hasAccess) return;

    try {
      await checkout(plan, {
        discountCode: code,
      });
    } catch {
      setShowError(true);
    }
  };

  const displayLabel = label ?? PLAN_LABELS[plan];
  const description = PLAN_DESCRIPTIONS[plan];

  // Compact mode: just the purchase button — the parent card shows plan info.
  // When the user already owns the plan (or higher), hide the buy button.
  if (compact) {
    if (hasAccess) {
      return (
        <div className={cn("w-full", className)}>
          <span className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-success/30 bg-success-soft px-4 py-2.5 text-sm font-semibold text-success">
            <CheckCircle2 aria-hidden="true" className="size-4" />
            Included in your plan
          </span>
        </div>
      );
    }
    return (
      <div className={cn("w-full", className)}>
        <Button
          onClick={handleClick}
          disabled={loading}
          variant={outline ? "outline" : "primary"}
          className="w-full"
        >
          {loading ? (
            <>
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
              Opening…
            </>
          ) : (
            <>
              <CreditCard aria-hidden="true" className="size-4" />
              {label ?? "Purchase"}
              <ArrowRight aria-hidden="true" className="size-4 ml-1" />
            </>
          )}
        </Button>
        {(error || showError) && (
          <div className="mt-3 rounded-xl border border-gold/30 bg-gold/10 px-3 py-2 text-sm text-gold-deep" role="alert">
            {error ?? "Checkout failed. Please try again."}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={cn("w-full", className)}>
      {(!outline || hasAccess) && (
        <div className={cn(
          "rounded-xl p-4 transition-colors",
          hasAccess
            ? "bg-mist/40 border border-royal/30"
            : "bg-white/55 border border-ink/10",
          outline ? "border-2" : ""
        )}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <Lock aria-hidden="true" className="size-5 text-royal" />
                <span className="text-sm font-semibold text-navy">{displayLabel}</span>
                {hasAccess && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-royal/10 text-royal px-2 py-0.5 text-xs font-medium">
                    <Lock className="size-3" />
                    Active
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-ink/65">{description}</p>
            </div>
            {hasAccess && disableIfOwned ? (
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-success/30 bg-success-soft px-3 py-1.5 text-xs font-semibold text-success">
                <CheckCircle2 aria-hidden="true" className="size-3.5" />
                Active
              </span>
            ) : (
              <Button
                onClick={handleClick}
                disabled={loading}
                variant={outline ? "outline" : "primary"}
                size="lg"
                className="shrink-0"
              >
                {loading ? (
                  <>
                    <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                    Opening…
                  </>
                ) : (
                  <>
                    <CreditCard aria-hidden="true" className="size-4" />
                    Purchase
                    <ArrowRight aria-hidden="true" className="size-4 ml-1" />
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      )}

      {outline && !hasAccess && (
        <Button
          onClick={handleClick}
          disabled={loading}
          variant="outline"
          className={cn("w-full justify-start gap-3", className)}
        >
          <div className="flex-1 text-left">
            <div className="flex items-center gap-2">
              <Lock aria-hidden="true" className="size-5 text-royal" />
              <span className="font-semibold text-navy">{displayLabel}</span>
            </div>
            <p className="mt-0.5 text-sm text-ink/60">{description}</p>
          </div>
          {loading ? (
            <>
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
              Opening…
            </>
          ) : (
            <>
              <CreditCard aria-hidden="true" className="size-4" />
              Purchase
              <ArrowRight aria-hidden="true" className="size-4 ml-1" />
            </>
          )}
        </Button>
      )}

      {(error || showError) && (
        <div className="mt-3 rounded-xl border border-gold/30 bg-gold/10 px-3 py-2 text-sm text-gold-deep" role="alert">
          {error ?? "Checkout failed. Please try again."}
        </div>
      )}

      <div className="mt-3">
        <label className="text-sm text-ink/60">Discount code (optional)</label>
        <input
          type="text"
          value={localCode}
          onChange={(e) => setLocalCode(e.target.value)}
          placeholder="e.g. TEST100"
          disabled={loading}
          className="border rounded px-2 py-1 text-sm"
        />
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLocalCode("")}
          disabled={loading}
        >
          Clear
        </Button>
      </div>
    </div>
  );
}