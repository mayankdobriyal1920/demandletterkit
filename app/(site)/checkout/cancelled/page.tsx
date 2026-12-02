import type { Metadata } from "next";
import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { noindexMetadata } from "@/lib/metadata";

export const metadata: Metadata = noindexMetadata("Checkout cancelled");

export default function CheckoutCancelledPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 sm:px-6 sm:py-20">
      <div className="glass-panel rounded-glass p-7 text-center sm:p-10">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-white/90 bg-[linear-gradient(155deg,var(--color-white),var(--color-mist))] text-ink/62 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
          <Info aria-hidden="true" className="size-6" />
        </span>
        <h1 className="mt-5 text-2xl font-semibold text-navy">
          Checkout was cancelled
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink/70">
          You were not charged. Your draft is still saved in this browser, and the
          free PDF export is always available.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button href="/demand-letter-generator">Back to your letter</Button>
          <Button href="/pricing" variant="outline">
            Compare plans
          </Button>
        </div>
      </div>
    </div>
  );
}
