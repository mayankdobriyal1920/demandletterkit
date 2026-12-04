"use client";

import { useEffect, useRef } from "react";
import { isAnalyticsConsentGranted } from "@/lib/consent";

/**
 * GtagLoader — loads Google Tag Manager only after analytics consent is given.
 *
 * GTM is loaded client-side only after the user consents to analytics cookies.
 * Before consent, no GTM script is injected and no data is sent to Google.
 *
 * Once consent is given, the GTM container loads and the dataLayer is
 * initialised. Subsequent page navigations within the same session reuse the
 * already-loaded GTM container.
 */
export function GtagLoader() {
  const loaded = useRef(false);

  useEffect(() => {
    if (!isAnalyticsConsentGranted() || loaded.current) return;

    const gtmid = process.env.NEXT_PUBLIC_GTM_ID;
    if (!gtmid) return;

    // Load GTM script
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${gtmid}`;
    document.head.appendChild(script);

    // Initialise dataLayer
    const dataLayerScript = document.createElement("script");
    dataLayerScript.innerHTML = `
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', '${gtmid}');
    `;
    document.head.appendChild(dataLayerScript);

    loaded.current = true;
  }, []);

  return null;
}