"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Key,
  CheckCircle2,
  AlertCircle,
  Loader2,
  MailQuestion,
  MonitorSmartphone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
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
  const router = useRouter();
  const { isActive, plan, expiresAt, reason } = useLicense();
  const [key, setKey] = useState("");
  const [deviceName, setDeviceName] = useState("");
  const [activating, setActivating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [recoveryStatus, setRecoveryStatus] = useState<string | null>(null);
  const [recovering, setRecovering] = useState(false);

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setActivating(true);

    let deviceHash = localStorage.getItem("llh_device_hash");
    if (!deviceHash) {
      deviceHash = crypto.randomUUID();
      localStorage.setItem("llh_device_hash", deviceHash);
    }

    const result = await activateLicenseKey(key.trim().toUpperCase(), {
      deviceName: deviceName.trim() || "Unnamed device",
      deviceHash,
    });
    setActivating(false);

    if (result.success) {
      setSuccess("License activated successfully! Reloading…");
      setKey("");
      onSuccess?.(result.plan as PlanTier);
      // Reload so every hook on the page re-reads IndexedDB
      window.setTimeout(() => window.location.reload(), 900);
    } else {
      setError(result.reason || "Invalid license key. Please check and try again.");
    }
  };

  const handleDeactivate = async () => {
    await deactivateLicense();
    onDeactivate?.();
    // Reload so every hook on the page re-reads IndexedDB
    window.location.reload();
  };

  const handleRecover = async () => {
    if (!recoveryEmail.trim()) {
      setRecoveryStatus("Enter your purchase email.");
      return;
    }
    setRecovering(true);
    setRecoveryStatus(null);
    try {
      const res = await fetch("/api/v1/license/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: recoveryEmail.trim() }),
      });
      const data = await res.json();
      setRecoveryStatus(
        data.message ?? (res.ok ? "Check your inbox for the recovery link." : "Recovery request failed.")
      );
    } catch {
      setRecoveryStatus("Recovery request failed — try again.");
    } finally {
      setRecovering(false);
    }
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
      case "business-pro-annual":
        return "Business Pro";
      default:
        return "Free";
    }
  };

  // Active: green Pro card — no activation form, no buy buttons
  if (isActive && compact) {
    return (
      <div
        className={cn(
          "flex items-center gap-3 rounded-xl border border-success/30 bg-success-soft px-4 py-3 text-left",
          className,
        )}
      >
        <CheckCircle2 aria-hidden="true" className="size-5 shrink-0 text-success" />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-success">
            Pro user
            <span className="rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success/90">
              {planLabel(plan)}
            </span>
          </p>
          <p className="text-xs text-ink/55">
            Expires <span className="whitespace-nowrap">{formatExpiry(expiresAt) || "—"}</span>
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
      <div
        className={cn(
          "rounded-xl border border-success/30 bg-success-soft p-5 text-left sm:p-6",
          className,
        )}
      >
        {/* Header row: icon · badge/plan · action */}
        <div className="flex items-center gap-3">
          <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-success/25 bg-white/80 text-success">
            <CheckCircle2 aria-hidden="true" className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success px-2.5 py-1 text-xs font-bold text-white">
              <CheckCircle2 aria-hidden="true" className="size-3.5" />
              Pro user
            </span>
            <p className="mt-1 truncate text-sm font-medium text-success/90">
              {planLabel(plan)}
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={handleDeactivate} className="shrink-0">
            Remove license
          </Button>
        </div>

        {/* Detail grid */}
        <dl className="mt-5 space-y-2.5 border-t border-success/20 pt-4 text-sm">
          <div className="flex items-baseline justify-between gap-4">
            <dt className="shrink-0 text-ink/55">Status</dt>
            <dd className="text-right font-semibold text-success">License active</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="shrink-0 text-ink/55">Expires</dt>
            <dd className="text-right font-medium text-navy">
              <span className="whitespace-nowrap">{formatExpiry(expiresAt) || "—"}</span>
            </dd>
          </div>
          {reason && (
            <div className="flex items-baseline justify-between gap-4">
              <dt className="shrink-0 text-ink/55">Note</dt>
              <dd className="text-right text-xs text-gold-deep">{reason}</dd>
            </div>
          )}
          {deviceLink && (
            <div className="flex items-baseline justify-between gap-4">
              <dt className="shrink-0 text-ink/55">Devices</dt>
              <dd className="text-right">
                <a href="/activate" className="font-semibold text-royal hover:underline">
                  Manage on the activation page →
                </a>
              </dd>
            </div>
          )}
        </dl>
      </div>
    );
  }

  // Inactive: activation form + compact purchase buttons + key retrieval
  return (
    <div className={cn("space-y-6", className)}>
      <form onSubmit={handleActivate} className="space-y-4">
        <div className="flex items-start gap-3">
          <div className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl border border-ink/10 bg-white/60 text-ink/45">
            <Key aria-hidden="true" className="size-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-navy">Have a license key?</h3>
            <p className="mt-1 text-sm text-ink/60">
              Enter the key from your purchase email to unlock your plan.
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="license-key-input" className="text-sm font-medium text-navy">
              License key
            </label>
            <input
              id="license-key-input"
              type="text"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="LLH-XXXXX-XXXXX-XXXXX-XXXXX"
              autoComplete="off"
              className="mt-1 w-full rounded-lg border border-ink/15 bg-white px-3 py-2 font-mono text-sm tracking-wide text-navy placeholder:font-sans placeholder:tracking-normal placeholder:text-ink/40 focus:border-royal focus:outline-none focus:ring-2 focus:ring-royal/20"
            />
          </div>
          <div>
            <label htmlFor="device-name-input" className="text-sm font-medium text-navy">
              Device name
            </label>
            <input
              id="device-name-input"
              type="text"
              value={deviceName}
              onChange={(e) => setDeviceName(e.target.value)}
              placeholder="e.g. Maya's MacBook"
              className="mt-1 w-full rounded-lg border border-ink/15 bg-white px-3 py-2 text-sm text-navy placeholder:text-ink/40 focus:border-royal focus:outline-none focus:ring-2 focus:ring-royal/20"
            />
          </div>
        </div>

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

        {success && (
          <p className="flex items-center gap-2 rounded-xl border border-success/30 bg-success-soft px-3 py-2 text-sm text-success" role="status">
            <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
            {success}
          </p>
        )}
        {error && (
          <p className="flex items-center gap-2 rounded-xl border border-gold/30 bg-gold/10 px-3 py-2 text-sm text-gold-deep" role="alert">
            <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
            {error}
          </p>
        )}
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-ink/10" />
        </div>
        <div className="relative flex justify-center text-xs uppercase tracking-wider text-ink/40">
          <span className="bg-transparent px-4">Or purchase a plan</span>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <CheckoutButton plan="case-kit" compact label="Case Kit — $9.99" />
        <CheckoutButton plan="case-plus" compact label="Case Plus — $19.99" />
      </div>
      <CheckoutButton
        plan="business-pro"
        compact
        outline
        label="Business Pro — $19.99/mo"
        className="sm:max-w-[300px] mx-auto"
      />

      {/* Retrieve lost key — pooltechtools pattern */}
      <div className="rounded-xl border border-ink/10 bg-white/50 p-5">
        <div className="flex items-center gap-3">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/80 bg-white/70 text-ink/45">
            <MailQuestion aria-hidden="true" className="size-5" />
          </span>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-navy">Lost your license key?</h3>
            <p className="text-xs text-ink/55">
              Enter your purchase email — we&apos;ll send a recovery link that
              generates a fresh key.
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            type="email"
            value={recoveryEmail}
            onChange={(e) => setRecoveryEmail(e.target.value)}
            placeholder="you@example.com"
            aria-label="Purchase email"
            className="min-w-0 flex-1 rounded-lg border border-ink/15 bg-white px-3 py-2 text-sm text-navy placeholder:text-ink/40 focus:border-royal focus:outline-none focus:ring-2 focus:ring-royal/20"
          />
          <Button variant="outline" onClick={handleRecover} disabled={recovering} className="shrink-0">
            {recovering ? (
              <>
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                Sending…
              </>
            ) : (
              "Retrieve key"
            )}
          </Button>
        </div>
        {recoveryStatus && (
          <p role="status" className="mt-2 text-xs text-ink/70">
            {recoveryStatus}
          </p>
        )}
      </div>

      <p className="flex items-center justify-center gap-1.5 text-center text-xs text-ink/50">
        <MonitorSmartphone aria-hidden="true" className="size-3.5 shrink-0" />
        Manage your activated devices on the{" "}
        <a href="/activate" className="font-semibold text-royal hover:underline">
          activation page
        </a>
        .
      </p>
    </div>
  );
}