"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Key,
  CheckCircle2,
  Loader2,
  MonitorSmartphone,
  MailQuestion,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { activateLicenseKey, useLicense } from "@/hooks/useLicense";
import { LicenseKeyEntry } from "@/components/license/LicenseKeyEntry";
import { cn } from "@/lib/utils";

interface Device {
  activation_id: string;
  device_name: string;
  last_validated_at: string;
  status: string;
}

function Field({
  label,
  id,
  ...props
}: { label: string; id: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-navy">
        {label}
      </label>
      <input
        id={id}
        {...props}
        className="mt-1 w-full rounded-lg border border-ink/15 bg-white px-3 py-2 text-sm text-navy placeholder:text-ink/40 focus:border-royal focus:outline-none focus:ring-2 focus:ring-royal/20"
      />
    </div>
  );
}

export function ActivateClient() {
  const router = useRouter();
  const { isActive, plan: activePlan } = useLicense();
  const licensed = isActive && activePlan !== "free";

  const [licenseKey, setLicenseKey] = useState("");
  const [deviceName, setDeviceName] = useState("");
  const [status, setStatus] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [activating, setActivating] = useState(false);

  const [devices, setDevices] = useState<Device[] | null>(null);
  const [maxDevices, setMaxDevices] = useState<number | null>(null);
  const [loadingDevices, setLoadingDevices] = useState(false);

  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [recoveryStatus, setRecoveryStatus] = useState<string | null>(null);
  const [recovering, setRecovering] = useState(false);

  const [recoveredKeys, setRecoveredKeys] = useState<string[] | null>(null);

  const loadDevices = useCallback(async (key: string) => {
    if (!key.trim()) return;
    setLoadingDevices(true);
    try {
      const res = await fetch("/api/v1/license/devices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ licenseKey: key.trim().toUpperCase() }),
      });
      if (!res.ok) {
        setDevices(null);
        return;
      }
      const data = await res.json();
      setDevices(data.devices ?? []);
      setMaxDevices(data.maxActivations ?? null);
    } catch {
      setDevices(null);
    } finally {
      setLoadingDevices(false);
    }
  }, []);

  const handleActivate = async () => {
    if (!licenseKey.trim() || !deviceName.trim()) {
      setStatus({ kind: "err", text: "Enter your license key and a device name." });
      return;
    }
    setActivating(true);
    setStatus(null);
    try {
      let deviceHash = localStorage.getItem("llh_device_hash");
      if (!deviceHash) {
        deviceHash = crypto.randomUUID();
        localStorage.setItem("llh_device_hash", deviceHash);
      }
      const result = await activateLicenseKey(licenseKey, {
        deviceName: deviceName.trim(),
        deviceHash,
      });
      if (result.success) {
        setStatus({ kind: "ok", text: "Activated — your plan is unlocked. Redirecting…" });
        await loadDevices(licenseKey);
        window.setTimeout(() => {
          router.push("/account");
        }, 1500);
      } else {
        setStatus({ kind: "err", text: result.reason ?? "Activation failed." });
      }
    } catch {
      setStatus({ kind: "err", text: "Activation failed — try again." });
    } finally {
      setActivating(false);
    }
  };

  const handleDeactivateDevice = async (activationId: string, devName: string) => {
    if (!window.confirm(`Deactivate "${devName}"? Its slot frees up for a new device.`)) return;
    try {
      const res = await fetch("/api/v1/license/deactivate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ licenseKey: licenseKey.trim().toUpperCase(), activationId }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus({ kind: "ok", text: `Deactivated "${devName}".` });
        await loadDevices(licenseKey);
      } else {
        setStatus({ kind: "err", text: data?.error?.message ?? "Deactivation failed." });
      }
    } catch {
      setStatus({ kind: "err", text: "Deactivation failed — try again." });
    }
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

  // Recovery link: /activate?rt=<token> → rotate key, show fresh keys
  useEffect(() => {
    const rt = new URLSearchParams(window.location.search).get("rt");
    if (!rt) return;
    (async () => {
      setRecoveryStatus("Validating your recovery link…");
      try {
        const res = await fetch("/api/v1/license/recover/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: rt }),
        });
        const data = await res.json();
        if (res.ok && data.keys?.length) {
          setRecoveredKeys(data.keys);
          setRecoveryStatus(null);
          // Clean the token from the URL
          window.history.replaceState({}, "", "/activate");
        } else {
          setRecoveryStatus(data?.error?.message ?? "This recovery link is invalid or has expired.");
        }
      } catch {
        setRecoveryStatus("Could not validate the recovery link — try again.");
      }
    })();
  }, []);

  const devicesCard = (
    <div className="glass rounded-glass p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-navy">
          <MonitorSmartphone aria-hidden="true" className="size-4 text-royal" />
          Activated devices
          {maxDevices !== null && devices && (
            <span className="text-ink/55">
              ({devices.filter((d) => d.status === "active").length}/{maxDevices})
            </span>
          )}
        </h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => loadDevices(licenseKey)}
          disabled={loadingDevices || !licenseKey.trim()}
        >
          {loadingDevices ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : "Refresh"}
        </Button>
      </div>

      {licensed && (
        <div className="mt-4">
          <Field
            label="License key"
            id="devices-license-key"
            value={licenseKey}
            onChange={(e) => setLicenseKey(e.target.value)}
            placeholder="LLH-XXXXX-XXXXX-XXXXX-XXXXX"
            autoComplete="off"
          />
        </div>
      )}

      <div className="mt-4 space-y-2">
        {devices?.map((d) => (
          <div
            key={d.activation_id}
            className="flex items-center justify-between gap-3 rounded-lg border border-ink/10 bg-white/60 px-3 py-2.5"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-navy">{d.device_name}</p>
              <p className="text-xs text-ink/55">
                {d.status} · last active {new Date(d.last_validated_at).toLocaleDateString()}
              </p>
            </div>
            {d.status === "active" && (
              <button
                onClick={() => handleDeactivateDevice(d.activation_id, d.device_name)}
                className="shrink-0 text-xs font-semibold text-gold-deep hover:underline"
              >
                Deactivate
              </button>
            )}
          </div>
        ))}
        {devices && devices.length === 0 && (
          <EmptyState
            title="No devices activated for this key yet."
            className="mt-4"
          />
        )}
        {!devices && (
          <p className="text-sm text-ink/55">
            {licensed
              ? "Enter your license key above to view and manage its devices."
              : "Enter your key above, then load your devices."}
          </p>
        )}
      </div>
    </div>
  );

  // Licensed: the license card only — no activation form, no recovery card.
  // Device management stays available via the key-driven devices card.
  if (licensed) {
    return (
      <div className="space-y-6">
        <LicenseKeyEntry deviceLink={false} />
        {status && (
          <p
            role="status"
            className={cn(
              "rounded-xl px-3 py-2 text-sm",
              status.kind === "ok"
                ? "border border-success/30 bg-success-soft text-success"
                : "border border-gold/30 bg-gold/10 text-gold-deep",
            )}
          >
            {status.text}
          </p>
        )}
        {devicesCard}
        {recoveredKeys && (
          <div className="rounded-xl border border-success/30 bg-success-soft p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-success">
              <CheckCircle2 aria-hidden="true" className="size-4" />
              Your new license key{recoveredKeys.length > 1 ? "s" : ""}
            </h2>
            <p className="mt-1 text-xs text-ink/60">
              Your old key stopped working. Save the new key
              {recoveredKeys.length > 1 ? "s" : ""} and activate below.
            </p>
            <div className="mt-3 space-y-2">
              {recoveredKeys.map((k) => (
                <p
                  key={k}
                  className="rounded-lg bg-white px-3 py-2 font-mono text-sm tracking-wider text-navy"
                >
                  {k}
                </p>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Unlicensed: activation form + devices + recovery
  return (
    <div className="space-y-6">
      {/* Activation card */}
      <div className="glass rounded-glass p-6">
        <div className="flex items-center gap-3">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/80 bg-white/70 text-royal">
            <Key aria-hidden="true" className="size-5" />
          </span>
          <h2 className="text-sm font-semibold text-navy">Enter your license key</h2>
        </div>
        <div className="mt-4 space-y-4">
          <Field
            label="License key"
            id="license-key"
            value={licenseKey}
            onChange={(e) => setLicenseKey(e.target.value)}
            placeholder="LLH-XXXXX-XXXXX-XXXXX-XXXXX"
            autoComplete="off"
          />
          <Field
            label="Device name"
            id="device-name"
            value={deviceName}
            onChange={(e) => setDeviceName(e.target.value)}
            placeholder="e.g. Maya&apos;s MacBook"
          />
          <Button onClick={handleActivate} disabled={activating} className="w-full">
            {activating ? (
              <>
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                Activating…
              </>
            ) : (
              "Activate"
            )}
          </Button>
          {status && (
            <p
              role="status"
              className={cn("text-sm", status.kind === "ok" ? "text-success" : "text-gold-deep")}
            >
              {status.text}
            </p>
          )}
        </div>
      </div>

      {devicesCard}

      {recoveredKeys && (
        <div className="rounded-xl border border-success/30 bg-success-soft p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-success">
            <CheckCircle2 aria-hidden="true" className="size-4" />
            Your new license key{recoveredKeys.length > 1 ? "s" : ""}
          </h2>
          <p className="mt-1 text-xs text-ink/60">
            Your old key stopped working. Save the new key
            {recoveredKeys.length > 1 ? "s" : ""} and activate below.
          </p>
          <div className="mt-3 space-y-2">
            {recoveredKeys.map((k) => (
              <p
                key={k}
                className="rounded-lg bg-white px-3 py-2 font-mono text-sm tracking-wider text-navy"
              >
                {k}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Recovery card */}
      <div className="glass rounded-glass p-6">
        <div className="flex items-center gap-3">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/80 bg-white/70 text-ink/45">
            <MailQuestion aria-hidden="true" className="size-5" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-navy">Lost your license key?</h2>
            <p className="text-xs text-ink/55">
              Enter your purchase email — we&apos;ll send a recovery link that
              generates a fresh key.
            </p>
          </div>
        </div>
        <div className="mt-4 space-y-3">
          <Field
            label="Purchase email"
            id="recovery-email"
            type="email"
            value={recoveryEmail}
            onChange={(e) => setRecoveryEmail(e.target.value)}
            placeholder="you@example.com"
          />
          <Button variant="outline" onClick={handleRecover} disabled={recovering} className="w-full">
            {recovering ? (
              <>
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                Sending…
              </>
            ) : (
              "Send recovery link"
            )}
          </Button>
          {recoveryStatus && (
            <p role="status" className={cn("text-sm", recoveredKeys ? "text-success" : "text-ink/70")}>
              {recoveryStatus}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}