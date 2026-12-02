import type { ReactNode } from "react";
import { TriangleAlert } from "lucide-react";
import { PageHeader, Prose } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";

/**
 * Shared shell for policy pages.
 *
 * Every policy starts in `draft` state: visible so the structure can be
 * reviewed, excluded from search, and clearly labelled as not in force until
 * US counsel has signed off (spec §40).
 */
export function LegalDocument({
  title,
  summary,
  updated,
  draft = true,
  children,
}: {
  title: string;
  summary: string;
  updated: string;
  draft?: boolean;
  children: ReactNode;
}) {
  return (
    <>
      <PageHeader eyebrow="Policy" title={title} description={summary}>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={draft ? "warn" : "navy"}>
            {draft ? "Draft — pending legal review" : "In force"}
          </Badge>
          <Badge tone="neutral">Last edited {updated}</Badge>
        </div>
      </PageHeader>

      {draft ? (
        <div className="mx-auto max-w-3xl px-4 pt-8 sm:px-6">
          <div className="flex gap-3 rounded-2xl border border-gold/35 bg-[linear-gradient(155deg,rgba(255,251,240,0.92),rgba(245,162,27,0.10))] p-4 backdrop-blur-md">
            <TriangleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-amber-700" />
            <div>
              <p className="text-sm font-semibold text-amber-950">
                This policy is a working draft.
              </p>
              <p className="mt-1 text-sm leading-relaxed text-amber-950/85">
                It has not been reviewed by a licensed attorney and is not yet
                binding. It is published here so the product&apos;s commitments can be
                inspected while the launch review is completed.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      <Prose>{children}</Prose>
    </>
  );
}
