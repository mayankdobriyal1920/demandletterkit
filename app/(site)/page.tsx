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
import AdSlot from "@/components/ads/ad-slot";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { availableCategories } from "@/lib/categories";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  // absolute — skips the "| LegalLetterHub" template suffix (brand already present)
  title: { absolute: "Free Legal Letter Generator | LegalLetterHub" },
  description: site.description,
  alternates: { canonical: "/" },
};

const stages = [
  {
    title: "Choose your situation",
    body: "Pick a category, or answer a few triage questions if you are not sure which letter fits.",
  },
  {
    title: "Add the parties",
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
    title: "A draft in your own words",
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
      <section className="relative">
        <div className="mx-auto grid max-w-6xl gap-14 px-4 pt-12 pb-16 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-10 lg:pt-20 lg:pb-24">
          <div className="max-w-xl">
            <Badge tone="mist" className="mb-6 pl-2">
              <Sparkles aria-hidden="true" className="size-3.5 text-gold-deep" />
              Free to start · no account needed
            </Badge>

            <h1 className="text-[2.6rem] leading-[1.05] font-semibold tracking-[-0.03em] text-navy sm:text-[3.25rem] lg:text-[3.75rem]">
              Prepare a clearer,
              <br className="hidden sm:block" />{" "}
              <span className="bg-[linear-gradient(100deg,var(--color-royal)_0%,var(--color-blue)_55%,var(--color-blue-light)_100%)] bg-clip-text text-transparent">
                better-organized
              </span>{" "}
              legal letter.
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink/72">
              Answer guided questions, watch the letter build as you type, and
              catch the gaps before you send. Free PDF export — no watermark, no
              upsell wall.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button href="/legal-letter-generator" size="lg">
                Create a legal letter
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform group-hover/btn:translate-x-0.5"
                />
              </Button>
              <Button href="/templates" variant="outline" size="lg">
                Browse templates
              </Button>
            </div>

            <ul className="mt-9 flex flex-wrap gap-2">
              {[
                "Free PDF, TXT & print",
                `${availableCategories.length} categories live`,
                "Not legal advice",
              ].map((item) => (
                <li
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/55 px-3 py-1.5 text-[0.8125rem] text-ink/70 backdrop-blur-md"
                >
                  <Check aria-hidden="true" className="size-3.5 text-royal" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Document preview — sample facts are fictional. */}
          <div className="relative mx-auto w-full max-w-md overflow-x-clip lg:max-w-none">
            <div
              aria-hidden="true"
              className="absolute -inset-6 rounded-[2.75rem] bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.9),transparent_60%)]"
            />

            <figure className="glass-panel relative rounded-glass p-2.5">
              <div className="flex items-center justify-between px-3 py-2">
                <span className="text-[0.625rem] font-semibold tracking-[0.18em] text-ink/60 uppercase">
                  Letter preview
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-2 py-0.5 text-[0.625rem] font-semibold text-royal">
                  <span className="size-1.5 animate-pulse rounded-full bg-gold" />
                  Live
                </span>
              </div>

              <div className="rounded-[1.15rem] bg-white/85 px-5 pt-5 pb-6 ring-1 ring-white/90 sm:px-6">
                <p className="text-[0.6875rem] text-ink/60">March 4, 2026</p>
                <p className="mt-3 text-sm leading-snug font-semibold text-navy">
                  Re: Request for return of security deposit — 1420 Maple Ave,
                  Unit 4
                </p>
                <div className="mt-4 space-y-2" aria-hidden="true">
                  <span className="block h-2 w-[92%] rounded-full bg-mist" />
                  <span className="block h-2 w-[86%] rounded-full bg-mist" />
                  <span className="block h-2 w-[64%] rounded-full bg-mist" />
                </div>

                <div className="mt-5 rounded-xl border border-white/90 bg-[linear-gradient(150deg,rgba(255,255,255,0.95),rgba(228,236,252,0.6))] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-semibold text-navy">
                      Document readiness
                    </span>
                    <span className="font-mono text-xs font-semibold text-royal">
                      82 / 100
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-mist">
                    <div className="h-full w-[82%] rounded-full bg-[linear-gradient(90deg,var(--color-royal),var(--color-blue-light))]" />
                  </div>
                  <p className="mt-2 text-[0.6875rem] leading-relaxed text-ink/55">
                    3 items to review: deposit receipt, move-out photos, prior
                    request date.
                  </p>
                </div>
              </div>
            </figure>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
              <p className="text-[0.6875rem] text-ink/60">
                Example document. Names, dates and amounts are fictional.
              </p>

              <div className="flex flex-wrap gap-2">
                <div className="glass flex items-center gap-2 rounded-xl px-3 py-2">
                  <span className="flex size-6 items-center justify-center rounded-lg bg-gold/20 text-gold-deep">
                    <FileText aria-hidden="true" className="size-3" />
                  </span>
                  <span className="text-[0.6875rem] leading-tight font-semibold text-navy">
                    PDF ready
                    <span className="block text-[0.5625rem] font-normal text-ink/62">
                      No watermark
                    </span>
                  </span>
                </div>

                <div className="glass flex items-center gap-2 rounded-xl px-3 py-2">
                  <span className="flex size-6 items-center justify-center rounded-lg bg-royal/10 text-royal">
                    <Lock aria-hidden="true" className="size-3" />
                  </span>
                  <span className="text-[0.6875rem] leading-tight font-semibold text-navy">
                    Stays on device
                    <span className="block text-[0.5625rem] font-normal text-ink/62">
                      Local draft only
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Responsive ad banner */}
      <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
        <AdSlot />
      </div>

      {/* ------------------------------------------------------------ Categories */}
      <section className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-[0.6875rem] font-semibold tracking-[0.16em] text-royal uppercase">
              Start here
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-navy sm:text-[2rem]">
              Start with your situation
            </h2>
            <p className="mt-2.5 text-ink/68">
              Each live category has its own questions, evidence checklist and
              letter logic. We publish a category only when its flow is complete.
            </p>
          </div>
          <Link
            href="/legal-letter-generator"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-1 py-1 text-sm font-semibold text-royal transition-colors hover:text-navy"
          >
            See all categories
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>

        <CategoryGrid className="mt-9" />
      </section>

      {/* -------------------------------------------------------------- Workflow */}
      <section className="relative py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-[0.6875rem] font-semibold tracking-[0.16em] text-royal uppercase">
                How it works
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-navy sm:text-[2rem]">
                Five stages, one draft that saves itself
              </h2>
              <p className="mt-2.5 text-ink/68">
                Come back to a letter on any device and any screen size. Your work
                stays in your browser until you choose otherwise.
              </p>
            </div>
            <Badge tone="gold" className="w-fit">
              Drafts saved locally
            </Badge>
          </div>

          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {stages.map((stage, index) => (
              <li
                key={stage.title}
                className="glass-soft relative rounded-2xl p-5 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <span className="flex size-9 items-center justify-center rounded-xl bg-[linear-gradient(160deg,var(--color-royal),var(--color-navy))] font-mono text-xs font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-4 text-[0.9375rem] font-semibold text-navy">
                  {stage.title}
                </h3>
                <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-ink/65">
                  {stage.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ------------------------------------------------------------- Principles */}
      <section className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-[0.6875rem] font-semibold tracking-[0.16em] text-royal uppercase">
            Why it is different
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-navy sm:text-[2rem]">
            Built to be useful before it is persuasive
          </h2>
        </div>

        <div className="mt-9 grid gap-4 sm:grid-cols-2">
          {supports.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="glass group relative overflow-hidden rounded-glass p-6 transition-transform duration-200 hover:-translate-y-0.5 sm:p-7"
              >
                <div
                  aria-hidden="true"
                  className="absolute -top-16 -right-16 size-40 rounded-full bg-[radial-gradient(circle,rgba(245,162,27,0.22),transparent_70%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />
                <span className="relative inline-flex size-11 items-center justify-center rounded-xl border border-white/80 bg-white/70 text-royal shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <h3 className="relative mt-4 text-base font-semibold text-navy">
                  {item.title}
                </h3>
                <p className="relative mt-1.5 text-sm leading-relaxed text-ink/68">
                  {item.body}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ------------------------------------------------------------------- CTA */}
      <section className="relative px-4 pb-20 sm:px-6">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[1.75rem] bg-[linear-gradient(150deg,var(--color-navy-mid)_0%,var(--color-navy)_45%,var(--color-navy-deep)_100%)] px-6 py-12 shadow-[0_40px_80px_-40px_rgba(1,40,96,0.75)] sm:px-12 lg:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
          >
            <div className="absolute -top-32 -right-16 size-96 rounded-full bg-[radial-gradient(circle,var(--color-gold)_0%,transparent_65%)] opacity-25 blur-2xl" />
            <div className="absolute -bottom-40 -left-10 size-96 rounded-full bg-[radial-gradient(circle,var(--color-blue)_0%,transparent_68%)] opacity-40 blur-3xl" />
            <div className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.4),transparent)]" />
          </div>

          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h2 className="text-2xl font-semibold text-white sm:text-[2rem]">
                Ready to put your side of the story in writing?
              </h2>
              <p className="mt-3 text-white/70">
                Start free. The basic letter, PDF and checklist cost nothing, and
                no account is required.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button href="/legal-letter-generator" variant="gold" size="lg">
                Start your letter
                <ArrowRight aria-hidden="true" className="size-4" />
              </Button>
              <Button href="/pricing" variant="onDark" size="lg">
                See pricing
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
