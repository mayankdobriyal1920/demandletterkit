# Architecture notes

Short, current notes. Long-form decisions belong in `docs/adr/` once they exist.

## Rendering model

Next.js 16 with **Cache Components** and **Partial Prefetching** enabled in
`next.config.ts`. Consequences:

- A route's static shell is prerendered; anything that reads URL data
  (`params`, `searchParams`), cookies or headers must sit inside a `<Suspense>`
  boundary or the build fails.
- Both dynamic routes follow the same shape: the page exports a synchronous
  component that renders `<Suspense>` around an async child which awaits
  `params`/`searchParams`.
- `dynamicParams` is not compatible with Cache Components, so unknown slugs
  render and then call `notFound()`.
- `new Date()` during prerender is rejected. Build-time constants (for example
  the footer year) are computed at module scope.

## Route groups

| Group | Chrome | Why |
|---|---|---|
| `(site)` | header + footer | public marketing and policy pages |
| `(generator)` | logo + "Save & exit" only | remove navigation from a task flow |

The root layout owns `<html>`, fonts, the skip link and metadata defaults.

## State

Anonymous drafts are the only state today. `lib/drafts.ts` owns the shape and
version (`demandletterkit.draft`, `version: 2`); `lib/use-draft.ts` exposes it to
components through `useSyncExternalStore` so reads are hydration-safe and no
effect calls `setState` during mount.

- Meaningful edits mark the draft `saving` and write after a 500 ms quiet
  period; `flushDraft()` writes immediately before print/export and
  `discardDraft()` removes it.
- A v1 draft (stage 1 only) is migrated by preserving id, category,
  jurisdiction and stage, then filling the v2 party/facts defaults. Unknown or
  corrupt shapes are dropped instead of crashing.
- Drafts never leave the device except in `POST /api/v1/letters/preview`, which
  validates with Zod, composes from facts, returns `no-store` and does not log
  the request body.
- `beforeunload` warns only while a save is pending; every other change is
  already persisted.

When accounts arrive, local drafts stay the default and cloud sync is opt-in.

## Letter engine and exports

`lib/letter/` is deterministic and shared by the browser and the preview route:

- `types.ts` — draft/facts shapes and per-category string unions.
- `fields.ts` — field metadata and sections; the facts UI renders from this, not
  from hard-coded JSX per category.
- `schema.ts` — one Zod schema per launch category plus date-order, amount and
  evidence checks, `reviewWarnings` and invoice balance arithmetic.
- `compose.ts` — fixed sentence frames around entered facts, numbered requests,
  a response date the writer chose, `TEMPLATE_VERSION` and
  `LEGAL_SOURCE_VERSION = "none"`. No model, no inferred facts, no state rule,
  so no citation or statutory deadline can appear.
- `readiness.ts` — completeness score with published weights, small documented
  category overrides and N/A handling.
- `triage.ts` — non-legal routing questions and urgent-issue warnings.

`lib/export/` is browser-only except for the pure PDF writer:

- filenames use only the category and the opaque `DLK-XXXXXXXX` reference;
- the PDF is US Letter with page numbers, a generated date, a
  general-information footer and no author/subject/keyword metadata;
- PDF text is mapped to WinAnsi, so unsupported characters become `?`; TXT keeps
  Unicode. The UI discloses this and DOCX is shown as unavailable rather than
  sold.

## Content and honesty rules

- `lib/categories.ts` carries `availability`. Only `available` categories link
  into the generator or get a template route (`generateStaticParams`).
- `lib/metadata.ts#noindexMetadata` is applied to every route that is not ready
  for search: policies in draft, the generator preview, state directory, guides,
  account and checkout.
- `app/sitemap.ts` lists only indexable pages.

## Visual system

Glassmorphism built on the brand mark's palette (navy, royal, blue, gold).

- Three surface utilities live in `app/globals.css`: `glass` (cards),
  `glass-panel` (page-level panels), `glass-soft` (quiet rows and chips). Each
  is a translucent white gradient plus `backdrop-filter`, an inner top highlight
  and a hairline border. Borders use `rgba(1,40,96,0.08)` rather than white —
  a white border disappears on the near-white paper background.
- `components/layout/ambient-background.tsx` supplies the fixed colour field,
  grid and vignette that the blur samples. It is `aria-hidden`, non-interactive
  and removed in print.
- `@supports not (backdrop-filter)` swaps the surfaces for near-solid white so
  text never sits on a transparent panel in older browsers.
- Buttons carry their own gradient and inset highlight (`components/ui/button.tsx`)
  so they read as lit glass rather than flat fills.
- The mobile drawer is deliberately more opaque (`bg-white/97`) than the page
  panels; at `bg-white/55` the header button behind it ghosted through.

## Accessibility

- Skip link in the root layout.
- `StageNav` announces the current step and exposes completed steps as buttons,
  so an earlier answer can be reopened without losing later work.
- `role="status"` announces autosave, export confirmation and copy failure;
  field errors use `aria-describedby` and are focused when a stage blocks.
- Mobile drawer is portalled to `<body>` (the sticky header's `backdrop-filter`
  otherwise becomes the containing block for `fixed` children), traps Escape,
  locks scroll and restores focus to the trigger.
- 44 px minimum touch targets on interactive controls.
- Print styles hide every element except `.print-sheet`, which holds the letter.

## Known gaps

- Unit tests exist (`npm test`); there is no integration or Playwright journey
  yet, and the responsive/assistive-technology matrices were only checked at a
  single 1000×700 viewport.
- Address validation is format-only; no provider or fallback is wired.
- No database, no auth, no payments, no entitlement. `@neondatabase/serverless`
  is installed but unused until the schema lands.
- PDF is untagged (no accessibility structure tree); DOCX and server-side export
  are not implemented.
- `app/api/v1/health` is a liveness probe only; it deliberately exposes no
  dependency or version detail.
