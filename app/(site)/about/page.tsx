import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpenCheck, CircleSlash, HeartHandshake, Users } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { AdSenseAd } from "@/components/ads/adsense-ad";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Why LegalLetterHub exists, what it does and does not do, and how its content is researched and reviewed.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About"
        title="A better-organized letter, not a promise"
        description="Most people who need a legal letter have never written one. They have a folder of receipts, screenshots and dates, and no idea which parts matter."
      >
        <Badge tone="mist">Independent · United States</Badge>
      </PageHeader>

      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="glass-panel space-y-5 rounded-glass p-6 text-[0.9375rem] leading-relaxed text-ink/80 sm:p-9">
          <p>
            {site.name} is a document-preparation tool. It asks the questions a
            careful person would ask, keeps the answers in order, composes a
            letter from what you entered, and then checks whether anything
            important is missing.
          </p>
          <p>
            It does not decide whether you have a claim, does not tell you what
            the law requires in your state until that answer has been checked
            against official material and dated, and does not promise that
            anyone will pay you.
          </p>
        </div>

        <div className="mx-auto max-w-[480px] mt-12">
          <p className="text-xs font-semibold text-ink/40 uppercase tracking-wider">
            Advertisement
          </p>
          <AdSenseAd priceId="3799865968" width={336} height={280} />
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {[
            {
              icon: Users,
              title: "For people, not for filings",
              body: "Our readers include renters, freelancers, contractors, workers, vehicle owners and small businesses. The language assumes no legal training.",
            },
            {
              icon: BookOpenCheck,
              title: "Sources before statements",
              body: "Any state-specific rule must carry an official source, an effective date and a verification date before it appears.",
            },
            {
              icon: CircleSlash,
              title: "Explicit about limits",
              body: "If a situation needs a court form, a statutory notice or an attorney, the product says so rather than generating a substitute.",
            },
            {
              icon: HeartHandshake,
              title: "Free stays useful",
              body: "The free letter and PDF are the product, not a teaser. Paid features buy time and document convenience.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="glass rounded-glass p-5">
                <span className="inline-flex size-10 items-center justify-center rounded-xl border border-white/90 bg-[linear-gradient(155deg,var(--color-white),var(--color-mist))] text-royal shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
                  <Icon aria-hidden="true" className="size-4.5" />
                </span>
                <h2 className="mt-3 text-sm font-semibold text-navy">{item.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-ink/65">{item.body}</p>
              </div>
            );
          })}
        </div>

        <div className="glass-panel mt-6 rounded-glass p-6 sm:p-8">
          <h2 className="text-base font-semibold text-navy">
            How the content is produced
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink/70">
            Drafting, fact-checking and review are separate steps, and the
            reviewer is named on the page. Material that goes stale is either
            updated or marked as unverified — it is never left to look current.
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-sm">
            <Link className="font-semibold text-royal hover:underline" href="/editorial-policy">
              Editorial policy
            </Link>
            <Link className="font-semibold text-royal hover:underline" href="/legal-review-policy">
              Legal review policy
            </Link>
            <Link className="font-semibold text-royal hover:underline" href="/contact">
              Contact us
            </Link>
          </div>
        </div>

        <Link
          href="/legal-letter-generator"
          className="mt-10 inline-flex items-center gap-1.5 text-sm font-semibold text-royal hover:underline"
        >
          Try the generator
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </section>
    </>
  );
}
