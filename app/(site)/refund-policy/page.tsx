import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal/legal-document";

export const metadata: Metadata = {
  title: "Refund policy",
  description:
    "What is refundable, what is not, and why mailing costs are treated separately.",
  alternates: { canonical: "/refund-policy" },
  openGraph: {
    title: "Refund policy — LegalLetterHub",
    description:
      "What is refundable, what is not, and why mailing costs are treated separately.",
    type: "website",
  },
};

export default function RefundPolicyPage() {
  return (
    <LegalDocument
      title="Refund policy"
      summary="What is refundable, what is not, and why mailing costs are treated separately."
      updated="December 4, 2026"
    >
      <h2>Digital case kits</h2>
      <p>
        A case kit is a digital product delivered immediately. If a document
        fails to generate or download and support cannot fix it, you receive a
        full refund. If you simply change your mind, contact us within 14 days
        and before you have used the export allowance; refunds are granted at our
        discretion and documented with a reason.
      </p>

      <h2>Subscriptions</h2>
      <p>
        You can cancel from your account at any time. Cancellation stops the next
        renewal; access continues to the end of the paid period. We do not
        pro-rate partial months by default, and we do not hide a cancellation
        behind a support request.
      </p>

      <h2>Physical mailing</h2>
      <p>
        Mailing is a separate purchase. It can be cancelled before the provider
        cutoff. Once an item is printed or handed to the carrier it cannot be
        refunded, and postage, provider fees and return-handling costs are not
        recoverable. If a mailing fails because of our error or the provider&apos;s,
        we refund the mailing charge in full.
      </p>

      <h2>Chargebacks</h2>
      <p>
        Please contact us before filing a chargeback. A chargeback revokes unused
        entitlements under this policy while preserving your ability to download
        documents you already paid for.
      </p>
    </LegalDocument>
  );
}
