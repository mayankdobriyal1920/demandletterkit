import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { jurisdictions } from "@/lib/jurisdictions";
import { noindexMetadata } from "@/lib/metadata";

export const metadata: Metadata = noindexMetadata(
  "Demand letters by state",
  "State directory for demand letter guidance. Content is published only after official-source verification.",
);

export default function ByStatePage() {
  return (
    <>
      <PageHeader
        eyebrow="By state"
        title="State and local rules, published only when verified"
        description={
          <>
            Demand letter deadlines, notice requirements and deposit rules come
            from state law, and they change. We list every jurisdiction we
            track, and mark the ones where guidance is still being researched.
          </>
        }
      >
        <Badge tone="warn">No state guide is published yet — this page is not indexed</Badge>
      </PageHeader>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="rounded-card border border-mist bg-white p-6 shadow-card">
          <h2 className="text-base font-semibold text-navy">
            Why we are not launching 51 pages at once
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink/70">
            Duplicating one page with a different state name produces content
            that looks authoritative and is often wrong. A state guide appears
            here only when it contains independently researched information, an
            official source for every rule, and a review date. Until then, the
            honest answer is to point you at the official agencies directly.
          </p>
        </div>

        <h2 className="mt-10 text-sm font-semibold tracking-[0.1em] text-ink/50 uppercase">
          Jurisdictions tracked ({jurisdictions.length})
        </h2>

        <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {jurisdictions.map((jurisdiction) => (
            <li
              key={jurisdiction.code}
              className="flex items-center justify-between gap-2 rounded-lg border border-mist bg-white px-3 py-2.5 text-sm"
            >
              <span className="truncate text-ink/80">{jurisdiction.name}</span>
              <span className="shrink-0 rounded bg-ink/5 px-1.5 py-0.5 font-mono text-[0.625rem] font-semibold text-ink/45">
                pending
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-10 rounded-card border border-mist bg-white p-6">
          <h2 className="text-base font-semibold text-navy">
            Find your own official resources
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink/70">
            Your state legislature site publishes statutes, and your state
            consumer protection office or court self-help center publishes
            forms and procedures. Those are the sources worth reading first.
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <a
                className="font-semibold text-royal hover:underline"
                href="https://www.usa.gov/state-local-governments"
                rel="noopener noreferrer nofollow"
                target="_blank"
              >
                USA.gov — state and local government directory
              </a>
            </li>
            <li>
              <a
                className="font-semibold text-royal hover:underline"
                href="https://www.usa.gov/consumer-complaints"
                rel="noopener noreferrer nofollow"
                target="_blank"
              >
                USA.gov — where to file a consumer complaint
              </a>
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}
