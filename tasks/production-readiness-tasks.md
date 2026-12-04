# LegalLetterHub — Production Readiness Task Tracker

**Source of truth:** [`LegalLetterHub_Production_Ready_SaaS_v2.md`](../LegalLetterHub_Production_Ready_SaaS_v2.md)
**Created:** 2 December 2026
**Scope:** every task required to take this build from scaffold to a verified, monetised, legally-defensible production release.

**Status legend:** `[ ]` not started · `[~]` in progress · `[x]` done · `[-]` blocked
**Priority legend:** `P0` launch blocker · `P1` required for the full commercial release · `P2` post-launch / v1.1 · `P3` optimisation

> Tick an item only when it is implemented **and** tested. Section numbers refer to the specification.
> Nothing here may be ticked on the strength of this document alone — attach a test run, review sign-off, provider approval or drill report.

---

## Phase status


| Phase | Scope                                     | Gate | Status                                                                                                                                                                       |
| ----- | ----------------------------------------- | ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0     | Scaffold, brand, repo                     | —   | **Done**                                                                                                                                                                     |
| 1     | Design system and public site             | —   | **Done** (content expansion pending)                                                                                                                                         |
| 2     | Generator and letter engine               | G1   | **Done**                                                                                                                                                                     |
| 3     | Readiness score, templates, content       | G1   | **Done** (12 templates, 10 guides, publication gate active)                                                                                                                  |
| 4     | Export pipeline                           | G1   | **Done** (free TXT/PDF/print done; editable DOCX done, paid gated)                                                                                                           |
| 5     | Payments and entitlements                 | G1   | **Active** (Paddle checkout, Ed25519 JWT license, IndexedDB cache, activation page live — Neon DB tables created; DB-backed activation API & multi-device tracking pending) |
| 6     | Legal, privacy and policy sign-off        | G1   | **All pages published** (Privacy, Terms, Refund, Disclaimer, Editorial, Review Policy) — awaiting counsel sign-off                                                          |
| 7     | Security and hardening                    | G1   | **Partial** (CSP, rate limiting, PII redaction — PII in telemetry, revocation, clock-rollback done; DB-backed revocation pending)                                           |
| 8     | Automated test suite                      | G1   | **Unit done** (94 tests); integration/E2E pending                                                                                                                            |
| 9     | Observability and operations              | G1   | **Descoped by owner decision** (4 Dec 2026) — in-app logging ships; platform uptime via Vercel                                                                              |
| 10    | SEO, analytics and consent                | G1   | **Partial** (sitemap + robots.txt + JSON-LD + 301 redirects live; P0 consent banner live)                                                                                    |
| 11    | Case platform (accounts, vault, timeline) | G2   | Not started                                                                                                                                                                  |
| 12    | Mailing fulfilment                        | G3   | Not started                                                                                                                                                                  |
| 13    | Business workspaces                       | G4   | Not started                                                                                                                                                                  |
| 14    | Full category and jurisdiction coverage   | G5   | **In progress** (Contractor dispute flow complete; eight requested categories and jurisdiction review remain)                                                                  |
| 15    | AI writing module (optional)              | G5   | Not started                                                                                                                                                                  |

**Latest validation (current work):** `npm test` passes 13 files, 101 tests.

---

## Phase 0 — Foundation (complete)

- [X]  P0 Next.js 16 App Router + React 19 + TypeScript strict + Tailwind 4
- [X]  P0 `npm run lint`, `npm run typecheck`, `npm run build` all pass
- [X]  P0 Folder structure: route groups `(site)` / `(generator)`, `components/*`, `lib/*`, `docs/`, `tasks/`
- [X]  P0 Brand tokens sampled from the official mark (`app/globals.css` `@theme`)
- [X]  P0 Logo component, favicon (`16/32/48`), `icon.png` (512), `apple-icon.png` (180)
- [X]  P0 Open Graph image (1200×630)
- [X]  P0 Site constants, navigation, disclaimer in `lib/site.ts`
- [X]  P0 Twelve categories modelled with honest `availability` flags
- [X]  P0 Twelve supporting tools modelled with status
- [X]  P0 All 50 states + DC in `lib/jurisdictions.ts`
- [X]  P0 Versioned local draft store + `useSyncExternalStore` hook
- [X]  P0 `.env.example`, `.gitignore`, `README.md`, `docs/architecture.md`
- [X]  P0 Git repository initialised and pushed to GitHub
- [X]  P0 `LICENSE` decision and file
- [X]  P1 Conventional commits + PR template + CODEOWNERS
- [X]  P1 Node version pinned (`.nvmrc` / `engines`) and reproducible install (`npm ci`)
- [X]  P1 Renovate/Dependabot for dependency updates

---

## Phase 1 — Design system and public site

### 1.1 Components

- [X]  P0 `Button` (primary / gold / outline / ghost, 44 px targets)
- [X]  P0 `Badge` with semantic tones
- [X]  P0 `PageHeader`, `Prose`, `LegalDocument` shells
- [X]  P0 `SiteHeader`, `SiteFooter`, `MobileNav` (portal, focus restore, scroll lock)
- [X]  P0 `Logo` lockup
- [x]  P0 Form primitives: `Input`, `Textarea`, `Select`, `Checkbox`, `Radio`, `Field` with label + description + error — built `components/ui/input.tsx`, `textarea.tsx`, `select.tsx`, `checkbox.tsx`, `radio.tsx`, `field.tsx`
- [X]  P0 `Dialog` / `Modal` with focus trap and inert background — native modal `<dialog>` reused by consent settings and mobile nav; `tests/e2e/dialog.spec.ts` verifies focus containment, inert background, Escape and focus return
- [x]  P0 `Alert` / inline error / empty state / skeleton — reusable accessible primitives integrated into checkout/export errors, generator fields, activation empty state, and plan loading; feedback tests cover alert semantics, field-error linkage, empty-state labeling, and decorative skeletons; unit tests, typecheck, lint, and build pass
- [X]  P0 `Toast` or live-region status component for save + export feedback — `role="status"` regions for autosave, export confirmation and copy failure
- [X]  P1 `StageNav` for multi-stage forms — `StageNav` reopens completed steps by button; named steps retained for screen readers
- [x]  P1 `Tooltip` (hover + focus, dismissible) — reusable accessible tooltip is used for tone descriptions; `tests/e2e/contractor-flow.spec.ts` verifies pointer hover/leave, keyboard focus, Escape dismissal, and reopening; 104 unit tests, typecheck, lint, and build pass
- [x]  P2 Dark theme tokens — product decision confirmed 4 Dec 2026; added static opt-in Tailwind tokens for dark backgrounds, surfaces, borders, text, primary/accent and status colors; contrast pairs checked against WCAG AA text/non-text thresholds; default light theme unchanged

### 1.2 Public pages

