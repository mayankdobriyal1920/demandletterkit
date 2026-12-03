import { NextResponse } from "next/server";
import { z } from "zod";
import { letterDataSchema } from "@/lib/drafts";
import { composeLetter } from "@/lib/letter/compose";
import { launchCategorySlugs } from "@/lib/letter/types";
import { logRequest, logError } from "@/lib/logger";

/**
 * Server-side deterministic preview (spec §6 stage 4).
 *
 * The payload contains the writer's draft. It is composed in memory, returned
 * once, and never logged. No AI service is involved.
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

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    logRequest(requestId, "POST", "/api/v1/letters/preview", 400, Date.now() - start);
    return NextResponse.json(
      { error: { code: "invalid_json", message: "Send a JSON body." } },
      { status: 400, headers: noStore },
    );
  }

  const parsed = requestSchema.safeParse(payload);
  if (!parsed.success) {
    logRequest(requestId, "POST", "/api/v1/letters/preview", 400, Date.now() - start);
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

    logRequest(requestId, "POST", "/api/v1/letters/preview", 200, Date.now() - start, {
      draftId,
      categorySlug,
    });

    return NextResponse.json(letter, { headers: noStore });
  } catch (error) {
    logError(requestId, error, { path: "/api/v1/letters/preview" });
    logRequest(requestId, "POST", "/api/v1/letters/preview", 500, Date.now() - start);
    return NextResponse.json(
      { error: { code: "internal_error", message: "Preview composition failed." } },
      { status: 500, headers: noStore },
    );
  }
}
