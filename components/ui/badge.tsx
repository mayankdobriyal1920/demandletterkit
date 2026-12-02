import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone = "navy" | "gold" | "mist" | "neutral" | "warn" | "onDark";

const tones: Record<Tone, string> = {
  navy: "bg-white/70 text-navy border-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]",
  gold: "bg-gold/18 text-gold-deep border-gold/40",
  mist: "bg-mist/70 text-royal border-white/80",
  neutral: "bg-white/55 text-ink/65 border-white/70",
  warn: "bg-amber-50/90 text-amber-900 border-amber-200/90",
  onDark: "bg-white/12 text-white border-white/25",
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
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold tracking-[0.01em] backdrop-blur-md",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
