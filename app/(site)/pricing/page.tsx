import type { Metadata } from "next";
import { Check, Minus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { PricingPlans } from "@/components/checkout/PricingPlans";
import { AdSenseAd } from "@/components/ads/adsense-ad";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Free legal letter creation and PDF export. Paid case kits add editable DOCX files, an evidence index and a timeline.",
  alternates: { canonical: "/pricing" },
};

const comparison = [
  { label: "Guided generator", free: true, kit: true, plus: true, business: true },
  { label: "Document Readiness Score", free: true, kit: true, plus: true, business: true },
  { label: "PDF / TXT / copy / print", free: true, kit: true, plus: true, business: true },
  { label: "Editable DOCX", free: false, kit: true, plus: true, business: true },
  { label: "Hosted case workspace", free: false, kit: false, plus: true, business: true },
  { label: "Reminders", free: false, kit: false, plus: true, business: true },
  { label: "Multiple cases", free: false, kit: false, plus: true, business: true },
  { label: "Team access", free: false, kit: false, plus: false, business: true },
];

function Cell({ value }: { value: boolean }) {
  return value ? (
    <>
      <Check aria-hidden="true" className="mx-auto size-4 text-royal" />
      <span className="sr-only">Included</span>
    </>
  ) : (
    <>
      <Minus aria-hidden="true" className="mx-auto size-4 text-ink/25" />
      <span className="sr-only">Not included</span>
    </>
  );
}

export default function PricingPage() {
  return (
    <>
      <PageHeader
        eyebrow="Pricing"
        title="Free letter creation. Paid convenience."
        description={
          <>
            The basic legal letter and its PDF export are free, without a
            watermark. Paid options exist to save time on documents, evidence
            and follow-up — not to unlock information you need to understand
            your situation.
          </>
        }
      >
        <Badge tone="warn">
          Launch pricing hypothesis — subject to change before billing is live
        </Badge>
      </PageHeader>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <PricingPlans />

        <div className="mx-auto max-w-[480px] mt-12">
          <p className="text-xs font-semibold text-ink/40 uppercase tracking-wider">
            Advertisement
          </p>
          <AdSenseAd priceId="3799865968" width={336} height={280} />
        </div>

        <div className="glass-soft mt-4 rounded-xl px-4 py-3 text-sm text-ink/65">
          <strong className="font-semibold text-navy">Mail &amp; Track</strong> —
          physical mailing is quoted separately from $19.99, based on page count
          and destination. Postage is never included in a subscription.
        </div>

        {/* Comparison */}
        <div className="glass-panel relative mt-12 overflow-x-auto rounded-glass p-2">
          <table className="w-full min-w-[36rem] border-collapse text-sm">
            <caption className="sr-only">
              Feature comparison across plans
            </caption>
            <thead>
              <tr className="border-b border-ink/10 text-left">
                <th scope="col" className="px-4 py-3 font-semibold text-navy">
                  Feature
                </th>
                {["Free", "Case Kit", "Case Plus", "Business"].map((plan) => (
                  <th
                    key={plan}
                    scope="col"
                    className="px-2 py-3 text-center text-xs font-semibold tracking-wide text-ink/60 uppercase"
                  >
                    {plan}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {comparison.map((row) => (
                <tr key={row.label} className="border-b border-ink/[0.07] last:border-0">
                  <th scope="row" className="px-4 py-3 text-left font-normal text-ink/80">
                    {row.label}
                  </th>
                  <td className="px-2 py-3 text-center">
                    <Cell value={row.free} />
                  </td>
                  <td className="px-2 py-3 text-center">
                    <Cell value={row.kit} />
                  </td>
                  <td className="px-2 py-3 text-center">
                    <Cell value={row.plus} />
                  </td>
                  <td className="px-2 py-3 text-center">
                    <Cell value={row.business} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {[
            {
              title: "No lifetime plans",
              body: "Storage and legal-content maintenance cost money every month, so there is no unlimited one-time deal.",
            },
            {
              title: "Case packs do not renew",
              body: "When a kit expires you keep downloading your documents during the disclosed grace period.",
            },
            {
              title: "Cancel in one place",
              body: "Subscriptions are self-service, with the renewal date visible in your account.",
            },
          ].map((item) => (
            <div key={item.title} className="glass-soft rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-navy">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink/65">
                {item.body}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-8 text-xs leading-relaxed text-ink/62">
          Prices shown are proposed launch prices in US dollars, before any
          applicable tax. Checkout is not enabled yet; no payment is collected
          from this site today.
        </p>
      </section>
    </>
  );
}
