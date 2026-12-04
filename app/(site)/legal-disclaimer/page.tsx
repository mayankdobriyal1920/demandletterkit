import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal/legal-document";

export const metadata: Metadata = {
  title: "Legal disclaimer",
  description:
    "Read this before you rely on anything on this site. LegalLetterHub is not legal advice.",
  alternates: { canonical: "/legal-disclaimer" },
  openGraph: {
    title: "Legal disclaimer — LegalLetterHub",
    description:
      "Read this before you rely on anything on this site. LegalLetterHub is not legal advice.",
    type: "website",
  },
};

export default function LegalDisclaimerPage() {
  return (
    <LegalDocument
      title="Legal disclaimer"
      summary="Read this before you rely on anything on this site."
      updated="December 4, 2026"
    >
      <h2>General information only</h2>
      <p>
        The content on this site is general information about document
        preparation and dispute resolution. It is not legal advice, and it is not
        tailored to your facts, your state or your deadline.
      </p>

      <h2>No attorney-client relationship</h2>
      <p>
        Using the generator, downloading a template, or emailing support does not
        create an attorney-client relationship. Our staff are not acting as your
        lawyers and cannot advise you on what to do.
      </p>

      <h2>No outcome promises</h2>
      <p>
        We do not promise that a letter will be legally sufficient, that a
        recipient must pay, that a demand will resolve a dispute, or that a court
        would agree with you. The Document Readiness Score measures the
        completeness of a document. It does not measure the legal strength of a
        claim.
      </p>

      <h2>Deadlines and state rules</h2>
      <p>
        Legal deadlines and notice requirements vary by state, by category and by
        facts. Unless a rule is shown with an official source and a verification
        date, do not treat anything here as current law. When a deadline is
        critical, contact a licensed attorney or the relevant agency.
      </p>

      <h2>When to get help</h2>
      <p>
        Consider speaking with an attorney if the amount is significant, a
        deadline is close, the matter involves injury, eviction, employment
        retaliation, or you have received a letter or court papers yourself.
      </p>
    </LegalDocument>
  );
}
