"use client";

import { useState } from "react";
import { Key, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CheckoutButton } from "@/components/checkout/CheckoutButton";
import { activateLicense, deactivateLicense, useLicense } from "@/hooks/useLicense";
import { cn } from "@/lib/utils";
import type { PlanTier } from "@/lib/license";

interface LicenseKeyEntryProps {
  /** Called when license activation succeeds */
  onSuccess?: (plan: PlanTier) => void;
  /** Called when license is deactivated */
  onDeactivate?: () => void;
  /** Show compact inline version */
  compact?: boolean;
  /** Hide the "Devices → activation page" row (used on /activate itself) */
  deviceLink?: boolean;
  /** Additional CSS classes */
  className?: string;
}

export function LicenseKeyEntry({
  onSuccess,
  onDeactivate,
  compact = false,
  deviceLink = true,
  className,
}: LicenseKeyEntryProps) {
  const { isActive, plan, expiresAt, reason } = useLicense();
  const [key, setKey] = useState("");
  const [activating, setActivating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setActivating(true);

    const { success, reason } = await activateLicense(key.trim().toUpperCase());
    setActivating(false);

    if (success) {
      setSuccess("License activated successfully!");
      setKey("");
      onSuccess?.(plan);
    } else {
      setError(reason || "Invalid license key. Please check and try again.");
    }
  };

  const handleDeactivate = async () => {
    await deactivateLicense();
    setKey("");
    setSuccess(null);
    onDeactivate?.();
  };

  return (
    <div className={cn("w-full", className)}>
      {isActive ? (
        <div className="glass-panel rounded-lg p-6">
          <div className="flex items-start gap-3">
            <div className="inline-flex size-12 items-center justify-center rounded-xl border border-success/25 bg-white/70 text-success">
              <CheckCircle2 aria-hidden="true" className="size-6" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-semibold text-navy">License active</h2>
              <p className="mt-1 text-sm text-ink/65">
                Expires <span className="font-mono">{expiresAt ?? "—"}</span>
              </p>
              {reason && <p className="mt-1 text-xs text-gold-deep">{reason}</p>}
            </div>
            <Button variant="ghost" size="sm" onClick={handleDeactivate}>
              Deactivate
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <div className="inline-flex size-12 items-center justify-center rounded-xl border border-ink/10 bg-white/70 text-ink/45">
                <Key aria-hidden="true" className="size-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold text-navy">Enter your license key</h3>
                <p className="mt-1 text-sm text-ink/60">
                  Paste the license key you received by email.
                </p>
              </div>
            </div>

            <form onSubmit={handleActivate} className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <label className="text-sm font-medium text-navy">License key</label>
                  <input
                    id="license-key-input"
                    type="text"
                    value={key}
                    onChange={(e) => setKey(e.target.value)}
                    placeholder="LLH-XXXX-XXXX-XXXX-XXXX"
                    className="min-w-0 flex-1 rounded-lg border border-ink/15 bg-white px-3 py-2 text-sm text-navy placeholder:text-ink/40 focus:border-royal focus:ring-2 focus:ring-royal/50 disabled:opacity-50"
                  />
                </div>
                <Button type="submit" variant="primary" className="w-full">
                  Activate license
                </Button>
              </div>
            </form>

            <div className="mt-6">
              <h3 className="text-sm font-semibold text-navy">License key entry points</h3>
              <p className="text-xs text-ink/60">
                Enter your license key to unlock premium features.
              </p>
              <div className="mt-2 flex gap-2">
                <CheckoutButton plan="case-kit" />
                <CheckoutButton plan="case-plus" />
                <CheckoutButton plan="business-pro" />
                <CheckoutButton plan="business-pro-annual" outline />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}