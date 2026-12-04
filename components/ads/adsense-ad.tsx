"use client";

import { useEffect, useState } from "react";
import { isAnalyticsConsentGranted } from "@/lib/consent";

/**
 * AdSense ad unit. Only renders when analytics consent is granted.
 * Place this component in public pages where ads are appropriate.
 * Avoid generator, checkout, account, and policy pages.
 *
 * @param adSlot - AdSense ad unit ID (from Google AdSense dashboard)
 * @param width - Ad width in pixels
 * @param height - Ad height in pixels
 */
export function AdSenseAd({
  adSlot,
  width = 300,
  height = 250,
}: {
  adSlot: string;
  width?: number;
  height?: number;
}) {
  const [loaded, setLoaded] = useState(false);

  // Only render ads if analytics consent is granted
  if (!isAnalyticsConsentGranted()) {
    return null;
  }

  useEffect(() => {
    // Request Paddle ad refresh when component mounts
    if (typeof window !== "undefined" && (window as any).adsbygoogle) {
      (window as any).adsbygoogle = (window as any).adsbygoogle || [];
      (window as any).adsbygoogle.push({});
    }
  }, []);

  return (
    <div
      style={{
        display: "block",
        width,
        height,
        margin: "1rem auto",
      }}
    >
      <ins
        className="adsbygoogle"
        style={{
          display: "block",
          width,
          height,
        }}
        data-ad-client="ca-pub-3366036914417048"
        data-ad-slot={adSlot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      ></ins>
    </div>
  );
}
