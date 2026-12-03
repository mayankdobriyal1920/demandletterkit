"use client";

import { useState, useCallback } from "react";
import { openCheckout } from "@/lib/paddle/client";

export type PlanTier = "case-kit" | "case-plus" | "business-pro" | "business-pro-annual";

/**
 * Plan tier → Paddle price ID, from NEXT_PUBLIC env vars
 * (same pattern as pooltechtools: price IDs are public, client-side).
 */
const PLAN_PRICE_IDS: Record<PlanTier, string> = {
  "case-kit": process.env.NEXT_PUBLIC_PADDLE_PRICE_CASE_KIT ?? "",
  "case-plus": process.env.NEXT_PUBLIC_PADDLE_PRICE_CASE_PLUS ?? "",
  "business-pro": process.env.NEXT_PUBLIC_PADDLE_PRICE_BUSINESS_PRO_MONTHLY ?? "",
  "business-pro-annual": process.env.NEXT_PUBLIC_PADDLE_PRICE_BUSINESS_PRO_ANNUAL ?? "",
};

interface UseCheckoutResult {
  /** Start checkout for a plan */
  checkout: (plan: PlanTier, options?: { discountCode?: string }) => Promise<void>;
  /** Whether a checkout is in progress */
  loading: boolean;
  /** Any error from the last checkout attempt */
  error: string | null;
}

/**
 * Pooltechtools checkout flow:
 * client resolves the price ID → Paddle.js overlay opens directly.
 * No server session, no API key scope needed.
 */
export function useCheckout(): UseCheckoutResult {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkout = useCallback(
    async (planTier: PlanTier, options?: { discountCode?: string }) => {
      setError(null);
      setLoading(true);

      try {
        const priceId = PLAN_PRICE_IDS[planTier];
        if (!priceId) {
          throw new Error(
            "Checkout is not configured yet. Set NEXT_PUBLIC_PADDLE_PRICE_* variables."
          );
        }

        await openCheckout(priceId, { discountCode: options?.discountCode });

        // On success Paddle fires checkout.completed (see eventCallback in
        // lib/paddle/client.ts) — the license key is emailed to the buyer.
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