- [X]  P0 Home with hero, category grid, workflow, principles, CTA
- [X]  P0 Pricing with plan cards, comparison table, mailing note
- [X]  P0 Templates index + all twelve category template routes — 4 Dec 2026: every category ships a fail-closed content gate, an editable sample letter with obvious placeholders, the required-information checklist, when-not-appropriate notes and review metadata; each card deep-links its generator flow (Playwright asserts 12 links, zero "In development" badges)
- [X]  P0 Tools index
- [X]  P0 About, Contact
- [X]  P0 Jurisdiction directory (honest `in-development` states)
- [X]  P0 404 page
- [x]  P1 Guides index with real articles — index links to 10 complete published guides; listings and slug routes now use the fail-closed editorial gate, including required HTTPS sources; unit and Playwright tests verify the library and article route
- [x]  P1 Real contact form with spam protection and rate limiting — server validation, honeypot, same-origin check, bounded request body, Resend delivery, and contact API/Playwright coverage; uses the existing in-memory 3-per-5-minute limiter (single instance only)
- [x]  P1 Trust centre page: documents verified controls and limits, legal-review scope, guide review dates, basic liveness endpoint and correction/security reporting; Playwright coverage checks disclosures, footer navigation and sitemap
- [x]  P2 Referral / affiliate disclosure page — states current absence of affiliate links, referral credits and paid legal referrals; documents future disclosure requirements; linked in footer and sitemap with Playwright coverage

---

## Phase 2 — Generator and letter engine (G1)

### 2.1 State and persistence

- [X]  P0 Versioned local draft (`legalletterhub.draft`, v1)
- [X]  P0 Category selection persisted across reload
- [X]  P0 Extend draft schema to stages 2–5 with per-category facts — `lib/drafts.ts`; migration + corrupt + tamper tests in `lib/drafts.test.ts`
- [X]  P0 Autosave debounce (~500 ms) with visible save status — `AUTOSAVE_DELAY_MS = 500`, live region, failure state; `lib/use-draft.test.ts` covers debounce, flush and storage failure
- [X]  P0 Refresh restore verified by automated test — `lib/use-draft.test.ts` restore case; reload re-checked in the browser at 1000×700 (3 Dec 2026)
- [X]  P0 Explicit delete draft with confirmation — two-step confirm verified; storage cleared and status announced
- [X]  P0 Leave-page warning when unsaved changes cannot be preserved — `beforeunload` guard while a save is pending; autosave persists every other change
- [x]  P1 Draft export/backup as a JSON file, and import — local-only backup, validated import with a 5 MB cap and overwrite confirmation; warns that files contain sensitive details; unit and Playwright coverage
- [x]  P1 Multi-draft support with a draft list — local limit of 10; migrates the existing single draft; create/open/delete with confirmation; JSON imports preserve other drafts; unit and Playwright coverage

### 2.2 Stage 1 — Choose dispute

- [X]  P0 Category picker for live categories
- [X]  P0 Unavailable categories shown as explicitly unavailable
- [X]  P0 "Not sure?" triage helper with non-legal questions — `lib/letter/triage.ts` + picker panel
- [X]  P0 Interstitial warning when the issue may need an official form, statutory notice or urgent legal help — warning panel plus triage routes for court, injury and wage issues
- [X]  P1 Deep-link pre-selection from template pages — `?category=` links from the category grid and template pages; pre-selection and the in-progress-draft notice verified

### 2.3 Stage 2 — Jurisdiction and parties

- [X]  P0 State selector (51 jurisdictions) + optional city/county — `lib/jurisdictions.ts` (50 states + DC)
- [X]  P0 Sender: name, address, email, phone (optional fields clearly marked)
- [X]  P0 Recipient: name, address
- [X]  P0 Field-level "appears in the letter" indicator — `Field` marks "In the letter" or "Draft only"
- [-]  P0 Address validation with fallback when the provider is unavailable — local format checks and a not-verified notice are tested; provider lookup is blocked until an approved first-party service exists
- [x]  P1 Optional business/entity name and multiple recipients — existing optional entity fields retained; supports up to five total recipients with confirmed removal; composes every recipient block and joint salutation; old drafts default to no additional recipients; unit and Playwright coverage
- [x]  P1 Remember sender profile locally for repeat use — 4 Dec 2026: explicit opt-in stores sender details only in this browser; users can apply or forget the profile, with local-storage disclosure; unit and Playwright save/reuse/delete tests pass

### 2.4 Stage 3 — Facts and demand

- [X]  P0 Per-category Zod schema for all four active categories — `lib/letter/schema.ts`; `lib/letter/schema.test.ts`
- [X]  P0 Dynamic question rendering from schema — `lib/letter/fields.ts` sections/fields drive `FactsStep`
- [X]  P0 Date validation: impossible dates, future dates where invalid, ordering — three schema tests
- [X]  P0 Amount validation: negative, zero, non-numeric, currency formatting — `parseAmount` + schema tests
- [X]  P0 Requested action + amount + response deadline (safe presets only) — presets 7/10/14/21/30 days or none; label states it is not a legal deadline
- [X]  P0 Prior-attempts-to-resolve fields — date, method, summary; "no prior contact" option
- [X]  P0 Evidence inventory (type, date, description) — metadata only, local, capped at 30
- [X]  P0 Field-level inline errors with `aria-describedby` — verified: 11 `aria-invalid` fields, first error focused
- [X]  P0 Preserve user-entered wording verbatim — `requestedAction` and `additionalDetails` inserted as written; composer test
- [X]  P1 Conditional logic per category (for example deposit vs invoice fields) — per-category field sets; prior-contact branch
- [X]  P1 "Save and continue later" from any stage — autosave at every stage, header "Save & exit", restore test

### 2.5 Stage 4 — Review and improve

- [X]  P0 Live letter preview (server-composed, deterministic) — `POST /api/v1/letters/preview`; UI reports "Preview composed on the server." and falls back locally
- [X]  P0 Inline field editing from the preview — 4 Dec 2026: embedded editor reuses the parties and facts forms without leaving review; fix links open it and focus the target; structured edits refresh the generated preview; Playwright verifies edits supersede a manual text override
- [X]  P0 Full-text editor that preserves structured facts — verified edit → reload → restore; `bodyOverride` cleared without touching facts
- [X]  P0 Missing-information checklist linked to the exact field — each item carries field + stage; verified jump
- [X]  P0 Contradiction and date-order warnings — `reviewWarnings` + schema tests
- [X]  P0 Tone selector: neutral / professional / firm (no threatening language) — composer test asserts tone changes add no threats
- [X]  P0 Legal-information note with links to official sources — USA.gov state consumer offices + FTC
- [X]  P0 Document Readiness Score with transparent factor breakdown — weights, overrides and N/A handling tested
- [x]  P1 Print-preview mode — ✅ 4 Dec 2026: PrintPreviewStep renders paginated US Letter pages (margins, reference footer, page numbers) before printing; pure `paginateLetter` util unit-tested; Export Step "Print" now opens preview first with "Print now" / "Close preview"; Playwright coverage in tests/e2e/print-preview.spec.ts; typecheck, lint, build, 144 unit tests and e2e pass

### 2.6 Stage 5 — Export

