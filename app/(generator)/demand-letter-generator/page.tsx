import type { Metadata } from "next";
import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { CategoryPicker } from "@/components/generator/category-picker";
import { StageNav } from "@/components/generator/stage-nav";
import { getCategory } from "@/lib/categories";
import { noindexMetadata } from "@/lib/metadata";

export const metadata: Metadata = noindexMetadata(
  "Create a demand letter",
  "Guided demand letter generator. Preview build: stage 1 of 5.",
);

export default function GeneratorPage({
  searchParams,
}: PageProps<"/demand-letter-generator">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <StageNav current={1} />
        <Badge tone="warn">Preview build · stages 2–5 in progress</Badge>
      </div>

      <h1 className="mt-6 text-2xl font-semibold text-navy sm:text-3xl">
        Create a demand letter
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink/70">
        Five short stages. Everything is editable, and nothing is sent anywhere
        until you export it.
      </p>

      <div className="mt-8">
        <Suspense fallback={<PickerFallback />}>
          <StageOne searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function StageOne({
  searchParams,
}: Pick<PageProps<"/demand-letter-generator">, "searchParams">) {
  const params = await searchParams;
  const requested =
    typeof params.category === "string" ? params.category : undefined;
  const category = requested ? getCategory(requested) : undefined;
  const initialSlug =
    category?.availability === "available" ? category.slug : undefined;

  return (
    <>
      {category?.availability === "available" ? (
        <h2 className="mb-5 text-lg font-semibold text-navy">{category.name}</h2>
      ) : null}
      <CategoryPicker initialSlug={initialSlug} />
    </>
  );
}

function PickerFallback() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]" aria-hidden="true">
      <div className="grid gap-3 sm:grid-cols-2">
        {[0, 1, 2].map((index) => (
          <div key={index} className="h-32 rounded-card border border-mist bg-white/60" />
        ))}
      </div>
      <div className="h-40 rounded-card border border-mist bg-white/60" />
    </div>
  );
}
