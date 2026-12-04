"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConsentSettings } from "@/components/legal/consent-settings";
import {
  isConsentGranted,
  setConsent,
  isAnalyticsConsentGranted,
  isMarketingConsentGranted,
} from "@/lib/consent";
import { ShieldCheck, ShieldAlert } from "lucide-react";

/**
 * Cookie consent banner — shown once per device (or when consent changes).
 * Required for EEA/UK/CH users before non-essential cookies are set.
 *
 * Provides granular consent:
 * - Essential: always on, cannot be turned off
 * - Analytics (GA4 via GTM): opt-in
 *   - Marketing/Ads: opt-in
 *
 * Once consent is given, the banner hides. Users can change preferences
 * anytime via the floating "Cookie settings" button or the footer link.
 */
export function CookieConsentBanner() {
  const [showing, setShowing] = useState<boolean>(() => {
    try {
      return localStorage.getItem("llh_consent") === null;
    } catch {
      return true;
    }
  });

  const hasAnyConsent = isAnalyticsConsentGranted() || isMarketingConsentGranted();

  const handleAcceptAll = () => {
    setConsent("analytics", true);
    setConsent("marketing", true);
    setShowing(false);
  };

  const handleRejectNonEssential = () => {
    setConsent("analytics", false);
    setConsent("marketing", false);
    setShowing(false);
  };

  const handleCustomize = () => {
    setShowing(false);
  };

  if (!showing) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-ink/10 p-4 sm:px-6 md:px-8 lg:max-w-3xl lg:mx-auto shadow-lg">
      <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <ShieldAlert className="size-5 shrink-0 text-navy" aria-hidden="true" />
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-navy">
              Cookie preferences
            </h3>
            <p className="text-xs text-ink/60 leading-relaxed">
              We use essential cookies to make this site work. With your
              permission, we also use analytics and marketing cookies to
              improve the site and show you relevant ads.
            </p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRejectNonEssential}
            className="w-full sm:w-auto"
          >
            Reject non-essential
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCustomize}
            className="w-full sm:w-auto"
          >
            Customize
          </Button>
          <Button onClick={handleAcceptAll} size="sm" className="w-full sm:w-auto">
            Accept all
          </Button>
        </div>
      </div>
    </div>
  );
}

/**
 * Small floating button that lets users change cookie preferences anytime.
 * Shown only after consent has been given at least once.
 */
export interface CookieSettingsButtonProps {
  onOpen: () => void;
}

export function CookieSettingsButton({ onOpen }: CookieSettingsButtonProps) {
  // Show only if consent has been given at least once
  const hasConsent =
    typeof localStorage !== "undefined" && localStorage.getItem("llh_consent") !== null;

  if (!hasConsent) return null;

  return (
    <Button
      variant="ghost"
      size="sm"
      className="fixed bottom-4 right-4 z-50 text-xs text-ink/60 hover:text-royal border border-ink/10 bg-white/90"
      onClick={onOpen}
      aria-label="Cookie settings"
      title="Cookie settings"
    >
      <ShieldCheck className="mr-1 size-3" />
      Cookie settings
    </Button>
  );
}