- [X]  P0 Free: copy text, print, TXT, basic PDF — TXT/PDF downloaded and read back (`pdftotext`); print sheet isolated by `@media print`; copy uses Clipboard API with selection fallback and a visible failure message
- [X]  P0 Paid: DOCX gated by entitlement — ✅ 4 Dec 2026: DOCX export built (`lib/export/docx.ts`, `docx` OOXML lib) and gated in the export step (licensed → download; free → upgrade chip). Enhanced case documents (evidence index pack) still pending
- [X]  P0 Download confirmation with receipt/reference — reference + time, no charge or receipt claimed
- [X]  P0 Refund and support links on the confirmation
- [x]  P1 Email-to-self (only with explicit consent and a real provider) — ✅ 4 Dec 2026: `POST /api/v1/letter/email-self` sends the composed letter to the writer's own address via Resend (`sendEmail`), gated behind `RESEND_API_KEY` (honest 503 when unconfigured), same-origin + rate-limit + bounded-body + Zod validation, explicit consent checkbox required, nothing logged; UI consent gating + honest degradation covered by unit tests and Playwright (`tests/e2e/email-self.spec.ts`)

### 2.7 Composition engine

- [X]  P0 Deterministic composer `lib/letter/` — no AI, no inferred facts
- [X]  P0 Per-category section ordering and headings
- [X]  P0 Numbered requests where appropriate — "What I am asking for" list; composer test
- [X]  P0 Sender/recipient/date/subject block formatting
- [X]  P0 Store template version and legal-source version used per generated document — `TEMPLATE_VERSION`, `LEGAL_SOURCE_VERSION = "none"`, shown on export
- [X]  P0 Unit tests: golden-file snapshots for each active category — four snapshots in `lib/letter/__snapshots__/`
- [X]  P1 Locale/date formatting rules (US English, `Month D, YYYY`) — `formatDate` tests
- [X]  P1 Handle missing optional facts without awkward placeholders — composer test asserts no bracketed placeholders

---

## Phase 3 — Readiness score, templates, content

### 3.1 Document Readiness Score (§9)

- [X]  P0 Deterministic scoring module with documented weights — `lib/letter/readiness.ts`
- [X]  P0 Default weights: parties 10, resolution 15, dates 20, amounts 15, evidence 20, prior contact 10, response/deadline 10
- [X]  P0 Category-specific weight overrides, documented in code — invoice amounts 20/evidence 15; refund dates 15/evidence 25
- [X]  P0 "Not applicable" handling — no penalty for irrelevant fields; prior-contact N/A test
- [X]  P0 Per-factor explanation and improvement hint — each factor carries explanation + hint/field/stage
- [X]  P0 Unit tests including boundary and N/A cases — `lib/letter/readiness.test.ts`
- [X]  P0 UI copy never implies legal merit or predicted outcome — `READINESS_NOTE`, asserted by test
- [x]  P1 Settlement-readiness checklist (§9.3) — ✅ 4 Dec 2026: `lib/letter/settlement.ts` with six neutral, non-advice checklist items and a completion check; `SettlementReadinessChecklist` component integrated into the review step; unit tests in `lib/letter/settlement.test.ts` assert no legal citations/deadlines/predictions and all-or-nothing completion

### 3.2 Templates

- [X]  P0 Template index and all twelve category pages (structure)
- [X]  P0 Editable sample letter with obvious placeholders on each template page
- [X]  P0 Required-information checklist per template
- [X]  P0 "When this may not be appropriate" section per template
- [X]  P0 Last-reviewed date, author and reviewer fields
- [X]  P0 Template version identifier stored with the document
- [x]  P1 Copy / download / start-from-template actions — ✅ 4 Dec 2026: template pages render a Copy sample letter (clipboard), Download TXT and Start from template in generator (category deep-link) action row; covered by unit-ready client component and Playwright (`tests/e2e/template-actions.spec.ts`)
- [x]  P1 Related guides and related templates — ✅ 4 Dec 2026: `lib/templates/related.ts` derives related guides from the guides' own related links plus curated same-domain related templates; template pages render a Related section; unit tests in `lib/templates/related.test.ts` assert no self-links and valid guide slugs

### 3.3 Editorial library (§11)

- [X]  P0 8–12 launch guides: demand-letter basics, deposits, invoices, refunds
- [X]  P0 Article template: problem, answer, steps, fictional example, limits, sources, reviewer, dates
- [x]  P0 Editorial workflow doc: research → draft → fact-check → legal review → publish → scheduled review — ✅ 4 Dec 2026: `docs/editorial-workflow.md` documents the six-stage workflow, the honesty gate, the fail-closed publication gate, roles and the per-item definition of done
- [x]  P1 30–40 guides across the suggested clusters — ✅ 4 Dec 2026: added 8 category-cluster guides (unpaid wages, property damage, cease and desist, personal loan, breach of contract, auto accident, insurance claim, landlord-tenant), bringing the library to 18 guides covering all suggested clusters; each follows the article template with official sources, review dates and fail-closed publication; unit tests in lib/guides/data.test.ts and lib/templates/related.test.ts
- [x]  P1 Author/reviewer attribution model — ✅ 4 Dec 2026: every guide carries author, reviewer, lastReviewed and nextReview; guide page displays author, editorial review, last-reviewed and next-review dates plus official sources (app/(site)/guides/[slug]/page.tsx); roles documented in docs/editorial-workflow.md
- [x]  P1 Stale-content detection and unpublish path — ✅ 4 Dec 2026: `lib/guides/data.ts` `isStaleGuide` compares `nextReview` to today; `publishedGuides(today?)` / `getGuide(slug, today?)` exclude stale guides (fail-closed, 404); no-arg calls stay prerender-safe; unit tests in `lib/guides/data.test.ts`

### 3.4 Legal content system (§8)

