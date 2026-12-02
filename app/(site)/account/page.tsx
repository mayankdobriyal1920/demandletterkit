import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { noindexMetadata } from "@/lib/metadata";

export const metadata: Metadata = noindexMetadata("Your account");

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 sm:px-6">
      <Lock aria-hidden="true" className="mx-auto size-10 text-ink/35" />
      <h1 className="mt-5 text-center text-2xl font-semibold text-navy">
        Accounts are not open yet
      </h1>
      <p className="mt-3 text-center text-sm leading-relaxed text-ink/70">
        The free generator works today without signing in, and drafts stay in
        your browser. Cloud case storage, reminders and purchase history will
        appear here once account security and billing are verified.
      </p>
      <div className="mt-8 flex justify-center">
        <Button href="/demand-letter-generator">Use the free generator</Button>
      </div>
    </div>
  );
}
