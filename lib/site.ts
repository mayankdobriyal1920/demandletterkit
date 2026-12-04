/**
 * Site-wide constants.
 * Single source of truth for brand, navigation and metadata.
 */

export const site = {
  name: "LegalLetterHub",
  legalName: "LegalLetterHub",
  tagline: "Prepare a clearer, better-organized legal letter.",
  promise:
    "Prepare a clearer, better-organized legal letter — with practical guidance, editable documents, and state-aware information.",
  description:
    "Build a clear, well-organized legal letter free — templates for security deposits, unpaid invoices and refunds, with a readiness score and PDF export.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  supportEmail: "support@legalletterhub.online",
  locale: "en-US",
} as const;

export const primaryNav = [
  { href: "/legal-letter-generator", label: "Create a Letter" },
  { href: "/templates", label: "Templates" },
  { href: "/demand-letters/by-state", label: "By State" },
  { href: "/guides", label: "Guides" },
  { href: "/tools", label: "Tools" },
  { href: "/pricing", label: "Pricing" },
  { href: "/activate", label: "Activate License" },
] as const;

export const footerNav = [
  {
    heading: "Product",
    links: [
      { href: "/legal-letter-generator", label: "Legal letter generator" },
      { href: "/templates", label: "Templates" },
      { href: "/tools", label: "Tools" },
      { href: "/pricing", label: "Pricing" },
      { href: "/account", label: "Your account" },
    ],
  },
  {
    heading: "Learn",
    links: [
      { href: "/guides", label: "Guides" },
      { href: "/demand-letters/by-state", label: "By state" },
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    heading: "Trust",
    links: [
      { href: "/trust-center", label: "Trust center" },
      { href: "/affiliate-disclosure", label: "Affiliate disclosure" },
      { href: "/editorial-policy", label: "Editorial policy" },
      { href: "/legal-review-policy", label: "Legal review policy" },
      { href: "/legal-disclaimer", label: "Legal disclaimer" },
      { href: "/accessibility", label: "Accessibility" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { href: "/privacy-policy", label: "Privacy policy" },
      { href: "/terms", label: "Terms of service" },
      { href: "/refund-policy", label: "Refund policy" },
      { href: "/cookie-policy", label: "Cookie policy" },
    ],
  },
] as const;

/** Shown on every page. Required by the product specification (§1, §40). */
export const disclaimer =
  "LegalLetterHub provides document-preparation assistance and general legal information. It is not a law firm, does not provide legal advice, and does not guarantee any outcome.";