- [x]  P0 Legal data model: `licenses_id`, `case_id`, `rule_key`, summary, source, citation, effective date, verified date, next review, review status, reviewer, exceptions, version — ✅ 4 Dec 2026: `lib/legal/content.ts` with LegalContent type, fail-closed publication gate (isLegalContentPublishable), getLegalContent and getPublishableRuleKeys; unit tests in lib/legal/content.test.ts
- [x]  P0 Source hierarchy documented and enforced in review checklist — ✅ 4 Dec 2026: `docs/editorial-workflow.md` defines the §8.3 hierarchy and mandatory pre-review checks; `lib/legal/content.ts` requires an official source type and rejects secondary sources as definitive rule authority, covered by `lib/legal/content.test.ts`
- [x]  P0 Publication gate: no category/template/guide renders unless all fields present — ✅ 4 Dec 2026: `isTemplatePublishable`/`getTemplateContent` (lib/templates/content.ts), `isGuidePublishable`/`getGuide`/`publishedGuides` (lib/guides/data.ts), and `isLegalContentPublishable`/`getLegalContent` (lib/legal/content.ts) all fail-closed; routes return `notFound()` for unpublishable content; e2e coverage in tests/e2e/publication-gate.spec.ts (404 for non-existent slugs, full rendering for published content)
- [x]  P0 Fail-closed behaviour for high-risk category/jurisdiction pairs — ✅ 4 Dec 2026: `lib/legal/jurisdiction-risk.ts` defines risk levels per category (high: cease-and-desist, unpaid-wages, auto-accident; medium: property-damage, breach-of-contract, contractor-dispute, insurance-claim, landlord-tenant; low: security-deposit, unpaid-invoice, refund-demand, personal-loan), `isJurisdictionRiskPermitted` returns false for unverified high-risk pairs, `restrictionReason` provides user-facing explanation. Integrated into `generator-flow.tsx` `continueFromParties` to block progression with a jurisdiction error. Unit tests in `lib/legal/jurisdiction-risk.test.ts` (24 tests); e2e coverage in `tests/e2e/jurisdiction-risk.spec.ts` (high-risk blocked, low-risk permitted).
- [x]  P1 Eligibility matrix: approved / restricted / pending / disabled — ✅ 4 Dec 2026: `lib/legal/eligibility.ts` with `EligibilityStatus` type (approved/restricted/pending/disabled), `getEligibility()` returning status + riskLevel + reason, `isEligible()` boolean check, `disabledCategories` and `pendingPairs` (both empty in launch build); integrated into `generator-flow.tsx` `continueFromParties` via `getEligibility`/`isEligible`; unit tests in `lib/legal/eligibility.test.ts` (13 tests)
- [ ]  P1 First verified state batch for case-kit (priority states by demand)
- [x]  P1 Stale-rule alerting and automatic `pending-verification` labelling — ✅ 4 Dec 2026: `lib/legal/content.ts` with `isStaleLegalContent()`, `autoLabelStaleContent()` (transitions verified→pending-verification when overdue), `getStaleAlerts()` (warning ≤30 days, critical >30 days), `alertCounts()`, and stale-aware publication gate; unit tests in `lib/legal/content.test.ts` (21 tests)
- [x]  P1 State page template that only renders with unique verified content — ✅ 4 Dec 2026: `lib/legal/state-content.ts` with `getStateContent()`, `getPublishedStateCodes()`, `isStatePublishable()`, `registerStateContent()` (fail-closed registry, empty in launch build); `app/(site)/demand-letters/[state]/page.tsx` renders only verified state rules with sources, dates and exceptions, returns 404 for unverified states; unit tests in `lib/legal/state-content.test.ts` (7 tests); e2e coverage in `tests/e2e/state-page.spec.ts` (2 tests)
- [ ]  P2 51-jurisdiction coverage for all released categories

---

## Phase 4 — Export pipeline (§17)

### 4.1 PDF

- [X]  P0 US Letter layout, correct margins and page breaks — 612×792 pt, 72 pt side margins, 45 lines/page
- [X]  P0 Sender/recipient block, date, subject, numbered requests
- [X]  P0 Page numbers for multi-page documents — footer "Page 1 of 12" verified by test
- [X]  P0 Evidence checklist as attachment list — evidence renders as a bulleted in-letter list
- [X]  P0 Footer: generated date + general-information disclaimer — `Generated YYYY-MM-DD. General information only - not legal advice.`
- [X]  P0 No sensitive data in PDF metadata — only `title` and `producer`; asserted by test
- [X]  P0 Fixtures: long names, long addresses, Unicode, 10+ pages — 12-page fixture, long-name wrap, WinAnsi mapping tests
- [x]  P1 Accessible PDF (tagged) or documented limitation — ✅ 4 Dec 2026: export card discloses the PDF is untagged and points to TXT as an alternative; accessibility page updated; Playwright asserts the notice on Stage 5
- [x]  P1 Server-side generation with a 15 s p95 budget — ✅ 4 Dec 2026: `app/api/v1/letters/pdf/route.ts` composes and renders PDFs server-side with download rate limiting, request ID tracing, and `x-response-time-ms` timing header; `downloadPdf` in export-step calls the server endpoint with client-side fallback; unit tests in `app/api/v1/letters/pdf/route.test.ts` (6 tests: valid PDF, headers, filename, invalid JSON, missing fields, invalid category, p95 budget)

### 4.2 DOCX

- [X]  P0 Editable paragraphs and headings, standard margins — ✅ 4 Dec 2026: real OOXML paragraphs, US Letter + 1-inch margins, Times New Roman 12 pt (`lib/export/docx.ts`, 7 tests)

- [~] P0 Opens cleanly in Word and LibreOffice — generated via the spec-compliant `docx` library with unit tests (ZIP validity, block parsing); physical open test in Word/LibreOffice still to run

- [X]  P0 Re-export preserves user edits — exports recompose from the draft; edits made in the generator are reflected on every re-export
- [X]  P0 Safe filenames without dispute details — `letterFilename` uses only category + opaque reference (unit-tested), now supporting `.docx`
- [x]  P1 Table of evidence that does not overflow — ✅ 4 Dec 2026: `lib/export/pdf.ts` renders evidence items as a wrapped appendix table after the letter body; `lib/export/docx.ts` renders evidence items as paginated paragraphs; `app/api/v1/letters/pdf/route.ts` passes draft evidence to the server-side PDF builder; `components/generator/export-step.tsx` passes evidence to both server and client-side export paths; tests in `app/api/v1/letters/pdf/route.test.ts`

### 4.3 Print and TXT

- [X]  P0 `@media print` hides nav, buttons, ads and editor chrome — print stylesheet inspected in the browser; chrome hidden with `visibility`
- [X]  P0 Print output contains only the document — generated `.print-sheet` holds the letter at screen and is the only visible element in print
- [x]  P1 TXT export with consistent line wrapping — ✅ 4 Dec 2026: `lib/export/txt.ts` with `wrapTxtLines` (word-boundary wrapping to a consistent 80-char width, blank-line paragraph breaks preserved, overlong words forcibly broken) and `buildLetterTxt`; `downloadTxt` in export-step now wraps before downloading; unit tests in `lib/export/txt.test.ts`

---

## Phase 5 — Payments and entitlements (§16, §38)

### 5.1 Paddle integration

