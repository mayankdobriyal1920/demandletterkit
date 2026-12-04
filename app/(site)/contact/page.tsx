import type { Metadata } from "next";
import { Mail, MessageSquareWarning, ShieldQuestion } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { AdSenseAd } from "@/components/ads/adsense-ad";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "How to reach LegalLetterHub for product, billing, privacy, accessibility or content-correction questions.",
  alternates: { canonical: "/contact" },
};

const reasons = [
  {
    icon: Mail,
    title: "Product or billing question",
    body: "Include the email you used at checkout. Never send card numbers, full policy numbers or Social Security numbers.",
  },
  {
    icon: MessageSquareWarning,
    title: "Something on this site is wrong",
    body: "Send the page URL and what you believe is incorrect. Content corrections are reviewed before republishing.",
  },
  {
    icon: ShieldQuestion,
    title: "Privacy or accessibility request",
    body: "Ask for a copy of your data, deletion, or an accessibility accommodation. We respond with a reference number.",
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Talk to a person"
        description="Support answers product questions. It cannot tell you whether you have a legal claim or what your state's law requires."
      />

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="glass-panel rounded-glass p-6 sm:p-8">
          <h2 className="text-sm font-semibold tracking-[0.1em] text-royal uppercase">
            Email
          </h2>
          <a
            href={`mailto:${site.supportEmail}`}
            className="mt-2 inline-block text-2xl font-semibold text-navy hover:underline"
          >
            {site.supportEmail}
          </a>
          <p className="mt-3 text-sm leading-relaxed text-ink/70">
            We aim to reply within two business days. Billing and privacy
            requests are tracked with a reference number. A web contact form
            will be added once spam protection and rate limiting are in place —
            until then, email is the reliable route.
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {reasons.map((reason) => {
            const Icon = reason.icon;
            return (
              <div key={reason.title} className="glass rounded-glass p-5">
                <span className="inline-flex size-10 items-center justify-center rounded-xl border border-white/90 bg-[linear-gradient(155deg,var(--color-white),var(--color-mist))] text-royal shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
                  <Icon aria-hidden="true" className="size-4.5" />
                </span>
                <h3 className="mt-3 text-sm font-semibold text-navy">
                  {reason.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink/65">
                  {reason.body}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-8 rounded-glass border border-gold/35 bg-[linear-gradient(155deg,rgba(255,251,240,0.92),rgba(245,162,27,0.10))] p-5 text-sm leading-relaxed text-amber-950 backdrop-blur-md">
          <strong className="font-semibold">We cannot provide legal advice.</strong>{" "}
          Support can explain how the product works and point you to official
          resources. It cannot review your facts, tell you whether to send a
          letter, or interpret a statute for your situation. For advice, consult
          a licensed attorney in your state.
        </div>
        <div className="mx-auto max-w-[480px] mt-12">
          <p className="text-xs font-semibold text-ink/40 uppercase tracking-wider">
            Advertisement
          </p>
          <AdSenseAd priceId="3799865968" width={336} height={280} />
        </div>
      </section>
    </>
  );
}
