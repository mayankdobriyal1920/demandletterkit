import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ExternalLink,
  ShieldCheck,
  User,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import AdSlot from "@/components/ads/ad-slot";
import { Badge } from "@/components/ui/badge";
import { getGuide, publishedGuides } from "@/lib/guides/data";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return publishedGuides().map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};

  return {
    title: guide.title,
    description: guide.shortAnswer,
    alternates: { canonical: `/guides/${guide.slug}` },
  };
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

export default async function GuideRoute({ params }: Props) {
  const { slug } = await params;
  const guide = getGuide(slug);
  // Fail closed: unknown, draft or incomplete guides render 404.
  if (!guide) notFound();

  const others = publishedGuides().filter((candidate) => candidate.slug !== guide.slug).slice(0, 3);

  return (
    <>
      <PageHeader
        eyebrow="Guide"
        title={guide.title}
        description={guide.question}
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="mist">General information · not legal advice</Badge>
          <Badge tone="neutral">
            Reviewed {formatDate(guide.lastReviewed)}
          </Badge>
        </div>
      </PageHeader>

      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
        {/* Short answer */}
        <section className="glass-panel rounded-glass p-6">
          <h2 className="flex items-center gap-2 text-sm font-semibold tracking-wide text-royal uppercase">
            <BookOpen aria-hidden="true" className="size-4" />
            Short answer
          </h2>
          <p className="mt-3 text-base leading-relaxed text-ink/85">{guide.shortAnswer}</p>
          <p className="mt-3 text-sm text-ink/60">
            <User aria-hidden="true" className="mr-1.5 inline size-3.5" />
            Written for: {guide.whoFor}
          </p>
        </section>

        <AdSlot />

        {/* Steps */}
        <section className="mt-10">
          <h2 className="text-lg font-semibold text-navy">What to do, step by step</h2>
          <ol className="mt-4 space-y-3">
            {guide.steps.map((step, index) => (
              <li key={index} className="glass flex gap-3 rounded-glass p-4">
                <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-royal text-xs font-bold text-white">
                  {index + 1}
                </span>
                <p className="text-sm leading-relaxed text-ink/80">{step}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Fictional example */}
        <section className="mt-10 rounded-2xl border border-royal/20 bg-[linear-gradient(155deg,rgba(228,236,252,0.6),rgba(255,255,255,0.8))] p-5">
          <h2 className="text-sm font-semibold text-navy">Fictional example</h2>
          <p className="mt-1 text-xs font-medium tracking-wide text-ink/50 uppercase">
            {guide.example.intro}
          </p>
          <blockquote className="mt-3 border-l-2 border-royal/40 pl-4 text-sm leading-relaxed text-ink/80">
            {guide.example.body}
          </blockquote>
        </section>

        {/* Limits */}
        <section className="mt-10 rounded-2xl border border-gold/35 bg-[linear-gradient(155deg,rgba(255,251,240,0.95),rgba(245,162,27,0.10))] p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-amber-950">
            <AlertCircle aria-hidden="true" className="size-4" />
            What this guide does not cover
          </h2>
          <ul className="mt-3 space-y-2">
            {guide.limits.map((limit, index) => (
              <li key={index} className="flex gap-2.5 text-sm leading-relaxed text-amber-950/85">
                <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-gold-deep" />
                {limit}
              </li>
            ))}
          </ul>
        </section>

        {/* Sources */}
        <section className="mt-10">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-navy">
            <ShieldCheck aria-hidden="true" className="size-5 text-royal" />
            Official sources
          </h2>
          <ul className="mt-4 space-y-2">
            {guide.sources.map((source) => (
              <li key={source.url}>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass flex items-center justify-between gap-3 rounded-glass px-4 py-3 text-sm text-navy transition-colors hover:border-royal/30"
                >
                  {source.label}
                  <ExternalLink aria-hidden="true" className="size-4 shrink-0 text-ink/40" />
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* Review metadata */}
        <section className="glass-soft mt-10 rounded-xl px-4 py-3 text-xs leading-relaxed text-ink/55">
          <p>
            Author: {guide.author} · Editorial review: {guide.reviewer} · Last
            reviewed {formatDate(guide.lastReviewed)} · Next scheduled review{" "}
            {formatDate(guide.nextReview)}
          </p>
          <p className="mt-1">
            General information only — not legal advice. LegalLetterHub is not a
            law firm.
          </p>
        </section>

        {/* Related */}
        {others.length > 0 && (
          <section className="mt-10">
            <h2 className="text-lg font-semibold text-navy">Keep reading</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {others.map((other) => (
                <Link
                  key={other.slug}
                  href={`/guides/${other.slug}`}
                  className="glass group rounded-glass p-4 transition-colors hover:border-royal/30"
                >
                  <p className="text-sm font-semibold text-navy group-hover:text-royal">
                    {other.title}
                  </p>
                  <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-royal">
                    Read guide
                    <ArrowRight aria-hidden="true" className="size-3" />
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* CTA */}
        <section className="glass-panel mt-10 rounded-glass p-6 text-center">
          <h2 className="text-lg font-semibold text-navy">
            Turn this into a finished letter
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink/65">
            The generator keeps your facts in order, checks completeness and
            composes the letter around your own words.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link
              href="/legal-letter-generator"
              className="inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-deep"
            >
              Open the generator
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link
              href="/templates"
              className="inline-flex items-center gap-2 rounded-xl border border-ink/15 bg-white/60 px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:border-royal/40"
            >
              Browse templates
            </Link>
          </div>
        </section>

        <p className="mt-8">
          <Link
            href="/guides"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal hover:underline"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            All guides
          </Link>
        </p>
      </article>
    </>
  );
}