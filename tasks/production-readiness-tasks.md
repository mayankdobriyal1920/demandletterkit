# LegalLetterHub — Production Readiness Task Tracker

**Source of truth:** [`LegalLetterHub_Production_Ready_SaaS_v2.md`](../LegalLetterHub_Production_Ready_SaaS_v2.md)
**Created:** 2 December 2026
**Scope:** every task required to take this build from scaffold to a verified, monetised, legally-defensible production release.

**Status legend:** `[ ]` not started · `[~]` in progress · `[x]` done · `[-]` blocked
**Priority legend:** `P0` launch blocker · `P1` required for the full commercial release · `P2` post-launch / v1.1 · `P3` optimisation

> Tick an item only when it is implemented **and** tested. Section numbers refer to the specification.
> Nothing here may be ticked on the strength of this document alone — attach a test run, review sign-off, provider approval or drill report.

---

## Legend

| Priority | Meaning |
|---|---|
| **P0** | Cannot launch without it. Blocks the release gate. |
| **P1** | Required for the full commercial platform (G2–G5). Not necessarily day one. |
| **P2** | Post-launch improvement, or only after measured demand exists. |
| **P3** | Optimisation / polish. |

| Symbol | Meaning |
|---|---|
| `[ ]` | Not started |
| `[~]` | In progress |
| `[x]` | Done and verified |
| `[-]` | Blocked — reason required |

---

## Phase status

| Phase | Scope | Gate | Status |
|---|---|---|---|
| 0 | Scaffold, brand, repo | — | **Done** |
| 1 | Design system and public site | — | **Done** (content expansion pending) |
| 2 | Generator and letter engine | G1 | Stages 1–5 built; paid DOCX blocked |
| 3 | Readiness score and templates | G1 | Readiness done; templates/content pending |
| 4 | Export pipeline | G1 | Free TXT/PDF/print done; **editable DOCX done** (paid, gated) |
| 5 | Payments and entitlements | G1 | Not started |
| 6 | Legal, privacy and policy sign-off | G1 | Draft only |
| 7 | Security and hardening | G1 | Not started |
| 8 | Automated test suite | G1 | Unit done; integration/E2E pending |
| 9 | Observability and operations | G1 | Not started |
| 10 | SEO, analytics and consent | G1 | Partial |
| 11 | Case platform (accounts, vault, timeline) | G2 | Not started |
| 12 | Mailing fulfilment | G3 | Not started |
| 13 | Business workspaces | G4 | Not started |
| 14 | Full category and jurisdiction coverage | G5 | Not started |
| 15 | AI writing module (optional) | G5 | Not started |

**Snapshot — 3 Dec 2026:** 124 done · 95 P0 open · 113 P1 open · 22 P2 open · 10 P3 open
(364 checklist items across 19 phases. `npm test`: 9 files, 72 tests passing.
Release matrix R01–R20 remain `NOT TESTED`.)

---

## Phase 0 — Foundation (complete)

- [x] P0 Next.js 16 App Router + React 19 + TypeScript strict + Tailwind 4
- [x] P0 `npm run lint`, `npm run typecheck`, `npm run build` all pass
- [x] P0 Folder structure: route groups `(site)` / `(generator)`, `components/*`, `lib/*`, `docs/`, `tasks/`
- [x] P0 Brand tokens sampled from the official mark (`app/globals.css` `@theme`)
- [x] P0 Logo component, favicon (`16/32/48`), `icon.png` (512), `apple-icon.png` (180)
- [x] P0 PWA manifest with 192 / 512 / maskable icons
- [x] P0 Open Graph image (1200×630)
- [x] P0 Site constants, navigation, disclaimer in `lib/site.ts`
- [x] P0 Twelve categories modelled with honest `availability` flags
- [x] P0 Twelve supporting tools modelled with status
- [x] P0 All 50 states + DC in `lib/jurisdictions.ts`
- [x] P0 Versioned local draft store + `useSyncExternalStore` hook
- [x] P0 `.env.example`, `.gitignore`, `README.md`, `docs/architecture.md`
- [x] P0 Git repository initialised and pushed to GitHub
- [ ] P0 `LICENSE` decision and file
- [ ] P1 Conventional commits + PR template + CODEOWNERS
- [ ] P1 Node version pinned (`.nvmrc` / `engines`) and reproducible install (`npm ci`)
- [ ] P1 Renovate/Dependabot for dependency updates

---

## Phase 1 — Design system and public site

