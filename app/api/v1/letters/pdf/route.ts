import { NextResponse } from "next/server";
import { z } from "zod";
import { letterDataSchema } from "@/lib/drafts";
import { composeLetter } from "@/lib/letter/compose";
import { buildLetterPdf } from "@/lib/export/pdf";
import { letterFilename } from "@/lib/export/filename";
import { launchCategorySlugs } from "@/lib/letter/types";
import { rateLimiters } from "@/lib/rate-limit";
import { logRequest, logError } from "@/lib/logger";

/**
 * Server-side PDF generation (spec §17).
 *
 * Composes the letter deterministically from the writer's draft and renders it
 * to a PDF in a single server round-trip. The PDF is never logged and contains
 * no sensitive metadata beyond the opaque reference and generated date.
 *
 * Performance target: p95 under 15 s end to end. The compose step is a pure
 * in-memory operation; the PDF writer is a minimal dependency-free emitter.
 */
const requestSchema = z.object({
  categorySlug: z.enum(launchCategorySlugs),
  draftId: z.string().min(1).max(100),
  data: letterDataSchema,
  jurisdictionName: z.string().max(100).optional(),
});

const noStore = { "cache-control": "no-store" } as const;

export async function POST(request: Request) {
  const start = Date.now();
  const requestId = request.headers.get("x-request-id") ?? crypto.randomUUID();

  const identifier =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";
  const limit = await rateLimiters.download(identifier);
  if (!limit.success) {
    logRequest(requestId, "POST", "/api/v1/letters/pdf", 429, Date.now() - start);
    return NextResponse.json(
      { error: { code: "rate_limited", message: "Too many PDF requests. Try again in a minute." } },
      { status: 429, headers: { ...noStore, "retry-after": String(limit.retryAfter ?? 60) } },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    logRequest(requestId, "POST", "/api/v1/letters/pdf", 400, Date.now() - start);
    return NextResponse.json(
      { error: { code: "invalid_json", message: "Send a JSON body." } },
      { status: 400, headers: noStore },
    );
  }

  const parsed = requestSchema.safeParse(payload);
  if (!parsed.success) {
    logRequest(requestId, "POST", "/api/v1/letters/pdf", 400, Date.now() - start);
    return NextResponse.json(
      {
        error: {
          code: "invalid_request",
          message: "The draft could not be read.",
        },
      },
      { status: 400, headers: noStore },
    );
  }

  try {
    const { categorySlug, data, draftId, jurisdictionName } = parsed.data;
    const letter = composeLetter({
      categorySlug,
      data,
      draftId,
      jurisdictionName,
      today: new Date(),
    });

    const evidence = Array.isArray(data.facts?.evidence)
      ? data.facts.evidence.filter((item) => item.label.trim())
      : [];

    const pdf = buildLetterPdf(letter.text, {
      reference: letter.reference,
      generatedOn: new Date().toISOString().slice(0, 10),
      evidence,
    });

    const duration = Date.now() - start;
    logRequest(requestId, "POST", "/api/v1/letters/pdf", 200, duration, {
      draftId,
      categorySlug,
      pdfBytes: pdf.length,
    });

    return new NextResponse(pdf as unknown as BodyInit, {
      status: 200,
      headers: {
        ...noStore,
        "content-type": "application/pdf",
        "content-disposition": `attachment; filename="${letterFilename(categorySlug, letter.reference, "pdf")}"`,
        "content-length": String(pdf.length),
        "x-request-id": requestId,
        "x-response-time-ms": String(duration),
      },
    });
  } catch (error) {
    const duration = Date.now() - start;
    logError(requestId, error, { path: "/api/v1/letters/pdf" });
    logRequest(requestId, "POST", "/api/v1/letters/pdf", 500, duration);
    return NextResponse.json(
      { error: { code: "internal_error", message: "PDF generation failed." } },
      { status: 500, headers: noStore },
    );
  }
}
