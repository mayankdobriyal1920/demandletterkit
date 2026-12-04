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

const checklists: Record<string, string[]> = {
  "security-deposit": [
    "Lease start and end dates, plus the move-out date",
    "Deposit amount and the date you paid it",
    "The forwarding address you gave, and when",
    "Any itemized deductions your landlord sent",
    "Photos, inspection reports and messages",
    "What you want: full return, partial return, or a corrected accounting",
  ],
  "unpaid-invoice": [
    "Invoice number, issue date and due date",
    "Contract or purchase-order reference",
    "Amount invoiced, payments received and current balance",
    "Proof the work or goods were delivered",
    "Copies of reminders you already sent",
    "The payment date you are requesting",
  ],
  "refund-demand": [
    "Merchant, order number, purchase date and amount",
    "What you bought and what went wrong",
    "The return or refund policy you were given",
    "Your prior contacts with the merchant",
    "The remedy you want: refund, replacement or repair",
    "Photos, receipts and delivery records",
  ],
  "contractor-dispute": [
    "Contractor name and business name; license details only if known",
    "Contract date, project scope, agreed price and any milestones",
    "Payments made and the dates shown in your records",
    "Work completed and specific items you believe remain incomplete or need correction",
    "Any earlier request to address the work and the response",
    "Change orders, inspection reports, photos, estimates and communications",
    "The correction, completion, refund discussion or settlement you are requesting",
  ],
};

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

  return <TemplateView category={category} />;
}

function TemplateView({ category }: { category: Category }) {
  const items = checklists[category.slug] ?? [];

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
