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
version (`demandletterkit.draft`, `version: 1`); `lib/use-draft.ts` exposes it to
components through `useSyncExternalStore` so reads are hydration-safe and no
effect calls `setState` during mount. Bumping `DRAFT_VERSION` discards stale
local data instead of crashing on a missing field.

When accounts arrive, local drafts stay the default and cloud sync is opt-in.

## Content and honesty rules

- `lib/categories.ts` carries `availability`. Only `available` categories link
  into the generator or get a template route (`generateStaticParams`).
- `lib/metadata.ts#noindexMetadata` is applied to every route that is not ready
  for search: policies in draft, the generator preview, state directory, guides,
  account and checkout.
- `app/sitemap.ts` lists only indexable pages.

## Accessibility

- Skip link in the root layout.
- `StageNav` announces the current step; `role="status"` reports draft save
  state.
- Mobile drawer is portalled to `<body>` (the sticky header's `backdrop-filter`
  otherwise becomes the containing block for `fixed` children), traps Escape,
  locks scroll and restores focus to the trigger.
- 44 px minimum touch targets on interactive controls.

## Known gaps

- No tests yet. The first candidates are the draft store and, once written, the
  readiness score and letter composition.
- No database, no auth, no payments. `@neondatabase/serverless` is installed but
  unused until the schema lands.
- `app/api/v1/health` is a liveness probe only; it deliberately exposes no
  dependency or version detail.
