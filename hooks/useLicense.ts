"use client";

import { useEffect, useState } from "react";
import { getLicenseCache, setLicenseCache, clearLicenseCache } from "@/lib/db";
import { verifyLicenseToken, payloadToState, INACTIVE_STATE } from "@/lib/license/verify";
import type { LicenseState } from "@/lib/license";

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
 * Activate a license KEY (LLH-XXXXX-...) via the server API.
 * Pooltechtools flow: key + device → server validates against Neon → signed JWT back.
 * The JWT is stored in IndexedDB on success.
 */
export async function activateLicenseKey(
  licenseKey: string,
  options?: { deviceName?: string; deviceHash?: string }
): Promise<{ success: boolean; plan?: string; reason?: string }> {
  try {
    const body: Record<string, unknown> = {
      licenseKey: licenseKey.trim().toUpperCase(),
    };
    if (options?.deviceName) body.deviceName = options.deviceName;
    if (options?.deviceHash) body.deviceHash = options.deviceHash;

    const res = await fetch("/api/v1/license/activate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await res.json();
    if (!res.ok || !data.token) {
      return { success: false, reason: data.error?.message ?? "Activation failed" };
    }

    // Verify + store the returned JWT
    const { valid, payload, reason } = await verifyLicenseToken(data.token);
    if (!valid || !payload) {
      return { success: false, reason: reason ?? "Invalid token from server" };
    }

    await setLicenseCache({
      token: data.token,
      payload,
      lastSeenAt: new Date().toISOString(),
    });

    return { success: true, plan: payload.plan };
  } catch {
    return { success: false, reason: "Network error — try again" };
  }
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