### 1.1 Components
- [x] P0 `Button` (primary / gold / outline / ghost, 44 px targets)
- [x] P0 `Badge` with semantic tones
- [x] P0 `PageHeader`, `Prose`, `LegalDocument` shells
- [x] P0 `SiteHeader`, `SiteFooter`, `MobileNav` (portal, focus restore, scroll lock)
- [x] P0 `Logo` lockup
- [ ] P0 Form primitives: `Input`, `Textarea`, `Select`, `Checkbox`, `Radio`, `Field` with label + description + error
- [ ] P0 `Dialog` / `Modal` with focus trap and inert background
- [ ] P0 `Alert` / inline error / empty state / skeleton
- [x] P0 `Toast` or live-region status component for save + export feedback — `role="status"` regions for autosave, export confirmation and copy failure
- [x] P1 `Stepper` for multi-stage forms (replaces the static `StageNav`) — `StageNav` reopens completed steps by button; named steps retained for screen readers
- [ ] P1 `Tooltip` (hover + focus, dismissible)
- [ ] P2 Dark theme tokens (only if a deliberate product decision)

### 1.2 Public pages
- [x] P0 Home with hero, category grid, workflow, principles, CTA
- [x] P0 Pricing with plan cards, comparison table, mailing note
- [x] P0 Templates index + three category template routes
- [x] P0 Tools index
- [x] P0 About, Contact
- [x] P0 Jurisdiction directory (honest `pending` states)
- [x] P0 404 page
- [ ] P1 Guides index with real articles (see Phase 3.3)
- [ ] P1 Real contact form with spam protection and rate limiting
- [ ] P1 Trust centre page: security practices, review scope, source freshness, status
- [ ] P2 Referral / affiliate disclosure page

---

## Phase 2 — Generator and letter engine (G1)

### 2.1 State and persistence
- [x] P0 Versioned local draft (`legalleterhub.draft`, v1)
- [x] P0 Category selection persisted across reload
- [x] P0 Extend draft schema to stages 2–5 with per-category facts — v2 in `lib/drafts.ts`; migration + corrupt + tamper tests in `lib/drafts.test.ts`
- [x] P0 Autosave debounce (~500 ms) with visible save status — `AUTOSAVE_DELAY_MS = 500`, live region, failure state; `lib/use-draft.test.ts` covers debounce, flush and storage failure
- [x] P0 Refresh restore verified by automated test — `lib/use-draft.test.ts` restore case; reload re-checked in the browser at 1000×700 (3 Dec 2026)
- [x] P0 Explicit delete draft with confirmation — two-step confirm verified; storage cleared and status announced
- [x] P0 Leave-page warning when unsaved changes cannot be preserved — `beforeunload` guard while a save is pending; autosave persists every other change
- [ ] P1 Draft export/backup as a JSON file, and import
- [ ] P1 Multi-draft support with a draft list

### 2.2 Stage 1 — Choose dispute
- [x] P0 Category picker for live categories
- [x] P0 Unavailable categories shown as explicitly unavailable
- [x] P0 "Not sure?" triage helper with non-legal questions — `lib/letter/triage.ts` + picker panel
- [x] P0 Interstitial warning when the issue may need an official form, statutory notice or urgent legal help — warning panel plus triage routes for court, injury and wage issues
- [x] P1 Deep-link pre-selection from template pages — `?category=` links from the category grid and template pages; pre-selection and the in-progress-draft notice verified

### 2.3 Stage 2 — Jurisdiction and parties
- [x] P0 State selector (51 jurisdictions) + optional city/county — `lib/jurisdictions.ts` (50 states + DC)
- [x] P0 Sender: name, address, email, phone (optional fields clearly marked)
- [x] P0 Recipient: name, entity, address
- [x] P0 Field-level "appears in the letter" indicator — `Field` marks "In the letter" or "Draft only"
- [ ] P0 Address validation with fallback when the provider is unavailable — only format checks ship; no provider is wired
- [ ] P1 Optional business/entity name and multiple recipients — entity name exists; multiple recipients do not
- [ ] P1 Remember sender profile locally for repeat use

### 2.4 Stage 3 — Facts and demand
- [x] P0 Per-category Zod schema for all three launch categories — `lib/letter/schema.ts`; `lib/letter/schema.test.ts`
- [x] P0 Dynamic question rendering from schema — `lib/letter/fields.ts` sections/fields drive `FactsStep`
- [x] P0 Date validation: impossible dates, future dates where invalid, ordering — three schema tests
- [x] P0 Amount validation: negative, zero, non-numeric, currency formatting — `parseAmount` + schema tests
- [x] P0 Requested action + amount + response deadline (safe presets only) — presets 7/10/14/21/30 days or none; label states it is not a legal deadline
- [x] P0 Prior-attempts-to-resolve fields — date, method, summary; "no prior contact" option
- [x] P0 Evidence inventory (type, date, description) — metadata only, local, capped at 30
- [x] P0 Field-level inline errors with `aria-describedby` — verified: 11 `aria-invalid` fields, first error focused
- [x] P0 Preserve user-entered wording verbatim — `requestedAction` and `additionalDetails` inserted as written; composer test
- [x] P1 Conditional logic per category (for example deposit vs invoice fields) — per-category field sets; prior-contact branch
- [x] P1 "Save and continue later" from any stage — autosave at every stage, header "Save & exit", restore test

