"use client";

import { useEffect, useState } from "react";
import { getDB, getLicenseCache, setLicenseCache, clearLicenseCache } from "@/lib/db";
import { verifyLicenseToken, payloadToState, INACTIVE_STATE } from "@/lib/license/verify";
import type { LicenseState, LicensePayload } from "@/lib/license";

/**
 * Hook for managing license/entitlement state.
 * Loads cached license from IndexedDB, verifies signature, and handles clock manipulation.
 */
export function useLicense(): LicenseState {
  const [state, setState] = useState<LicenseState>(INACTIVE_STATE);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const cache = await getLicenseCache();
        if (!cache) {
          if (mounted) setState(INACTIVE_STATE);
          return;
        }

        const { valid, payload, reason } = await verifyLicenseToken(cache.token);

        // Clock manipulation check: if lastSeenAt is in the future, reject
        const lastSeen = cache.lastSeenAt ? new Date(cache.lastSeenAt).getTime() : 0;
        const now = Date.now();
        if (lastSeen && now < lastSeen) {
          if (mounted) {
            setState({
              ...INACTIVE_STATE,
              loading: false,
              token: cache.token,
              expiresAt: payload?.exp ? new Date(payload.exp * 1000).toISOString() : null,
              reason: "clock rollback",
            });
          }
          return;
        }

        // Update lastSeenAt
        await setLicenseCache({
          ...cache,
          lastSeenAt: new Date().toISOString(),
        });

        if (mounted) {
          if (valid && payload) {
            setState(payloadToState(payload));
          } else {
            setState({
              ...INACTIVE_STATE,
              loading: false,
              token: cache.token,
              expiresAt: payload?.exp ? new Date(payload.exp * 1000).toISOString() : null,
              reason,
            });
          }
        }
      } catch {
        if (mounted) setState(INACTIVE_STATE);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  return state;
}

/**
 * Activate a license key by verifying it and storing in IndexedDB.
 * Returns { success, reason }.
 */
export async function activateLicense(
  token: string
): Promise<{ success: boolean; reason?: string }> {
  const { valid, payload, reason } = await verifyLicenseToken(token);
  if (!valid || !payload) {
    return { success: false, reason };
  }

  // Clock check
  const now = Date.now();
  if (payload.iat > now + 60) {
    // iat in future (allow 60s clock skew)
    return { success: false, reason: "token issued in future" };
  }

  await setLicenseCache({
    token,
    payload,
    lastSeenAt: new Date().toISOString(),
  });

  return { success: true };
}

/**
 * Deactivate the current license (clear from IndexedDB).
 */
export async function deactivateLicense(): Promise<void> {
  await clearLicenseCache();
}

/**
 * Check if a plan includes a feature tier.
 */
export function planIncludes(userPlan: string, requiredPlan: string): boolean {
  const tiers = ["free", "case-kit", "case-plus", "business-pro"];
  return tiers.indexOf(userPlan) >= tiers.indexOf(requiredPlan);
}