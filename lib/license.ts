/**
 * License key types for LegalLetterHub.
 * Keys are Ed25519-signed JWTs issued by the payment backend.
 */

export type PlanTier = "free" | "case-kit" | "case-plus" | "business-pro" | "business-pro-annual";

export interface LicensePayload {
  /** Subject: user identifier (email or opaque ID) */
  sub: string;
  /** Issuer: legalletterhub */
  iss: string;
  /** Audience: legalletterhub-client */
  aud: string;
  /** Plan tier granted */
  plan: PlanTier;
  /** Case ID for case-kit / case-plus (optional for business-pro) */
  caseId?: string;
  /** Case expiry timestamp (seconds since epoch) */
  caseExp?: number;
  /** Seat count for business-pro */
  seats?: number;
  /** Issued at (seconds since epoch) */
  iat: number;
  /** Expires at (seconds since epoch) */
  exp: number;
  /** Token version */
  ver: number;
  /** Key ID for rotation */
  kid: string;
  /** Product ID */
  pid: string;
}

export interface LicenseState {
  isActive: boolean;
  plan: PlanTier;
  loading: boolean;
  token: string | null;
  expiresAt: string | null;
  caseId?: string;
  caseExp?: string;
  seats?: number;
  reason?: string;
  /** True if the license is in its grace period (case-kit/case-plus only) */
  gracePeriod?: boolean;
  /** True if the license has been revoked (refund/chargeback) */
  revoked?: boolean;
}

/** Valid plan tiers in order of precedence */
export const PLAN_TIERS: PlanTier[] = ["free", "case-kit", "case-plus", "business-pro", "business-pro-annual"];

/** Check if plan A includes plan B */
export function planIncludes(a: PlanTier, b: PlanTier): boolean {
  return PLAN_TIERS.indexOf(a) >= PLAN_TIERS.indexOf(b);
}

/** Get display name for plan */
export function planDisplayName(plan: PlanTier): string {
  switch (plan) {
    case "free":
      return "Free";
    case "case-kit":
      return "Premium Case Kit";
    case "case-plus":
      return "Case Plus";
    case "business-pro":
      return "Business Pro";
    case "business-pro-annual":
      return "Business Pro (Annual)";
  }
}

/** Get pricing info for plan */
export function planPricing(plan: PlanTier): { amount: number; interval: "once" | "month" | "year"; currency: string } {
  switch (plan) {
    case "free":
      return { amount: 0, interval: "once", currency: "USD" };
    case "case-kit":
      return { amount: 9.99, interval: "once", currency: "USD" };
    case "case-plus":
      return { amount: 19.99, interval: "once", currency: "USD" };
    case "business-pro":
      return { amount: 19.99, interval: "month", currency: "USD" };
    case "business-pro-annual":
      return { amount: 199, interval: "year", currency: "USD" };
  }
}