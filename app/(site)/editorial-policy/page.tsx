import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal/legal-document";

export const metadata: Metadata = {
  title: "Editorial policy",
  description:
    "How LegalLetterHub guides, templates and state notes are written, checked and retired.",
  alternates: { canonical: "/editorial-policy" },
  openGraph: {
    title: "Editorial policy — LegalLetterHub",
    description:
      "How LegalLetterHub guides, templates and state notes are written, checked and retired.",
    type: "website",
  },
};

export default function EditorialPolicyPage() {
  return (
    <LegalDocument
      title="Editorial policy"
      summary="How guides, templates and state notes are written, checked and retired."
      updated="December 4, 2026"
    >
      <h2>One question per page</h2>
      <p>
        Every article answers a specific reader question, in plain English, with
        a step-by-step process and a fictional example. Pages are not padded to
        hit a word count, and a state name in a title is never the only
        difference between two pages.
      </p>

      <h2>Original work</h2>
      <p>
        Templates and guides are written from scratch. We do not copy paragraphs
        from competitor sites, and we do not publish text we cannot attribute to
        an author and a reviewer.
      </p>

      <h2>Sources</h2>
      <p>
        Statutory, agency and court material comes from official sources, in this
        order of preference: state legislature, state agency, state judiciary,
        federal agency. Search snippets are never treated as sources. Secondary
        material may be used as explanation and is labelled as such.
      </p>

      <h2>Review cycle</h2>
      <ul>
        <li>Research primary sources.</li>
        <li>Draft, then fact-check every citation and date.</li>
        <li>Legal review for jurisdiction-specific or high-risk statements.</li>
        <li>Publish with a version, an author and a last-reviewed date.</li>
        <li>Schedule the next review before the rule&apos;s own review date.</li>
        <li>Update or unpublish content that has gone stale.</li>
      </ul>

      <h2>Corrections</h2>
      <p>
        Anyone can report an error. Corrections are reviewed before the page is
        republished, and substantive corrections are noted rather than silently
        edited.
      </p>

      <h2>AI use</h2>
      <p>
        AI is not used to mass-publish legal pages. If AI assistance is used in
        drafting, the output is treated as a draft that a human must verify
        against primary sources before publication.
      </p>
    </LegalDocument>
  );
}
