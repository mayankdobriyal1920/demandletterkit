import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal/legal-document";

export const metadata: Metadata = {
  title: "Privacy policy",
  description:
    "What LegalLetterHub collects, where it is stored, and what we will never do with your dispute information.",
  alternates: { canonical: "/privacy-policy" },
  openGraph: {
    title: "Privacy policy — LegalLetterHub",
    description:
      "What LegalLetterHub collects, where it is stored, and what we will never do with your dispute information.",
    type: "website",
  },
};

export default function PrivacyPolicyPage() {
  return (
    <LegalDocument
      title="Privacy policy"
      summary="What we collect, where it is stored, and what we will never do with your dispute information."
      updated="December 4, 2026"
    >
      <p>
        LegalLetterHub handles information about disputes, which is often
        personal and sometimes sensitive. The default design is that your letter
        stays on your device.
      </p>

      <h2>What stays in your browser</h2>
      <p>
        Draft letters, evidence notes and checklists are stored in your
        browser&apos;s local storage. They are not uploaded unless you explicitly
        choose to save a case to an account. Clearing browser data, changing
        devices or using a private window can remove them permanently.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>Product usage events that never include names, addresses, amounts or letter text.</li>
        <li>Payment and entitlement records if you purchase something, held by our payment provider as merchant of record.</li>
        <li>
          Support correspondence you send us. Contact-form submissions are sent
          through our email provider to the support inbox so we can respond;
          they are not stored in a separate application database.
        </li>
        <li>Basic technical logs (status codes, timings, a request identifier) with sensitive fields redacted.</li>
      </ul>

      <h2>What we never do</h2>
      <ul>
        <li>No advertising or analytics trackers inside the letter editor.</li>
        <li>No sale of dispute documents or derived profiles.</li>
        <li>No sending of letter content to third-party AI services without a separate, explicit opt-in.</li>
        <li>No requirement for Social Security numbers, full card numbers or full policy numbers.</li>
      </ul>

      <h2>Retention and deletion</h2>
      <p>
        Proposed defaults, pending counsel review: abandoned guest checkout data
        is deleted within 30 days; deleted cloud cases are purged from active
        storage within 30 days and from backups within 90 days; financial records
        are kept as long as applicable obligations require.
      </p>

      <h2>Your requests</h2>
      <p>
        You can request a copy or deletion of your data by email. We verify
        identity before acting and track each request with a reference number.
      </p>
    </LegalDocument>
  );
}
