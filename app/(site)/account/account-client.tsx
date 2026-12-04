"use client";

import { CheckCircle2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLicense } from "@/hooks/useLicense";
import { LicenseKeyEntry } from "@/components/license/LicenseKeyEntry";
import { planDisplayName } from "@/lib/license";

/**
 * Adaptive account panel:
 * - Licensed  → "Your plan" header (green), license card, device/billing links
 * - Unlicensed→ honest "no accounts yet" note + key activation + purchase
 */
export function AccountClient() {
  const { isActive, plan, loading } = useLicense();
  const licensed = !loading && isActive && plan !== "free";

  return (
    <div className="glass-panel rounded-glass p-7 text-center sm:p-10">
      {licensed ? (
        <>
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-success/25 bg-success-soft text-success">
            <CheckCircle2 aria-hidden="true" className="size-6" />
          </span>
          <h1 className="mt-5 text-2xl font-semibold text-navy">Your plan is active</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink/70">
            {planDisplayName(plan)} is unlocked on this device. Manage your
            license below — activation, devices and key recovery.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button href="/activate" variant="outline">
              Manage devices
            </Button>
            <Button href="/legal-letter-generator">
              Use the generator
            </Button>
          </div>
        </>
      ) : (
        <>
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-white/90 bg-[linear-gradient(155deg,var(--color-white),var(--color-mist))] text-royal shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
            <Lock aria-hidden="true" className="size-6" />
          </span>
          <h1 className="mt-5 text-2xl font-semibold text-navy">
            Accounts are not open yet
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink/70">
            The free generator works today without signing in, and drafts stay
            in your browser. Cloud case storage, reminders and purchase history
            will appear here once account security and billing are verified.
          </p>
          <div className="mt-8 flex justify-center">
            <Button href="/legal-letter-generator">Use the free generator</Button>
          </div>
        </>
      )}

      <LicenseKeyEntry className="mt-8 text-left" />
    </div>
  );
}