import type { Guide } from "./types";

const AUTHOR = "LegalLetterHub editorial team";
const REVIEWER = "LegalLetterHub editorial review";
const LAST_REVIEWED = "2026-12-04";
const NEXT_REVIEW = "2027-06-04";

export const ceaseAndDesistGuide: Guide = {
  slug: "cease-and-desist-letter-guide",
  title: "Sending a cease and desist letter in writing",
  question:
    "Someone is doing something I want stopped. How do I ask them to stop in writing?",
  shortAnswer:
    "A cease and desist letter names the specific activity you want stopped, gives dates and factual examples, and asks for written confirmation that it has stopped by a date. It is a formal request, not a court order.",
  whoFor:
    "People dealing with repeated unwanted conduct or contact who want to put their objection in writing.",
  steps: [
    "Name the specific activity you want stopped, with dates and examples you can document.",
    "Describe why the activity concerns you, in your own words.",
    "Say what you want: that the activity stop, and optionally that material be removed.",
    "Set a date by which you want written confirmation that it has stopped and will not resume.",
    "State that you will consider other options if the activity continues — without naming legal threats you have not decided on.",
    "Enclose copies (never originals) of screenshots, URLs or messages that document the activity.",
  ],
  example: {
    intro:
      "Fictional example — a photograph used on a website without permission.",
    body:
      "“Your website has used my photograph since at least 12 January 2026, and it was still posted when I checked on 20 February 2026. I took the photograph and did not give you permission to copy or use it. I ask that you stop using my photograph and remove it from your website by 10 March, and confirm in writing that you have done so.”",
  },
  limits: [
    "A cease and desist letter is a formal request, not a court order — it does not itself stop the activity or decide whether it is unlawful.",
    "If the activity involves threats, violence or immediate danger, contact law enforcement first.",
    "Copyright and trademark claims are complex — consider speaking with an attorney before asserting them.",
  ],
  sources: [
    {
      label: "U.S. Copyright Office",
      url: "https://www.copyright.gov/",
    },
    {
      label: "USA.gov — consumer issues",
      url: "https://www.usa.gov/consumer",
    },
  ],
  related: [
    { href: "/guides/organizing-evidence", label: "How to organize evidence" },
    { href: "/templates/cease-and-desist", label: "Cease and desist template" },
  ],
  author: AUTHOR,
  reviewer: REVIEWER,
  lastReviewed: LAST_REVIEWED,
  nextReview: NEXT_REVIEW,
  status: "published",
};
