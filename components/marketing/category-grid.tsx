import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { categories } from "@/lib/categories";
import { cn } from "@/lib/utils";

/**
 * Category chooser. Only categories with a completed flow link anywhere;
 * the rest are shown as explicitly unavailable, never as working features.
 */
export function CategoryGrid({ className }: { className?: string }) {
  return (
    <ul className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {categories.map((category) => {
        const Icon = category.icon;
        const available = category.availability === "available";

        const inner = (
          <>
            <span
              className={cn(
                "inline-flex size-11 items-center justify-center rounded-xl ring-1 ring-inset",
                available
                  ? "bg-mist text-royal ring-mist-deep"
                  : "bg-ink/[0.04] text-ink/40 ring-ink/10",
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
                <ArrowRight
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-royal transition-transform group-hover:translate-x-0.5"
                />
              ) : (
                <Badge tone="neutral" className="shrink-0">
                  In development
                </Badge>
              )}
            </div>

            <p
              className={cn(
                "mt-1.5 text-sm leading-relaxed",
                available ? "text-ink/70" : "text-ink/45",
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
                href={`/demand-letter-generator?category=${category.slug}`}
                className="group flex h-full flex-col rounded-card border border-mist bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-mist-deep hover:shadow-lift"
              >
                {inner}
              </Link>
            ) : (
              <div
                aria-disabled="true"
                className="flex h-full flex-col rounded-card border border-dashed border-mist-deep/70 bg-white/50 p-5"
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
