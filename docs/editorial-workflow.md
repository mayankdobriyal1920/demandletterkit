# Editorial workflow

**Source of truth:** `LegalLetterHub_Production_Ready_SaaS_v2.md` — see §8 (legal content system) and §11 (editorial library).

**Applies to:** every guide, template and template-content item published on LegalLetterHub.

**Core rule:** nothing is published unless it passes the publication gate (fail-closed), and nothing may imply legal merit or a predicted outcome.

---

## 1. Research

Every factual claim must trace to an official source.

- Apply the source hierarchy in spec §8.3: official state legislature/statutory source; official state agency; official state judiciary/court; official federal agency for federal rules. A qualified legal secondary source may be used only as clearly labelled explanatory context.
- Identify the official source before drafting (e.g. USA.gov state consumer offices, FTC, CFPB, USPS, a state labor office, a state attorney general).
- Record for each source: `label`, `url`, `source_type`, `effective_date`, `verified_at` and a `review_owner`.
- No statute, deadline, citation, penalty calculation or state-specific legal claim may appear without an official source plus `effective_date`, `verified_at` and a review owner (honesty gate).
- Examples in drafts must be fictional and clearly labelled as fictional.

## 2. Draft

Use the article template (`lib/guides/types.ts`):

- `slug`, `title`, `question`, `shortAnswer`, `whoFor`, `steps[]`, `example`, `limits[]`, `sources[]`, `related[]`, `author`, `reviewer`, `lastReviewed`, `nextReview`, `status`.
- The short answer must be general information: what a demand letter is / does, structure, tone, evidence organization — never legal advice, never a predicted outcome.
- Write in plain language, short sentences, chronological facts, one clear request per letter.
- Templates carry an editable sample letter with obvious `[PLACEHOLDERS]`, a required-information checklist, "when this may not be appropriate" notes, and review metadata (author, reviewer, lastReviewed, version).

## 3. Fact-check

Before review, verify every claim against its official source.

- Complete this source-hierarchy review checklist before legal review:
  - [ ] The source type and applicable jurisdiction are recorded.
  - [ ] The highest applicable official source in the hierarchy was opened and checked; source scope matches the claim.
  - [ ] Search snippets are not used as sources.
  - [ ] A secondary source, if used, is labelled as context and does not establish a definitive legal rule.
- Confirm each `source.url` resolves and the claim matches the source.
- Confirm `effective_date` and `verified_at` are present and current.
- Reject any draft that cites a statute, legal deadline or penalty without an official source.
- Confirm no PII, invented amounts, or real party names appear in examples.
- If any checklist item fails or the applicable official source cannot be confirmed, keep the item in draft or `pending-verification`; do not advance it to publication.

## 4. Legal review

A reviewer (legal counsel or designated editorial review) signs off.

- Confirm UPL exposure is avoided: the copy never tells the reader they have a legal claim, never predicts an outcome, never calculates a statutory deadline.
- Confirm the honesty gate: no invented statutes, citations or state-specific claims.
- Record the reviewer and `lastReviewed` date on the guide/template.
- Any change after review returns the item to step 3 (fact-check).

## 5. Publish

Fail-closed publication gate (`isTemplatePublishable`, `isGuidePublishable`):

- Every required field present: `slug`, body/sample letter, checklist, when-not-appropriate, author, reviewer, lastReviewed, version.
- `requiredInfoChecklist` and `whenNotAppropriate` are non-empty arrays.
- `getTemplateContent(slug)` / `getGuide(slug)` return `null` for anything that fails the gate — incomplete items never render.
- A guide/template only ships when its category's flow (schema, fields, validation, composition, readiness) is complete.

## 6. Scheduled review

Every published item carries `nextReview`.

- Re-review each guide/template at its `nextReview` date.
- If an official source changes, update the source record, re-fact-check and re-review before re-publishing.
- Stale items: label `pending-verification` and, if unresolved, unpublish (remove from listings and routes) rather than leave outdated guidance live.
- Review cadence is driven by source change frequency and the `nextReview` field; the trust centre publishes actual review dates.

---

## Roles

- **Author:** researches and drafts; owns source records and dates.
- **Reviewer:** fact-checks and legally reviews; signs off before publish.
- **Publisher:** confirms the publication gate and moves status to `published`.

---

## Definition of done (per item)

- [ ] Official source with `effective_date`, `verified_at`, `review_owner`
- [ ] Source hierarchy checklist passes; secondary sources are context only
- [ ] Draft follows the article/template template
- [ ] Fact-checked against the source; no invented legal claims
- [ ] Legal review sign-off recorded (reviewer + date)
- [ ] Publication gate passes (all required fields present)
- [ ] `nextReview` date set
- [ ] Item renders only through the fail-closed gate (`getTemplateContent` / `getGuide`)
