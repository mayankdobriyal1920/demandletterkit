import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "gold" | "outline" | "ghost" | "onDark";
type Size = "sm" | "md" | "lg";

const base =
  "group/btn relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl font-semibold tracking-[-0.01em] transition-all duration-200 focus-visible:outline-3 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-55 active:translate-y-px";

const variants: Record<Variant, string> = {
  // Navy → royal gradient with an inner highlight reads as lit glass, not a flat fill.
  primary:
    "text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_10px_24px_-12px_rgba(1,40,96,0.75)] bg-[linear-gradient(180deg,var(--color-navy-lift)_0%,var(--color-navy)_55%,var(--color-navy-deep)_100%)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_16px_32px_-14px_rgba(1,40,96,0.85)]",
  gold: "text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_10px_24px_-12px_rgba(220,114,3,0.6)] bg-[linear-gradient(180deg,var(--color-gold-light)_0%,var(--color-gold)_58%,var(--color-gold-deep)_100%)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_16px_32px_-14px_rgba(220,114,3,0.7)]",
  outline:
    "text-navy border border-navy/15 bg-white/85 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_8px_20px_-16px_rgba(1,40,96,0.6)] hover:border-navy/25 hover:bg-white",
  ghost: "text-navy hover:bg-white/55",
  // For dark panels (the closing CTA): translucent white glass, never a solid fill.
  onDark:
    "text-white border border-white/25 bg-white/10 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] hover:border-white/40 hover:bg-white/20",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-11 px-5 text-[0.9375rem]",
  lg: "h-12 px-6 text-base",
};

type CommonProps = {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
};

type ButtonAsLink = CommonProps &
  Omit<ComponentProps<typeof Link>, "className" | "children"> & { href: string };

type ButtonAsButton = CommonProps &
  Omit<ComponentProps<"button">, "className" | "children"> & { href?: undefined };

export type ButtonProps = ButtonAsLink | ButtonAsButton;

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...rest
}: ButtonProps) {
  const classes = cn(base, variants[variant], sizes[size], className);

  if (typeof rest.href === "string") {
    const { href, ...linkProps } = rest as ButtonAsLink;
    return (
      <Link href={href} className={classes} {...linkProps}>
        {children}
      </Link>
    );
  }

  const buttonProps = rest as ButtonAsButton;
  return (
    <button className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
