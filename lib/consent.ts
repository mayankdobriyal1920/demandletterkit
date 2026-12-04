/**
 * Consent management for GDPR/PECR compliance.
 *
 * Consent categories:
 * - essential: Always on. Required for site functionality. No consent needed.
 *   Stored as a boolean (granted/not granted) since users cannot opt out.
 * - analytics: Google Analytics (GA4) via Google Tag Manager.
 *   Requires explicit consent before loading GTM container.
 * - marketing: Advertising/remarketing cookies.
   Requires explicit consent before loading.
 *
 * Consent is stored in localStorage as JSON:
 *   {
 *     essential: { granted: true, at: ISO string },
 *     analytics: { granted: true/false, at: ISO string },
 *     marketing: { granted: true/false, at: ISO string },
 *   }
 *
 * Withdrawal: User can change consent at any time via /consent page.
 * When consent is withdrawn, we cannot delete cookies already set by
 * third parties, but we stop loading those scripts going forward.
 */

export type ConsentCategory = "essential" | "analytics" | "marketing";

export interface ConsentState {
  essential: { granted: boolean; at: string | null };
  analytics: { granted: boolean; at: string | null };
  marketing: { granted: boolean; at: string | null };
}

const CONSENT_KEY = "llh_consent";

const DEFAULT_STATE: ConsentState = {
  essential: { granted: false, at: null },
  analytics: { granted: false, at: null },
  marketing: { granted: false, at: null },
};

/** Read consent from localStorage. Returns default if unavailable. */
export function getConsentState(): ConsentState {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<ConsentState>;
    return {
      essential: {
        granted: parsed.essential?.granted ?? false,
        at: parsed.essential?.at ?? null,
      },
      analytics: {
        granted: parsed.analytics?.granted ?? false,
        at: parsed.analytics?.at ?? null,
      },
      marketing: {
        granted: parsed.marketing?.granted ?? false,
        at: parsed.marketing?.at ?? null,
      },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

/** Save consent state to localStorage. */
export function setConsentState(state: ConsentState): void {
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(state));
  } catch {
    // localStorage unavailable — consent not persisted
  }
}

/** Check if a specific category is granted. */
export function isConsentGranted(category: ConsentCategory): boolean {
  return getConsentState()[category].granted === true;
}

/**
 * Grant or revoke consent for a category.
 * essential cannot be revoked (always true).
 */
export function setConsent(category: ConsentCategory, granted: boolean): void {
  const state = getConsentState();
  const now = new Date().toISOString();

  if (category === "essential") {
    state.essential = { granted: true, at: state.essential.at ?? now };
  } else {
    state[category] = { granted, at: granted ? now : null };
  }

  setConsentState(state);
}

/** Check if analytics (GA4/GTM) consent is granted. */
export function isAnalyticsConsentGranted(): boolean {
  return isConsentGranted("analytics");
}

/** Check if marketing/ads consent is granted. */
export function isMarketingConsentGranted(): boolean {
  return isConsentGranted("marketing");
}

/** Check if any non-essential consent has been given. */
export function hasAnyConsent(): boolean {
  const state = getConsentState();
  return state.analytics.granted || state.marketing.granted;
}

/** Clear all consent (user withdrew everything non-essential). */
export function clearConsent(): void {
  setConsentState({
    essential: { granted: true, at: new Date().toISOString() },
    analytics: { granted: false, at: null },
    marketing: { granted: false, at: null },
  });
}