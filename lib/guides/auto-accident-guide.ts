import type { Guide } from "./types";

const AUTHOR = "LegalLetterHub editorial team";
const REVIEWER = "LegalLetterHub editorial review";
const LAST_REVIEWED = "2026-12-04";
const NEXT_REVIEW = "2027-06-04";

export const autoAccidentGuide: Guide = {
  slug: "auto-accident-letter-guide",
  title: "Claiming after a motor vehicle accident in writing",
  question:
    "I was in a collision and want the other driver to pay for the damage. How do I put that in writing?",
  shortAnswer:
    "An auto-accident letter describes the collision, the vehicle damage and your documented out-of-pocket costs, and asks the other driver (or their insurer) to pay or contact you by a stated date. It does not decide fault.",
  whoFor:
    "Drivers pursuing property-damage costs after a collision who want the request in writing.",
  steps: [
    "Record the date, time and location of the collision and what happened, as you observed it.",
    "Describe the damage to your vehicle and any repair estimates.",
    "Note the other vehicle’s plate and any police report number if police attended.",
    "Describe why you believe the other driver was responsible — keep to what you observed or what a report states.",
    "Ask for payment of a stated amount, or for their insurer to contact you, by a response date.",
    "Enclose copies (never originals) of photos, repair estimates and the police report.",
  ],
  example: {
    intro: "Fictional example — a rear-end collision at an intersection.",
    body:
      "“On 7 February 2026 at about 8:15 am, your vehicle struck the rear of my vehicle at the intersection of 5th Street and Washington Street, Springfield, IL, while I was stopped waiting for the light to change. My rear bumper and tailgate are damaged and the trunk no longer closes flush. A written repair estimate totals $2,460.00. The police report (SPD-2026-0214) states my vehicle was stopped when the collision occurred. I ask that you pay $2,460.00 for the costs by 20 February, or have your insurance company contact me by then.”",
  },
  limits: [
    "This letter states your position; it does not decide fault or whether you are legally entitled to recover.",
    "If there are injuries or significant damage, contact your insurance company first — they may handle the claim directly.",
    "This letter does not satisfy any state-specific accident reporting requirement.",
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
    { href: "/templates/auto-accident", label: "Auto accident template" },
  ],
  author: AUTHOR,
  reviewer: REVIEWER,
  lastReviewed: LAST_REVIEWED,
  nextReview: NEXT_REVIEW,
  status: "published",
};
