"use client";

import { useState, useCallback } from "react";
import { openCheckout } from "@/lib/paddle/client";
import { useLicense } from "@/hooks/useLicense";

/** Plan tier to price ID mapping */
const PLAN_PRICE_IDS: Record<string, string> = {
  "case-kit": process.env.NEXT_PUBLIC_PADDLE_PRICE_CASE_KIT ?? "",
  "case-plus": process.env.NEXT_PUBLIC_PADDLE_PRICE_CASE_PLUS ?? "",
  "business-pro": process.env.NEXT_PUBLIC_PADDLE_PRICE_BUSINESS_PRO_MONTHLY ?? "",
  "business-pro-annual": process.env.NEXT_PUBLIC_PADDLE_PRICE_BUSINESS_PRO_ANNUAL ?? "",
};

export type PlanTier = "case-kit" | "case-plus" | "business-pro" | "business-pro-annual";

interface UseCheckoutResult {
  /** Start checkout for a plan */
  checkout: (plan: PlanTier, options?: {
    email?: string;
    customData?: Record<string, string>;
    discountCode?: string;
  }) => Promise<void>;
  /** Whether a checkout is in progress */
  loading: boolean;
  /** Any error from the last checkout attempt */
  error: string | null;
}

/**
 * Hook for handling Paddle checkout flow.
 * Creates a server-side session, then opens the Paddle.js overlay.
 */
export function useCheckout(): UseCheckoutResult {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkout = useCallback(
    async (planTier: PlanTier, options?: {
      email?: string;
      customData?: Record<string, string>;
      discountCode?: string;
    }) => {
      setError(null);
      setLoading(true);

      try {
        const priceId = PLAN_PRICE_IDS[planTier];
        if (!priceId) throw new Error(`Unknown plan: ${planTier}`);

        // Build body for server-side checkout session
        const body: Record<string, unknown> = {
          priceId,
          email: options?.email,
          customData: options?.customData,
          successUrl: `${window.location.origin}/checkout/success`,
          cancelUrl: `${window.location.origin}/checkout/cancelled`,
        };

        // Pass discount code to server if provided (for future use)
        // Note: Discount codes are primarily handled client-side via Paddle.Checkout.open
        if (options?.discountCode) {
          body.discountCode = options.discountCode;
        }

        const response = await fetch("/api/v1/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error?.message ?? "Failed to create checkout session");
        }

        // Open Paddle overlay - discount code will be applied client-side
        await openCheckout(data.url, { discountCode: options?.discountCode });

        // Note: After successful payment, Paddle redirects to successUrl.
        // The webhook will issue the license. The client will pick it up
        // on next license check (or we could poll /api/v1/license/status).
      } catch (e) {
        const message = e instanceof Error ? e.message : "Checkout failed";
        setError(message);
        throw e;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { checkout, loading, error };
}

/** Check if user already has access to a plan */
export function usePlanAccess(requiredPlan: PlanTier): boolean {
  const { isActive, plan } = useLicense();
  if (!isActive) return false;

  const tiers = ["free", "case-kit", "case-plus", "business-pro", "business-pro-annual"] as const;
  const requiredIndex = tiers.indexOf(requiredPlan);
  const currentIndex = tiers.indexOf(plan as typeof tiers[number]);
  return currentIndex >= requiredIndex;
}