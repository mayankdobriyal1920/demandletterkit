import type { Metadata } from "next";
import { PageHeader, Prose } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Referral and affiliate disclosure",
  description:
    "Learn whether LegalLetterHub currently uses affiliate links, referral credits, or paid legal referrals.",
  alternates: { canonical: "/affiliate-disclosure" },
  openGraph: {
    title: "Referral and affiliate disclosure — LegalLetterHub",
    description:
      "Our current disclosure for affiliate links, referral credits, and paid legal referrals.",
    type: "website",
  },
};

export default function AffiliateDisclosurePage() {
  return (
    <>
      <PageHeader
        eyebrow="Disclosure"
        title="Referral and affiliate disclosure"
        description="How LegalLetterHub handles referrals, affiliate links, and compensation."
      >
        <Badge tone="neutral">Current as of December 4, 2026</Badge>
      </PageHeader>

      <Prose>
        <h2>Current relationships</h2>
        <p>
          LegalLetterHub does not currently use affiliate links, offer referral
          credits, or accept payment for referring users to attorneys or law
          firms. We do not receive a commission when you use a guide&apos;s
          government-source links.
        </p>

        <h2>If this changes</h2>
        <p>
          If we add an affiliate link or referral program, we will identify the
          paid relationship clearly before you use the link and publish the
          applicable compensation, eligibility, and reward terms. We will not
          offer paid legal referrals without jurisdiction-specific counsel
          review.
        </p>

        <p>
          A referral or affiliate relationship, if introduced, would not be a
          recommendation that a third-party service is suitable for your
          situation. Review the provider&apos;s own terms and make your own
          decision.
        </p>
      </Prose>
    </>
  );
}
