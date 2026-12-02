import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <Logo size={44} />
      <p className="mt-8 font-mono text-xs font-semibold tracking-[0.2em] text-royal uppercase">
        404
      </p>
      <h1 className="mt-2 text-2xl font-semibold text-navy">
        That page does not exist
      </h1>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink/65">
        It may have moved, or it may never have been published. Guides and state
        pages only go live once they contain verified information.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button href="/">Back to home</Button>
        <Button href="/demand-letter-generator" variant="outline">
          Create a letter
        </Button>
      </div>
      <Link href="/contact" className="mt-6 text-xs text-ink/50 hover:underline">
        Report a broken link
      </Link>
    </div>
  );
}
