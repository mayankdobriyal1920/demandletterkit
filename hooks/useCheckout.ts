"use client";

import { useState, useCallback } from "react";
import { openCheckout } from "@/lib/paddle/client";

export type PlanTier = "case-kit" | "case-plus" | "business-pro" | "business-pro-annual";

interface UseCheckoutResult {
  /** Start checkout for a plan */
  checkout: (plan: PlanTier, options?: {
    discountCode?: string;
  }) => Promise<void>;
  /** Whether a checkout is in progress */
  loading: boolean;
  /** Any error from the last checkout attempt */
  error: string | null;
}

/**
 * Hook for handling Paddle checkout flow.
 * Creates a Paddle checkout session client-side via Paddle.js.
 * The price ID is resolved from the plan tier using env vars
 * NEXT_PUBLIC_PADDLE_PRICE_CASE_KIT, NEXT_PUBLIC_PADDLE_PRICE_CASE_PLUS,
 * NEXT_PUBLIC_PADDLE_PRICE_BUSINESS_PRO_MONTHLY, NEXT_PUBLIC_PADDLE_PRICE_BUSINESS_PRO_ANNUAL.
 * No server session is created — Paddle.js handles the checkout directly.
 */
export function useCheckout(): UseCheckoutResult {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkout = useCallback(
    async (planTier: PlanTier, options?: {
      discountCode?: string;
    }) => {
      setError(null);
      setLoading(true);

      try {
        // Resolve price ID from the plan tier using env vars
        const priceIdMap: Record<string, string> = {
          "case-kit": process.env.NEXT_PUBLIC_PADDLE_PRICE_CASE_KIT ?? "",
          "case-plus": process.env.NEXT_PUBLIC_PADDLE_PRICE_CASE_PLUS ?? "",
          "business-pro": process.env.NEXT_PUBLIC_PADDLE_PRICE_BUSINESS_PRO_MONTHLY ?? "",
          "business-pro-annual": process.env.NEXT_PUBLIC_PADDLE_PRICE_BUSINESS_PRO_ANNUAL ?? "",
        };

        const priceId = priceIdMap[planTier];
        if (!priceId) throw new Error(`Unknown plan: ${planTier}`);

        // Build options for Paddle.Checkout.open
        const opts: Record<string, unknown> = { priceId };
        if (options?.discountCode) {
          opts.discountCode = options.discountCode;
        }

        // Open Paddle overlay
        await openCheckout(priceId, { discountCode: options?.discountCode });

        // After successful payment, Paddle redirects to successUrl.
        // The webhook will issue the license; or the user enters the key manually.
        // The client picks up the license on next check via useLicense.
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