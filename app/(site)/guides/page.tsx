import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { noindexMetadata } from "@/lib/metadata";

export const metadata: Metadata = noindexMetadata(
  "Guides",
  "Plain-English guides on demand letters, evidence and dispute resolution. Library in preparation.",
);

export default function GuidesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Guides"
        title="Plain-English guidance, written and reviewed by people"
        description="Each guide answers one specific question, names its limits, links primary sources, and shows when it was last reviewed."
      >
        <Badge tone="neutral">Library in preparation — not yet indexed</Badge>
      </PageHeader>

      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="glass-panel rounded-glass p-6 text-center sm:p-10">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-white/90 bg-[linear-gradient(155deg,var(--color-white),var(--color-mist))] text-royal shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
            <Badge tone="mist" className="border-0 bg-transparent px-0">
              <span className="font-mono text-[0.625rem] tracking-[0.18em] uppercase">
                Library
              </span>
            </Badge>
          </span>
          <h2 className="mt-5 text-lg font-semibold text-navy">
            We would rather publish ten useful guides than a hundred thin ones
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink/70">
            The first guides cover demand-letter basics: what to include, how to
            choose a response deadline, how to organize evidence, and how to
            document that you sent something. They are being written and
            fact-checked now. In the meantime, the generator explains each step
            as you go.
          </p>
        </div>
      </section>
    </>
  );
}
