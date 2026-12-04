import { NextResponse } from "next/server";
import { z } from "zod";
import { rateLimiters } from "@/lib/rate-limit";
import { sendEmail, letterEmailHtml } from "@/lib/email";

const noStore = { "cache-control": "no-store" } as const;

function respond(
  body: Record<string, unknown>,
  status = 200,
  headers: Record<string, string> = {},
) {
  return NextResponse.json(body, {
    status,
    headers: { ...noStore, ...headers },
  });
}

const MAX_BODY_BYTES = 32_768;

const emailSelfSchema = z
  .object({
    email: z.string().trim().max(254).email(),
    letterText: z.string().trim().min(1).max(50_000),
    reference: z.string().trim().min(1).max(64),
    category: z.string().trim().max(120).optional(),
    /** Explicit consent: must be true. The letter text is emailed to the
     * writer's own address at their request — nothing is logged or shared. */
    consent: z.boolean().refine((value) => value === true),
  })
  .strict();

async function readLimitedBody(request: Request): Promise<string | null> {
  const reader = request.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_BODY_BYTES) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).origin !== new URL(request.url).origin) {
        return respond({ message: "This request could not be accepted." }, 403);
      }
    } catch {
      return respond({ message: "This request could not be accepted." }, 403);
    }
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";
  const limit = await rateLimiters.export(ip);
  if (!limit.success) {
    return respond(
      { message: "Too many emails. Try again in a few minutes." },
      429,
      { "retry-after": String(limit.retryAfter ?? 300) },
    );
  }

  if (
    !request.headers
      .get("content-type")
      ?.toLowerCase()
      .includes("application/json")
  ) {
    return respond({ message: "Send the request as JSON." }, 415);
  }

  let rawBody: string;
  try {
    const body = await readLimitedBody(request);
    if (body === null) {
      return respond({ message: "The request is too large." }, 413);
    }
    rawBody = body;
  } catch {
    return respond({ message: "The request could not be read." }, 400);
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return respond({ message: "Check the form fields and try again." }, 400);
  }

  const parsed = emailSelfSchema.safeParse(payload);
  if (!parsed.success) {
    return respond({ message: "Check the required fields and try again." }, 400);
  }

  const { email, letterText, reference, category } = parsed.data;

  // No letter text, name or address is ever logged here — only the opaque
  // reference, which the writer already sees on screen.
  const result = await sendEmail({
    to: email,
    subject: letterEmailHtml({ letterText, reference, category }).subject,
    text: letterEmailHtml({ letterText, reference, category }).text,
    html: letterEmailHtml({ letterText, reference, category }).html,
  });

  if (!result.success) {
    return respond(
      {
        message:
          "Email-to-self is not configured on this server. Download the TXT or PDF copy instead.",
      },
      503,
    );
  }

  return respond({
    success: true,
    reference,
    message: `A copy of your letter was sent to ${email}.`,
  });
}
