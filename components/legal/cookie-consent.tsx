"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * Cookie consent banner — shown once per device.
 * Required for EEA/UK/CH users before non-essential cookies are set.
 * The banner does not block Google tag (GTM) loading itself, as GTM is
 * initialised before-interactive; consent is captured in IndexedDB so the
 * banner does not reappear on every page.
 *
 * Implementation note: This is a lightweight client-side banner suitable
 * for the current scope. A production deployment may prefer a dedicated
 * consent-management provider for granular category control and audit logs.
 */
export function CookieConsentBanner() {
  const [showing, setShowing] = useState<boolean>(() => {
    try {
      return localStorage.getItem("llh_consent") === null;
    } catch {
      // localStorage unavailable (e.g. private mode) — show banner once
      return true;
    }
  });

  const accept = () => {
    try {
      localStorage.setItem(
        "llh_consent",
        JSON.stringify({ granted: true, at: new Date().toISOString() }),
      );
    } catch {
      // localStorage unavailable — consent not persisted, banner may reappear
    }
    setShowing(false);
  };

  if (!showing) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-ink/10 p-4 sm:px-6 md:px-8 lg:max-w-3xl lg:mx-auto">
      <div className="flex flex-col sm:flex-row items-center gap-4 text-sm text-ink/80">
        <span>
          We use essential cookies to make this site work and Google Analytics
          to understand how it&apos;s used.{" "}
          <a href="/privacy" className="font-semibold text-royal hover:underline">
            Read our privacy policy
          </a>.
        </span>
        <Button onClick={accept} size="sm">
          Accept
        </Button>
      </div>
    </div>
  );
}