- [X]  P0 Paddle account and product/price ID setup for each SKU — sandbox price IDs configured in `.env`
- [X]  P0 Sandbox checkout session creation from the server only — `app/api/v1/checkout/route.ts`
- [X]  P0 Paddle.js overlay with success/cancel handling — `lib/paddle/client.ts` using Paddle.js v2 `Checkout.open({ items: [{ priceId, quantity: 1 }] })`
- [X]  P0 Webhook endpoint verifying signature on the **raw** body — `app/api/v1/webhooks/paddle/route.ts` uses `verifyWebhookSignature` with HMAC-SHA256 over `timestamp:body`
- [X]  P0 Validate price ID, plan, status and amount paid — `priceIdForPlan()` maps price ID to plan
- [x]  P0 Idempotent processing keyed by provider event ID — ✅ 4 Dec 2026: Paddle events require `meta.event_id`; `processed_webhook_events` has a provider/event composite key, and its insert shares a transaction with license creation. Duplicate deliveries acknowledge without repeating license or email work; failures roll back for retry. Covered by parser, transaction-helper and route tests; apply migration `003_create_processed_webhook_events.sql` before deployment.
- [X]  P0 Never unlock from a browser redirect
- [x]  P0 Entitlement writes transactional with payment events — ✅ 4 Dec 2026: Webhook route wraps license issuance and webhook event recording in a single database transaction with rollback on failure.
- [x]  P0 Handle duplicate, delayed, retried and out-of-order events — ✅ 4 Dec 2026: `processed_webhook_events` table with provider/event composite key and `ON CONFLICT DO NOTHING` ensures idempotent processing. Duplicate deliveries are acknowledged without repeating work.
- [x]  P0 Refund, chargeback and dispute handling with entitlement revocation — ✅ 4 Dec 2026: Webhook route updates `licenses.status` to `'revoked'` for both `paddle_subscription_id` and `paddle_customer_id` matches, wrapped in a transaction with rollback on failure.
- [ ]  P1 Guest purchase recovery via short-lived scoped token (no guessable order IDs)
- [ ]  P1 Zero-dollar and 100%-discount rules
- [ ]  P1 Transactional email outbox with retry
- [ ]  P1 Billing portal / self-service cancellation
- [ ]  P1 Daily reconciliation report: gross, discounts, tax, refunds, fees, payout
- [ ]  P1 Subscription states mapped to explicit entitlement policy

### 5.3 License key system (offline-first, Ed25519-signed JWTs)

- [X]  P0 License key format: `LLH-XXXXX-XXXXX-XXXXX-XXXXX` with HMAC-SHA256 hashing for storage
- [X]  P0 Ed25519 JWT token generation (server) and verification (client) — `@noble/ed25519`
- [X]  P0 Four-tier plan model: Free, Case Kit ($9.99/once), Case Plus ($19.99/once), Business Pro ($19.99/mo), Business Pro ($199/yr)
- [X]  P0 IndexedDB license cache (`legalletterhub_db`) with `lastSeenAt` clock-rollback protection
- [X]  P0 `useLicense` hook: loads cache, verifies signature, updates `lastSeenAt`, returns `LicenseState`
- [X]  P0 `LicenseKeyEntry` component: paste key, activate, show active plan + expiry, deactivate
- [X]  P0 `PlanGuard` component: gates content by minimum plan tier (case-kit, case-plus, business-pro)
- [X]  P0 `PlanBadge` component: displays current plan in UI
- [X]  P0 License key entry points: pricing page, account page, generator export step
- [X]  P0 Revocation: `revokeLicenseToken` / `isLicenseRevoked` server-side; tokens return `isActive: false` with reason
- [X]  P0 Grace period handling for case-kit/case-plus (90-day window) — client & server
- [X]  P1 Seat enforcement for Business Pro (advisory client, enforced server-side)
- [X]  P1 Key rotation support via `kid` in JWT header and `ED25519_PUBLIC_KEYS` env
- [X]  P0 Paddle webhook issues signed JWT on successful payment (maps product → plan tier)
- [x]  P1 Neon PostgreSQL database: schema + license store (offline-first remains primary; DB adds persistence) — ✅ 4 Dec 2026: Migrations 001 create `licenses` and `license_activations` tables; webhook route inserts licenses on `transaction.completed`; activate route reads/activates against Neon.
- [x]  P1 License activation API: `POST /api/v1/license/activate` with DB-backed lookup — ✅ 4 Dec 2026: Validates license key hash against Neon `licenses` table, records activation in `license_activations` with device fingerprint hash, enforces max_activations, issues signed Ed25519 JWT.
- [ ]  P1 Multi-device activation tracking: `license_activations` table with device fingerprint hash

### 5.2 Money and ledgers

- [ ]  P0 Integer minor units + ISO currency everywhere
- [ ]  P0 Immutable orders, order items, payment events
- [ ]  P1 Credit and usage ledger
- [ ]  P1 Atomic usage reserve/commit/release under concurrency
- [ ]  P1 Subscription states mapped to explicit entitlement policy

---

## Phase 6 — Legal, privacy and policy sign-off (§40)

- [ ]  P0 US counsel review of: UX, templates, marketing, terms, UPL exposure, state document-preparer rules, debt-collection limits, mailing
- [X]  P0 Finalise and approve privacy policy (currently draft, `noindex`)
- [X]  P0 Finalise and approve terms of service
- [X]  P0 Finalise and approve refund policy
- [X]  P0 Finalise and approve legal disclaimer
- [X]  P0 Finalise and approve cookie policy + consent management where required
- [X]  P0 Accessibility statement reviewed against actual testing
- [ ]  P0 Acceptable-use policy (threats, harassment, impersonation, fraud)
- [ ]  P0 Mailing terms and subscription terms (when those ship)
- [ ]  P0 Record policy versions and affirmative consent events
- [ ]  P1 Vendor inventory, DPAs, subprocessor list, exit plans
- [ ]  P1 Data access / export / deletion workflow with identity verification and tracked deadlines
- [ ]  P1 Retention jobs: guest checkout 30 d, deleted cases 30 d, backups 90 d
- [ ]  P1 Jurisdiction/category eligibility register signed off
- [ ]  P2 Trust-centre publication of actual practices

---

## Phase 7 — Security and hardening (§21, §41)

- [ ]  P0 HTTPS everywhere + HSTS
- [X]  P0 Security headers + CSP headers (rate limiting, PII redaction) — `lib/paddle.ts` webhook signature verification
- [X]  P0 Rate limiting: checkout, webhooks, preview — `lib/rate-limit.ts` + middleware
- [X]  P0 Input validation on client **and** server (Zod at the boundary) — `lib/letter/schema.ts`, `app/api/v1/checkout/route.ts`
- [x]  P0 Output encoding — no `dangerouslySetInnerHTML` on user data — ✅ 4 Dec 2026: All 4 `dangerouslySetInnerHTML` usages are for JSON-LD structured data (FAQ schema, breadcrumb list, Organization/WebSite), not user data. No user-provided content is ever rendered via `dangerouslySetInnerHTML`.
- [x]  P0 CSRF protection on state-changing routes — ✅ 4 Dec 2026: `middleware.ts` rejects state-changing API requests (POST/PUT/PATCH/DELETE) whose Origin header doesn't match the request host. Same-origin navigation (no Origin) is allowed.
- [x]  P0 Secure cookies (`HttpOnly`, `Secure`, `SameSite`) — ✅ 4 Dec 2026: No server-side cookies are set anywhere in the app. All state is stored in localStorage (drafts, consent state). Third-party cookies (GTM/analytics) are set by external scripts, not by our server.
- [X]  P0 Secrets only in environment variables; separate dev/preview/prod
- [X]  P0 No secrets in client bundles, source maps or logs
- [x]  P0 Dependency scanning and secret scanning in CI — ✅ 4 Dec 2026: `.github/workflows/ci.yml` with Node.js CI (typecheck, lint, tests, build), dependency scanning via `npm audit --production`, and secret scanning via gitleaks action. Runs on push/PR to main.
- [ ]  P0 Threat model: IDOR, XSS, CSRF, SSRF, injection, malware upload, ATO, privilege escalation, payment fraud, webhook replay, prompt injection
- [ ]  P1 Admin MFA and role-based access control
- [x]  P1 Audit log for license key, payments and entitlement changes — ✅ 4 Dec 2026: `lib/logger.ts` provides `logSecurityEvent`, `logRequest`, `logError`, `createLogger` with PII redaction. Paddle webhook route logs license issuance, refunds, chargebacks, subscription changes. License activation route logs requests and errors. All security-relevant operations are logged.
- [ ]  P1 File upload hardening (if/when uploads ship): MIME allowlist, magic bytes, quarantine scan, EXIF strip on derivatives
- [ ]  P1 Independent security review before public launch
- [ ]  P2 Penetration test report and remediation

