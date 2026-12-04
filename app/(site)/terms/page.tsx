import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal/legal-document";

export const metadata: Metadata = {
  title: "Terms of service",
  description:
    "The rules for using LegalLetterHub, what you are buying, and the limits of what we provide.",
  alternates: { canonical: "/terms" },
  openGraph: {
    title: "Terms of service — LegalLetterHub",
    description:
      "The rules for using LegalLetterHub, what you are buying, and the limits of what we provide.",
    type: "website",
  },
};

export default function TermsPage() {
  return (
    <LegalDocument
      title="Terms of service"
      summary="The rules for using the product, what you are buying, and the limits of what we provide."
      updated="December 4, 2026"
    >
      <h2>What this service is</h2>
      <p>
        LegalLetterHub is a self-help document preparation and general
        information service. It is not a law firm, it does not practise law, and
        no attorney-client relationship is created by using it.
      </p>

      <h2>What it is not</h2>
      <ul>
        <li>Not legal advice about your situation.</li>
        <li>Not a guarantee that a recipient will pay, respond or comply.</li>
        <li>Not a substitute for a court form, statutory notice or filing.</li>
        <li>Not a prediction of the outcome of any dispute.</li>
      </ul>

      <h2>Your responsibilities</h2>
      <p>
        You are responsible for the accuracy of the facts you enter, for
        reviewing the finished document before you send it, and for complying
        with the law that applies to you. Do not use the service to threaten,
        harass, impersonate or make statements you know to be false.
      </p>

      <h2>Purchases</h2>
      <p>
        Paid products, prices, quotas and refund terms are described at checkout
        before you consent. Physical mailing is priced separately and is only
        available where an approved provider covers the destination. No paid
        checkout is enabled at the time of this draft.
      </p>

      <h2>Availability and changes</h2>
      <p>
        Features may be added, changed or withdrawn. State-specific content is
        published only after verification and may be unpublished if it goes
        stale.
      </p>
    </LegalDocument>
  );
}
