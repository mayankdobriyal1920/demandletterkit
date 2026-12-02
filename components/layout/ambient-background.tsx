/**
 * Decorative ambient field behind every page.
 *
 * Purely presentational: fixed, non-interactive, hidden from assistive tech and
 * flattened away in print. Keeping it in one component means the glass
 * surfaces never depend on whichever page happens to be mounted.
 */
export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Base wash */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,var(--color-sky-wash)_0%,var(--color-sky-wash-2)_38%,var(--color-warm-wash)_100%)]" />

      {/* Brand light sources */}
      <div className="absolute -top-40 -left-32 size-[38rem] rounded-full bg-[radial-gradient(circle_at_center,var(--color-mist-deep)_0%,transparent_68%)] opacity-70 blur-2xl" />
      <div className="absolute top-[8%] -right-40 size-[42rem] rounded-full bg-[radial-gradient(circle_at_center,var(--color-gold-light)_0%,transparent_66%)] opacity-30 blur-3xl" />
      <div className="absolute bottom-[-18%] left-[22%] size-[40rem] rounded-full bg-[radial-gradient(circle_at_center,var(--color-blue-light)_0%,transparent_70%)] opacity-25 blur-3xl" />

      {/* Fine grid: gives the frosted panels something to blur */}
      <div className="absolute inset-0 opacity-[0.35] [background-image:linear-gradient(to_right,rgba(1,40,96,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(1,40,96,0.045)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]" />

      {/* Vignette to keep the edges calm */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(246,249,255,0.85)_100%)]" />
    </div>
  );
}