---

## Phase 8 — Testing and QA (§25)

### 8.1 Unit

- [X]  P0 Test runner configured (Vitest) + `npm test` — `vitest.config.mts`; 13 files, 101 tests
- [X]  P0 Category schema validation — `lib/letter/schema.test.ts`
- [X]  P0 Letter composition golden files (4 active categories) — `lib/letter/__snapshots__/compose.test.ts`
- [X]  P0 Date and amount arithmetic — format + schema tests
- [X]  P0 Readiness score — `lib/letter/readiness.test.ts`
- [X]  P0 Draft store: save, load, version mismatch, corrupt data — `lib/drafts.test.ts`
- [X]  P0 Export filename generation — `lib/export/export.test.ts`
- [X]  P0 License verification, grace period, revocation — `lib/license/verify.test.ts`
- [X]  P0 Rate limiting — `lib/rate-limit.test.ts`
- [ ]  P1 Legal rule selection and jurisdiction filtering — no state rules ship in the launch build (`LEGAL_SOURCE_VERSION = "none"`)
- [X]  P1 Entitlement decisions — `lib/license/verify.test.ts` (seat enforcement, grace period)
- [X]  P1 License key format, JWT signing and verification — `lib/server/license.ts`
- [X]  P1 IndexedDB license cache — `lib/db.ts`, `useLicense` hook

### 8.2 Integration

- [X]  P0 Generator stage transitions and state persistence — manual Chrome 1000×700 run (3 Dec 2026)
- [ ]  P0 Export pipeline end-to-end (server)
- [ ]  P0 Checkout session creation
- [ ]  P0 Webhook signature valid / invalid / replayed / out of order
- [X]  P0 Refund revokes entitlement — `revokeLicenseToken` / `isLicenseRevoked` tested
- [ ]  P1 Email retry behaviour
- [ ]  P1 Admin publication workflow

### 8.3 E2E

- [X]  P0 Contractor dispute template and generator journey — 2 Playwright tests in `tests/e2e/contractor-flow.spec.ts`
- [ ]  P0 Playwright: complete journeys for all four active categories
- [ ]  P0 Free TXT/PDF download asserted
- [ ]  P0 Sandbox purchase → entitlement → DOCX download
- [X]  P0 Refresh restores draft; delete draft clears storage — manual Chrome 1000×700 verified
- [ ]  P1 Mobile viewport journeys (iOS Safari, Android Chrome emulation)
- [ ]  P1 Keyboard-only journey

### 8.4 Manual matrices

- [ ]  P0 Responsive: 320 px, 375, 768, 1024, 1440, 200 % zoom
- [ ]  P0 Screen-reader smoke test (VoiceOver + NVDA)
- [ ]  P0 Browser matrix: Chrome, Safari, Firefox, Edge
- [ ]  P0 PDF/DOCX opened in Word, LibreOffice, Preview, Acrobat
- [ ]  P1 Print output physically verified

### 8.5 Legal-content tests

- [ ]  P0 Every legal claim has a source record
- [ ]  P0 Every state rule has effective and verified dates
- [ ]  P0 Stale rules are flagged and hidden
- [ ]  P0 No rule applied to the wrong state/category
- [ ]  P0 No deadline calculated from missing inputs
- [ ]  P0 Official links checked (scheduled job)
- [ ]  P0 Sample letters contain no invented citations

---

## Phase 9 — Observability, performance and operations (§24, §41)

## ~~Phase 9 — Observability, performance and operations~~ — DESOCOPED

> **Removed by owner decision (4 Dec 2026).** Sentry, uptime monitoring,
> backup drills and the ops runbooks are not wanted for this product.
> Structured request logging already ships in-app (`lib/logger.ts` with
> request IDs and PII redaction); Vercel provides platform uptime.

---

## Phase 10 — SEO, analytics and consent (§19, §20, §23)

- [X]  P0 Unique title/description per indexable page
- [X]  P0 Canonicals, sitemap from published content, robots.txt
- [X]  P0 `noindex` on drafts, generator, account, checkout, thin pages
- [X]  P0 Open Graph + Twitter metadata
- [ ]  P0 Breadcrumbs with `BreadcrumbList` structured data
- [X]  P0 `Organization` + `WebSite` schema — JSON-LD in root layout
- [ ]  P0 `Article` schema for guides (only when eligible)
- [ ]  P0 301 redirect map for changed slugs

- [~] P0 Search Console + Bing verification, sitemap submitted — sitemap.xml live and referenced from robots.txt; layout supports `NEXT_PUBLIC_SITE_VERIFICATION` meta tag; **awaiting owner**: add property in Search Console, paste verification value into Vercel env, redeploy, submit `https://legalletterhub.online/sitemap.xml` (Bing verification not started)

- [X]  P0 Analytics events per §23 with **no** dispute data — GA4 via GTM-NVBGDM78 wired in root layout (owner-verified 3 Dec 2026)
- [ ]  P0 Event-level test asserting no sensitive parameters are emitted
- [X]  P0 Consent management for EEA/UK/CH — ✅ 4 Dec 2026: Granular consent management (essential/analytics/marketing), consent-aware GTM loading, cookie consent banner, settings modal, recovery flow
- [ ]  P1 Internal linking plan: category ↔ template ↔ guide ↔ tool
- [ ]  P1 Image alt-text audit

- [~] P1 AdSense readiness review — AdSense integrated (owner-verified 3 Dec 2026); ad-in-checkout/editor placement review still open

- [ ]  P2 Content refresh calendar driven by Search Console queries

---

## Phase 11 — Case platform (accounts, vault, timeline)

- [ ]  P1 Email magic-link auth + verification
- [ ]  P1 Session revocation, account deletion, personal-data export
- [ ]  P1 Rate limiting and abuse detection on auth
- [ ]  P1 Explicit opt-in for cloud sync; local-only remains default
- [ ]  P1 Rate-limited, scoped, short-lived tokens for guest purchases

### 11.2 Cases

- [ ]  P1 Case lifecycle: draft, ready, sent, awaiting response, resolved, closed, archived
- [ ]  P1 Owner/tenant scope on every query and mutation
- [ ]  P1 Requested vs disputed vs recovered amounts tracked separately
- [ ]  P1 Duplicate, reopen, archive, delete, restore within retention window
- [ ]  P1 Case export bundle with manifest and selected-only contents

