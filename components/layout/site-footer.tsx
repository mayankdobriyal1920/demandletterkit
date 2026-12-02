import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { disclaimer, footerNav, site } from "@/lib/site";

// Evaluated once per build so prerendering stays deterministic; the year
// refreshes on the next deploy or scheduled rebuild.
const currentYear = new Date().getFullYear();

export function SiteFooter() {
  return (
    <footer className="no-print mt-auto border-t border-mist bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_2.4fr]">
          <div className="max-w-sm">
            <Logo size={40} />
            <p className="mt-4 text-sm leading-relaxed text-ink/70">
              {site.description}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {footerNav.map((group) => (
              <div key={group.heading}>
                <h2 className="text-xs font-semibold tracking-[0.12em] text-ink/50 uppercase">
                  {group.heading}
                </h2>
                <ul className="mt-3 space-y-2">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm text-ink/75 hover:text-navy hover:underline"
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

        <div className="mt-12 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3.5">
          <p className="text-[0.8125rem] leading-relaxed text-amber-950">
            <strong className="font-semibold">Not legal advice.</strong>{" "}
            {disclaimer}
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-mist pt-6 text-xs text-ink/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {currentYear} {site.legalName}. All rights reserved.
          </p>
          <p>
            General information only. Consult a licensed attorney for advice
            about your situation.
          </p>
        </div>
      </div>
    </footer>
  );
}