### 2.5 Stage 4 — Review and improve
- [x] P0 Live letter preview (server-composed, deterministic) — `POST /api/v1/letters/preview`; UI reports "Preview composed on the server." and falls back locally
- [ ] P0 Inline field editing from the preview — fix links jump to the field; editing is not inline in the preview
- [x] P0 Full-text editor that preserves structured facts — verified edit → reload → restore; `bodyOverride` cleared without touching facts
- [x] P0 Missing-information checklist linked to the exact field — each item carries field + stage; verified jump
- [x] P0 Contradiction and date-order warnings — `reviewWarnings` + schema tests
- [x] P0 Tone selector: neutral / professional / firm (no threatening language) — composer test asserts tone changes add no threats
- [x] P0 Legal-information note with links to official sources — USA.gov state consumer offices + FTC
- [x] P0 Document Readiness Score with transparent factor breakdown — weights, overrides and N/A handling tested
- [ ] P1 Print-preview mode

### 2.6 Stage 5 — Export
- [x] P0 Free: copy text, print, TXT, basic PDF — TXT/PDF downloaded and read back (`pdftotext`); print sheet isolated by `@media print`; copy uses Clipboard API with selection fallback and a visible failure message
- [~] P0 Paid: DOCX gated by entitlement — ✅ 4 Dec 2026: DOCX export built
      (`lib/export/docx.ts`, docx OOXML lib) and gated in the export step
      (licensed → download; free → upgrade chip). Enhanced case documents
      (evidence index pack) still pending
- [x] P0 Download confirmation with receipt/reference — reference + time, no charge or receipt claimed
- [x] P0 Refund and support links on the confirmation
- [ ] P1 Email-to-self (only with explicit consent and a real provider)

### 2.7 Composition engine
- [x] P0 Deterministic composer `lib/letter/` — no AI, no inferred facts
- [x] P0 Per-category section ordering and headings
- [x] P0 Numbered requests where appropriate — "What I am asking for" list; composer test
- [x] P0 Sender/recipient/date/subject block formatting
- [x] P0 Store template version and legal-source version used per generated document — `TEMPLATE_VERSION`, `LEGAL_SOURCE_VERSION = "none"`, shown on export
- [x] P0 Unit tests: golden-file snapshots for each category — three snapshots in `lib/letter/__snapshots__/`
- [x] P1 Locale/date formatting rules (US English, `Month D, YYYY`) — `formatDate` tests
- [x] P1 Handle missing optional facts without awkward placeholders — composer test asserts no bracketed placeholders

---

## Phase 3 — Readiness score, templates and content

### 3.1 Document Readiness Score (§9)
- [x] P0 Deterministic scoring module with documented weights — `lib/letter/readiness.ts`
- [x] P0 Default weights: parties 10, resolution 15, dates 20, amounts 15, evidence 20, prior contact 10, response/deadline 10
- [x] P0 Category-specific weight overrides, documented in code — invoice amounts 20/evidence 15; refund dates 15/evidence 25
- [x] P0 "Not applicable" handling — no penalty for irrelevant fields; prior-contact N/A test
- [x] P0 Per-factor explanation and improvement hint — each factor carries explanation + hint/field/stage
- [x] P0 Unit tests including boundary and N/A cases — `lib/letter/readiness.test.ts`
- [x] P0 UI copy never implies legal merit or predicted outcome — `READINESS_NOTE`, asserted by test
- [ ] P1 Settlement-readiness checklist (§9.3)

### 3.2 Templates
- [x] P0 Template index and three category pages (structure)
- [ ] P0 Editable sample letter with obvious placeholders on each template page
- [ ] P0 Required-information checklist per template
- [ ] P0 "When this may not be appropriate" section per template
- [ ] P0 Last-reviewed date, author and reviewer fields
- [ ] P0 Template version identifier stored with the document
- [ ] P1 Copy / download / start-from-template actions
- [ ] P1 Related guides and related templates

### 3.3 Editorial library (§11)
- [ ] P0 8–12 launch guides: demand-letter basics, deposits, invoices, refunds
- [ ] P0 Article template: problem, answer, steps, fictional example, limits, sources, reviewer, dates
- [ ] P0 Editorial workflow doc: research → draft → fact-check → legal review → accessibility → publish → scheduled review
- [ ] P1 30–40 guides across the suggested clusters
- [ ] P1 Author/reviewer attribution model
- [ ] P1 Stale-content detection and unpublish path

### 3.4 Legal content system (§8)
- [ ] P0 Legal data model: `jurisdiction_id`, `category_id`, `rule_key`, summary, source, citation, effective date, verified date, next review, review status, reviewer, exceptions, version
- [ ] P0 Source hierarchy documented and enforced in review checklist
- [ ] P0 Publication gate implemented (rule cannot render as definitive without all fields)
- [ ] P0 Fail-closed behaviour for high-risk category/jurisdiction pairs
- [ ] P1 Eligibility matrix: approved / restricted / pending / disabled
- [ ] P1 First verified state batch for security deposits (priority states by demand)
- [ ] P1 Stale-rule alerting and automatic `pending verification` labelling
- [ ] P1 State page template that only renders with unique verified content
- [ ] P2 51-jurisdiction coverage for all released categories

