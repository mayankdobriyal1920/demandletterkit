"use client";

import { useState } from "react";
import { Key, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/generator/form-controls";
import { activateLicenseKey, deactivateLicense, useLicense } from "@/hooks/useLicense";
import { CheckoutButton } from "@/components/checkout/CheckoutButton";
import { cn } from "@/lib/utils";
import type { PlanTier } from "@/lib/license";

interface LicenseKeyEntryProps {
  /** Called when license activation succeeds */
  onSuccess?: (plan: PlanTier) => void;
  /** Called when license is deactivated */
  onDeactivate?: () => void;
  /** Show compact inline version */
  compact?: boolean;
  /** Additional CSS classes */
  className?: string;
}

export function LicenseKeyEntry({ onSuccess, onDeactivate, compact = false, className }: LicenseKeyEntryProps) {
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

    const result = await activateLicenseKey(key.trim().toUpperCase());
    const { success, reason } = result;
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
    onDeactivate?.();
  };

  const formatExpiry = (dateStr: string | null) => {
    if (!dateStr) return null;
    try {
      return new Date(dateStr).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
    } catch {
      return dateStr;
    }
  };

  const planLabel = (p: PlanTier) => {
    switch (p) {
      case "case-kit":
        return "Premium Case Kit";
      case "case-plus":
        return "Case Plus";
      case "business-pro":
        return "Business Pro";
      default:
        return "Free";
    }
  };

  if (isActive && compact) {
    return (
      <div className={cn("flex items-center gap-3 rounded-xl border border-success/30 bg-success-soft px-4 py-3", className)}>
        <CheckCircle2 aria-hidden="true" className="size-5 text-success" />
        <div className="flex-1 min-w-0">
          <p className="flex items-center gap-2 text-sm font-semibold text-success">
            Pro user
            <span className="rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success/90">
              {planLabel(plan)}
            </span>
          </p>
          <p className="text-xs text-ink/55">
            Expires {formatExpiry(expiresAt) || "—"}
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={handleDeactivate}>
          Remove
        </Button>
      </div>
    );
  }

  if (isActive) {
    return (
      <div className={cn("rounded-xl border border-success/30 bg-success-soft p-5", className)}>
        <div className="flex items-start gap-3">
          <div className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl border border-success/25 bg-white/70 text-success">
            <CheckCircle2 aria-hidden="true" className="size-6" />
          </div>
          <div className="flex-1">
            <p className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-success px-3 py-1 text-xs font-bold text-white">
                <CheckCircle2 aria-hidden="true" className="size-3.5" />
                Pro user
              </span>
              <span className="text-sm font-medium text-success/90">{planLabel(plan)}</span>
            </p>
            <h3 className="mt-2 text-lg font-semibold text-navy">License active</h3>
            <p className="mt-1 text-sm text-ink/65">
              Expires <span className="font-mono">{formatExpiry(expiresAt) || "—"}</span>
            </p>
            {reason && <p className="mt-1 text-xs text-gold-deep">{reason}</p>}
          </div>
          <Button variant="ghost" size="sm" onClick={handleDeactivate}>
            Remove license
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleActivate} className={cn("space-y-4", className)}>
      <div className="flex items-start gap-3">
        <div className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl border border-ink/10 bg-white/60 text-ink/45">
          <Key aria-hidden="true" className="size-5" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-navy">Enter license key</h3>
          <p className="mt-1 text-sm text-ink/60">
            Paste your license key (format: LLH-XXXXX-XXXXX-XXXXX-XXXXX) to unlock paid features.
          </p>
        </div>
      </div>

      <Field
        id="license-key"
        label="License key"
        required
        error={error ?? undefined}
      >
        <input
          type="text"
          value={key}
          onChange={(e) => setKey(e.target.value.toUpperCase())}
          placeholder="LLH-XXXXX-XXXXX-XXXXX-XXXXX"
          className="font-mono tracking-wider"
          disabled={activating}
          autoComplete="off"
        />
      </Field>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-gold/30 bg-gold/10 px-3 py-2 text-sm text-gold-deep">
          <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-royal/30 bg-mist/40 px-3 py-2 text-sm text-royal">
          <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
          {success}
        </div>
      )}

      <Button type="submit" disabled={activating || !key.trim()} className="w-full">
        {activating ? (
          <>
            <Loader2 aria-hidden="true" className="size-4 animate-spin" />
            Verifying…
          </>
        ) : (
          "Activate license"
        )}
      </Button>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-ink/10" />
        </div>
        <div className="relative flex justify-center text-xs uppercase tracking-wider text-ink/40">
          <span className="bg-transparent px-4">Or purchase a plan</span>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <CheckoutButton plan="case-kit" label="Case Kit — $9.99" />
        <CheckoutButton plan="case-plus" label="Case Plus — $19.99" />
      </div>
      <CheckoutButton plan="business-pro" label="Business Pro — $19.99/mo" className="sm:max-w-[300px] mx-auto" />

      <p className="text-center text-xs text-ink/50">
        Purchased a plan? Your license key was emailed to you.{" "}
        <a href="/contact" className="font-semibold text-royal hover:underline">
          Contact support
        </a>
        if you need help.
      </p>
    </form>
  );
}