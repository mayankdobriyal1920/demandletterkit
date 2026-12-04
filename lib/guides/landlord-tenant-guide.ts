import type { Guide } from "./types";

const AUTHOR = "LegalLetterHub editorial team";
const REVIEWER = "LegalLetterHub editorial review";
const LAST_REVIEWED = "2026-12-04";
const NEXT_REVIEW = "2027-06-04";

export const landlordTenantGuide: Guide = {
  slug: "landlord-tenant-letter-guide",
  title: "Raising a lease issue with your landlord in writing",
  question:
    "There’s a problem with my rental. How do I ask my landlord to fix it in writing?",
  shortAnswer:
    "A landlord-tenant letter describes the property, the issue and its impact, what you have already asked for, and what you want done by a stated date. It is not a substitute for statutory notice and does not replace a lawyer in an eviction.",
  whoFor:
    "Tenants and landlords addressing a lease problem who want it in writing.",
  steps: [
    "State the property address, your unit and your tenancy (when it started).",
    "Describe the issue and when it started, and how it has affected you.",
    "List earlier requests you made to the landlord, with dates and responses.",
    "Say what you want done and by when.",
    "Reference the relevant lease clause if you have one — do not guess what the lease says.",
    "Enclose copies (never originals) of photos, repair estimates or correspondence.",
  ],
  example: {
    intro: "Fictional example — a tenant asks for a heating repair.",
    body:
      "“I am a tenant at 128 Ridgeway Avenue, unit 2B, Springfield, IL, and have rented under a written lease since January 2025. The heating system has not heated the unit since 2 February 2026, despite my written request on 3 February 2026. Indoor temperatures have stayed in the low 60s. I emailed the property manager on 3 February and followed up on 17 February; no repair has been scheduled. I ask that you schedule and complete the heating repair by 10 March and confirm the date in writing.”",
  },
  limits: [
    "Landlord-tenant law varies substantially by state — this letter states no state-specific deadline or remedy.",
    "If the issue involves habitability (no heat, no water or structural danger), contact your local housing authority immediately.",
    "If you are facing eviction, contact a tenants’ rights organization or attorney immediately — this letter does not stop an eviction.",
  ],
  sources: [
    {
      label: "USA.gov — find your state consumer protection office",
      url: "https://www.usa.gov/state-consumer",
    },
    {
      label: "USA.gov — housing and rental assistance",
      url: "https://www.usa.gov/housing-assistance",
    },
  ],
  related: [
    { href: "/guides/organizing-evidence", label: "How to organize evidence" },
    { href: "/templates/landlord-tenant", label: "Landlord-tenant template" },
  ],
  author: AUTHOR,
  reviewer: REVIEWER,
  lastReviewed: LAST_REVIEWED,
  nextReview: NEXT_REVIEW,
  status: "published",
};
