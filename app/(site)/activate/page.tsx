import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { noindexMetadata } from "@/lib/metadata";
import { ActivateClient } from "./activate-client";

export const metadata: Metadata = noindexMetadata(
  "Activate your plan",
  "Enter your LegalLetterHub license key to activate your plan and manage your devices.",
);

export default function ActivatePage() {
  return (
    <>
      <PageHeader
        eyebrow="Activation"
        title="Activate your plan"
        description={
          <>
            Enter the license key from your purchase email to unlock your plan.
            Manage your activated devices and recover a lost key below.
          </>
        }
      />
      <section className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:py-16">
        <ActivateClient />
      </section>
    </>
  );
}
