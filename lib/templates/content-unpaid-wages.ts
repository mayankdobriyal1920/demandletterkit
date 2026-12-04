/**
 * Template content: unpaid-wages
 */
import type { TemplateContent } from "./types";

export const unpaidWages: TemplateContent = {
  slug: "unpaid-wages",
  sampleLetter: `[Your full name]
[Your address]
[City, State ZIP]
[Email · Phone]

[Date]

[Employer name]
[Company name]
[Employer address]

Re: Unpaid wages — [Your name], [Job title]

Dear [Employer name],

I worked for [Company name] from [Employment start date] to [Employment end date or "present"] as a [Your job title]. According to my records, I am owed $[amount] in unpaid wages for [pay period(s) and/or hours].

Amount breakdown:
- Regular hours: [hours] × $[rate] = $[amount]
- Overtime hours: [hours] × $[rate] = $[amount]
- [Other: e.g., commissions, bonuses]: $[amount]

Total owed: $[Total amount]

I ask for payment of $[Total amount] by [Response date].

Enclosed: [list — e.g. pay stubs, time records, schedules, offer letter, messages about pay].

I can be reached [by email at ... / by phone at ...].

Sincerely,

[Your signature]
[Your printed name]`,
  requiredInfoChecklist: [
    "Employer identity and work location",
    "Employment dates and role",
    "Pay period(s), hours, rate, overtime details",
    "Amount paid and amount still owed",
    "Pay stubs, time records, schedules, offer letter, messages about pay",
    "Desired correction and payroll records",
  ],
  whenNotAppropriate: [
    "Wage and hour laws vary substantially by state — this letter does not state any state-specific deadline or penalty.",
    "If your employer is covered by a collective bargaining agreement, follow the grievance procedure in that agreement first.",
    "If the amount is significant or the employer disputes the hours worked, consider contacting your state labor department or the U.S. Department of Labor.",
  ],
  author: "LegalLetterHub editorial team",
  reviewer: "LegalLetterHub editorial review",
  lastReviewed: "2026-12-04",
  version: "2026-12.1",
};