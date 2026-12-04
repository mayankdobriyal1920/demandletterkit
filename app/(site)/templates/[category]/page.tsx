import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Check, TriangleAlert } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AdSenseAd } from "@/components/ads/adsense-ad";
import { availableCategories, getCategory } from "@/lib/categories";
import type { Category } from "@/lib/categories";
import { getGuide } from "@/lib/guides/data";
import { getTemplateContent } from "@/lib/templates/content";
import {
  relatedGuidesForTemplate,
  relatedTemplatesForTemplate,
} from "@/lib/templates/related";
import { TemplateActions } from "@/components/marketing/template-actions";

type Props = PageProps<"/templates/[category]">;

export function generateStaticParams() {
  return availableCategories.map((category) => ({ category: category.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category: slug } = await params;
  const category = getCategory(slug);
  if (!category) return {};

  return {
    title: `${category.name} letter template`,
    description: `${category.summary} Editable template with an information checklist and jurisdiction notes.`,
    alternates: { canonical: `/templates/${category.slug}` },
  };
}

export default function TemplateRoute({ params }: Props) {
  return (
    <Suspense fallback={<TemplateFallback />}>
      <TemplateContent params={params} />
    </Suspense>
  );
}

async function TemplateContent({ params }: Pick<Props, "params">) {
  const { category: slug } = await params;
  const category = getCategory(slug);
  if (!category || category.availability !== "available") notFound();
  // The publication gate: a template renders only when its content is complete.
  const content = getTemplateContent(slug);
  if (!content) notFound();

  return <TemplateView category={category} content={content} />;
}

function TemplateView({
  category,
  content,
}: {
  category: Category;
  content: NonNullable<ReturnType<typeof getTemplateContent>>;
}) {
  const items = content.requiredInfoChecklist;

  return (
    <>
      <PageHeader
        eyebrow="Template"
        title={`${category.name} letter`}
        description={category.summary}
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="mist">Free PDF · TXT · print</Badge>
          <Badge tone="gold">Editable DOCX with a case kit</Badge>
        </div>
      </PageHeader>
      {category.slug === "contractor-dispute" ? (
        <div className="mx-auto mt-8 max-w-6xl px-4 sm:px-6">
          <div
            role="note"
            className="rounded-2xl border border-gold/35 bg-gold/10 p-4 text-sm leading-relaxed text-ink/75"
          >
            Construction and licensing requirements vary by state and project.
            This general template does not determine whether work is legally
            defective or replace a required notice.
          </div>
        </div>
      ) : null}
      <div className="mx-auto max-w-[480px] mt-12">
        <p className="text-xs font-semibold text-ink/40 uppercase tracking-wider">
          Advertisement
        </p>
        <AdSenseAd adSlot="3799865968" width={336} height={280} />
      </div>

      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_20rem] lg:gap-8">
        <div className="glass-panel space-y-8 rounded-glass p-6 sm:p-8">
          <div>
            <h2 className="text-lg font-semibold text-navy">Before you write</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink/70">
              {category.whoMayFindItUseful} Collect these details first — the
              generator asks for them in this order.
            </p>
            <ul className="mt-4 space-y-2.5">
              {items.map((item) => (
                <li key={item} className="flex gap-2.5 text-sm text-ink/80">
                  <Check
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-royal"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-gold/35 bg-[linear-gradient(155deg,rgba(255,251,240,0.95),rgba(245,162,27,0.10))] p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-amber-950">
              <TriangleAlert aria-hidden="true" className="size-4" />
              When this may not be the right document
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-amber-950/85">
              A legal letter is not a court form, a statutory notice, or a
              substitute for an attorney. If a statute or local rule requires a
              specific notice, deadline or form, use that instead — and consider
              speaking with a licensed attorney in your state.
            </p>
            <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-amber-950/85">
              {content.whenNotAppropriate.map((note) => (
                <li key={note} className="flex gap-2">
                  <span aria-hidden="true">•</span>
                  {note}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-navy">
              Editable sample letter
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink/70">
              A starting skeleton with obvious placeholders. Replace every
              bracketed entry with your own facts — nothing here is verified or
              filled in for you.
            </p>
            <pre className="mt-4 overflow-x-auto rounded-2xl border border-ink/10 bg-white/70 p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-ink/80">
              {content.sampleLetter}
            </pre>
            <p className="mt-3 text-xs text-ink/55">
              Reviewed {content.lastReviewed} · Version {content.version} ·
              Author: {content.author} · Reviewer: {content.reviewer}
            </p>
            <TemplateActions
              categorySlug={category.slug}
              content={content}
            />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-navy">
              Start from the generated flow
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink/70">
              The template is a starting point, not a fill-in-the-blank legal
              document. The generator keeps your facts in order, checks for
              missing pieces and composes the letter around your own words.
            </p>
            <div className="mt-4">
              <Button
                href={`/legal-letter-generator?category=${category.slug}`}
                className="mt-4"
              >
                Open this template in the generator
                <ArrowRight aria-hidden="true" className="size-4" />
              </Button>
            </div>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="glass rounded-glass p-5">
            <h2 className="text-sm font-semibold text-navy">Jurisdiction note</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink/70">
              Rules differ by state. We publish state-specific guidance only
              after it has been checked against official sources and dated. Until
              then, this page links to general information only.
            </p>
            <Link
              href="/demand-letters/by-state"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-royal hover:underline"
            >
              Browse by state
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>

          <div className="glass-soft rounded-glass p-5">
            <h2 className="text-sm font-semibold text-navy">Sending it</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink/70">
              Keep a copy, note the date you sent it, and use a delivery method
              you can document. Delivery is not proof that a recipient accepted
              your letter.
            </p>
          </div>

          <div className="glass rounded-glass p-5">
            <h2 className="text-sm font-semibold text-navy">Related</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink/70">
              Explore nearby guidance and templates — nothing here is legal
              advice, and none of it predicts an outcome.
            </p>
            <ul className="mt-3 space-y-2">
              {relatedGuidesForTemplate(category.slug).map((guideSlug) => {
                const guide = getGuide(guideSlug);
                if (!guide) return null;
                return (
                  <li key={guideSlug}>
                    <Link
                      href={`/guides/${guide.slug}`}
                      className="text-sm font-semibold text-royal hover:underline"
                    >
                      {guide.title}
                    </Link>
                  </li>
                );
              })}
              {relatedTemplatesForTemplate(category.slug).map(
                (templateSlug) => {
                  const relatedCategory = getCategory(templateSlug);
                  if (!relatedCategory) return null;
                  return (
                    <li key={templateSlug}>
                      <Link
                        href={`/templates/${templateSlug}`}
                        className="text-sm font-semibold text-royal hover:underline"
                      >
                        {relatedCategory.name}
                      </Link>
                    </li>
                  );
                },
              )}
              {(relatedGuidesForTemplate(category.slug).length === 0 &&
                relatedTemplatesForTemplate(category.slug).length === 0) && (
                <li className="text-xs text-ink/50">
                  No related guides or templates yet.
                </li>
              )}
            </ul>
          </div>
        </aside>
      </section>
    </>
  );
}

function TemplateFallback() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6" aria-hidden="true">
      <div className="h-4 w-24 rounded bg-mist" />
      <div className="mt-4 h-8 w-2/3 rounded bg-mist" />
      <div className="mt-3 h-4 w-1/2 rounded bg-mist/70" />
    </div>
  );
}
