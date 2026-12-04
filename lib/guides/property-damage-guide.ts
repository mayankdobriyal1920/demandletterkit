import type { Guide } from "./types";

const AUTHOR = "LegalLetterHub editorial team";
const REVIEWER = "LegalLetterHub editorial review";
const LAST_REVIEWED = "2026-12-04";
const NEXT_REVIEW = "2027-06-04";

export const propertyDamageGuide: Guide = {
  slug: "property-damage-letter-guide",
  title: "Claiming for property damage in writing",
  question:
    "Someone damaged my property. How do I ask them to pay for the repair in writing?",
  shortAnswer:
    "A property-damage letter describes the incident, what was damaged and the estimated cost, and asks the responsible party to pay or arrange repair by a stated date. It does not decide who was at fault.",
  whoFor:
    "Anyone seeking compensation for damage to their property and wanting the request in writing.",
  steps: [
    "Note the date, time and location of the incident and what happened, as you observed it.",
    "List each item damaged and the estimated repair cost, with any quotes you have.",
    "Note any police report number if police attended.",
    "Describe why you believe the other party is responsible, keeping to what you observed.",
    "Ask for payment of a stated amount or for repair to be arranged, by a response date.",
    "Enclose copies (never originals) of photos, estimates and any police report.",
  ],
  example: {
    intro: "Fictional example — a neighbour’s downspout damaged a garage wall.",
    body:
      "“On 24 January 2026 at about 4:30 pm, water from a downspout on the adjacent property ran onto my side of the shared fence line at 415 Walnut Street and pooled against my garage wall. The garage wall framing is saturated and the drywall is stained and soft along the bottom two feet. A written repair estimate totals $3,180.00. I ask that you pay $3,180.00 for the damage by 10 February. Photos and the repair estimate are enclosed.”",
  },
  limits: [
    "This letter states your position; it does not decide who was at fault or whether the damage is legally recoverable.",
    "If the damage is covered by insurance, file a claim with your insurer first — they may handle recovery from the responsible party.",
    "This letter does not satisfy any state-specific notice requirement for property damage claims.",
  ],
  sources: [
    {
      label: "USA.gov — consumer issues",
      url: "https://www.usa.gov/consumer",
    },
    {
      label: "USA.gov — find your state consumer protection office",
      url: "https://www.usa.gov/state-consumer",
    },
  ],
  related: [
    { href: "/guides/organizing-evidence", label: "How to organize evidence" },
    { href: "/templates/property-damage", label: "Property damage template" },
  ],
  author: AUTHOR,
  reviewer: REVIEWER,
  lastReviewed: LAST_REVIEWED,
  nextReview: NEXT_REVIEW,
  status: "published",
};
