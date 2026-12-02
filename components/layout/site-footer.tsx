import Image from "next/image";
import Link from "next/link";
import { disclaimer, footerNav, site } from "@/lib/site";

// Evaluated once per build so prerendering stays deterministic; the year
// refreshes on the next deploy or scheduled rebuild.
const currentYear = new Date().getFullYear();

export function SiteFooter() {
  return (
    <footer className="no-print relative mt-auto overflow-hidden bg-[linear-gradient(168deg,var(--color-navy-mid)_0%,var(--color-navy-deep)_45%,var(--color-ink)_100%)] text-white">
      {/* Ambient light inside the dark panel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      >
        <div className="absolute -top-32 left-[8%] size-[30rem] rounded-full bg-[radial-gradient(circle,var(--color-royal)_0%,transparent_68%)] opacity-60 blur-2xl" />
        <div className="absolute -right-24 bottom-[-30%] size-[34rem] rounded-full bg-[radial-gradient(circle,var(--color-gold)_0%,transparent_66%)] opacity-[0.18] blur-3xl" />
        <div className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.35),transparent)]" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_2.5fr]">
          <div className="max-w-sm">
            <Link
              href="/"
              aria-label="DemandLetterKit home"
              className="inline-flex items-center gap-2.5 rounded-lg"
            >
              <span className="rounded-xl bg-white/95 p-1.5 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.6)]">
                <Image
                  src="/brand/logo-256.png"
                  alt=""
                  width={34}
                  height={34}
                  className="size-[34px]"
                />
              </span>
              <span className="text-lg font-semibold tracking-tight">
                Demand<span className="text-gold-light">LetterKit</span>
              </span>
            </Link>

            <p className="mt-4 text-sm leading-relaxed text-white/65">
              {site.description}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {footerNav.map((group) => (
              <div key={group.heading}>
                <h2 className="text-[0.6875rem] font-semibold tracking-[0.14em] text-white/62 uppercase">
                  {group.heading}
                </h2>
                <ul className="mt-3 space-y-2">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm text-white/72 transition-colors hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 rounded-2xl border border-white/12 bg-white/[0.06] px-5 py-4 backdrop-blur-md">
          <p className="text-[0.8125rem] leading-relaxed text-white/75">
            <strong className="font-semibold text-white">Not legal advice.</strong>{" "}
            {disclaimer}
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-white/62 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {currentYear} {site.legalName}. All rights reserved.
          </p>
          <p>General information only. Consult a licensed attorney for advice.</p>
        </div>
      </div>
    </footer>
  );
}