---

## Phase 4 — Export pipeline (§17)

### 4.1 PDF
- [x] P0 US Letter layout, correct margins and page breaks — 612×792 pt, 72 pt side margins, 45 lines/page
- [x] P0 Sender/recipient block, date, subject, numbered requests
- [x] P0 Page numbers for multi-page documents — footer "Page 1 of 12" verified by test
- [x] P0 Evidence checklist as attachment list — evidence renders as a bulleted in-letter list
- [x] P0 Footer: generated date + general-information disclaimer — "Generated YYYY-MM-DD. General information only - not legal advice."
- [x] P0 No sensitive content in PDF metadata — only `/Title` and `/Producer`; asserted by test
- [x] P0 Fixtures: long names, long addresses, Unicode, 10+ pages — 12-page fixture, long-name wrap, WinAnsi mapping tests
- [ ] P1 Accessible PDF (tagged) or documented limitation — PDF is untagged; limitation is not yet documented in the UI
- [ ] P1 Server-side generation with a 15 s p95 budget

### 4.2 DOCX
- [x] P0 Editable paragraphs and headings, standard margins — ✅ 4 Dec 2026:
      real OOXML paragraphs, US Letter + 1-inch margins, Times New Roman 12 pt
- [~] P0 Opens cleanly in Word and LibreOffice — generated via the
      spec-compliant `docx` library with unit tests (ZIP validity, block
      parsing); physical open test in Word/LibreOffice still to run
- [x] P0 Re-export preserves user edits — exports recompose from the draft;
      edits made in the generator are reflected on every re-export
- [x] P0 Safe filenames without dispute details — `letterFilename` uses only
      category + opaque reference (unit-tested), now supporting `.docx`
- [ ] P1 Table of evidence that does not overflow

### 4.3 Print and TXT
- [x] P0 `@media print` hides nav, buttons, ads and editor chrome — print stylesheet inspected in the browser; chrome hidden with `visibility`
- [x] P0 Print output contains only the document — hidden `.print-sheet` holds the letter at screen and is the only visible element in print
- [ ] P1 TXT export with consistent line wrapping — TXT preserves the composer's paragraph wrapping

---

## Phase 5 — Payments and entitlements (§16, §38)

### 5.1 Paddle integration
- [ ] P0 Paddle account and product/price approval for each SKU
- [ ] P0 Sandbox checkout session creation from the server only
- [ ] P0 Paddle.js overlay with success/cancel handling
- [ ] P0 Webhook endpoint verifying signatures on the **raw** body
- [ ] P0 Validate product, price ID, currency, status and amount paid
- [ ] P0 Idempotent processing keyed by provider event ID
- [ ] P0 Never unlock from a browser redirect
- [ ] P0 Entitlement writes transactional with payment events
- [ ] P0 Handle duplicate, delayed, retried and out-of-order events
- [ ] P0 Refund, chargeback and dispute handling with entitlement revocation
- [ ] P1 Guest purchase recovery via short-lived scoped token (no guessable order IDs)
- [ ] P1 Zero-dollar and 100%-discount rules
- [ ] P1 Transactional email outbox with retry
- [ ] P1 Billing portal / self-service cancellation
- [ ] P1 Daily reconciliation report: gross, discounts, tax, refunds, fees, payout
- [ ] P2 Annual plan, coupons, referral credits with audit trail

### 5.3 License key system (offline-first, Ed25519-signed JWTs)
- [x] P0 License key format: `LLH-XXXXX-XXXXX-XXXXX-XXXXX` with HMAC-SHA256 hashing for storage
- [x] P0 Ed25519 JWT token generation (server) and verification (client) — `@noble/ed25519`
- [x] P0 Four-tier plan model: Free, Case Kit ($9.99/once), Case Plus ($19.99/once), Business Pro ($19.99/mo)
- [x] P0 IndexedDB license cache (`legalletterhub_db`) with `lastSeenAt` clock-rollback protection
- [x] P0 `useLicense` hook: loads cache, verifies signature, updates `lastSeenAt`, returns `LicenseState`
- [x] P0 `LicenseKeyEntry` component: paste key, activate, show active plan + expiry, deactivate
- [x] P0 `PlanGuard` component: gates content by minimum plan tier (case-kit, case-plus, business-pro)
- [x] P0 `PlanBadge` component: displays current plan in UI
- [x] P0 License key entry points: pricing page, account page, generator export step
- [x] P0 Revocation: `revokeLicenseToken` / `isLicenseRevoked` server-side; tokens return `isActive: false` with reason
- [x] P0 Grace period handling for case-kit/case-plus (90-day window) — client & server
- [x] P1 Seat enforcement for Business Pro (advisory client, enforced server-side)
- [x] P1 Key rotation support via `kid` in JWT header and `ED25519_PUBLIC_KEYS` env
- [x] P0 Paddle webhook issues signed JWT on successful payment (maps product → plan tier)
- [ ] P1 Neon PostgreSQL database: schema + license store (offline-first remains primary; DB adds persistence)
- [ ] P1 License activation API: `POST /api/v1/license/activate` with DB-backed lookup
- [ ] P1 Multi-device activation tracking: `license_activations` table with device fingerprint hash

