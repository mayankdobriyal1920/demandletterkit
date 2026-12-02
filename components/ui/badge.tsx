import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone = "navy" | "gold" | "mist" | "neutral" | "warn";

const tones: Record<Tone, string> = {
  navy: "bg-navy/8 text-navy ring-navy/15",
  gold: "bg-gold/15 text-gold-deep ring-gold/30",
  mist: "bg-mist text-royal ring-mist-deep/70",
  neutral: "bg-ink/5 text-ink/70 ring-ink/10",
  warn: "bg-amber-50 text-amber-900 ring-amber-200",
};

export function Badge({
  children,
  tone = "navy",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide ring-1 ring-inset",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
