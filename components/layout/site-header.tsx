import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { MobileNav } from "@/components/layout/mobile-nav";
import { PlanBadge } from "@/components/license/PlanBadge";
import { Button } from "@/components/ui/button";
import { primaryNav } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-white/60 bg-white/55 backdrop-blur-xl supports-[backdrop-filter]:bg-white/45">
      <div className="mx-auto flex h-16 w-full items-center gap-4 px-4 sm:px-6 lg:h-[4.75rem]">
        <Logo priority size={38} />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-0.5">
            {primaryNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-ink/72 transition-colors hover:bg-white/70 hover:text-navy"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-2">
          <PlanBadge className="max-sm:hidden" />
          <Button
            href="/legal-letter-generator"
            size="sm"
            className="max-sm:hidden"
          >
            Create a Letter
          </Button>
          <div className="lg:hidden">
            <MobileNav />
          </div>
        </div>
      </div>
    </header>
  );
}