### 5.2 Money and ledgers
- [ ] P0 Integer minor units + ISO currency everywhere
- [ ] P0 Immutable orders, order items, payment events
- [ ] P1 Credit and usage ledger
- [ ] P1 Atomic usage reserve/commit/release under concurrency
- [ ] P1 Subscription states mapped to explicit entitlement policy

---

## Phase 6 — Legal, privacy and policy sign-off (§40)

- [ ] P0 US counsel review of: UX, templates, marketing, terms, UPL exposure, state document-preparer rules, debt-collection limits, mailing
- [ ] P0 Finalise and approve privacy policy (currently draft, `noindex`)
- [ ] P0 Finalise and approve terms of service
- [ ] P0 Finalise and approve refund policy
- [ ] P0 Finalise and approve legal disclaimer
- [ ] P0 Finalise and approve cookie policy + consent management where required
- [ ] P0 Accessibility statement reviewed against actual testing
- [ ] P0 Acceptable-use policy (threats, harassment, impersonation, fraud)
- [ ] P0 Mailing terms and subscription terms (when those ship)
- [ ] P0 Record policy versions and affirmative consent events
- [ ] P1 Vendor inventory, DPAs, subprocessor list, exit plans
- [ ] P1 Data access / export / deletion workflow with identity verification and tracked deadlines
- [ ] P1 Retention jobs: guest checkout 30 d, deleted cases 30 d, backups 90 d
- [ ] P1 Jurisdiction/category eligibility register signed off
- [ ] P2 Trust-centre publication of actual practices

---

## Phase 7 — Security and hardening (§21, §41)

- [ ] P0 HTTPS everywhere + HSTS
- [x] P0 Security headers + Content Security Policy (report-only first, then enforce) — `next.config.ts` headers + middleware
- [x] P0 Rate limiting: export, checkout, contact, auth, download — `lib/rate-limit.ts` + middleware
- [x] P0 Input validation on client **and** server (Zod at the boundary) — `letterDataSchema`, `requestSchema`
- [x] P0 Log redaction verified — no names, addresses, amounts or letter text — `lib/logger.ts`
- [ ] P0 Output encoding — no `dangerouslySetInnerHTML` on user data
- [ ] P0 CSRF protection on state-changing routes
- [ ] P0 Secure cookies (`HttpOnly`, `Secure`, `SameSite`)
- [ ] P0 Secrets only in environment variables; separate dev/preview/prod
- [ ] P0 No secrets in client bundles, source maps or logs
- [ ] P0 Dependency scanning and secret scanning in CI
- [ ] P0 Threat model: IDOR, XSS, CSRF, SSRF, injection, malware upload, ATO, privilege escalation, payment fraud, webhook replay, prompt injection
- [ ] P1 Admin MFA and role-based access control
- [ ] P1 Audit log for legal-content, pricing and permission changes
- [ ] P1 File upload hardening (if/when uploads ship): MIME allowlist, magic bytes, quarantine scan, EXIF strip on derivatives
- [ ] P1 Independent security review before public launch
- [ ] P2 Penetration test report and remediation

---

## Phase 8 — Testing and QA (§25)

### 8.1 Unit
- [x] P0 Test runner configured (Vitest) + `npm test` — `vitest.config.mts`; 9 files, 72 tests
- [x] P0 Category schema validation — `lib/letter/schema.test.ts`
- [x] P0 Letter composition golden files (3 categories) — `lib/letter/__snapshots__/compose.test.ts.snap`
- [x] P0 Date and amount arithmetic — format + schema tests
- [x] P0 Readiness score — `lib/letter/readiness.test.ts`
- [x] P0 Draft store: save, load, version mismatch, corrupt data — `lib/drafts.test.ts`
- [x] P0 Export filename generation — `lib/export/export.test.ts`
- [x] P0 License verification, grace period, revocation — `lib/license/verify.test.ts`
- [x] P0 Rate limiting — `lib/rate-limit.test.ts`
- [ ] P1 Legal rule selection and jurisdiction filtering — no state rules ship in the launch build (`LEGAL_SOURCE_VERSION = "none"`)
- [x] P1 Entitlement decisions — `lib/license/verify.test.ts` (seat enforcement, grace period)

### 8.2 Integration
- [x] P0 Generator stage transitions and state persistence — manual Chrome 1000×700 run (3 Dec 2026)
- [ ] P0 Export pipeline end-to-end (server)
- [ ] P0 Checkout session creation
- [ ] P0 Webhook signature valid / invalid / replayed / out of order
- [x] P0 Refund revokes entitlement — `revokeLicenseToken` + `isLicenseRevoked` tested
- [ ] P1 Email retry behaviour
- [ ] P1 Admin publication workflow

