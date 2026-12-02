import Link from "next/link";
import { X } from "lucide-react";
import { AmbientBackground } from "@/components/layout/ambient-background";
import { Logo } from "@/components/brand/logo";

/**
 * Focused chrome for the generator. Navigation is deliberately minimal so the
 * form and the letter preview get the screen (spec §6, §18).
 */
export default function GeneratorLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <AmbientBackground />

      <header className="no-print sticky top-0 z-40 border-b border-white/60 bg-white/55 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo size={34} />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-ink/60 transition-colors hover:bg-white/70 hover:text-navy"
          >
            <X aria-hidden="true" className="size-4" />
            Save &amp; exit
          </Link>
        </div>
      </header>

      <main id="main" className="relative flex-1">
        {children}
      </main>

      <footer className="no-print border-t border-white/60 bg-white/40 px-4 py-4 backdrop-blur-md">
        <p className="mx-auto max-w-6xl text-xs leading-relaxed text-ink/55">
          DemandLetterKit provides document-preparation assistance and general
          legal information. It is not a law firm and does not provide legal
          advice.
        </p>
      </footer>
    </div>
  );
}
