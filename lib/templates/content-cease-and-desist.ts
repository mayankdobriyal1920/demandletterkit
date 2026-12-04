/**
 * Template content: cease-and-desist
 */
import type { TemplateContent } from "./types";

export const ceaseAndDesist: TemplateContent = {
  slug: "cease-and-desist",
  sampleLetter: `[Your full name]
[Your address]
[City, State ZIP]
[Email · Phone]

[Date]

[Recipient name]
[Recipient address]

Re: Cease and desist — [Describe the activity]

Dear [Recipient name],

I am writing to demand that you immediately cease and desist from [describe the specific activity — e.g. using my copyrighted photograph on your website / contacting me at my workplace / making false statements about me].

Specifically, you have [describe the infringing or harmful activity with dates]. This [is / appears to be] [copyright infringement / trademark infringement / harassment / defamation / other].

I demand that you:
1. Immediately cease all [describe the activity].
2. Provide written confirmation by [Response date] that you have stopped and will not resume the activity.
3. [Optional: Remove infringing material from [website/platform] by [date].]

If you do not comply by [Response date], I will consider all available legal options, including contacting [appropriate authority / my attorney].

Sincerely,

[Your signature]
[Your printed name]`,
  requiredInfoChecklist: [
    "Specific activity you want stopped (with dates and examples)",
    "Why the activity is unlawful or harmful (copyright, trademark, harassment, etc.)",
    "Evidence of the activity (screenshots, URLs, messages)",
    "Prior attempts to resolve informally, if any",
    "What you want the recipient to do and by when",
  ],
  whenNotAppropriate: [
    "A cease-and-desist letter is not a court order and does not itself stop the activity — it is a formal request.",
    "If the activity involves threats, violence, or immediate danger, contact law enforcement first.",
    "If you are asserting copyright or trademark infringement, consider consulting an attorney — these areas are complex.",
  ],
  author: "LegalLetterHub editorial team",
  reviewer: "LegalLetterHub editorial review",
  lastReviewed: "2026-12-04",
  version: "2026-12.1",
};