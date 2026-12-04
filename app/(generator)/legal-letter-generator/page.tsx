import type { Metadata } from "next";
import { Suspense } from "react";
import { GeneratorFlow } from "@/components/generator/generator-flow";
import { FAQSchema } from "@/components/legal/faq-schema";
import { getCategory } from "@/lib/categories";
import { noindexMetadata } from "@/lib/metadata";

export const metadata: Metadata = noindexMetadata(
  "Create a legal letter",
  "Guided legal letter generator with a free PDF, TXT, copy and print export. General information, not legal advice.",
);

export default function GeneratorPage({
  searchParams,
}: PageProps<"/legal-letter-generator">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      <Suspense fallback={<GeneratorFallback />}>
        <StageEntry searchParams={searchParams} />
      </Suspense>
      <FAQSchema />
    </div>
  );
}

async function StageEntry({
  searchParams,
}: Pick<PageProps<"/legal-letter-generator">, "searchParams">) {
  const params = await searchParams;
  const requested =
    typeof params.category === "string" ? params.category : undefined;
  const category = requested ? getCategory(requested) : undefined;
  const initialSlug =
    category?.availability === "available" ? category.slug : undefined;

  return <GeneratorFlow initialSlug={initialSlug} />;
}

function GeneratorFallback() {
  return (
    <div aria-hidden="true">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="h-8 w-72 rounded-full bg-mist/50" />
        <div className="h-7 w-40 rounded-full bg-mist/40" />
      </div>
      <div className="mt-7 max-w-2xl space-y-3">
        <div className="h-3 w-24 rounded-full bg-mist/50" />
        <div className="h-8 w-80 rounded-full bg-mist/40" />
        <div className="h-3 w-full rounded-full bg-mist/30" />
      </div>
      <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_20rem] lg:gap-8">
        <div className="glass-panel rounded-glass p-6">
          <div className="grid gap-3 sm:grid-cols-2">
            {[0, 1, 2, 3].map((index) => (
              <div key={index} className="h-32 rounded-2xl bg-mist/40" />
            ))}
          </div>
        </div>
        <div className="glass h-48 rounded-glass" />
      </div>
    </div>
  );
}