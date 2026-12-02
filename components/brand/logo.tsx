import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

type LogoProps = {
  /** Rendered height of the mark in CSS pixels. */
  size?: number;
  showWordmark?: boolean;
  className?: string;
  priority?: boolean;
  href?: string | null;
};

/**
 * Primary brand lockup: the official mark plus the DemandLetterKit wordmark.
 * The mark itself lives in /public/brand/logo-512.png (favicon set is
 * generated from the same artwork in app/icon.png, app/apple-icon.png and
 * app/favicon.ico).
 */
export function Logo({
  size = 40,
  showWordmark = true,
  className,
  priority = false,
  href = "/",
}: LogoProps) {
  const mark = (
    <Image
      src="/brand/logo-512.png"
      alt={showWordmark ? "" : "DemandLetterKit"}
      width={size}
      height={size}
      priority={priority}
      className="shrink-0"
      style={{ width: size, height: size }}
    />
  );

  const content = (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      {mark}
      {showWordmark ? (
        <span className="text-[1.0625rem] leading-none font-semibold tracking-tight text-navy sm:text-lg">
          Demand<span className="text-royal">LetterKit</span>
        </span>
      ) : null}
    </span>
  );

  if (!href) return content;

  return (
    <Link
      href={href}
      aria-label="DemandLetterKit home"
      className="rounded-md transition-opacity hover:opacity-90"
    >
      {content}
    </Link>
  );
}
