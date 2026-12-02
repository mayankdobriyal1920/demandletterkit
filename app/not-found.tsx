import Link from "next/link";
import { AmbientBackground } from "@/components/layout/ambient-background";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center px-6 py-16 text-center">
      <AmbientBackground />

      <div className="glass-panel w-full max-w-md rounded-glass px-6 py-10 sm:px-10">
        <Logo size={44} />
        <p className="mt-8 font-mono text-xs font-semibold tracking-[0.2em] text-royal uppercase">
          404
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-navy">
          That page does not exist
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink/65">
          It may have moved, or it may never have been published. Guides and state
          pages only go live once they contain verified information.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button href="/">Back to home</Button>
          <Button href="/demand-letter-generator" variant="outline">
            Create a letter
          </Button>
        </div>
        <Link href="/contact" className="mt-6 inline-block text-xs text-ink/62 hover:underline">
          Report a broken link
        </Link>
      </div>
    </div>
  );
}
