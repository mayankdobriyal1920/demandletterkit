import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  FileText,
  Lock,
  Scale,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { CategoryGrid } from "@/components/marketing/category-grid";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { availableCategories } from "@/lib/categories";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "DemandLetterKit — Prepare a clearer demand letter",
  description: site.description,
  alternates: { canonical: "/" },
};

const stages = [
  {
    title: "Choose your situation",
    body: "Pick a category, or answer a few triage questions if you are not sure which letter fits.",
  },
  {
    title: "Add the parties and jurisdiction",
    body: "Your state, the sender, the recipient. You always see exactly what will appear in the letter.",
  },
  {
    title: "Set out the facts",
    body: "Dates, amounts, timeline, what you already asked for. Category-specific questions, no legalese.",
  },
  {
    title: "Review and strengthen",
    body: "Read the draft, fix gaps the checklist flags, and choose a neutral, professional or firm tone.",
  },
  {
    title: "Export and send",
    body: "Free PDF, TXT, copy or print. Edit in Word with a paid case kit when you need it.",
  },
];

const supports = [
  {
    icon: FileText,
    title: "A draft with your own words",
    body: "Facts are never silently rewritten. The letter is composed from what you entered, and every field stays editable.",
  },
  {
    icon: ShieldCheck,
    title: "A readiness check, not a scoreboard",
    body: "The Document Readiness Score measures completeness — parties, dates, amounts, evidence — and never predicts legal success.",
  },
  {
    icon: Scale,
    title: "Official sources, tracked",
    body: "State guidance appears only after it is checked against official material, with a verification date you can inspect.",
  },
  {
    icon: Lock,
    title: "Private by default",
    body: "Drafts are stored in your browser. Dispute details never go into analytics, logs or advertising pixels.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* ---------------------------------------------------------------- Hero */}
      <section className="relative overflow-hidden border-b border-mist/70">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_36rem_at_78%_-10%,#E4ECFC_0%,transparent_60%),radial-gradient(38rem_26rem_at_-4%_8%,#FDF3DE_0%,transparent_58%)]"
        />
        <div className="relative mx-auto grid max-w-6xl gap-12 px-4 pt-14 pb-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pt-20 lg:pb-24">
          <div className="max-w-xl">
            <Badge tone="mist" className="mb-5">
              <Sparkles aria-hidden="true" className="size-3.5" />
              Free to start · no account needed
            </Badge>

            <h1 className="text-4xl leading-[1.08] font-semibold text-navy sm:text-5xl lg:text-[3.4rem]">
              Prepare a clearer,
              <span className="relative whitespace-nowrap">
                {" "}better-organized{" "}
              </span>
              demand letter.
            </h1>

            <p className="mt-5 text-lg leading-relaxed text-ink/75">
              Answer guided questions, see the letter build as you type, and
              catch the gaps before you send. Free PDF export, no watermark,
              no upsell wall.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button href="/demand-letter-generator" size="lg">
                Create a demand letter
                <ArrowRight aria-hidden="true" className="size-4" />
              </Button>
              <Button href="/templates" variant="outline" size="lg">
                Browse templates
              </Button>
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink/65">
              {[
                "Free PDF, TXT, copy and print",
                `${availableCategories.length} categories live today`,
                "Not legal advice",
              ].map((item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <Check aria-hidden="true" className="size-4 text-royal" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Document preview mock — sample facts are fictional. */}
          <div className="relative">
            <div className="absolute -inset-4 rounded-[1.6rem] bg-gradient-to-br from-white/70 via-white/20 to-transparent blur-xl" />
            <figure className="relative rounded-[1.15rem] border border-mist-deep/60 bg-white p-2 shadow-lift">
              <div className="flex items-center justify-between px-3 py-2">
                <span className="text-[0.6875rem] font-semibold tracking-[0.14em] text-ink/40 uppercase">
                  Letter preview
                </span>
                <span className="rounded-full bg-mist px-2 py-0.5 text-[0.6875rem] font-semibold text-royal">
                  Live
                </span>
              </div>

              <div className="rounded-xl bg-white px-5 pt-5 pb-6 ring-1 ring-mist/80 sm:px-6">
                <p className="text-[0.6875rem] text-ink/45">
                  March 4, 2026
                </p>
                <p className="mt-3 text-sm font-semibold text-navy">
                  Re: Request for return of security deposit — 1420 Maple Ave,
                  Unit 4
                </p>
                <div className="mt-3 space-y-2" aria-hidden="true">
                  <span className="block h-2 w-[92%] rounded-full bg-mist" />
                  <span className="block h-2 w-[86%] rounded-full bg-mist" />
                  <span className="block h-2 w-[64%] rounded-full bg-mist" />
                </div>

                <div className="mt-5 rounded-lg border border-mist bg-paper p-3.5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-semibold text-navy">
                      Document readiness
                    </span>
                    <span className="font-mono text-xs font-semibold text-royal">
                      82 / 100
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-mist">
                    <div className="h-full w-[82%] rounded-full bg-gradient-to-r from-royal to-blue" />
                  </div>
                  <p className="mt-2 text-[0.6875rem] leading-relaxed text-ink/55">
                    3 items to review: deposit receipt, move-out photos, prior
                    request date.
                  </p>
                </div>
              </div>

              <figcaption className="px-3 py-2.5 text-[0.6875rem] text-ink/40">
                Example document. Names, dates and amounts are fictional.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ Categories */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold text-navy sm:text-3xl">
              Start with your situation
            </h2>
            <p className="mt-2 text-ink/70">
              Each live category has its own questions, evidence checklist and
              letter logic. We publish a category only when its flow is
              complete.
            </p>
          </div>
          <Link
            href="/demand-letter-generator"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-royal hover:underline"
          >
            See all categories
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>

        <CategoryGrid className="mt-8" />
      </section>

      {/* -------------------------------------------------------------- Workflow */}
      <section className="border-y border-mist/70 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <h2 className="max-w-2xl text-2xl font-semibold text-navy sm:text-3xl">
            Five stages, one draft that saves itself
          </h2>
          <p className="mt-2 max-w-2xl text-ink/70">
            Come back to a letter on any device and any screen size. Your work
            stays in your browser until you choose otherwise.
          </p>

          <ol className="mt-10 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-5">
            {stages.map((stage, index) => (
              <li key={stage.title} className="relative">
                <span className="flex size-8 items-center justify-center rounded-full bg-navy font-mono text-xs font-semibold text-white">
                  {index + 1}
                </span>
                <h3 className="mt-3 text-sm font-semibold text-navy">
                  {stage.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink/65">
                  {stage.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ------------------------------------------------------------- Principles */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <h2 className="max-w-2xl text-2xl font-semibold text-navy sm:text-3xl">
          Built to be useful before it is persuasive
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {supports.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-card border border-mist bg-white p-6 shadow-card"
              >
                <span className="inline-flex size-10 items-center justify-center rounded-lg bg-mist text-royal ring-1 ring-mist-deep ring-inset">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-navy">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink/70">
                  {item.body}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ------------------------------------------------------------------- CTA */}
      <section className="px-4 pb-20 sm:px-6">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-2xl bg-navy px-6 py-12 text-white sm:px-12 lg:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-16 size-80 rounded-full bg-gold/20 blur-3xl"
          />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h2 className="text-2xl font-semibold sm:text-3xl">
                Ready to put your side of the story in writing?
              </h2>
              <p className="mt-3 text-white/75">
                Start free. The basic letter, PDF and checklist cost nothing,
                and no account is required.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button href="/demand-letter-generator" variant="gold" size="lg">
                Start your letter
                <ArrowRight aria-hidden="true" className="size-4" />
              </Button>
              <Button
                href="/pricing"
                variant="ghost"
                size="lg"
                className="text-white hover:bg-white/10"
              >
                See pricing
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
