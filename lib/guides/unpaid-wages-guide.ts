import type { Guide } from "./types";

const AUTHOR = "LegalLetterHub editorial team";
const REVIEWER = "LegalLetterHub editorial review";
const LAST_REVIEWED = "2026-12-04";
const NEXT_REVIEW = "2027-06-04";

export const unpaidWagesGuide: Guide = {
  slug: "unpaid-wages-letter-guide",
  title: "Asking for unpaid wages in writing",
  question:
    "My employer hasn’t paid me what I’m owed. How do I ask for it in writing without overstepping?",
  shortAnswer:
    "A written wages request sets out the pay periods, hours and rate you worked, the amount you say remains unpaid, and a response date. It is a documented request, not a wage calculation or a legal claim.",
  whoFor:
    "Workers who believe wages or a final paycheck are outstanding and want to put the request in writing.",
  steps: [
    "Gather your own records: pay stubs, time records, schedules, offer letter and any messages about pay.",
    "Work out the total you say is owed from your own records — the letter does not calculate wages or overtime for you.",
    "State your employment dates, role, job title and the pay periods in question.",
    "List the amount you say is owed and how you worked it out from your records.",
    "Ask for payment by a specific date and say how you can be reached.",
    "Enclose copies (never originals) of the records that support your request.",
  ],
  example: {
    intro:
      "Fictional example — a worker asks an employer for unpaid final wages.",
    body:
      "“I worked for Brightline Logistics as a warehouse associate from 3 June 2024 to 27 February 2026. My records show 82 regular hours and 6 overtime hours across my final two pay periods at $19.50 per hour, which totals $1,774.50 in unpaid wages. I ask for payment of $1,774.50 by 20 December. My pay stubs and time-clock records are enclosed.”",
  },
  limits: [
    "Wage and hour rules differ substantially by state — this letter states no state-specific deadline or penalty.",
    "This letter does not calculate wages, overtime or any statutory amount; those figures come from your own records.",
    "If your employer is covered by a collective bargaining agreement, follow its grievance procedure first.",
  ],
  sources: [
    {
      label: "U.S. Department of Labor — Wage and Hour Division",
      url: "https://www.dol.gov/agencies/whd",
    },
    {
      label: "USA.gov — find your state labor office",
      url: "https://www.usa.gov/state-consumer",
    },
  ],
  related: [
    { href: "/guides/organizing-evidence", label: "How to organize evidence" },
    { href: "/templates/unpaid-wages", label: "Unpaid wages template" },
  ],
  author: AUTHOR,
  reviewer: REVIEWER,
  lastReviewed: LAST_REVIEWED,
  nextReview: NEXT_REVIEW,
  status: "published",
};
