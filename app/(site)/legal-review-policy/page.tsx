import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal/legal-document";

export const metadata: Metadata = {
  title: "Legal review policy",
  description:
    "What has to be true before a state-specific claim appears on this site.",
  alternates: { canonical: "/legal-review-policy" },
  openGraph: {
    title: "Legal review policy — LegalLetterHub",
    description:
      "What has to be true before a state-specific claim appears on this site.",
    type: "website",
  },
};

export default function LegalReviewPolicyPage() {
  return (
    <LegalDocument
      title="Legal review policy"
      summary="What has to be true before a state-specific claim appears on this site."
      updated="December 4, 2026"
    >
      <h2>Publication gate</h2>
      <p>A legal rule is not shown as definitive unless all of the following are true:</p>
      <ul>
        <li>The official source has been opened and read, not summarised from search results.</li>
        <li>The jurisdiction and the situations it applies to are confirmed.</li>
        <li>The effective date and any amendment are considered.</li>
        <li>Exceptions are written down.</li>
        <li>A qualified reviewer has approved high-risk rules.</li>
        <li>A verification timestamp and a next-review date are stored.</li>
      </ul>

      <h2>When the gate is not met</h2>
      <p>
        The page shows general information and links to official resources, or it
        is not published at all. We do not fill the gap with a plausible-sounding
        deadline.
      </p>

      <h2>What &ldquo;reviewed&rdquo; means here</h2>
      <p>
        We only describe a document as attorney-reviewed if an attorney actually
        reviewed that document. Generic disclaimers are not a substitute for
        review, and we do not imply endorsements we do not have.
      </p>

      <h2>Expiry</h2>
      <p>
        Rules move to a pending-verification state when their review date passes.
        A stale rule is either re-verified or removed from the page.
      </p>
    </LegalDocument>
  );
}
