import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal/legal-document";
import { noindexMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata: Metadata = noindexMetadata("Accessibility");

export default function AccessibilityPage() {
  return (
    <LegalDocument
      title="Accessibility"
      summary="Our target, what we have tested, and how to ask for help."
      updated="December 4, 2026"
      draft={false}
    >
      <h2>Target</h2>
      <p>
        We build toward WCAG 2.2 level AA across the marketing site, the
        generator, exported documents and account pages. That includes keyboard
        operation, visible focus, labelled form fields, announced step changes,
        reduced-motion support and 44px touch targets on mobile.
      </p>

      <h2>Known limitations</h2>
      <ul>
        <li>
          The basic PDF is not tagged for screen readers. The export screen
          notes this limitation and provides a plain-text download as an
          alternative.
        </li>
        <li>
          Automated checks cannot confirm everything. Keyboard and screen-reader
          passes are done manually before release.
        </li>
      </ul>

      <h2>Tell us about a barrier</h2>
      <p>
        Email <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a> with
        the page and what happened. Accessibility reports are treated as bugs, not
        feature requests, and we will offer an alternative way to complete the
        task while a fix is pending.
      </p>
    </LegalDocument>
  );
}
