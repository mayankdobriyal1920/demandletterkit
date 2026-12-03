"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CheckoutButton } from "@/components/checkout/CheckoutButton";

const freeFeatures = [
  "Full guided generator, no account",
  "Editable preview with live letter",
  "Document Readiness Score",
  "PDF, TXT, copy and print — no watermark",
  "Evidence checklist",
];

const kitFeatures = [
  "Everything in Free",
  "Editable DOCX for Word and Google Docs",
  "Enhanced evidence index and timeline",
  "Follow-up letter templates",
  "Five exports across 90 days",
];

const plusFeatures = [
  "Everything in the Premium Case Kit",
  "90-day hosted case workspace",
  "Deadline reminders you control",
  "Document version history",
  "Up to 20 exports",
];

const businessFeatures = [
  "25 active cases per seat",
  "50 document exports per month",
  "Reusable sender and client profiles",
  "Invoice dashboard with aging buckets",
  "Team roles and shared workspace",
];

function FeatureList({ features }: { features: string[] }) {
  return (
    <ul className="mt-5 space-y-2.5 text-sm text-ink/75">
      {features.map((feature) => (
        <li key={feature} className="flex gap-2">
          <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-royal" />
          {feature}
        </li>
      ))}
    </ul>
  );
}

/**
 * Plan cards with ONE shared discount code field.
 * Compact CheckoutButtons carry no duplicate plan info — the card
 * already shows the plan name, price and features.
 */
export function PricingPlans() {
  const [discountCode, setDiscountCode] = useState("");
  const trimmedCode = discountCode.trim();

  return (
    <div>
      {/* Shared discount code — applies to whichever plan you purchase */}
      <div className="glass-soft mb-4 rounded-xl px-4 py-3">
        <label
          htmlFor="shared-discount-code"
          className="text-sm font-medium text-navy"
        >
          Discount code{" "}
          <span className="font-normal text-ink/55">(optional — applies to any paid plan)</span>
        </label>
        <div className="mt-2 flex max-w-md items-center gap-2">
          <input
            id="shared-discount-code"
            type="text"
            value={discountCode}
            onChange={(e) => setDiscountCode(e.target.value)}
            placeholder="e.g. TEST100"
            autoComplete="off"
            className="min-w-0 flex-1 rounded-lg border border-ink/15 bg-white px-3 py-2 text-sm text-navy placeholder:text-ink/40 focus:border-royal focus:outline-none focus:ring-2 focus:ring-royal/20"
          />
          {discountCode && (
            <Button variant="ghost" size="sm" onClick={() => setDiscountCode("")}>
              Clear
            </Button>
          )}
        </div>
        <p className="mt-1.5 text-xs text-ink/55" role="status">
          {trimmedCode
            ? `Code "${trimmedCode}" will be applied at checkout.`
            : "Enter a code to apply it to your purchase."}
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        {/* Free */}
        <div className="glass-panel relative flex flex-col overflow-hidden rounded-glass p-6 ring-1 ring-royal/20">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-16 size-48 rounded-full bg-[radial-gradient(circle,rgba(39,120,203,0.28),transparent_70%)] blur-md"
          />
          <h2 className="relative text-sm font-semibold tracking-[0.1em] text-royal uppercase">
            Free
          </h2>
          <p className="relative mt-3 text-3xl font-semibold text-navy">$0</p>
          <p className="relative mt-1 text-sm text-ink/60">No account, no card.</p>
          <FeatureList features={freeFeatures} />
          <div className="relative mt-auto pt-6">
            <Button href="/legal-letter-generator" className="w-full">
              Start free
            </Button>
          </div>
        </div>

        {/* Premium Case Kit */}
        <div className="glass flex flex-col rounded-glass p-6">
          <h2 className="text-sm font-semibold tracking-[0.1em] text-royal uppercase">
            Premium Case Kit
          </h2>
          <p className="mt-3 text-3xl font-semibold text-navy">
            $9.99
            <span className="text-base font-medium text-ink/62"> once</span>
          </p>
          <p className="mt-1 text-sm text-ink/60">One case, 90 days.</p>
          <FeatureList features={kitFeatures} />
          <div className="mt-auto pt-6">
            <CheckoutButton plan="case-kit" compact discountCode={trimmedCode} />
          </div>
        </div>

        {/* Case Plus */}
        <div className="glass flex flex-col rounded-glass p-6">
          <h2 className="text-sm font-semibold tracking-[0.1em] text-royal uppercase">
            Case Plus
          </h2>
          <p className="mt-3 text-3xl font-semibold text-navy">
            $19.99
            <span className="text-base font-medium text-ink/62"> once</span>
          </p>
          <p className="mt-1 text-sm text-ink/60">One case, 90 days hosted.</p>
          <FeatureList features={plusFeatures} />
          <div className="mt-auto pt-6">
            <CheckoutButton plan="case-plus" compact discountCode={trimmedCode} />
          </div>
        </div>

        {/* Business Pro — monthly and annual share the discount field */}
        <div className="glass flex flex-col rounded-glass p-6">
          <h2 className="text-sm font-semibold tracking-[0.1em] text-royal uppercase">
            Business Pro
          </h2>
          <p className="mt-3 text-3xl font-semibold text-navy">
            $19.99
            <span className="text-base font-medium text-ink/62"> /month</span>
          </p>
          <p className="mt-1 text-sm text-ink/60">$199/year. Per seat.</p>
          <FeatureList features={businessFeatures} />
          <div className="mt-auto space-y-2 pt-6">
            <CheckoutButton plan="business-pro" compact label="Purchase monthly" discountCode={trimmedCode} />
            <CheckoutButton plan="business-pro-annual" compact outline label="Purchase annual — $199/yr" discountCode={trimmedCode} />
          </div>
        </div>
      </div>
    </div>
  );
}