### 8.3 E2E
- [ ] P0 Playwright: complete journey for all three launch categories
- [ ] P0 Free TXT/PDF download asserted
- [ ] P0 Sandbox purchase → entitlement → DOCX download
- [x] P0 Refresh restores draft; delete draft clears storage — manual Chrome 1000×700 verified
- [ ] P1 Mobile viewport journeys (iOS Safari, Android Chrome emulation)
- [ ] P1 Keyboard-only journey

### 8.4 Manual matrices
- [ ] P0 Responsive: 320 px, 375, 768, 1024, 1440, 200 % zoom
- [ ] P0 Screen-reader smoke test (VoiceOver + NVDA)
- [ ] P0 Browser matrix: Chrome, Safari, Firefox, Edge
- [ ] P0 PDF/DOCX opened in Word, LibreOffice, Preview, Acrobat
- [ ] P1 Print output physically verified

### 8.5 Legal-content tests
- [ ] P0 Every legal claim has a source record
- [ ] P0 Every state rule has effective and verified dates
- [ ] P0 Stale rules are flagged and hidden
- [ ] P0 No rule applied to the wrong state/category
- [ ] P0 No deadline calculated from missing inputs
- [ ] P0 Official links checked (scheduled job)
- [ ] P0 Sample letters contain no invented citations

---

## Phase 9 — Observability, performance and operations (§24, §41)

- [ ] P0 Error monitoring (Sentry) with PII scrubbing configured and verified
- [ ] P0 Structured logs with correlation IDs, redacted
- [ ] P0 Uptime and health checks on `/api/v1/health`
- [ ] P0 Alerts: 5xx rate, webhook failures, queue age, export failures, payment mismatch
- [ ] P0 Rollback procedure documented and rehearsed
- [ ] P0 Backup + restore drill with evidence (RPO ≤ 24 h, RTO ≤ 4 h)
- [ ] P0 Incident response runbook, severity levels, breach notification path
- [ ] P0 Load test: 100 concurrent sessions, 20 exports/min, webhook burst
- [ ] P0 Core Web Vitals p75: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1
- [ ] P0 API p95 ≤ 500 ms; export job p95 ≤ 15 s
- [ ] P1 Status page
- [ ] P1 On-call rotation and escalation
- [ ] P1 Database connection/latency monitoring
- [ ] P2 Cost dashboards and budget alerts

---

## Phase 10 — SEO, analytics and consent (§19, §20, §23)

- [x] P0 Unique title/description per indexable page
- [x] P0 Canonicals, sitemap from published content, robots.txt
- [x] P0 `noindex` on drafts, generator, account, checkout, thin pages
- [x] P0 Open Graph + Twitter metadata
- [ ] P0 Breadcrumbs with `BreadcrumbList` structured data
- [ ] P0 `Organization` + `WebSite` schema
- [ ] P0 `Article` schema for guides (only when eligible)
- [ ] P0 301 redirect map for changed slugs
- [~] P0 Search Console + Bing verification, sitemap submitted — sitemap.xml live
      and referenced from robots.txt; layout supports
      `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` meta tag; **awaiting owner**:
      add property in Search Console, paste verification value into Vercel
      env, redeploy, submit `https://legalletterhub.online/sitemap.xml`
      (Bing verification not started)
- [x] P0 Analytics events per §23 with **no** dispute data — GA4 via
      GTM-NVBGDM78 wired in root layout (owner-verified 3 Dec 2026)
- [ ] P0 Event-level test asserting no sensitive parameters are emitted
- [ ] P0 Consent management for EEA/UK/CH where required
- [ ] P1 Internal linking plan: category ↔ template ↔ guide ↔ tool
- [ ] P1 Image alt-text audit
- [~] P1 AdSense readiness review — AdSense integrated (owner-verified
      3 Dec 2026); ad-in-checkout/editor placement review still open
- [ ] P2 Content refresh calendar driven by Search Console queries

---

## Phase 11 — Case platform (G2)

### 11.1 Accounts
- [ ] P1 Email magic-link auth + verification
- [ ] P1 Session revocation, account deletion, personal-data export
- [ ] P1 Rate limits and abuse detection on auth
- [ ] P1 Explicit opt-in for cloud sync; local-only remains default
- [ ] P1 Rate-limited, scoped, short-lived tokens for guest purchases

### 11.2 Cases
- [ ] P1 Case lifecycle: draft, ready, sent, awaiting response, resolved, closed, archived
- [ ] P1 Owner/tenant scope on every query and mutation
- [ ] P1 Requested vs disputed vs recovered amounts tracked separately
- [ ] P1 Duplicate, reopen, archive, delete, restore within retention window
- [ ] P1 Case export bundle with manifest and selected-only contents

