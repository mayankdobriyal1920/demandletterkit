import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, Prose } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Trust center",
  description:
    "Security practices, legal-review scope, source freshness, service status, and how to report corrections at LegalLetterHub.",
  alternates: { canonical: "/trust-center" },
  openGraph: {
    title: "Trust center — LegalLetterHub",
    description:
      "Security practices, legal-review scope, source freshness, service status, and how to report corrections.",
    type: "website",
  },
};

export default function TrustCenterPage() {
  return (
    <>
      <PageHeader
        eyebrow="Trust"
        title="Trust center"
        description="A clear account of what is in place, what is limited, and how to raise a concern."
      >
        <Badge tone="mist">Practices and limitations</Badge>
      </PageHeader>

      <Prose>
        <h2>Security practices</h2>
        <ul>
          <li>
            Anonymous generator drafts are stored in browser local storage.
            They are not uploaded unless you choose an account feature.
          </li>
          <li>
            Contact submissions are validated, escaped before email delivery,
            checked with a honeypot, and limited to three submissions per five
            minutes per server process. The limiter is in-memory and is not
            shared between server instances.
          </li>
          <li>
            The site sets content-type, framing, referrer, and permissions
            headers. Its Content Security Policy is in report-only mode; it is
            not currently enforced.
          </li>
        </ul>
        <p>
          Contact-form messages are sent through our email provider to support
          and are not stored in a separate application database. Do not send
          passwords, credentials, case documents, or unnecessary sensitive
          personal information. See the{" "}
          <Link href="/privacy-policy">privacy policy</Link> for data-handling
          details; that policy is marked as a working draft pending legal
          review.
        </p>

        <h2>Legal-review scope</h2>
        <p>
          LegalLetterHub provides document-preparation assistance and general
          information. It is not a law firm, does not provide legal advice, and
          does not guarantee an outcome. We do not claim that a page has been
          reviewed by an attorney unless that review is specifically identified.
          Our{" "}
          <Link href="/legal-review-policy">legal review policy</Link> and{" "}
          <Link href="/editorial-policy">editorial policy</Link> describe the
          intended review process and are working drafts pending counsel review.
        </p>

        <h2>Source freshness</h2>
        <p>
          Published guides show their sources, author, reviewer, last editorial
          review date, and next scheduled review date. Incomplete guides are
          excluded from publication. Read the{" "}
          <Link href="/guides">guides</Link> and{" "}
          <Link href="/editorial-policy">editorial policy</Link> for details.
          State-specific legal rules are not presented as definitive unless
          their official source and review requirements have been met.
        </p>

        <h2>Service status</h2>
        <p>
          A{" "}
          <Link href="/api/v1/health">basic web liveness endpoint</Link> reports
          whether the web process responds. It does not check the database,
          email delivery, payment provider, or document exports. We do not
          currently publish a live incident feed or measured uptime status.
        </p>

        <h2>Corrections and security reports</h2>
        <p>
          To report a content issue, use the{" "}
          <Link href="/contact">contact form</Link>, choose “Content correction,”
          and include the page URL and the statement you believe needs review.
          For a security concern, email{" "}
          <a href={`mailto:${site.supportEmail}?subject=Security%20report`}>
            {site.supportEmail}
          </a>
          . Please do not include passwords, credentials, case documents, or
          other sensitive personal information in a report.
        </p>
      </Prose>
    </>
  );
}
