"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  isConsentGranted,
  setConsent,
  isAnalyticsConsentGranted,
  isMarketingConsentGranted,
} from "@/lib/consent";
import { X } from "lucide-react";

interface ConsentSettingsProps {
  onClose: () => void;
  isOpen: boolean;
}

const CATEGORIES: {
  key: "analytics" | "marketing";
  title: string;
  description: string;
  moreInfo: string;
}[] = [
  {
    key: "analytics",
    title: "Analytics",
    description:
      "Helps us understand how visitors use the site so we can improve it. No personal data is collected.",
    moreInfo:
      "Google Analytics (GA4) via Google Tag Manager. Collects anonymised page views, session duration, and device type. No names, addresses, or letter content.",
  },
  {
    key: "marketing",
    title: "Marketing & advertising",
    description:
      "Helps us show you relevant ads for LegalLetterHub on other websites.",
    moreInfo:
      "Google Ads (AdSense/Ads). May set advertising cookies to measure ad performance and show relevant ads across the web.",
  },
];

export function ConsentSettings({
  isOpen,
  onClose,
}: ConsentSettingsProps) {
  const [granted, setGranted] = useState({
    analytics: isAnalyticsConsentGranted(),
    marketing: isMarketingConsentGranted(),
  });

  const handleToggle = (key: "analytics" | "marketing") => {
    setGranted((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      setConsent(key, next[key]);
      return next;
    });
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="consent-settings-title"
    >
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="fixed top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-full max-w-md p-6 bg-white rounded-xl shadow-2xl border border-ink/20">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-navy" id="consent-settings-title">
              Manage cookie preferences
            </h2>
            <p className="mt-1 text-sm text-ink/60">
              Choose which categories you allow. Essential cookies are always
              on.
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            aria-label="Close"
          >
            <X className="size-5" />
          </Button>
        </div>

        <div className="space-y-4">
          {CATEGORIES.map((cat) => {
            const enabled = granted[cat.key];
            return (
              <div
                key={cat.key}
                className="flex items-center justify-between p-4 rounded-lg border border-ink/10 bg-white"
              >
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-navy">{cat.title}</h3>
                  <p className="text-xs text-ink/60 mt-1 leading-relaxed">
                    {cat.description}
                  </p>
                  <p className="mt-1 text-xs text-ink/50">
                    {cat.moreInfo}
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => handleToggle(cat.key)}
                  aria-pressed={enabled}
                  className={enabled
                    ? "bg-navy text-white"
                    : "bg-white border border-ink/10"
                  }
                >
                  {enabled ? "On" : "Off"}
                </Button>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>
            Save changes
          </Button>
        </div>
      </div>
    </div>
  );
}