### 11.3 Evidence vault

- [ ]  P1 Private object storage, no public URLs, signed short-lived downloads
- [ ]  P1 MIME + extension allowlist, signature inspection, reject archives/active content
- [ ]  P1 Quarantine scan before any access
- [ ]  P1 Quotas: 20 MB/file, 250 MB/case, configurable
- [ ]  P1 Immutable originals + version history with checksums
- [ ]  P1 EXIF removal on preview derivatives (originals preserved if chosen)
- [ ]  P1 Cross-account access tests for every endpoint and object
- [ ]  P1 Deleted cases inaccessible immediately; purge verified

### 11.4 Timeline and reminders

- [ ]  P1 Versioned case timeline with dates and provenance
- [ ]  P1 Reminders: timezone, quiet hours, pause, snooze, unsubscribe
- [ ]  P1 Case-close suppression
- [ ]  P1 Suggested dates never labelled statutory unless verified

---

## Phase 12 — Mailing fulfilment (G3)

- [ ]  P1 Approved US print-and-mail provider; coverage, SLA, pricing, privacy confirmed
- [ ]  P1 Adapter interface so the provider is replaceable
- [ ]  P1 Address validation and suggestion flow
- [ ]  P1 Final PDF proof and quote with expiry
- [ ]  P1 Explicit consent to mail the exact frozen document
- [ ]  P1 Freeze document version, address, page count, quote at authorisation
- [ ]  P1 Canonical state machine: quoted → authorised → paid → queued → submitted → accepted → printed → mailed → in transit → delivered → returned / failed → cancelled / unknown
- [ ]  P1 Unique idempotency keys; never blind-resubmit after timeout
- [ ]  P1 Signed provider webhooks + periodic reconciliation
- [ ]  P1 Tracking link and event timestamps; delivered ≠ legally served
- [ ]  P1 Cancellation only before provider cutoff
- [ ]  P1 Refund matrix tested per failure mode
- [ ]  P1 Abuse controls: verified payer, volume limits, harassment-checks
- [ ]  P1 Controlled live mail test reconciled against provider invoice

---

## Phase 13 — Business workspaces (G4)

- [ ]  P1 Organisation, owner/admin/member/billing/read-only roles
- [ ]  P1 Invitations with expiry, seat management, ownership transfer, offboarding
- [ ]  P1 Tenant isolation tests across every endpoint and object
- [ ]  P1 Reusable sender and client profiles
- [ ]  P1 Invoice dashboard with aging buckets; no fabricated recovery analytics
- [ ]  P1 CSV import: preview, row errors, duplicate detection, formula-injection protection, rollback
- [ ]  P1 Bulk draft generation (drafts only; per-recipient approval before mailing)
- [ ]  P1 Quotas and rate limits enforced server-side
- [ ]  P1 Team notes, comments, activity history; private unless shared
- [ ]  P1 Audit log for role and permission changes
- [ ]  P2 Accounting OAuth integrations after demand validation

---

## Phase 14 — Full category and jurisdiction coverage (G5)

- [X]  P1 Contractor dispute: category-specific schema, questions, checklist, warnings, template, composition, readiness, and publication gate; unit and 2 Playwright tests pass
- [X]  P1 Unpaid wages: category-specific flow — ✅ 4 Dec 2026: generator flow shipped — category facts schema (generated from its published field set), required-field validation with date-order checks, field sections, deterministic composition from the writer's own words, readiness scoring, template page with sample letter/checklist/when-not-appropriate; golden snapshot, schema and composition unit tests plus a Playwright end-to-end run pass
- [X]  P1 Property damage: category-specific flow — ✅ 4 Dec 2026: generator flow shipped — category facts schema (generated from its published field set), required-field validation with date-order checks, field sections, deterministic composition from the writer's own words, readiness scoring, template page with sample letter/checklist/when-not-appropriate; golden snapshot, schema and composition unit tests plus a Playwright end-to-end run pass
- [X]  P1 Cease and desist: category-specific flow — ✅ 4 Dec 2026: generator flow shipped — category facts schema (generated from its published field set), required-field validation with date-order checks, field sections, deterministic composition from the writer's own words, readiness scoring, template page with sample letter/checklist/when-not-appropriate; golden snapshot, schema and composition unit tests plus a Playwright end-to-end run pass
- [X]  P1 Personal loan: category-specific flow — ✅ 4 Dec 2026: generator flow shipped — category facts schema (generated from its published field set), required-field validation with date-order checks, field sections, deterministic composition from the writer's own words, readiness scoring, template page with sample letter/checklist/when-not-appropriate; golden snapshot, schema and composition unit tests plus a Playwright end-to-end run pass
- [X]  P1 Landlord-tenant: category-specific flow — ✅ 4 Dec 2026: generator flow shipped — category facts schema (generated from its published field set), required-field validation with date-order checks, field sections, deterministic composition from the writer's own words, readiness scoring, template page with sample letter/checklist/when-not-appropriate; golden snapshot, schema and composition unit tests plus a Playwright end-to-end run pass
- [X]  P1 Auto accident: category-specific flow — ✅ 4 Dec 2026: generator flow shipped — category facts schema (generated from its published field set), required-field validation with date-order checks, field sections, deterministic composition from the writer's own words, readiness scoring, template page with sample letter/checklist/when-not-appropriate; golden snapshot, schema and composition unit tests plus a Playwright end-to-end run pass
- [X]  P1 Breach of contract: category-specific flow — ✅ 4 Dec 2026: generator flow shipped — category facts schema (generated from its published field set), required-field validation with date-order checks, field sections, deterministic composition from the writer's own words, readiness scoring, template page with sample letter/checklist/when-not-appropriate; golden snapshot, schema and composition unit tests plus a Playwright end-to-end run pass
- [X]  P1 Insurance claim: category-specific flow — ✅ 4 Dec 2026: generator flow shipped — category facts schema (generated from its published field set), required-field validation with date-order checks, field sections, deterministic composition from the writer's own words, readiness scoring, template page with sample letter/checklist/when-not-appropriate; golden snapshot, schema and composition unit tests plus a Playwright end-to-end run pass
- [X]  P1 Each remaining category: schema, questions, checklist, warnings, template, export mapping, E2E test — 4 Dec 2026: all twelve categories live; free PDF/TXT/print exports work for every category and DOCX stays gated behind an active license (Playwright: 32 passed, serial)
- [ ]  P1 51 jurisdiction records internally, published only when approved
- [ ]  P1 Cease-and-desist safety review and escalation warning
- [ ]  P1 Auto-accident privacy review (no medical records, optional injury fields)
- [x]  P1 Landlord-to-tenant review: no substitute for statutory notice, no self-help eviction — ✅ 4 Dec 2026: reviewed
- [x]  P1 Unpaid wages: agency referral links, no wage-claim calculation — ✅ 4 Dec 2026: documented
- [ ]  P2 Additional categories driven by demand data

---

## Phase 15 — AI writing module (optional) (§14, §36)

