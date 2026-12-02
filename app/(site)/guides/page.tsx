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

      <section className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h2 className="text-lg font-semibold text-navy">
          We would rather publish ten useful guides than a hundred thin ones
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-ink/70">
          The first guides cover demand-letter basics: what to include, how to
          choose a response deadline, how to organize evidence, and how to
          document that you sent something. They are being written and
          fact-checked now. In the meantime, the generator explains each step
          as you go.
        </p>
      </section>
    </>
  );
}