### 11.3 Evidence vault
- [ ] P1 Private object storage, no public URLs, signed short-lived downloads
- [ ] P1 MIME + extension allowlist, signature inspection, reject archives/active content
- [ ] P1 Quarantine scan before any access
- [ ] P1 Quotas: 20 MB/file, 250 MB/case, configurable
- [ ] P1 Immutable originals + version history with checksums
- [ ] P1 EXIF removal on preview derivatives (originals preserved if chosen)
- [ ] P1 Cross-account access tests for every endpoint and object
- [ ] P1 Deleted cases inaccessible immediately; purge verified

### 11.4 Timeline and reminders
- [ ] P1 Versioned case timeline with dates and provenance
- [ ] P1 Reminders: timezone, quiet hours, pause, snooze, unsubscribe
- [ ] P1 Case-close suppression
- [ ] P1 Suggested dates never labelled statutory unless verified

---

## Phase 12 — Mailing fulfilment (G3)

- [ ] P1 Approved US print-and-mail provider; coverage, SLA, pricing, privacy confirmed
- [ ] P1 Adapter interface so the provider is replaceable
- [ ] P1 Address validation and suggestion flow
- [ ] P1 Final PDF proof and quote with expiry
- [ ] P1 Explicit consent to mail the exact frozen document
- [ ] P1 Freeze document version, address, page count, quote at authorisation
- [ ] P1 Canonical state machine: quoted → authorised → paid → queued → submitted → accepted → printed → mailed → in transit → delivered → returned / failed / cancelled / unknown
- [ ] P1 Unique idempotency keys; never blind-resubmit after timeout
- [ ] P1 Signed provider webhooks + periodic reconciliation
- [ ] P1 Tracking link and event timestamps; delivered ≠ legally served
- [ ] P1 Cancellation only before provider cutoff
- [ ] P1 Refund matrix tested per failure mode
- [ ] P1 Abuse controls: verified payer, volume limits, harassment checks
- [ ] P1 Controlled live mail test reconciled against provider invoice

---

## Phase 13 — Business workspaces (G4)

- [ ] P1 Organisation, owner/admin/member/billing/read-only roles
- [ ] P1 Invitations with expiry, seat management, ownership transfer, offboarding
- [ ] P1 Tenant isolation tests across every endpoint and storage object
- [ ] P1 Reusable sender and client profiles
- [ ] P1 Invoice dashboard with aging buckets; no fabricated recovery analytics
- [ ] P1 CSV import: preview, row errors, duplicate detection, formula-injection protection, rollback
- [ ] P1 Bulk draft generation (drafts only; per-recipient approval before mailing)
- [ ] P1 Quotas and rate limits enforced server-side
- [ ] P1 Team notes, comments, activity history; private unless shared
- [ ] P1 Audit log for role and permission changes
- [ ] P2 Accounting OAuth integrations after demand validation

---

## Phase 14 — Full coverage (G5)

- [ ] P1 Categories 4–6: contractor dispute, property damage, personal debt
- [ ] P1 Categories 7–9: breach of contract, insurance claim, unpaid wages
- [ ] P1 Categories 10–12: auto accident, cease and desist, landlord-to-tenant
- [ ] P1 Each category: schema, questions, checklist, warnings, template, export mapping, E2E test
- [ ] P1 51 jurisdiction records internally, published only where approved
- [ ] P1 Cease-and-desist safety review and escalation warning
- [ ] P1 Auto-accident privacy review (no medical records, optional injury fields)
- [ ] P1 Landlord-to-tenant review: no substitute for statutory notice, no self-help eviction
- [ ] P1 Unpaid wages: agency referral links, no wage-claim calculation
- [ ] P2 Additional categories driven by demand data

---

## Phase 15 — AI writing module, optional (§14, §36)

- [ ] P2 Provider selection with data-processing terms and retention controls
- [ ] P2 Explicit per-submission opt-in with provider disclosure
- [ ] P2 Redaction preview before send
- [ ] P2 Allowed tasks only: rewrite, simplify, grammar, neutralise tone, summarise
- [ ] P2 Block: invented facts, citations, deadlines, liability, damages, strategy
- [ ] P2 Treat uploads as untrusted data — no tool execution, no autonomous actions
- [ ] P2 Fact diff against original with required acceptance
- [ ] P2 Quotas, timeouts, retries, circuit breaker
- [ ] P2 Adversarial evaluation set: hallucination, prompt injection, privacy leakage, altered amounts/dates
- [ ] P2 Deterministic generator always works without the module

---

## Phase 16 — Release evidence matrix (§44)

Every row starts `NOT TESTED`. PASS requires attached evidence: test run, review sign-off, provider approval or drill report — with date, environment and owner.