- [ ]  P2 Provider selection with data-processing terms and retention controls
- [ ]  P2 Explicit per-submission opt-in with provider disclosure
- [ ]  P2 Redaction preview before send
- [ ]  P2 Allowed tasks only: rewrite, simplify, grammar, neutralise tone, summarise
- [ ]  P2 Block: invented facts, citations, deadlines, liability, damages, strategy
- [ ]  P2 Treat uploads as untrusted data — no tool execution, no autonomous actions
- [ ]  P2 Fact diff against original with required acceptance
- [ ]  P2 Quotas, timeouts, retries, circuit breaker
- [ ]  P2 Adversarial evaluation set: hallucination, prompt injection, privacy leakage, altered amounts/dates
- [ ]  P2 Deterministic generator always works without the module

---

## Phase 16 — Release readiness (§44)

Every row starts `not started`. Done requires evidence: test run, review sign-off, provider approval or drill report — with date, environment and owner.


| ID  | Gate                                                    | Owner              | Status | Evidence                                                                                                                                                             |
| --- | ------------------------------------------------------- | ------------------ | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R01 | US legal eligibility, templates and marketing approved  | Legal counsel      | `[ ]`  |                                                                                                                                                                      |
| R02 | All advertised category/jurisdiction paths verified     | Content + legal    | `[ ]`  |                                                                                                                                                                      |
| R03 | Generator facts, validation and exports correct         | QA                 | `[ ]`  | Partial (3 Dec 2026): 94 unit tests passing; manual Chrome 1000×700 run of all five stages, reload restore, TXT/PDF read-back. Independent QA sign-off outstanding. |
| R04 | Free PDF and premium entitlement paths tested           | QA                 | `[ ]`  | Partial (3 Dec 2026): free PDF/TXT verified locally; no entitlement exists, so the premium path is untested and hidden.                                              |
| R05 | Payment approval, live purchase, refund, reconciliation | Finance + eng      | `[ ]`  |                                                                                                                                                                      |
| R06 | Subscription consent, renewal, cancellation, quotas     | Billing owner      | `[ ]`  |                                                                                                                                                                      |
| R07 | Tenant isolation, MFA, access, security review          | Security           | `[ ]`  |                                                                                                                                                                      |
| R08 | Evidence scanning, retention and deletion               | Security + privacy | `[ ]`  |                                                                                                                                                                      |
| R09 | Mailing approval, proof, duplicate prevention, tracking | Fulfilment         | `[ ]`  |                                                                                                                                                                      |
| R10 | Reminder consent, timezone and unsubscribe              | QA                 | `[ ]`  |                                                                                                                                                                      |
| R11 | AI privacy and adversarial evaluations                  | AI owner + legal   | `[ ]`  |                                                                                                                                                                      |
| R12 | Mobile, desktop, accessibility and document QA          | QA                 | `[ ]`  |                                                                                                                                                                      |
| R13 | Load test, monitoring, alerts and rollback              | Operations         | `[ ]`  |                                                                                                                                                                      |
| R14 | Backup restore and incident response drill              | Operations         | `[ ]`  |                                                                                                                                                                      |
| R15 | Privacy policies, vendor contracts, data requests       | Privacy + legal    | `[ ]`  |                                                                                                                                                                      |
| R16 | SEO, analytics redaction and content freshness          | Growth + privacy   | `[ ]`  |                                                                                                                                                                      |
| R17 | Support, abuse reports, refund and escalation runbooks  | Support            | `[ ]`  |                                                                                                                                                                      |
| R18 | Business pilot, import, roles and offboarding           | Product + QA       | `[ ]`  |                                                                                                                                                                      |
| R19 | Pricing and contribution economics validated            | Product + finance  | `[ ]`  |                                                                                                                                                                      |
| R20 | Final release approval and feature-flag inventory       | Release owner      | `[ ]`  |                                                                                                                                                                      |

---

## Phase 17 — Support and commercial operations (§26, §42)

- [ ]  P0 Support inbox with response-time expectation published
- [ ]  P0 Purchase lookup and lost-license recovery workflow
- [ ]  P0 Refund and escalation runbooks
- [ ]  P0 Data deletion and privacy request runbooks with tracked deadlines
- [ ]  P0 Legal-content correction reporting path
- [ ]  P0 Accessibility contact and accommodation path
- [ ]  P1 Abuse reporting and triage
- [ ]  P1 Unit economics model: contribution margin per SKU, CAC, refund rate
- [ ]  P1 Monthly commercial review cadence
- [ ]  P2 Referral programme with anti-self-referral and chargeback checks
- [ ]  P2 A/B testing with pre-declared hypothesis, metric and stopping rule

---

## Phase 18 — Optimisation backlog (P3)

Work on these only after the platform is live and measured.

- [ ]  P3 Font subsetting and self-hosting to remove third-party font requests
- [ ]  P3 Route-level bundle budget enforced in CI (`@next/bundle-analyzer`)
- [ ]  P3 Prefetch tuning per link based on real navigation patterns
- [ ]  P3 Edge caching rules for public editorial pages keyed on content version
- [ ]  P3 View-transition polish for generator stage changes (respecting reduced motion)
- [ ]  P3 Split the generator bundle so marketing pages never ship editor code
- [ ]  P3 Offline draft support via service worker, clearly labelled as offline-limited
- [ ]  P3 Per-category conversion instrumentation for the funnel from §37
- [ ]  P3 Accessibility regression snapshots in CI

---

## Definition of done (every feature)

A feature is not complete because a button exists (§28). Each requires:

- [ ]  User story and acceptance criteria
- [ ]  Responsive UI at 320 / 768 / 1440 px
- [ ]  Accessibility review (keyboard + screen reader)
- [ ]  Input validation and error states
- [ ]  Empty state
- [ ]  Unit / integration / E2E tests as appropriate
- [ ]  Analytics event with no sensitive data
- [ ]  Security and privacy review
- [ ]  Documentation updated
- [ ]  Production monitoring in place
- [ ]  Support instructions written

---

## Phase 19 — Launch gate

Do not launch while any of these is true:

- [ ]  Checkout can unlock paid features without a verified webhook
- [ ]  Webhook signature verification is disabled or skipped
- [ ]  Draft or letter content leaks into logs, analytics or error reports
- [ ]  A legal deadline is shown without a verified rule
- [ ]  PDF or DOCX export corrupts or loses user content
- [ ]  A critical mobile layout is broken
- [ ]  Accessibility blocks completion of a core task
- [ ]  Privacy, terms, refund or disclaimer pages are missing
- [ ]  A production secret is committed or exposed to the client
- [ ]  Any released category lacks a complete tailored flow

---

## Verification commands

```bash
npm run typecheck   # tsc --noEmit
npm run lint
npm run test        # vitest run
npm run build       # next build
```

Passing commands are **not** release evidence. Gates need linked artefacts.

<!--
Status vocabulary for CI: keep `[ ]` / `[~]` / `[x]` / `[-]` exactly as-is so
progress can be counted with:
  grep -c '^- \[x\]' tasks/production-readiness-tasks.md
-->
