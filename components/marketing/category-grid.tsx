import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { categories } from "@/lib/categories";
import { cn } from "@/lib/utils";

/**
 * Category chooser. Only categories with a completed flow link anywhere;
 * the rest are shown as explicitly unavailable, never as working features.
 */
export function CategoryGrid({
  className,
  destination = "generator",
}: {
  className?: string;
  destination?: "generator" | "template";
}) {
  return (
    <ul className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {categories.map((category) => {
        const Icon = category.icon;
        const available = category.availability === "available";

        const inner = (
          <>
            <span
              className={cn(
                "inline-flex size-11 items-center justify-center rounded-xl border shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]",
                available
                  ? "border-white/90 bg-[linear-gradient(155deg,var(--color-white)_0%,var(--color-mist)_100%)] text-royal"
                  : "border-white/60 bg-ink/[0.04] text-ink/60",
              )}
            >
              <Icon aria-hidden="true" className="size-5" />
            </span>

            <div className="mt-4 flex items-start justify-between gap-3">
              <h3
                className={cn(
                  "text-base font-semibold",
                  available ? "text-navy" : "text-ink/60",
                )}
              >
                {category.name}
              </h3>
              {available ? (
                <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-white/80 bg-white/60 text-royal transition-all group-hover:border-royal/30 group-hover:bg-royal group-hover:text-white">
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </span>
              ) : (
                <Badge tone="neutral" className="shrink-0">
                  In development
                </Badge>
              )}
            </div>

            <p
              className={cn(
                "mt-1.5 text-sm leading-relaxed",
                available ? "text-ink/70" : "text-ink/60",
              )}
            >
              {category.summary}
            </p>
          </>
        );

        return (
          <li key={category.slug}>
            {available ? (
              <Link
                href={
                  destination === "template"
                    ? `/templates/${category.slug}`
                    : `/legal-letter-generator?category=${category.slug}`
                }
                className="glass group relative flex h-full flex-col overflow-hidden rounded-glass p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_32px_64px_-32px_rgba(1,40,96,0.6)]"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-20 -right-20 size-44 rounded-full bg-[radial-gradient(circle,rgba(245,162,27,0.22),transparent_70%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />
                <span className="relative">{inner}</span>
              </Link>
            ) : (
              <div
                aria-disabled="true"
                className="flex h-full flex-col rounded-glass border border-dashed border-mist-deep/60 bg-white/40 p-5 backdrop-blur-sm"
              >
                {inner}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
