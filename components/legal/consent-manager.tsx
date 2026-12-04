"use client";

import { useState } from "react";
import { CookieConsentBanner } from "./cookie-consent";
import { CookieSettingsButton } from "./cookie-consent";
import { ConsentSettings } from "./consent-settings";

/**
 * ConsentManager — single entry point for all consent-related UI.
 *
 * Renders:
 * - CookieConsentBanner: shown once per device (first visit or no consent stored)
 * - CookieSettingsButton: floating button shown after consent given, opens settings
 * - ConsentSettings: modal for changing consent preferences
 *
 * All share the same consent state stored in localStorage via lib/consent.ts.
 */
export function ConsentManager() {
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <>
      <CookieConsentBanner />
      <CookieSettingsButton onOpen={() => setSettingsOpen(true)} />
      <ConsentSettings isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
}