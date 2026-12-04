import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import AdSlot from "@/components/ads/ad-slot";
import { Badge } from "@/components/ui/badge";
import { tools } from "@/lib/tools";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Free document tools",
  description:
    "Small, focused tools for organizing amounts, dates, evidence and payment history before you send a legal letter.",
  alternates: { canonical: "/tools" },
};

const statusLabel: Record<string, { text: string; tone: "navy" | "neutral" | "warn" }> = {
  available: { text: "Live", tone: "navy" },
  "in-development": { text: "In development", tone: "neutral" },
  "requires-verified-rules": { text: "Needs verified state rules", tone: "warn" },
};

export default function ToolsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Tools"
        title="Organize the facts before you argue them"
        description="Each tool states what it assumes, what it does not do, and when a number needs a verified rule rather than a guess."
      >
        <Badge tone="neutral">Tools are released one at a time, with their limits documented</Badge>
      </PageHeader>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => {
            const Icon = tool.icon;
            const status = statusLabel[tool.status];
            return (
              <li
                key={tool.slug}
                className={cn(
                  "rounded-glass p-5",
                  tool.status === "available"
                    ? "glass"
                    : "border border-dashed border-mist-deep/60 bg-white/40 backdrop-blur-sm",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={cn(
                      "inline-flex size-10 items-center justify-center rounded-xl border shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]",
                      tool.status === "available"
                        ? "border-white/90 bg-[linear-gradient(155deg,var(--color-white),var(--color-mist))] text-royal"
                        : "border-white/60 bg-ink/[0.04] text-ink/60",
                    )}
                  >
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <Badge tone={status.tone}>{status.text}</Badge>
                </div>
                <h2 className="mt-4 text-sm font-semibold text-navy">
                  {tool.name}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-ink/65">
                  {tool.description}
                </p>
              </li>
            );
          })}
        </ul>

        <AdSlot />

        <div className="mt-10 rounded-glass border border-gold/35 bg-[linear-gradient(155deg,rgba(255,251,240,0.92),rgba(245,162,27,0.10))] p-5 backdrop-blur-md">
          <h2 className="text-sm font-semibold text-amber-950">
            What these tools will never do
          </h2>
          <ul className="mt-2 space-y-1.5 text-sm text-amber-950/85">
            <li>• Calculate a statutory penalty or deadline without a verified rule.</li>
            <li>• Estimate personal-injury damages or predict a case outcome.</li>
            <li>• Decide whether a party is legally liable.</li>
          </ul>
        </div>
      </section>
    </>
  );
}