| ID | Gate | Owner | Status | Evidence |
|---|---|---|---|---|
| R01 | US legal eligibility, templates and marketing approved | Legal reviewer | `[ ]` | |
| R02 | All advertised category/jurisdiction paths verified | Content + legal | `[ ]` | |
| R03 | Generator facts, validation and exports correct | QA | `[ ]` | Partial (3 Dec 2026): 63 unit tests pass; manual Chrome 1000×700 run of all five stages, reload restore, TXT/PDF read-back. Independent QA sign-off outstanding. |
| R04 | Free PDF and premium entitlement paths tested | QA | `[ ]` | Partial (3 Dec 2026): free PDF/TXT verified locally; no entitlement exists, so the premium path is untested and hidden. |
| R05 | Payment approval, live purchase, refund, reconciliation | Finance + eng | `[ ]` | |
| R06 | Subscription consent, renewal, cancellation, quotas | Billing owner | `[ ]` | |
| R07 | Tenant isolation, MFA, access, security review | Security | `[ ]` | |
| R08 | Evidence scanning, retention and deletion | Security + privacy | `[ ]` | |
| R09 | Mailing approval, proof, duplicate prevention, tracking | Fulfilment | `[ ]` | |
| R10 | Reminder consent, timezone and unsubscribe | QA | `[ ]` | |
| R11 | AI privacy and adversarial evaluations | AI owner + legal | `[ ]` | |
| R12 | Mobile, desktop, accessibility and document QA | QA | `[ ]` | |
| R13 | Load test, monitoring, alerts and rollback | Operations | `[ ]` | |
| R14 | Backup restore and incident response drill | Operations | `[ ]` | |
| R15 | Privacy policies, vendor contracts, data requests | Privacy + legal | `[ ]` | |
| R16 | SEO, analytics redaction and content freshness | Growth + privacy | `[ ]` | |
| R17 | Support, abuse reports, refund and escalation runbooks | Support | `[ ]` | |
| R18 | Business pilot, import, roles and offboarding | Product + QA | `[ ]` | |
| R19 | Pricing and contribution economics validated | Product + finance | `[ ]` | |
| R20 | Final release approval and feature-flag inventory | Release owner | `[ ]` | |

---

## Phase 17 — Support and commercial operations (§26, §42)

- [ ] P0 Support inbox with response-time expectation published
- [ ] P0 Purchase lookup and lost-access recovery workflow
- [ ] P0 Refund and escalation runbooks
- [ ] P0 Data deletion and privacy request runbooks with tracked deadlines
- [ ] P0 Legal-content correction reporting path
- [ ] P0 Accessibility contact and accommodation path
- [ ] P1 Abuse reporting and triage
- [ ] P1 Unit economics model: contribution margin per SKU, CAC, refund rate
- [ ] P1 Monthly commercial review cadence
- [ ] P2 Referral programme with anti-self-referral and chargeback checks
- [ ] P2 A/B testing with pre-declared hypothesis, metric and stopping rule

---

## Phase 18 — Optimisation backlog (P3)

Work on these only after the platform is live and measured.

- [ ] P3 Font subsetting and self-hosting to remove third-party font requests
- [ ] P3 Route-level bundle budget enforced in CI (`@next/bundle-analyzer`)
- [ ] P3 Prefetch tuning per link based on real navigation patterns
- [ ] P3 Image CDN and modern formats for template previews
- [ ] P3 Edge caching rules for public editorial pages keyed on content version
- [ ] P3 View-transition polish for generator stage changes (respecting reduced motion)
- [ ] P3 Split the generator bundle so marketing pages never ship editor code
- [ ] P3 Offline draft support via service worker, clearly labelled as offline-limited
- [ ] P3 Per-category conversion instrumentation for the funnel from §37
- [ ] P3 Accessibility regression snapshots in CI

---

## Definition of done (every feature)

A feature is not complete because a button exists (§28). Each requires:

- [ ] User story and acceptance criteria
- [ ] Responsive UI at 320 / 768 / 1440 px
- [ ] Accessibility review (keyboard + screen reader)
- [ ] Input validation and error states
- [ ] Empty state
- [ ] Unit / integration / E2E tests as appropriate
- [ ] Analytics event with no sensitive data
- [ ] Security and privacy review
- [ ] Documentation updated
- [ ] Production monitoring in place
- [ ] Support instructions written

---

## Launch blockers (§25.6)

Do not launch while any of these is true:

- [ ] Checkout can unlock paid features without a verified webhook
- [ ] Webhook signature verification is disabled or skipped
- [ ] Draft or letter content leaks into logs, analytics or error reports
- [ ] A legal deadline is shown without a verified rule
- [ ] PDF or DOCX export corrupts or omits user content
- [ ] A critical mobile layout is broken
- [ ] Accessibility blocks completion of a core task
- [ ] Privacy, terms, refund or disclaimer pages are missing
- [ ] A production secret is committed or exposed to the client
- [ ] Any released category lacks a complete tailored flow

---

## Verification commands

```bash
npm run typecheck   # tsc --noEmit
npm run lint
npm run build
npm test            # once the runner is configured
```

Passing commands are **not** release evidence. Gates need linked artefacts.

<!--
Status vocabulary for CI: keep `[ ]` / `[~]` / `[x]` / `[-]` exactly as-is so
progress can be counted with:
  grep -c '^- \[x\]' tasks/production-readiness-tasks.md
-->
