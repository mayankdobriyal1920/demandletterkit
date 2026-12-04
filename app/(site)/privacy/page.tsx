import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal/legal-document";

export const metadata: Metadata = {
  title: "Privacy policy",
  description:
    "What LegalLetterHub collects, where it is stored, and what we will never do with your dispute information.",
  alternates: { canonical: "/privacy" },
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
      summary="What LegalLetterHub collects, where it is stored, and what we will never do with your dispute information."
      updated="December 4, 2026"
    >
      <h2>What stays in your browser</h2>
      <p>
        Draft letters, evidence notes and checklists are stored in your
        browser&apos;s local storage. They are not uploaded unless you explicitly
        choose to save a case to an account. Clearing browser data, changing
        devices or using a private window can remove them permanently.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          Draft letters and case facts you enter into the generator — held in
          browser local storage until you delete them.
        </li>
        <li>
          Product usage events that never include names, addresses, amounts or
          letter text.
        </li>
        <li>
          Payment and entitlement records if you purchase something, held by our
          payment provider as merchant of record.
        </li>
        <li>Support correspondence you send us.</li>
        <li>
          Basic technical logs (status codes, timings, a request identifier)
          with sensitive fields redacted.
        </li>
      </ul>

      <h2>What we never do</h2>
      <ul>
        <li>
          No advertising or analytics trackers inside the letter editor.
        </li>
        <li>No sale of dispute documents or derived profiles.</li>
        <li>
          No sending of letter content to third-party AI services without a
          separate, explicit opt-in.
        </li>
        <li>
          No requirement for Social Security numbers, full card numbers or full
          policy numbers.
        </li>
      </ul>

      <h2>Retention and deletion</h2>
      <ul>
        <li>
          Abandoned guest checkout data is deleted within 30 days.
        </li>
        <li>
          Deleted cloud cases are purged from active storage within 30 days and
          from backups within 90 days.
        </li>
        <li>
          Financial records are kept as long as applicable obligations require.
        </li>
      </ul>

      <h2>Your requests</h2>
      <p>
        You can request a copy or deletion of your data by email. We verify
        identity before acting and track each request with a reference number.
      </p>

      <h2>International transfers</h2>
      <p>
        Your data is processed by our payment provider (merchant of record) and
        our email provider. Both are US-based services subject to their own
        privacy commitments. We do not transfer letter content to third-party AI
        training without a separate, explicit opt-in.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about this policy or a data request:{" "}
        <a href="/contact" className="font-semibold text-royal hover:underline">
          contact support
        </a>
        .
      </p>
    </LegalDocument>
  );
}