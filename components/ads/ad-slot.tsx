"use client";

import { useEffect, useRef } from "react";

interface AdSlotProps {
  /** AdSense ad slot ID. Falls back to NEXT_PUBLIC_ADSENSE_SLOT_ID or the site default. */
  slot?: string;
  format?: "auto" | "rectangle" | "horizontal";
  className?: string;
}

const ADSENSE_CLIENT = "ca-pub-3366036914417048";
const DEFAULT_SLOT = process.env.NEXT_PUBLIC_ADSENSE_SLOT_ID ?? "9214687527";

/**
 * Responsive manual AdSense banner.
 *
 * The AdSense loader script is included site-wide in the root layout. This
 * component renders the ad unit and asks AdSense to fill it once mounted.
 */
export default function AdSlot({
  slot = DEFAULT_SLOT,
  format = "auto",
  className = "my-8",
}: AdSlotProps) {
  const pushed = useRef(false);

  useEffect(() => {
    if (pushed.current) return;
    try {
      // @ts-expect-error adsbygoogle is injected by the AdSense loader script
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushed.current = true;
    } catch {
      /* AdSense blocked or not loaded yet — fail silently. */
    }
  }, []);

  return (
    <div className={className} aria-label="Advertisement">
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
