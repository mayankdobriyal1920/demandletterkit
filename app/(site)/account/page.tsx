import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { noindexMetadata } from "@/lib/metadata";
import { LicenseKeyEntry } from "@/components/license/LicenseKeyEntry";

export const metadata: Metadata = noindexMetadata("Your account");

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 sm:px-6 sm:py-20">
      <div className="glass-panel rounded-glass p-7 text-center sm:p-10">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-white/90 bg-[linear-gradient(155deg,var(--color-white),var(--color-mist))] text-royal shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
          <Lock aria-hidden="true" className="size-6" />
        </span>
        <h1 className="mt-5 text-2xl font-semibold text-navy">
          Accounts are not open yet
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink/70">
          The free generator works today without signing in, and drafts stay in
          your browser. Cloud case storage, reminders and purchase history will
          appear here once account security and billing are verified.
        </p>
        <div className="mt-8 flex justify-center">
          <Button href="/legal-letter-generator">Use the free generator</Button>
        </div>

        <LicenseKeyEntry className="mt-8" />
      </div>
    </div>
  );
}
