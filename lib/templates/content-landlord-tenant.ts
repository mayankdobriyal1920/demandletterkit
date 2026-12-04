/**
 * Template content: landlord-tenant
 */
import type { TemplateContent } from "./types";

export const landlordTenant: TemplateContent = {
  slug: "landlord-tenant",
  sampleLetter: `[Your full name]
[Your address]
[City, State ZIP]
[Email · Phone]

[Date]

[Landlord name]
[Landlord or property management company]
[Landlord address]

Re: [Describe issue — e.g. Repair request / Lease violation / Notice to vacate] — [Property address]

Dear [Landlord name],

I am a tenant at [Property address], [describe your tenancy — e.g. "renting unit 2B since January 2025"].

[Describe the issue — e.g. "The heating system has not worked since [Date], despite my request on [Date]."]

[Describe the impact — e.g. "This has made the unit uninhabitable during winter temperatures."]

I ask that you [describe what you want — e.g. "repair the heating system by [date]" / "provide written confirmation of the repairs scheduled"] by [Response date].

Enclosed: [list — e.g. photos, previous correspondence, lease clause].

I can be reached [by email at ... / by phone at ...].

Sincerely,

[Your signature]
[Your printed name]`,
  requiredInfoChecklist: [
    "Property address and your unit number",
    "Description of the issue with dates",
    "Previous requests made to the landlord (dates and responses)",
    "What you want done and by when",
    "Photos, repair estimates, or inspection reports",
    "Relevant lease clause (if applicable)",
  ],
  whenNotAppropriate: [
    "Landlord-tenant law varies substantially by state — this letter does not state any state-specific deadline or remedy.",
    "If the issue involves habitability (no heat, no water, structural danger), contact your local housing authority immediately.",
    "If you are facing eviction, contact a tenants' rights organization or attorney immediately.",
  ],
  author: "LegalLetterHub editorial team",
  reviewer: "LegalLetterHub editorial review",
  lastReviewed: "2026-12-04",
  version: "2026-12.1",
};