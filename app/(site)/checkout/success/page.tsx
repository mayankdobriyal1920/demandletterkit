import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { noindexMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata: Metadata = noindexMetadata("Purchase complete");

export default function CheckoutSuccessPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center sm:px-6">
      <CheckCircle2 aria-hidden="true" className="mx-auto size-12 text-royal" />
      <h1 className="mt-5 text-2xl font-semibold text-navy">
        Thanks — your case kit is attached to this purchase
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-ink/70">
        A receipt is sent to the email used at checkout. If you cannot find a
        download link, contact{" "}
        <a className="font-semibold text-royal hover:underline" href={`mailto:${site.supportEmail}`}>
          {site.supportEmail}
        </a>
        .
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Button href="/demand-letter-generator">Return to your letter</Button>
        <Button href="/pricing" variant="outline">
          View pricing
        </Button>
      </div>
      <p className="mt-6 text-xs text-ink/45">
        Checkout is not enabled in this preview build, so no payment was taken.
      </p>
      <Link href="/" className="mt-6 inline-block text-xs text-ink/45 hover:underline">
        Back to home
      </Link>
    </div>
  );
}
