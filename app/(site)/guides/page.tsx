import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import AdSlot from "@/components/ads/ad-slot";
import { Badge } from "@/components/ui/badge";
import { publishedGuides } from "@/lib/guides/data";

export const metadata: Metadata = {
  title: "Guides — writing legal letters that get read",
  description:
    "Plain-English guides on demand letters: what to include, deadlines, evidence, proof of sending, deposits, invoices, refunds and follow-up. General information, not legal advice.",
  alternates: { canonical: "/guides" },
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

export default function GuidesPage() {
  const guides = publishedGuides();

  return (
    <>
      <PageHeader
        eyebrow="Guides"
        title="Plain-English guidance, written and reviewed by people"
        description="Each guide answers one specific question, names its limits, links official sources, and shows when it was last reviewed."
      >
        <Badge tone="mist">{guides.length} guides · General information, not legal advice</Badge>
      </PageHeader>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid gap-4 sm:grid-cols-2">
          {guides.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              className="glass group flex flex-col rounded-glass p-5 transition-colors hover:border-royal/30"
            >
              <h2 className="text-base font-semibold text-navy group-hover:text-royal">
                {guide.title}
              </h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-ink/65">
                {guide.shortAnswer}
              </p>
              <p className="mt-3 flex items-center justify-between text-xs text-ink/50">
                <span className="inline-flex items-center gap-1">
                  <Clock aria-hidden="true" className="size-3" />
                  Reviewed {formatDate(guide.lastReviewed)}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-royal">
                  Read
                  <ArrowRight aria-hidden="true" className="size-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </p>
            </Link>
          ))}
        </div>

        <AdSlot />

        <p className="glass-soft mt-8 rounded-xl px-4 py-3 text-sm leading-relaxed text-ink/65">
          LegalLetterHub provides document-preparation assistance and general
          legal information. It is not a law firm and these guides are not
          legal advice. For advice about your specific situation, speak with a
          licensed attorney.
        </p>
      </section>
    </>
  );
}