import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import AdSlot from "@/components/ads/ad-slot";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, ArrowRight, ShieldCheck, User } from "lucide-react";
import { getStateContent } from "@/lib/legal/state-content";
import { noindexMetadata } from "@/lib/metadata";
import { getJurisdiction } from "@/lib/jurisdictions";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

type Props = { params: Promise<{ state: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { state } = await params;
  const content = getStateContent(state);
  if (!content) return {};

  const jurisdiction = getJurisdiction(content.stateCode);
  return {
    title: `${jurisdiction?.name ?? content.stateCode} legal letter rules`,
    description: `State-specific demand letter rules for ${content.stateName}, published only after official-source verification.`,
    alternates: { canonical: `/demand-letters/${content.stateCode.toLowerCase()}` },
  };
}

// Fail-closed: only publish state pages that have verified content.
// In the launch build no state batch is verified, so this returns a single
// placeholder param that will 404 at request time. This satisfies the build
// requirement for at least one static param while keeping every real state
// unverified until legal counsel signs off.
export async function generateStaticParams() {
  return [{ state: "xx" }];
}

export default function StateRoute({ params }: Props) {
  return (
    <Suspense fallback={<StateFallback />}>
      <StateContent params={params} />
    </Suspense>
  );
}

async function StateContent({ params }: Props) {
  const { state } = await params;
  const content = getStateContent(state);
  // Fail closed: a state page renders only when it has verified content.
  if (!content) notFound();

  const jurisdiction = getJurisdiction(content.stateCode);

  return (
    <>
      <PageHeader
        eyebrow="State rules"
        title={`${content.stateName} demand letter rules`}
        description="State-specific deadlines, notice requirements and deposit rules, each traced to an official source."
      >
        <Badge tone="mist">State-specific rules · General information, not legal advice</Badge>
        <Badge tone="neutral">
          Reviewed {formatDate(content.rules[0]?.verified_date ?? "")}
        </Badge>
      </PageHeader>

      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
        <p className="mb-6 text-sm leading-relaxed text-ink/65">
          These rules come from official state sources. They change over time,
          and each rule below names its source, effective date and review date.
          This is general information, not legal advice — speak with a licensed
          attorney for your situation.
        </p>

        <ul className="space-y-6">
          {content.rules.map((rule) => (
            <li
              key={rule.rule_key}
              className="glass rounded-glass p-5 sm:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-navy">
                    {rule.summary}
                  </h3>
                  <p className="mt-1 text-xs text-ink/50 font-mono">
                    {rule.rule_key}
                  </p>
                </div>
                <Badge
                  tone="mist"
                  className="shrink-0"
                >
                  {formatDate(rule.verified_date ?? "")}
                </Badge>
              </div>

              <div className="mt-3 flex items-start gap-3 text-sm text-ink/65">
                <ShieldCheck aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-royal" />
                <span>
                  Source:{" "}
                  <a
                    href={rule.source}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="font-semibold text-royal hover:underline"
                  >
                    {rule.source}
                  </a>
                  {rule.citation ? (
                    <>
                      &nbsp;·&nbsp; {rule.citation}
                    </>
                  ) : null}
                </span>
              </div>

              {rule.effective_date && (
                <p className="mt-2 text-xs text-ink/50">
                  Effective date: {formatDate(rule.effective_date)}
                </p>
              )}
              {rule.exceptions.length > 0 && (
                <div className="mt-3 rounded-xl border border-gold/30 bg-gold/10 px-3 py-2">
                  <p className="text-xs font-semibold text-amber-950 uppercase tracking-wide mb-1">
                    Exceptions
                  </p>
                  <p className="text-sm text-amber-900">
                    {rule.exceptions.join(" ")}
                  </p>
                </div>
              )}
            </li>
          ))}
        </ul>

        <section className="mt-10 rounded-xl border border-ink/8 bg-white/45 px-4 py-3 text-xs leading-relaxed text-ink/55">
          <p>
            <User aria-hidden="true" className="mr-1.5 inline size-3.5" />
            Editorial review: {content.rules[0]?.reviewer} · Next scheduled
            review {formatDate(content.rules[0]?.next_review ?? "")}
          </p>
          <p className="mt-1">
            General information only — not legal advice. LegalLetterHub is not
            a law firm.
          </p>
        </section>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link
            href="/demand-letters/by-state"
            className="inline-flex items-center gap-2 rounded-xl border border-ink/15 bg-white/60 px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:border-royal/40"
          >
            Browse all states
          </Link>
          <Link
            href="/legal-letter-generator"
            className="inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-deep"
          >
            Open the generator
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>

        <AdSlot />
      </section>
    </>
  );
}

function StateFallback() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:py-16" aria-hidden="true">
      <div className="h-4 w-48 rounded bg-mist" />
      <div className="mt-4 h-6 w-3/4 rounded bg-mist" />
      <div className="mt-3 h-4 w-1/2 rounded bg-mist/70" />
    </div>
  );
}
