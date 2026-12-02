import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal/legal-document";
import { noindexMetadata } from "@/lib/metadata";

export const metadata: Metadata = noindexMetadata("Cookie policy");

export default function CookiePolicyPage() {
  return (
    <LegalDocument
      title="Cookie policy"
      summary="What is stored on your device, and why the editor deliberately has no trackers."
      updated="December 2, 2026"
    >
      <h2>Categories we intend to use</h2>
      <ul>
        <li>
          <strong>Strictly necessary</strong> — session integrity, security and
          load balancing. These cannot be switched off without breaking the
          product.
        </li>
        <li>
          <strong>Local storage</strong> — your draft letter, progress and
          preferences, stored in your browser rather than sent to us.
        </li>
        <li>
          <strong>Analytics</strong> — aggregate, privacy-conscious measurement
          with sensitive fields stripped. No letter content is ever included.
        </li>
        <li>
          <strong>Advertising</strong> — only on eligible public editorial pages,
          never inside the generator, checkout or account areas.
        </li>
      </ul>

      <h2>Consent</h2>
      <p>
        Where consent is required, non-essential categories stay off until you
        choose. Declining will not block letter creation or export.
      </p>

      <h2>Clearing local data</h2>
      <p>
        You can delete your draft at any time from inside the generator, or clear
        site data in your browser settings. Clearing site data removes local
        drafts permanently.
      </p>
    </LegalDocument>
  );
}
