import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CategoryGrid } from "@/components/marketing/category-grid";
import AdSlot from "@/components/ads/ad-slot";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { availableCategories, categories } from "@/lib/categories";

export const metadata: Metadata = {
  title: "Legal letter templates",
  description:
    "Editable legal letter templates by category, with the required information checklist and jurisdiction notes.",
  alternates: { canonical: "/templates" },
};

export default function TemplatesPage() {
  const pending = categories.length - availableCategories.length;

  return (
    <>
      <PageHeader
        eyebrow="Templates"
        title="Legal letter templates, written from scratch"
        description={
          <>
            Every template states who it is for, when it may not fit, and what
            to gather before you write. Placeholders are obvious and the sample
            facts are fictional.
          </>
        }
      >
        <div className="flex flex-wrap gap-2">
          <Badge tone="navy">{availableCategories.length} templates live</Badge>
          {pending > 0 ? (
            <Badge tone="neutral">{pending} in development</Badge>
          ) : null}
          <Badge tone="gold">State notes require verification</Badge>
        </div>
      </PageHeader>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <CategoryGrid />

        <AdSlot />

        <div className="glass-panel mt-12 rounded-glass p-6 sm:p-8">
          <h2 className="text-base font-semibold text-navy">
            How we decide what to publish
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink/70">
            A template is published only when its question flow, evidence
            checklist, sample letter and export mapping are complete and
            reviewed. Publishing a blank page with a state name in the title
            would be worse than publishing nothing, so a category stays visibly
            unavailable until it works end to end.
          </p>
          <Link
            href="/legal-letter-generator"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-royal hover:underline"
          >
            Open the generator
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
